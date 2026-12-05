# Personal website

Built with [Astro](https://astro.build) + MDX, deployed to GitHub Pages.

## Requirements

Astro 7 requires Node ≥ 22.23.4. If `node -v` shows something older (check with
`nvm list`), point at a newer install for every command below, e.g. on macOS with
Homebrew's Node:

```sh
PATH="/opt/homebrew/opt/node/bin:$PATH" npm run dev
```

## Commands

| Command           | Action                                        |
| :----------------- | :--------------------------------------------- |
| `npm install`       | Install dependencies                           |
| `npm run dev`       | Start the local dev server at `localhost:4321` |
| `npm run build`     | Build the production site to `./dist/`         |
| `npm run preview`   | Preview the production build locally           |
| `npx astro check`   | Type-check the project                         |

## Before you go live

1. **Create the GitHub repo named exactly `<your-username>.github.io`.** This is what
   makes GitHub Pages serve it at the domain root (no subpath) — every internal link
   in this project assumes root deployment. Push this project to it, on the `main`
   branch.
2. In the repo's **Settings → Pages**, set the source to **GitHub Actions**. The
   workflow in [.github/workflows/deploy.yml](.github/workflows/deploy.yml) builds and
   deploys on every push to `main`.
3. Update `SITE_URL` in [astro.config.mjs](astro.config.mjs) to your real
   `https://<your-username>.github.io` URL (used for the sitemap and SEO
   canonical/OG tags).
4. Update the placeholder name, bio, and social links in
   [src/pages/index.astro](src/pages/index.astro),
   [src/components/Footer.astro](src/components/Footer.astro), and
   [src/components/Header.astro](src/components/Header.astro) (the `brand` link text).
5. Replace the placeholder SVGs with real photos — see "Replacing placeholder images"
   below.

> If you'd rather deploy as a project page (`<username>.github.io/<repo-name>`)
> instead of the root domain, you'll need to set `base: '/<repo-name>'` in
> `astro.config.mjs` **and** prefix every hardcoded internal link/asset path in the
> components and pages with that base — Astro does not rewrite literal hrefs for you.
> The root-domain setup above avoids that entirely, which is why it's the default here.

## Adding content

Content lives in `src/content/`, validated by schemas in
[src/content.config.ts](src/content.config.ts).

- **Blog post** (`src/content/blog/*.mdx`): copy `_template.mdx` and write.
  Markdown, LaTeX, callout boxes, captioned figures, text-beside-image rows, and
  video embeds are all available with no imports. **See
  [WRITING-POSTS.md](WRITING-POSTS.md)** for the full reference, or run the dev
  server and open `/blog/formatting-cheatsheet/` to see every feature rendered.
- **Note** (`src/content/notes/*.mdx`): a short statement — announcement,
  passing thought, link. No title or description needed, just `date:` and the
  text. Notes get their own **Notes** feed panel in the left column of the blog
  page, separate from the post list, and support everything a post does. A note
  can be pinned (`pin: featured` or `pin: pinned`), which also surfaces it on
  the home page — see [WRITING-POSTS.md](WRITING-POSTS.md#pinning).
- **Project** (`src/content/projects/*.mdx`): card data (`title`, `description`,
  `tags`, `thumbnail`, `links.repo`/`links.demo`) plus an optional MDX body for a full
  write-up.
- **Research entry** (`src/content/research/*.mdx`): `title`, `authors`, `venue`,
  `year`, `links`, with an MDX body for the (LaTeX-capable) abstract.
  - `kind` picks the section and the colour of the venue chip: `journal`,
    `conference`, `chapter`, and `preprint` all land in one chronological
    **Publications** list; `talk` and `poster` get their own sections.
  - **`highlight: true`** lifts an entry out of the list — tinted panel, accent
    border, a starred *Selected* badge — while leaving it in date order. Add it
    to any entry you want noticed first; the fewer carry it, the louder it is.
- **Travel dispatch** (the first gallery on `/gallery/`): put the image under
  `src/content/travel/images/` and add an entry to
  `src/content/travel/data.yaml` (`place`, plus optional `region`, `date`,
  `note`, `stamp`, `order`). Add `clip` to make it a video dispatch — either a
  file you drop in `public/travel/clips/` (`clip: /travel/clips/goa.mp4`) or a
  YouTube/Vimeo share link; `image` stays the still shown on the card, and the
  clip opens in the lightbox. The three entries in there now are placeholders.
- **Gallery photo** (the mosaic in "The record", below the dispatches): put the
  image under `src/content/gallery/images/` and add an entry to
  `src/content/gallery/data.yaml` — `id`, `caption`, `image`, a `category` of
  `iit`/`research`/`honours`/`other`, a `date`, and an optional `note`.
  - `date` is `YYYY-MM`. The mosaic runs **newest first** and a photo with no
    date sorts to the back, so leaving it off parks the photo at the end rather
    than dating it wrongly. `order` is only a tie-breaker, between photos
    sharing a month or both undated.
  - There is no size or shape to choose: the mosaic is laid out in CSS columns
    and each photo keeps its own aspect ratio, so the stagger comes from the
    photographs themselves.
- **Testimonial**: add an entry to `src/content/testimonials/data.yaml`.
- **Academics timeline**: edit the plain array in
  [src/data/academics.ts](src/data/academics.ts) — no MDX needed since it's just
  structured dates/institutions.

## Replacing placeholder images

Every image currently on the site is a labelled placeholder SVG (so every page
renders real content out of the box). Replace them with real photos of the same name
— or any filename, updating the reference — in:

- `src/assets/profile.png` — home page portrait (already a real photo)
- `src/content/blog/sample-cover.svg` — sample blog cover
- `public/blog/sample-figure.svg` — sample in-post figure
- `src/content/projects/sample-project-thumb.svg` — sample project thumbnail
- `src/content/travel/images/dispatch-*.svg` — travel dispatch photos
- `public/travel/clips/sample-clip.mp4` — sample travel clip

The gallery mosaic under `src/content/gallery/images/` is already real photos.

## Design system

Colors, fonts, and spacing tokens are CSS custom properties in
[src/styles/global.css](src/styles/global.css) (light/dark palettes under
`:root[data-theme='light']` / `[data-theme='dark']`). Long-form prose styling (blog
and research detail pages) is in [src/styles/prose.css](src/styles/prose.css).

The blog's authoring components live in [src/components/blog/](src/components/blog/)
and are wired into every post by
[src/components/blog/components.ts](src/components/blog/components.ts) — adding a
key to that map makes a new component available in all posts without an import.
