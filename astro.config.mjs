// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkHighlight from './src/plugins/remark-highlight.mjs';
import remarkUnwrapImages from './src/plugins/remark-unwrap-images.mjs';

// TODO: replace with your real GitHub Pages URL once the repo exists —
// e.g. 'https://yourhandle.github.io' for the <username>.github.io repo
// (serves at the domain root, no `base` needed — all links in this project
// assume root deployment). If you deploy as a project page under a
// subpath instead, you'll need to set `base` AND prefix every internal
// link/asset path with it, since Astro does not rewrite hardcoded hrefs.
const SITE_URL = 'https://example.github.io';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  // The Experience page was previously served at /academics/ and briefly at
  // /resume/. On a static build each of these emits a small HTML page that
  // redirects, so old links and open tabs keep working.
  redirects: {
    '/academics': '/experience/',
    '/academics/': '/experience/',
    '/resume': '/experience/',
    '/resume/': '/experience/',
  },
  integrations: [
    mdx(),
    // Redirect stubs are not content, so keep them out of the sitemap.
    sitemap({
      filter: (page) => !/\/(academics|resume)\/?$/.test(new URL(page).pathname),
    }),
  ],
  markdown: {
    // The MDX integration inherits this processor, so .mdx posts get the same
    // pipeline: $inline$ / $$block$$ LaTeX is rendered to HTML at build time
    // (no client-side math script), ==text== becomes <mark>, and a lone image
    // is freed from its wrapping <p> so it can render as a <figure>.
    //
    // remarkMath runs first on purpose: once it has turned `$...$` into math
    // nodes, remarkHighlight can no longer see inside them, so a `==` in an
    // equation is left alone.
    processor: unified({
      remarkPlugins: [remarkMath, remarkHighlight, remarkUnwrapImages],
      rehypePlugins: [[rehypeKatex, { throwOnError: false, strict: false }]],
    }),
  },
});
