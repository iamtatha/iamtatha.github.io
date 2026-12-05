import type { CollectionEntry } from 'astro:content';

const WORDS_PER_MINUTE = 200;

/**
 * Estimates reading time from a post's raw MDX body so no post has to declare
 * it by hand. Code fences, math, JSX tags, and link targets are stripped first
 * — they inflate the count without being read as prose.
 */
export function readingTime(body: string | undefined): number {
  if (!body) return 1;

  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]*\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, '] ')
    .replace(/[#>*_`~|-]/g, ' ');

  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** "Sep 06, 2025" — matches the date style used across the site's listings. */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  });
}

/** "2025-09" — the value the index page's date filter matches on. */
export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** "Sep 2025" — the label shown on the index page's date filter. */
export function monthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' });
}

/**
 * Drafts are dropped in production but kept while running `astro dev`, so a
 * work-in-progress is previewable without flipping the flag.
 */
function published<T extends { data: { draft: boolean } }>(entries: T[]): T[] {
  return entries.filter((entry) => import.meta.env.DEV || !entry.data.draft);
}

/**
 * Pin tiers. `featured` is the single standout and is **notes only**;
 * `pinned` is the quieter tier and is available to notes *and* posts.
 *
 * One of each, deliberately: a pin that everything has says nothing.
 */
export type PinLevel = 'featured' | 'pinned';

export const PIN_LIMITS: Record<PinLevel, number> = { featured: 1, pinned: 1 };

/** The most a post may claim — posts have the `pinned` tier only. */
export const MAX_PINNED_POSTS = PIN_LIMITS.pinned;

/**
 * Over-pinning fails the build rather than quietly picking a winner: if two
 * entries both claim to be the single most important thing, that is a mistake
 * in the content and worth hearing about immediately.
 */
function assertLimit(ids: string[], label: string, limit: number, where: string) {
  if (ids.length > limit) {
    throw new Error(
      `Too many entries with ${label} — the limit is ${limit}, found ${ids.length}: ` +
        `${ids.join(', ')}. Remove or downgrade one in ${where}.`
    );
  }
}

/** Published posts, newest first, with the pinned one hoisted to the top. */
export function sortedPosts(entries: CollectionEntry<'blog'>[]) {
  const live = published(entries);

  assertLimit(
    live.filter((post) => post.data.pinned).map((post) => post.id),
    '`pinned: true`',
    MAX_PINNED_POSTS,
    'src/content/blog/'
  );

  return live.sort((a, b) => {
    if (a.data.pinned !== b.data.pinned) return a.data.pinned ? -1 : 1;
    return b.data.date.valueOf() - a.data.date.valueOf();
  });
}

/** Sort weight: featured first, then pinned, then everything else. */
function pinRank(pin: PinLevel | undefined): number {
  if (pin === 'featured') return 0;
  if (pin === 'pinned') return 1;
  return 2;
}

/**
 * Published notes: featured first, then pinned, then the rest newest-first.
 * A pinned note stays at the top until the field is removed.
 */
export function sortedNotes(entries: CollectionEntry<'notes'>[]) {
  const live = published(entries);

  for (const level of Object.keys(PIN_LIMITS) as PinLevel[]) {
    assertLimit(
      live.filter((note) => note.data.pin === level).map((note) => note.id),
      `\`pin: ${level}\``,
      PIN_LIMITS[level],
      'src/content/notes/'
    );
  }

  return live.sort(
    (a, b) =>
      pinRank(a.data.pin) - pinRank(b.data.pin) ||
      b.data.date.valueOf() - a.data.date.valueOf()
  );
}

/** Just the featured/pinned notes, in pin order — what the home page surfaces. */
export function pinnedNotes(entries: CollectionEntry<'notes'>[]) {
  return sortedNotes(entries).filter((note) => note.data.pin);
}
