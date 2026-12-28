// @ts-check
import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import sidenotes from './src/lib/sidenotes.mjs';
import todo from './src/lib/todo.mjs';
import noWorkbench from './src/lib/workbench.mjs';

// This is the USER site — repo `spark33/spark33.github.io` — served at the root
// domain https://seanpark.page/ (custom domain; public/CNAME), so there is NO `base`. Internal links use
// import.meta.env.BASE_URL ('/'), so they're correct either way.
//
// Under construction: every page is behind a preview gate (src/data/site.ts,
// UNDER_CONSTRUCTION + PREVIEW_HASH; the check runs in src/layouts/Base.astro).
// To go live, set UNDER_CONSTRUCTION = false.
export default defineConfig({
  site: 'https://seanpark.page',
  integrations: [noWorkbench()],
  // keep the space between two inline elements that sit on separate lines; Astro 7 drops it by default, as JSX does
  compressHTML: true,
  vite: {
    build: {
      // the oldest browsers with subgrid and :has(), which the layout needs. The default writes media queries as (width >= 48em), which Safari before 16.4 can't read
      cssTarget: ['chrome117', 'firefox121', 'safari16'],
      // the pages' stylesheet would be called Base, after the layout that imports it
      rolldownOptions: {
        output: {
          assetFileNames: ({ names }) => (names.includes('Base.css') ? '_astro/site.[hash].css' : '_astro/[name].[hash][extname]'),
        },
      },
    },
  },
  // writing: footnotes become margin notes, outside links open in a new tab; "[Sean: …]" paragraphs show as to-dos
  markdown: { processor: unified({ rehypePlugins: [sidenotes, todo] }), shikiConfig: { themes: { light: 'min-light', dark: 'min-dark' } } },
});
