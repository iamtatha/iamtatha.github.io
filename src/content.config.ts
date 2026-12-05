import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { SITE_NAME } from './data/site';

const blog = defineCollection({
  // Files prefixed with `_` (e.g. `_template.mdx`) are skipped by the loader,
  // so the template post never becomes a route.
  loader: glob({ pattern: '**/[^_]*.mdx', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      /* --- the only three fields a post must set --- */
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),

      /* --- everything below is optional, with a sane default --- */
      tags: z.array(z.string()).default([]),
      /**
       * Holds this post at the top of the Blogs column with accented styling
       * and a "Pinned" badge. **One post at a time** — the limit is enforced
       * at build time in `src/lib/blog.ts`.
       */
      pinned: z.boolean().default(false),
      /** Overrides the word-count estimate, in minutes. Rarely needed. */
      readTime: z.number().optional(),
      author: z.string().default(SITE_NAME),
      cover: image().optional(),
      /** Hide the auto-generated table of contents on this post. */
      toc: z.boolean().default(true),
      draft: z.boolean().default(false),
    }),
});

/**
 * Short, undated-feeling statements — the microblog stream on the blog page.
 * A note is just a body: no title, no description, no summary. The only
 * required field is `date`, so posting one is two lines of frontmatter and a
 * sentence. Notes support everything a post does (math, `<Box>`, images),
 * since they run through the same MDX pipeline.
 */
const notes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.mdx', base: './src/content/notes' }),
  schema: z.object({
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    /** An optional lead-in line, for a note that is more announcement than aside. */
    title: z.string().optional(),
    /**
     * Holds the note at the top of the feed until the field is removed, and
     * surfaces it on the home page.
     *
     * `featured` is the one standout, notes-only, and gets the loudest
     * treatment. `pinned` is the quieter tier, and is also available to posts
     * (via their `pinned` flag). **One note each** — the limits are enforced
     * at build time in `src/lib/blog.ts`, so an extra pin fails the build
     * rather than silently diluting the first.
     */
    pin: z.enum(['featured', 'pinned']).optional(),
    /**
     * The GitHub issue this note was posted from, written by
     * `scripts/note-from-issue.mjs`. It is the link that lets editing that
     * issue later rewrite *this* file rather than add a second one. Absent on
     * notes written by hand.
     */
    issue: z.number().optional(),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      // Which block of the projects page this belongs in.
      group: z.enum(['research', 'coursework', 'earlier']).default('coursework'),
      // `period` is what's displayed ("Spring 2023"); `year` only sorts.
      period: z.string(),
      year: z.number(),
      // Attribution: an advisor for research work, a course code for coursework.
      advisor: z.string().optional(),
      course: z.string().optional(),
      tags: z.array(z.string()).default([]),
      thumbnail: image().optional(),
      links: z
        .object({
          repo: z.string().url().optional(),
          demo: z.string().url().optional(),
          paper: z.string().url().optional(),
          docs: z.string().url().optional(),
        })
        .default({}),
      featured: z.boolean().default(false),
      order: z.number().default(0),
    }),
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    // Talks and posters have no author list, so it defaults to empty.
    authors: z.array(z.string()).default([]),
    venue: z.string(),
    year: z.number(),
    /**
     * Which block of the research page this belongs in. Each kind gets its own
     * section, colour, and rail there, so the page can be scanned by type.
     */
    kind: z
      .enum(['journal', 'conference', 'chapter', 'preprint', 'talk', 'poster'])
      .default('journal'),
    status: z.enum(['published', 'preprint']).optional(),
    /**
     * Lifts this entry out of the list visually — a tinted panel, an accent
     * rail, and a "Selected" badge — without moving it out of chronological
     * order. Use it for the work you want a visitor to notice first. Any
     * number of entries may carry it, but the fewer the louder.
     */
    highlight: z.boolean().default(false),
    /** The "About" blurb shown inline on the research page. */
    about: z.string().optional(),
    links: z
      .object({
        paper: z.string().url().optional(),
        doi: z.string().url().optional(),
        researchgate: z.string().url().optional(),
        presentation: z.string().url().optional(),
        poster: z.string().url().optional(),
        code: z.string().url().optional(),
      })
      .default({}),
    order: z.number().default(0),
  }),
});

/**
 * The professional gallery — the mosaic at the top of /gallery/.
 *
 * There is no size or shape field, on purpose. The mosaic is laid out in CSS
 * columns and every photo keeps its own aspect ratio, so the stagger comes
 * from the photographs themselves and a new one needs no layout decision.
 *
 * An earlier version had each entry claim a footprint on a fixed row grid.
 * It looked good at full width but could not avoid holes: spans of different
 * row heights sitting side by side leave dead cells, which is unavoidable once
 * the grid narrows to two columns on a phone or a filter removes tiles.
 */
const gallery = defineCollection({
  loader: file('./src/content/gallery/data.yaml'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      caption: z.string(),
      /** Drives the filter row; `other` is labelled "Elsewhere". */
      category: z.enum(['iit', 'research', 'honours', 'other']),
      image: image(),
      /**
       * When the photo was taken, to the month: `YYYY-MM`. The mosaic runs
       * newest first, and a photo with no date sorts to the back — so leaving
       * this off is a way of saying "I don't know when", not a free pass.
       *
       * Month precision on purpose: these are events remembered by month, and
       * a `YYYY-MM-DD` field invites inventing a day that nobody knows.
       */
      date: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, e.g. 2024-08')
        .optional(),
      /** The second line of the hover overlay — a place, a detail. */
      note: z.string().optional(),
      /** Tie-breaker only, for photos sharing a month or both undated. */
      order: z.number().default(0),
    }),
});

/**
 * Travel dispatches — the more personal gallery, shown first on /gallery/.
 *
 * Each entry renders as a card: photo on the front, a written note and a
 * stamp below. `clip` turns one into a video dispatch and accepts either a
 * file served from `public/` (`/travel/clips/goa.mp4`) or a YouTube/Vimeo
 * share link; `image` is the still shown on the card either way.
 */
const travel = defineCollection({
  loader: file('./src/content/travel/data.yaml'),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      /** The big line on the card — just the place. */
      place: z.string(),
      /** The smaller line under it: state, country, or whatever locates it. */
      region: z.string().optional(),
      /** Free text, so "June 2024" and "Monsoon, 2023" are both fine. */
      date: z.string().optional(),
      /** The handwritten-feeling message on the card. Keep it short. */
      note: z.string().optional(),
      image: image(),
      /** A local path under `public/`, or a YouTube/Vimeo link. */
      clip: z.string().optional(),
      /** Letters for the stamp. Defaults to the first three of `place`. */
      stamp: z.string().optional(),
      order: z.number().default(0),
    }),
});

const testimonials = defineCollection({
  loader: file('./src/content/testimonials/data.yaml'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    quote: z.string(),
    role: z.string().optional(),
    link: z.string().url().optional(),
    // The file loader hands entries back sorted by id, so display order is explicit.
    order: z.number().default(0),
  }),
});

export const collections = { blog, notes, projects, research, gallery, travel, testimonials };
