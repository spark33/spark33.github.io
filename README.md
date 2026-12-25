# seanpark.page

Sean Park's site. Astro, static, deployed to GitHub Pages by `.github/workflows/deploy.yml`
on every push to `main` (the build runs in CI).

## Under construction

`UNDER_CONSTRUCTION` in `src/data/site.ts` puts every page behind a preview gate:
visitors are sent to `/under-construction/` (all but the resume, `/resume/` and `/resume/pm/`,
which open for anyone with the link; noindex and unlinked). Open any page once with `?preview=<key>`
and the browser remembers it; `?preview=off` forgets. Only the key's SHA-256 is in the
repo (`PREVIEW_HASH`). It's a curtain, not a lock: the built HTML is public.

To publish: set `UNDER_CONSTRUCTION = false`.

## Where things are

- `DESIGN.md`: rules for what goes where (start with the rail)
- `src/data/resume.ts`: the resume, both versions (pages in `src/views/Resume.astro`, PDFs printed in CI by `scripts/resume-pdf.sh`)
- `src/data/site.ts`: email, links, experience table, the Baze case-study copy, sola's sample day
- `src/content/writing/*.md`: the writing. Frontmatter: title (the claim), dek, lens, status, order, tldr, project, specimen
  A paragraph that starts with `[Screenshot:` (or `Video`, `Diagram`, `Photo`, `Chart`) is a visual still to supply, shown as an empty frame; see DESIGN.md
- `src/components/LivingTitles.astro` + `src/scripts/living.ts`: titles that act out their key words
- `src/components/WorkReel.astro`: the home hero, real Baze screens drifting on a tilted wall (stills in `public/work/baze/reel/`)
- `src/components/BazeMock.astro`: the Baze schematic (the rename, performed)
- `src/components/{SparkleDoors,AgentDay,SiteSystem}.astro`: live demos inside pieces
- `src/scripts/site.ts`: theme, the moon, the rail's section line, hover cards
- `src/styles/global.css`: one stylesheet; motion tokens at the top
- `public/v6-preview/`: the old v6 design, kept for reference

## Search and AI answers (SEO / AEO / GEO)

- `src/lib/seo.ts`: who's indexable, and the JSON-LD graph (Person, WebSite, Mindlogic, Baze,
  ProfilePage / Article / BlogPosting, breadcrumbs). Facts about Sean live in `PERSON` in `src/data/site.ts`.
- `src/lib/llms.ts`: `/llms.txt`, `/llms-full.txt` and `/writing/<slug>.md`, the site in plain text for AI engines.
- `/robots.txt` (all crawlers welcome, AI bots named), `/sitemap.xml`, `/rss.xml`: generated in `src/pages/`.
- A piece goes public when it gets `published: YYYY-MM-DD` in its frontmatter. Until then it's a
  draft: listed on the home page, but noindex and left out of the sitemap, feed and llms.txt.
- While `UNDER_CONSTRUCTION` is true every page is noindex except `/under-construction/`, which carries
  the Person entity so a search for Sean already finds the right one. At launch it flips to noindex.
- Share cards (1200×630) all come from one template, `scripts/og-card.html`, filled in by `node scripts/og.mjs` (run it
  on CI): the page's title over a picture from the page, or its dek while it's a draft with nothing to show. The home page
  has `public/og.png` and `og-ko.png`; `public/og/` (Korean in `public/og/ko/`) has every piece, the case study
  (`baze.jpg`) and the resumes (`resume.jpg`, `resume-pm.jpg`). The words come from the site's own sources, and
  each run records them in `scripts/og-cards.json`. Only pictures with nothing private in them: a preview travels
  further than the page. Rerun it when a title, a dek, the home claim, a resume's line or
  jobs, or the figure a card quotes changes, or a piece is added: the e2e suite fails when a card is missing or says something the page no longer does.
- `public/work/baze/`: real Baze screens, captured from baze.co's own app stills (Oct 2026).
