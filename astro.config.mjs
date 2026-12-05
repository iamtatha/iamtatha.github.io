// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkHighlight from './src/plugins/remark-highlight.mjs';
import remarkUnwrapImages from './src/plugins/remark-unwrap-images.mjs';

// Served from the iamtatha.github.io repo, so this sits at the domain root and
// needs no `base`. Feeds the sitemap, the RSS feed, and the canonical/OG tags.
// If this ever moves to a project page under a subpath, `base` must be set AND
// every hardcoded internal link prefixed — Astro does not rewrite them.
const SITE_URL = 'https://iamtatha.github.io';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  // Each entry emits a small HTML page that redirects, so old links keep
  // working. Two groups:
  //   - the previous site's flat .html URLs, which were live at this domain
  //     and may be linked from LinkedIn, papers, YouTube descriptions, etc.
  //     Note academics.html lands on /experience/, since that page was renamed.
  //   - /academics/ and /resume/, this site's own earlier names for it.
  // This site's own earlier names for the Experience page. Only the
  // trailing-slash form: declaring both '/academics' and '/academics/' is a
  // route collision (a hard error in a future Astro), and GitHub Pages
  // resolves the slashless form to the directory itself.
  //
  // The *previous* site's flat `.html` URLs are NOT handled here — Astro's
  // default build format turns every route into a directory, so '/projects.html'
  // would emit dist/projects.html/index.html, which Pages will not serve for a
  // request to /projects.html. Those live as real files in public/ instead.
  redirects: {
    '/academics/': '/experience/',
    '/resume/': '/experience/',
  },
  integrations: [
    mdx(),
    // Redirect stubs are not content, so keep them out of the sitemap.
    sitemap({
      filter: (page) =>
        !/(\.html$|\/(academics|resume)\/?$)/.test(new URL(page).pathname),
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
