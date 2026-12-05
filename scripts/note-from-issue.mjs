#!/usr/bin/env node
/**
 * Turns a "New note" GitHub issue into a note file in `src/content/notes/`.
 *
 * Run by .github/workflows/note-from-issue.yml, which hands it the issue
 * payload. Kept as a script rather than inline YAML so it can be tested:
 *
 *   node scripts/note-from-issue.mjs --event path/to/issue-payload.json
 *   node scripts/note-from-issue.mjs --event payload.json --dry-run
 *
 * It prints `path=<file>` and `slug=<slug>` on stdout for the workflow to read.
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const NOTES_DIR = 'src/content/notes';
const IMAGE_DIR = 'public/blog/notes';

/** The issue-form field labels, in the order the form declares them. */
const FIELDS = ['Note', 'Title', 'Tags', 'Pin'];

/** GitHub rewrites empty optional fields to this. */
const NO_RESPONSE = '_No response_';

/**
 * Where GitHub serves issue attachments that we can fetch anonymously.
 * Matched on the parsed hostname and path rather than as a substring of the
 * whole URL, so an unrelated link that merely *contains* one of these strings
 * is not downloaded. `ATTACHMENT_HOST_EXTRA` exists for local testing.
 */
const ATTACHMENT_SOURCES = [
  { host: 'github.com', prefix: '/user-attachments/assets/' },
  { host: 'user-images.githubusercontent.com', prefix: '/' },
  ...(process.env.ATTACHMENT_HOST_EXTRA
    ? [{ host: process.env.ATTACHMENT_HOST_EXTRA, prefix: '/' }]
    : []),
];

export function isAttachmentUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;

  return ATTACHMENT_SOURCES.some(
    (source) => url.host === source.host && url.pathname.startsWith(source.prefix)
  );
}

function arg(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? undefined : process.argv[index + 1];
}

const dryRun = process.argv.includes('--dry-run');

/**
 * Splits an issue-form body into its fields.
 *
 * Only `###` lines that exactly match a known field label are treated as
 * separators, so a heading the author wrote inside the note itself is left
 * alone rather than silently cutting the note in half.
 */
export function parseIssueForm(body) {
  const lines = (body ?? '').replace(/\r\n/g, '\n').split('\n');
  const found = [];

  lines.forEach((line, index) => {
    const match = /^###\s+(.+?)\s*$/.exec(line);
    if (match && FIELDS.includes(match[1])) found.push({ field: match[1], index });
  });

  const out = {};
  found.forEach(({ field, index }, i) => {
    const end = i + 1 < found.length ? found[i + 1].index : lines.length;
    const value = lines.slice(index + 1, end).join('\n').trim();
    out[field] = value === NO_RESPONSE ? '' : value;
  });

  return out;
}

/** "Some Note Title!" -> "some-note-title" */
export function slugify(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)
      .replace(/-+$/, '') || 'note'
  );
}

/** Single-quoted YAML, with inner quotes doubled. */
export function yamlString(value) {
  return `'${value.replace(/'/g, "''")}'`;
}

