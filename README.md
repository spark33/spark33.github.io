# seanpark.page

Sean Park's portfolio: a home page, one case study, essays, and an about page, in English and Korean, and a resume in English.
Built with [Astro](https://astro.build) as static HTML. The build needs three packages: Astro, its Markdown processor, and an HTML parser for the library; the others in `package.json` are for checks and tests. The behaviour is a few hundred lines of TypeScript.

Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`). Pull requests are type-checked, built and tested (`tests.yml`).

With Node 24 (`engines` in `package.json`; both workflows read it from there):

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # writes dist/
npm test         # types and design tokens, a few seconds
```

## Where things are

| Path | What's in it |
| --- | --- |
| `DESIGN.md` | The design rules, why each one is there, and what was tried and cut. Read it before changing how something looks |
| `src/content/writing/`, `writing-ko/` | The essays, in Markdown. The frontmatter is checked in `src/content.config.ts` |
| `src/data/site.ts`, `resume.ts` | The facts: jobs, links, the case study's copy, both versions of the resume |
| `src/i18n.ts` | The rest of the site's words, in both languages |
| `src/components/` | The picture viewer, the rows of pieces, and the live demos inside pieces |
| `src/views/` | One template per kind of page. `src/pages/` and `src/pages/ko/` only pass the language in |
| `src/layouts/Base.astro` | The frame: head, preview gate, nav, footer |
| `src/scripts/site.ts` | Page swaps, tonight's moon, copy buttons, switching language without losing your place |
| `src/scripts/hand.ts` | The hand-drawn circles, strikes and arrows, the picture viewer, the whiteboard |
| `src/lib/` | Build-time code: figures, margin notes, the data-model drawing, SEO, `llms.txt`, the launch check |
| `src/library/` | [The library](https://seanpark.page/library/): every part of the site on one page, cut out of the real pages at build time. A new component gets a line in `parts.ts` |
| `src/annotate/` | The new hand-drawn annotations: what there is and when to use it is in `variants.ts`. Only the library uses them for now |
| `skills/ui-redesign-variants/` | The agent skill from [the redesign essay](https://seanpark.page/work/redesign-skill/): `npx skills add spark33/spark33.github.io --skill ui-redesign-variants` |
| `src/pages/lab/` | Workbench pages from the first design, kept to compare against. Not linked from the site |

## Styles

Three stylesheets, in this order (`src/layouts/Base.astro`):

1. `v2.css`: the design system and the site shell. It's assembled from the design system's own files, so it isn't edited by hand
2. `site.css`: what this site adds, in ten numbered parts: page layouts, a piece and its margin notes, each figure, the live demos, the picture viewer
3. `print.css`: the same pages on paper

`resume.css` stands alone, because the resume also prints to a one-page PDF. `lab.css` loads only on `/lab/`, `library.css` and `annotate.css` only on `/library/`.

## Tests

- `npm test`: `astro check` in strict mode, then `tests/tokens.mjs`: no font size outside the type scale anywhere, and no line height, spacing or radius outside it in the stylesheets written by hand
- `npm run test:e2e`: the built site in Chrome, in both languages, from phone to desktop: overflow, layout shift, page swaps, keyboard and touch, reduced motion, the
  picture viewer, share cards, and whether each figure still says what its essay says. One file per group in `tests/e2e/`; `tests/e2e.mjs` lists the groups and runs them, and
  `tests/helpers.mjs` has what they share
- `scripts/resume-pdf.sh`: each resume prints to one page with text that can be selected. The e2e run and the deploy both do this

The e2e run needs Ubuntu with Chrome and a few packages; it says which if they're missing. `tests/run.sh` builds the site with a throwaway preview key and leaves logs and screenshots in `test-results/`.
All of it takes about 35 minutes; `PART=layout,nav npm run test:e2e` runs only those groups, and pull requests run the seven in `tests.yml`.

## The preview gate

On the built site, `UNDER_CONSTRUCTION` in `src/data/site.ts` sends every visitor to `/under-construction/`, except on the resume, `/resume/` and `/resume/pm/`, which open for
anyone with the link. Open a page once with `?preview=<key>` and the browser remembers it; `?preview=off` forgets. Only the key's SHA-256 is in the repo.
It's a curtain, not a lock: the built HTML is public.

To publish, set `UNDER_CONSTRUCTION = false`. The build fails if a placeholder or an empty figure is still on the site, or a listed piece has no `published` date (`src/lib/launch.ts`).
A live build leaves out the workbench (`/lab/`, `/v6-preview/`: `src/lib/workbench.mjs`) and the pieces with no body yet.

## Search and AI answers

- `src/lib/seo.ts` decides what's indexable and writes the JSON-LD. The facts about Sean are in `PERSON` in `src/data/site.ts`.
- `src/lib/llms.ts` writes `/llms.txt`, `/llms-full.txt` and `/work/<slug>.md`, the site as plain text.
- A piece isn't published until its frontmatter has `published: YYYY-MM-DD`: it's listed on the site, but noindex and left out of the sitemap, the feed and `llms.txt`.
- The case study's picture of Baze's model picker is recaptured from baze.co by `node scripts/picker.mjs`. Run it when the models in it look old, update the month in the
  caption, translate it for the English page (`node scripts/translate-shots.mjs case-picker`), then remake the share cards.
- Share cards come from one template, `scripts/og-card.html`, filled in by `node scripts/og.mjs`. Rerun it when a title, a dek or a figure a card
  shows changes; the e2e suite fails when a card is missing or out of date. Only pictures with nothing private go on a card.
  Four pieces show the same marked-up screen there as on the home: `card` in `src/data/noted.ts`.
