# Writing for the blog

There are two things you can publish, and they share one page:

- **Posts** — `src/content/blog/*.mdx`. Long-form, with their own page.
- **Notes** — `src/content/notes/*.mdx`. Short statements, shown in full on the
  blog page. [Jump to notes](#posting-a-note).

Everything below works in both. **No imports** — the components are injected
automatically.

## Start a post

Copy [`src/content/blog/_template.mdx`](src/content/blog/_template.mdx) to a new
name. The filename becomes the URL:

```
src/content/blog/can-llms-remember.mdx   ->   /blog/can-llms-remember/
```

Three frontmatter fields are required, the rest are optional:

```yaml
---
title: 'Can LLMs truly remember?'
description: 'Shown on the blog index and in link previews.'
date: 2025-09-06
---
```

| Field | Default | What it does |
| --- | --- | --- |
| `title` | — | Post heading and `<title>` |
| `description` | — | Teaser on the index, and the meta description |
| `date` | — | Sorts the index, and shows in the byline |
| `tags` | `[]` | e.g. `['AI', 'NLP']`. Builds the index's tag filter |
| `pinned` | `false` | Holds this post at the top of Blogs, with a badge. **One post only** |
| `cover` | — | Path to an image beside the post, e.g. `'./cover.png'` |
| `author` | your name | Byline override |
| `readTime` | auto | Minutes; only set it to override the word-count estimate |
| `toc` | `true` | Set `false` to hide the contents sidebar on this post |
| `draft` | `false` | Visible in `npm run dev`, excluded from the built site |

## Posting a note

A note is for a statement that doesn't warrant a post — an announcement, a
half-formed thought, a thing you read. It has **no title and no description**:
the body *is* the note.

Notes don't mix in with the posts. On a wide screen the blog page is two
columns: a **Notes** feed on the left, and **Blogs** on the right. The feed is
its own bordered panel, headed by a note count, which scrolls inside itself and
stays put while the posts scroll past. Each note is an independent row in it.

On a phone the two columns stack with **notes on top**, and the page gains an
**All / Notes / Blogs** switch to show one or the other. That switch is the
only phone-specific thing — side by side, the columns speak for themselves.

A note longer than ~380 characters arrives **collapsed to a preview** with a
"Show more" link, at every width. On a phone that stops one note pushing the
rest of the page out of reach; in the desktop panel it keeps several notes in
view instead of one filling the frame.

### From your phone (no files)

Open a **📝 New note** issue on the repo — in the GitHub mobile app:
**Issues → New issue → New note**. Type the note, submit, done. A workflow
writes the file, commits it, closes the issue with a link, and redeploys. About
two minutes end to end.

- Markdown works, including `==highlight==`, `$math$`, and `<Box>`.
- **Photos**: drop them into the Note field. They're downloaded into
  `public/blog/notes/<slug>/` and the URLs rewritten, so the published note
  doesn't depend on GitHub's CDN.
- **To change a note, edit the same issue.** It gets rewritten in place — the
  date, filename, and URL stay put, so fixing a typo does not re-date it. The
  link is an `issue:` field the script writes into the note's frontmatter.
- `Title`, `Tags`, and `Pin` are optional fields on the form.
- The note is dated when you opened the issue, not when the workflow ran.
- Only **you** can do this — the workflow checks the issue author is the repo
  owner, so an issue from anyone else is ignored.
- If something goes wrong it comments on the issue with a link to the log;
  edit the issue to retry.

The moving parts are [the form](.github/ISSUE_TEMPLATE/note.yml),
[the script](scripts/note-from-issue.mjs), and
[the workflow](.github/workflows/note-from-issue.yml). To try the script
without GitHub:

```sh
node scripts/note-from-issue.mjs --event some-issue-payload.json --dry-run
```

### From your editor

Copy [`src/content/notes/_template.mdx`](src/content/notes/_template.mdx). The
whole of a note can be this:

```mdx
---
date: 2026-12-04
---

Spent the afternoon reading about speculative decoding. The trick is almost
embarrassingly simple once you see it.
```

| Field | Default | What it does |
| --- | --- | --- |
| `date` | — | The only required field |
| `tags` | `[]` | Shown on the note (the page's filters apply to posts only) |
| `title` | — | Optional lead-in line, for a note that needs a heading |
| `pin` | — | `featured` or `pinned` — see [Pinning](#pinning) |
| `issue` | — | Written automatically when posted from a phone; don't set it by hand |
| `draft` | `false` | Visible in `npm run dev`, excluded from the built site |

Notes take the full feature set below — math, `<Box>`, `<Figure>`,
`==highlights==`, lists. They stretch to whatever length you write, so a note
can be one line or several paragraphs; once it wants a title *and* a contents
list, it has become a post. Bear in mind the feed column is narrow, so a note
with a wide figure or a long equation reads better as a post — and that a long
one arrives collapsed.

The collapse threshold is `COLLAPSE_OVER_CHARS` in
[`NoteItem.astro`](src/components/blog/NoteItem.astro). It counts characters of
raw MDX, so a *short* note carrying a *tall* image won't be collapsed; lower
the number if that bites.

Every note gets a permalink from its date (`/blog/#note-<filename>`), so you
can link someone straight to one.

## Pinning

Pinned entries sit at the top of their column until the field is removed. There
are deliberately very few slots — a pin that everything has says nothing.

| Put this in frontmatter | Where | How many | Looks like |
| --- | --- | --- | --- |
| `pin: featured` | notes only | **1** | Tinted row, thick accent edge, filled **Featured** badge |
| `pin: pinned` | notes | **1** | Outline **Pinned** badge, thin edge |
| `pinned: true` | posts | **1** | Tinted card, outline **Pinned** badge |

`featured` is the one standout and is reserved for notes. `pinned` is the
quieter tier, and both a note and a post can hold one at the same time.

Pinning from the phone form **releases** whoever held that slot before, rather
than erroring — posting on the move should never leave you with a broken
build to fix later.

**Pinned and featured notes also appear on the home page**, in a `Pinned`
section right below the hero — a pin is meant to be the thing a visitor can't
miss, and the home page is where most of them land.

Over-pinning **fails the build** rather than silently picking a winner:

```
Too many entries with `pin: featured` — the limit is 1, found 2: note-a, note-b.
Remove or downgrade one in src/content/notes/.
```

Pinning changes *where* an entry sits, not how much room it gets — a long
pinned or featured note is still collapsed to a preview with a "Show more"
link. The limits live in `PIN_LIMITS` in
[`src/lib/blog.ts`](src/lib/blog.ts) if you ever want more slots.

## Things you get without doing anything

Reading time, the contents sidebar (from your `##` headings, once there are
three or more), `#` permalinks on headings, previous/next links, note
permalinks, the blog page's tag and month filters, the sitemap, and social
preview tags.

## Prose

Plain markdown. `**bold**`, `*italics*`, `` `code` ``, `~~strikethrough~~`,
`[links](url)`, `> blockquotes`, `-` and `1.` lists, `|` tables, `[^1]`
footnotes, and `---` for a rule. Raw HTML is allowed too, e.g. `<kbd>Ctrl</kbd>`.

Highlighted text — the marker-pen effect — is `==like this==`.

## Math

Inline between single dollars, display between double:

```md
Attention costs about $O(n^2 d)$ to compute.

$$
c_i = \sum_{j=1}^{T_x} \alpha_{ij} h_j
$$
```

That is all you need for most equations. Use `<Formula>` when you want a label,
a box, or an equation number — the LaTeX goes in the `tex` attribute verbatim:

```mdx
<Formula tex="\alpha_{ij} = \frac{\exp(e_{ij})}{\sum_k \exp(e_{ik})}"
         label="Alignment weights" number="1" boxed />
```

Math is rendered at build time, so posts ship no math JavaScript.

## Boxes

`<Box>` is the callout. Anything can go inside — prose, lists, images, math,
other components.

```mdx
<Box type="insight" title="Key insight">
Transformers read the whole sequence at once instead of one token at a time.
</Box>
```

`type` is one of `note` (default), `insight` 💡, `question` 🤔, `tip` ✅,
`warning` ⚠️, or `reading` 🔗. Pass `icon="🧪"` to override the icon, `icon=""`
for none, and leave `title` off for a plain tinted aside.

## Images

**Put image files in `public/blog/`** and reference them with a leading
`/blog/`. The simplest form is plain markdown, where the quoted title becomes
the caption:

```md
![Alt text for screen readers](/blog/attention/fig4.png 'Figure 4 — alignment matrix')
```

Leave the quoted part off for a centred image with no caption.

Use `<Figure>` when you need to control the width:

```mdx
<Figure src="attention/fig4.png" caption="Figure 4" width="narrow" />
<Figure src="wide-chart.png" width="bleed" />
```

`width` takes `narrow` (55%), `default` (80%), `wide` (100%), `bleed` (breaks
out past the text column), or any CSS length like `420px`. A bare `src` is
resolved against `public/blog/`, so `"attention/fig4.png"` and
`"/blog/attention/fig4.png"` mean the same thing.

Images stored *beside* the post (e.g. `./fig4.png`) work too, and get optimised
and resized by Astro — but only through markdown `![]()` syntax or the
frontmatter `cover` field.

## Text beside an image

```mdx
<Row image="attention/fig4.png" caption="Figure 4" imageWidth="300px">

The context vector is a weighted sum of the encoder hidden states:

$$
c_i = \sum_j \alpha_{ij} h_j
$$

So the context stays alive instead of being squashed into one vector.

</Row>
```

The blank lines inside the tag matter — MDX needs them to treat the contents as
markdown. Pass `side="left"` to flip the image to the other side. On a phone the
columns stack.

## Code and video

````md
```python
def attention(q, k, v):
    return softmax(q @ k.T / math.sqrt(q.shape[-1])) @ v
```
````

```mdx
<Video url="https://www.youtube.com/watch?v=rBCqOTEfxvg" caption="Optional caption" />
```

Paste any normal YouTube or Vimeo link; the embed URL is worked out for you.

## Real examples

The two posts carried over from the old site show the components in anger:

- [`birth-of-attention.mdx`](src/content/blog/birth-of-attention.mdx) — `<Row>`
  with equations beside a figure, `<Figure width="bleed">` for wide paper
  excerpts, a `<Box>` holding an image
- [`can-llms-truly-remember.mdx`](src/content/blog/can-llms-truly-remember.mdx)
  — display math, two question callouts, a bold-labelled list
- [`notes/new-blog-beginning.mdx`](src/content/notes/new-blog-beginning.mdx) —
  a note with an optional `title`
- [`notes/example-longer-note.mdx`](src/content/notes/example-longer-note.mdx)
  — a `draft: true` demo of a multi-paragraph note with math and a box

## A live reference

`src/content/blog/formatting-cheatsheet.mdx` uses every feature above. It is
marked `draft: true`, so it never publishes, and it is **gitignored**, so it is
local to whichever machine it was written on — a fresh clone will not have it.
Where it does exist, run `npm run dev` and open
<http://localhost:4321/blog/formatting-cheatsheet/> to see each feature
rendered next to the markup that made it.

## Where things live

| Path | What |
| --- | --- |
| `src/content/blog/*.mdx` | Your posts |
| `src/content/notes/*.mdx` | Your notes |
| `.github/ISSUE_TEMPLATE/note.yml` | The post-from-phone form |
| `scripts/note-from-issue.mjs` | Turns that issue into a note file |
| `.github/workflows/note-from-issue.yml` | Runs it, commits, deploys |
| `public/blog/` | Post and note images |
| `src/components/blog/` | `Box`, `Figure`, `Row`, `Formula`, `Video` |
| `src/components/blog/components.ts` | The map that makes them import-free |
| `src/components/blog/NoteItem.astro` | One standalone note card |
| `src/layouts/BlogPostLayout.astro` | Post page: byline, contents, prev/next |
| `src/pages/blog/index.astro` | The blog page: merged stream and filters |
| `src/styles/prose.css` | Body-text styling for posts |
| `src/lib/blog.ts` | Reading time, date formatting, sort order |
| `src/plugins/remark-highlight.mjs` | Turns `==text==` into `<mark>` |
