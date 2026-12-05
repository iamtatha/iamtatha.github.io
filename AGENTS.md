## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Astro 7 needs Node ≥ 22.23.4. `nvm`'s default here is older, so prefix commands with
`PATH="/opt/homebrew/bin:$PATH"` if `node -v` is below that.

## Blog posts and notes

Read [WRITING-POSTS.md](WRITING-POSTS.md) before adding or editing either. Posts are
MDX in `src/content/blog/` (long-form, own page); notes are MDX in
`src/content/notes/` (short, title-less, shown in full in the blog page's right-hand
Notes feed — the page is two columns and the two kinds never interleave). Both run
through the same pipeline, and `Box`, `Figure`, `Row`, `Formula`, and `Video` are
available in both **without import statements** — they come from the map in
`src/components/blog/components.ts`, which is passed to `<Content components={...} />`.
Do not add import lines to frontmatter.

Notes can also be posted by opening a "📝 New note" issue: the workflow in
`.github/workflows/note-from-issue.yml` runs `scripts/note-from-issue.mjs`, which
writes the file, commits, and dispatches a deploy. If you change the note frontmatter
schema, update that script too — it generates frontmatter by hand.

When hiding elements from JS with `el.hidden = true`, remember `global.css` asserts
`[hidden] { display: none !important }` — don't remove it, or any component that sets
its own `display` will out-rank the attribute and stay visible.

## Gotcha: content schema changes need a dev-server restart

After editing a collection's schema in `src/content.config.ts` (or bulk-editing
frontmatter to match), the running dev server can keep serving entries from
`.astro/data-store.json`. Entries that no longer validate are dropped **silently** —
the collection just comes back short or empty, and a whole section of the page
disappears with no error. Fix:

```
astro dev stop && rm -f .astro/data-store.json && astro dev --background
```

A fresh `astro build` is not affected.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