/** Parses "ai, Notes , ,llm" into ['ai', 'Notes', 'llm']. */
export function parseTags(value) {
  return (value ?? '')
    .split(/[,\n]/)
    .map((tag) => tag.trim().replace(/^#/, ''))
    .filter(Boolean);
}

/** The form's dropdown labels map to the schema's `pin` values. */
export function parsePin(value) {
  const normalised = (value ?? '').trim().toLowerCase();
  if (normalised.startsWith('featured')) return 'featured';
  if (normalised.startsWith('pinned')) return 'pinned';
  return undefined;
}

/** `date` is the issue's creation time, so a note is dated when it was written. */
function isoDate(value) {
  const date = value ? new Date(value) : new Date();
  return (Number.isNaN(date.valueOf()) ? new Date() : date).toISOString().slice(0, 10);
}

async function uniqueFilename(dir, base) {
  for (let n = 0; ; n += 1) {
    const name = n === 0 ? `${base}.mdx` : `${base}-${n + 1}.mdx`;
    if (!existsSync(path.join(dir, name))) return name;
  }
}

/**
 * Finds the note a given issue already produced, by the `issue:` field written
 * into its frontmatter. This is the link that makes editing possible: without
 * it a second run has no way to know it is looking at an existing note and
 * would write a duplicate alongside it.
 *
 * Returns `{ filename, date }` — the date is kept so that fixing a typo does
 * not re-date the note or rename its file.
 */
async function findNoteForIssue(issueNumber) {
  const files = (await readdir(NOTES_DIR)).filter(
    (name) => name.endsWith('.mdx') && !name.startsWith('_')
  );

  for (const filename of files) {
    const text = await readFile(path.join(NOTES_DIR, filename), 'utf8');
    const front = /^---\n([\s\S]*?)\n---/.exec(text)?.[1];
    if (!front) continue;

    const issueMatch = /^issue:\s*(\d+)\s*$/m.exec(front);
    if (Number(issueMatch?.[1]) !== issueNumber) continue;

    return { filename, date: /^date:\s*(\S+)\s*$/m.exec(front)?.[1] };
  }

  return undefined;
}

/**
 * Pulls issue attachments into the repo so the published note does not depend
 * on GitHub's CDN staying reachable, and rewrites the URLs to the local copy.
 *
 * Anything we cannot fetch is left pointing at the original URL — a broken
 * image is better than a failed post.
 */
async function localiseImages(body, slug, { fetchImpl = fetch } = {}) {
  const urls = [
    ...new Set([...body.matchAll(/https?:\/\/[^\s)"'<>]+/g)].map((m) => m[0]).filter(isAttachmentUrl)),
  ];

  if (urls.length === 0) return { body, saved: [] };

  const outDir = path.join(IMAGE_DIR, slug);
  const saved = [];
  let result = body;

  for (const [i, url] of urls.entries()) {
    try {
      const response = await fetchImpl(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const type = response.headers.get('content-type') ?? '';
      const ext =
        { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }[
          type.split(';')[0].trim()
        ] ?? 'png';

      const name = `${i + 1}.${ext}`;
      const bytes = Buffer.from(await response.arrayBuffer());

      if (!dryRun) {
        await mkdir(outDir, { recursive: true });
        await writeFile(path.join(outDir, name), bytes);
      }

      result = result.split(url).join(`/blog/notes/${slug}/${name}`);
      saved.push(path.join(outDir, name));
    } catch (error) {
      console.warn(`warning: could not fetch attachment ${url} — ${error.message}`);
    }
  }

  return { body: result, saved };
}

/**
 * A pin level holds one slot. Claiming it from a new note releases whoever
 * held it, so posting from a phone can never leave the build over its limit.
 */
async function releasePin(level, keepFile) {
  if (!level) return [];

  const released = [];
  const files = (await readdir(NOTES_DIR)).filter(
    (name) => name.endsWith('.mdx') && !name.startsWith('_') && name !== keepFile
  );

  for (const name of files) {
    const file = path.join(NOTES_DIR, name);
    const text = await readFile(file, 'utf8');
    const stripped = text.replace(new RegExp(`^pin:\\s*${level}\\s*$\\n?`, 'm'), '');

    if (stripped !== text) {
      if (!dryRun) await writeFile(file, stripped);
      released.push(name);
    }
  }

  return released;
}

async function main() {
  const eventPath = arg('event') ?? process.env.GITHUB_EVENT_PATH;
  if (!eventPath) throw new Error('No issue payload: pass --event <file> or set GITHUB_EVENT_PATH');

  const issue = JSON.parse(await readFile(eventPath, 'utf8')).issue;
  if (!issue) throw new Error('Payload has no `issue`');

  const fields = parseIssueForm(issue.body);
  const noteBody = fields.Note?.trim();
  if (!noteBody) throw new Error('The "Note" field is empty — nothing to publish');

  const title = fields.Title?.trim() ?? '';
  const tags = parseTags(fields.Tags);
  const pin = parsePin(fields.Pin);

  // Editing an issue rewrites the note it already produced, in place. Its date
  // and filename are left alone — fixing a typo should not re-date a note or
  // move its URL.
  const existing = await findNoteForIssue(issue.number);
  const date = existing?.date ?? isoDate(issue.created_at);

  // The slug reads better off a title; otherwise take the opening words.
  const slug = slugify(title || noteBody.split('\n')[0].split(/\s+/).slice(0, 7).join(' '));
  const filename = existing?.filename ?? (await uniqueFilename(NOTES_DIR, `${date}-${slug}`));
  const stem = filename.replace(/\.mdx$/, '');

  const { body, saved } = await localiseImages(noteBody, stem, {});
  const released = await releasePin(pin, filename);

  const frontmatter = [
    '---',
    ...(title ? [`title: ${yamlString(title)}`] : []),
    `date: ${date}`,
    ...(tags.length ? [`tags: [${tags.map(yamlString).join(', ')}]`] : []),
    ...(pin ? [`pin: ${pin}`] : []),
    // The link back to the issue, so a later edit finds this file again.
    `issue: ${issue.number}`,
    '---',
  ];

  const file = path.join(NOTES_DIR, filename);
  const contents = `${frontmatter.join('\n')}\n\n${body}\n`;
  const mode = existing ? 'update' : 'create';

  if (dryRun) {
    console.error(`--- would ${mode} ${file} ---\n${contents}`);
  } else {
    await writeFile(file, contents);
  }

  if (released.length) console.error(`released \`pin: ${pin}\` from: ${released.join(', ')}`);
  if (saved.length) console.error(`saved attachments: ${saved.join(', ')}`);

  console.log(`path=${file}`);
  console.log(`slug=${stem}`);
  console.log(`mode=${mode}`);
}

// Only run when invoked directly, so the helpers above stay importable in tests.
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(`error: ${error.message}`);
    process.exit(1);
  });
}
