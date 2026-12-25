# seanpark.page

Sean Park's portfolio: a home page, one case study, essays, an about page and a resume, in English and Korean.
Built with [Astro](https://astro.build) as static HTML. The only dependency is Astro; the behaviour is a few hundred lines of TypeScript.

Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

## Where things are

| Path | What's in it |
| --- | --- |
| `DESIGN.md` | The design rules, why each one is there, and what was tried and cut. Read it before changing how something looks |
| `src/content/writing/`, `writing-ko/` | The essays, in Markdown. The frontmatter is checked in `src/content.config.ts` |
| `src/data/site.ts`, `resume.ts` | The facts: jobs, links, the case study's copy, both versions of the resume |
| `src/i18n.ts` | Every other word on the site, in both languages |
| `src/views/` | One template per kind of page. `src/pages/` and `src/pages/ko/` only pass the language in |
| `src/layouts/Base.astro` | The frame: head, preview gate, nav, footer |
| `src/scripts/site.ts` | Page swaps, tonight's moon, copy buttons, switching language without losing your place |
| `src/scripts/hand.ts` | The hand-drawn circles, strikes and arrows, the picture viewer, the whiteboard |
| `src/lib/` | Build-time code: figures, margin notes, the data-model drawing, SEO, `llms.txt`, the launch check |
| `skills/ui-redesign-variants/` | The agent skill from [the redesign essay](https://seanpark.page/writing/redesign-skill/): `npx skills add spark33/spark33.github.io --skill ui-redesign-variants` |
| `src/pages/lab/` | Workbench pages from the first design, kept to compare against. Not linked from the site |

## Styles

Three stylesheets, in this order:

1. `global.css`: the reset, spacing and motion tokens, and the parts inside a piece (prose, figures, margin notes, demos)
2. `v2.css`: the design system and the site shell. It's assembled from the design system's own files, so it isn't edited by hand
3. `v2-bridge.css`: points the older parts' token names at the design system, and lays out the pages

`resume.css` stands alone, because the resume also prints to a one-page PDF. `lab.css` loads only on `/lab/`.

## Tests

`tests/run.sh` builds the site the way the deploy does, then runs:

- `tests/e2e.mjs`: the built site in Chrome, in both languages, from phone to desktop: overflow, layout shift, page swaps, keyboard and touch, reduced motion, the
  picture viewer, share cards, and whether each figure still says what its essay says
- `tests/tokens.mjs`: no font size, line height, spacing or radius outside the token scale
- `scripts/resume-pdf.sh`: each resume prints to one page with text that can be selected. The deploy runs this too

`PART=layout,nav` runs only those groups of the e2e suite.

## The preview gate

`UNDER_CONSTRUCTION` in `src/data/site.ts` sends every visitor to `/under-construction/`, except on the resume, `/resume/` and `/resume/pm/`, which open for
anyone with the link. Open a page once with `?preview=<key>` and the browser remembers it; `?preview=off` forgets. Only the key's SHA-256 is in the repo.
It's a curtain, not a lock: the built HTML is public.

To publish, set `UNDER_CONSTRUCTION = false`. The build fails if a placeholder or an empty figure is still on the site (`src/lib/launch.ts`).

## Search and AI answers

- `src/lib/seo.ts` decides what's indexable and writes the JSON-LD. The facts about Sean are in `PERSON` in `src/data/site.ts`.
- `src/lib/llms.ts` writes `/llms.txt`, `/llms-full.txt` and `/writing/<slug>.md`, the site as plain text.
- A piece is a draft until its frontmatter has `published: YYYY-MM-DD`: listed on the site, but noindex and left out of the sitemap, the feed and `llms.txt`.
- Share cards come from one template, `scripts/og-card.html`, filled in by `node scripts/og.mjs`. Rerun it when a title, a dek or a figure a card
  shows changes; the e2e suite fails when a card is missing or out of date. Only pictures with nothing private go on a card.
