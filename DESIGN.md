# Design rules

Rules for the parts of the site that could otherwise fill up with anything.
Check a change against these before adding to them.

## Site v2 (2026-12-21): this supersedes the rail, the home grid, the color and the piece sections below

The site is built from Sean's design system (prototype: sean-prototypes.pages.dev/seanpark-ds/, tokens in `prototypes/seanpark-ds/ds.css`
in the assistant repo) and the v2 site prototype (sean-prototypes.pages.dev/seanpark-site/). Here they are `src/styles/v2.css`,
assembled from those two files; never edit a token there by hand, change the design system and re-assemble.
`src/styles/v2-bridge.css` maps the older components' tokens onto v2 and lays out what the prototype doesn't have yet.

1. **Palette:** Riso original on white. Ink #111 for type, graphite #5C5C66 for the one secondary role, Riso Blue #0078BF for
   links, Sean's hand, the one filled action (Email) and the footer field; yellow, green and fluorescent pink only in marks.
2. **Type:** six sizes (display 64, title 48, h2 30, hand and leads 24, body 18, small 14; phones 34/32/26/22/17/14; from 768 to 1080 a title is at least 36 and the hello at least 42, so both stay above an h2). Display is the
   home's hello and the glance card's one figure; every other h1 and the footer's email are title size. Host Grotesk + Pretendard for
   reading, Shantell Sans + IM혜민체 for the hand. Weights 400/600 (sans), 400 pen / 700 marker (hand). No mono in v2.
3. **Grid:** 12 columns, 64px margins (48 under 1200, 20 and 4 columns on phones), 24px gutter. Three text edges only:
   column 1 (headings), column 4 (leads, body, rows), column 9 (hand notes, the glance card). Margin notes in a piece sit on 10-12.
   From 768 to 1199 a piece's section headings go above their text, still on column 1: beside it they'd break over up to six lines.
   From 768 to 1023 the glance card has its own row, so a lead takes columns 4-12.
4. **The hand:** a mark or note shows a decision, a change, a rejected option or Sean's aside, and repeats what the page already
   says. Never decoration, never a note about the site itself. At most one marker moment and two hand moments per screen. Notes are
   2-8 words, set straight, and never sit on a screenshot: they hang in the margin (columns 1-3) with an arrow to what they point
   at, or above the picture on phones and on a piece's lead picture. Marks draw once, the first time they're on screen; `?still=1` and reduced
   motion show them drawn.
5. **The frame:** nav (moon + name, Work, Writing, About, Email, the other language) and the footer field on every page. The
   other language is the same page under /ko/ (or without it), and switching keeps your place.
6. **Real screens** are shown big and open at full size on a click (`Zoom.astro`; in a piece, `src/lib/figures.ts`), in a native
   dialog: Esc, Close or a click beside the picture closes it. On phones the picture is at least twice the screen's width and pans. The only
   hover cue is the cursor; nothing moves. A capture too wide to read on a phone gets a phone cut: a part of the same file, never
   redrawn (`phone` in `Zoom.astro`, up to 767px; `data-phone` in a piece, up to 560px). At 350 wide the titles in it are at least
   9px. It keeps what the figure is there to show and ends on the capture's own edges (a gap between cards, a grid line), unless two
   things far apart both have to be in it. The viewer opens the whole capture at the cut's size and on the cut's spot, so a tap adds
   what's around it and never makes it smaller. A capture with its own baked-in corners is framed at their radius or a little more (`corner`), so no second corner shows. A recording waits as its poster
   with one play button in ink (`.vplay`, `src/lib/figures.ts`), never under the browser's control bar; the bar comes with the first play.
7. **Copy Sean hasn't written** shows as a "To write" slot, never as invented text.
8. **Two things travel, and only when you click** (2026-12-24): a picture grows out of its figure into the viewer (250ms) and goes
   back into it (200ms, and it turns around if you change your mind halfway); a row's title goes to the top of its piece (280ms), and
   back to its row when you go back. Each shows where you came from. Nothing else on the page moves with them, nothing moves on hover,
   and reduced motion and `?still=1` skip both.
9. **A heading's line adds something.** It doesn't repeat what the lead just said (a role, a number, a name); if it has nothing new, the heading stands alone.
10. **No last line of one word** in titles, leads, hand notes and the places. In those, no year and no word with two hyphens is cut across two lines
   (`.nowrap`, `Title.astro`).

11. **A drawing of a model** (`src/lib/model.ts`, 2026-12-25) puts nouns in ink boxes and writes the verbs on the lines in the pen, because
   the piece is about the lines. It shows only what the piece already names or rests on: every direct relationship in its grid, plus the
   lines its text describes. The verbs are labels on one drawing, so they count as one hand moment (rule 4). An inferred line is dashed. One marker circle at most, on the noun the next sentence is about. Two layouts, never one
   squeezed: wide from a 680px figure up, tall below it. Names stay at about 13px or more, and no line or verb touches another's box.
12. **Colors a piece is about** (`.paints`, 2026-12-25) are one strip, with no gaps, as wide as a figure: name and hex under each, beside it on phones. The same
   piece shows a contrast claim as the two pairs themselves (`.sends`), on the color, with the measured ratio under each. Neither draws a
   control the captures don't show.
13. **A result is counted, not announced** (`.grown`, 2026-12-25): one dot for each thing, ink for where it started, blue for what was added,
   the label under its own dots. The one place blue is a data color. No row of big numbers. Every figure in it is in a public release the page
   links to, in that release's own terms; the caption says what a dot and each color is, and that the base was the product's first year.
14. **sola's records are drawn from the records** (`.mornings`, `.hits`, `.replays`, 2026-12-25): its own schedule file, the fields and notes its mail
   tools return, and its replay log. Nothing in them is made up; they may be cut to the fields that matter, and what's private is a gray bar, and the caption says both. In the timetable black is
   work and gray is a reminder, and a name keeps its column in every row, so four boxes closing into one is the picture. In the replays a full dot is a pass and a
   half dot a partial, with the grader's reason under it. The counts match the piece's text and its glance card.
15. **References are shown, not listed** (`.refs`, 2026-12-25): one crop of each product's public page, all the same size, with one line under it saying what
   it does. The caption says when they were captured and which ones are a help page or a guide. The line under a crop says only what the crop shows. Nothing is redrawn. It never opens a piece.
16. **A day is drawn to scale** (`.day`, 2026-12-25): one gray bar from the first time to the last, ink where the source gives a time, and that time in the label.
   Only times the piece or its source gives; across from a 680px figure up, down below it.
17. **Earlier work is shown as it runs today** (`.pair`, About, 2026-12-25): captures of the public product or its public docs, at most two for a job, one height,
   each opening at full size. Only work Sean's own record covers (`src/data/resume.ts`), and only where the public code shows it's still that work. The caption
   says what each one is, what Sean did on it, that others have carried it on, and the month it was captured; in the viewer each picture has its own. A job with nothing public has no picture.

## The rail

The rail is orientation. It says whose site this is, where you are, and how to reach Sean.
It never carries content of its own.

1. **Every item answers one of three questions:** Whose site is this? Where am I? How do I reach Sean?
   If it answers none of them, it belongs in the page.
2. **It's taken from the page, never written for it.** The section line comes from the headings
   (`data-where` / `data-desc`), and the contents come from the post's h2s. If something needs copy
   written only for the rail, it's page content.
3. **Nothing you'd miss.** Every page works without the rail, because on phones it shrinks to the
   title. So: no unique information, no calls to action, no suggestions, no decoration.
4. **It changes only when the reader moves.** Scrolling and changing pages update it. Timers and
   autoplay never do.
5. **It persists.** It's the one part that stays put across page changes, so it holds what's true
   site-wide (name, theme, email) or true right now (section, progress).

What's in it today, and which question each item answers:

| Item | Answers |
| --- | --- |
| Moon + "Sean Park" (the moon also switches the theme) | Whose site is this? |
| Section title + one-liner | Where am I? |
| Contents (posts) | Where am I, in more detail |
| Email | How do I reach Sean? |
| 한 / EN | Whose site is this? (a site-wide setting, like the theme; it lands you on the same page and spot) |

Things that were tried and cut, and the rule each one broke:

- A side nav: it repeated the headings (rule 2).
- "Based in Seoul": content, not orientation (rule 1).
- A "start there" suggestion after 40 seconds: a suggestion that appeared on a timer (rules 3 and 4).

**The test:** if it says something new, it goes in the page. If it says where the reader is, it can go in the rail.

## Nothing unfinished shows (2026-11-22)

The site goes live only when everything on it is real (Sean: "I want all the real content to be completed before the site is live").

- A piece is listed only once it has a body: `stage: essay` (a full piece) or `stage: note` (150–300 words). An `idea` keeps its page for the preview but stays off the home list, Keep reading, the hover cards and the case study.
- Copy that isn't written yet isn't shown: the case study's TL;DR / bet / call sections and About's "how I work" line appear once they're no longer placeholders, and About has no photo frame until there's a photo.
- Inside a draft, a paragraph that starts with `[Sean:` is a note about what's still to write. The preview shows it as a dashed "To write" box (`src/lib/todo.mjs`).
- `src/lib/launch.ts` fails the build if `UNDER_CONSTRUCTION` is false while any of the above is left.
- Every listed piece shows its month: "Draft · Oct 2026" until it's published, then the publish date.

## The home grid (2026-11-22)

Sean: the home page "feels very text dense, and there doesn't seem to be a clean grid system." So everything on it sits on one grid.

- 12 columns, 24px gutters, over main's width (952px at full size). Phones (≤900px) are one column.
- **Text** runs in columns 1–8: the intro, the writing titles, About, the footer line.
- **Meta** starts at column 10: a piece's lens and date in Keep reading, a job's years, "Case study", the footer clocks. It's left-aligned, so all of it starts on the same line. Under 1272px it starts at column 9.
- The rail is 272px wide, so its longest line (the email) clears the page by ~55px, more than two gutters. The section line keeps its old 168px measure (right:68px). It was 232px and the email sat ~14px from the text.
- **Names and what's said about them:** a company or project name takes 1–3, its text 4 up to the meta column.
- **The Writing list never moves (2026-11-30).** Sean: rows that opened on hover pushed the list around. Titles sit in columns 1–8 and a sticky pane in 9–12 shows one piece: its dek, then date · reading time · sections. One piece is always shown: the first on load (no row marked), then whichever row you last pointed at or focused, kept after you leave (a faint `--acc-u` rule under it). Pointing only colours the title and runs its performance; every pane entry shares one grid cell, so the pane crossfades and keeps its height. No pictures in the pane: of the five lead figures, only three were legible at the pane's ~300px, and it's all or none. Keep reading on a piece has no pane: every dek sits under its title and the date is in the meta column, since that's where you compare what to read next. Phones (≤900px): the dek under every title, and one tap opens the piece. `tests/e2e.mjs` ('list shift') checks that no row moves on pointer or keyboard at 1440 and 1024.
- Type: the hello is the one statement (32px regular; 27px on phones), the writing titles are a list (21–24px medium; 21px on phones). Keep them at least 1.25× apart so they never read as the same level.
- Sections are 120px apart. Each heading sits 14px above a hairline, and the list starts under it.
- **The hero (2026-11-29).** Sean: the first screen is "a bit bland", and what goes under the hello is "essentially my portfolio's hero banner". What he asked for: "an actual representation of my work"; not "an actual video. Just an animated visual"; "I don't want it to feel like some kind of advert. Just an animated hero type of thing". So: real material only, no numbers, no slogans. It's the wall (`WorkReel.astro`), which Sean picked from five prototypes ("I like the wall"): rows of real interfaces (two big rows on desktop, three on phones; Sean, 2026-12-01: bigger, so a screen can be read) (stills from the Baze walkthrough he supplied, and MongoDB's docs chatbot from its 2023 demo; `public/work/baze/reel/`) drifting on a tilted plane that leans toward the pointer, 48px under the intro. On desktop the wall starts at the text's left edge and bleeds off the right edge of the screen, with no frame on that side and a set height (440 to 620px); it stays clear of the fixed rail (Sean, 2026-12-06: boxed in the text column at 16:9 it "feels a bit off", like an embedded video). Phones keep the 4:3 box. One line above it in the accent colour, "What I'm building now, and how it's going →" (KO "지금 만들고 있는 베이즈 이야기 →"), is the way in to the case study (Sean, 2026-11-30, wanted a call to action above the wall but not an advert); a click anywhere on the wall follows the same link, and pointing at the wall underlines the line and nudges its arrow. The caption under the wall just says what the screens are. Each screen is the first frame of a short clip of itself (`reel/<name>.mp4`, 3 to 5 seconds, cut from the same footage); one or two screens in view play at a time, at half speed, then settle back to the still (Sean: "very slowly and maybe only 1-2 at a time so it doesn't feel too chaotic"). Interface only (Sean: "only show interface, no AI-generated images"): no generated pictures and no generated decks, and the screens cover the kinds of work: the chat product, the builders (Studio, workflow, vibe coding), the store, connectors, and the developer docs. Still with reduced motion. Tried and removed: a strip of sample decks ("doesn't really represent my work"), the model-picker screenshot (not creative enough), a hand-drawn schematic with invented tool names ("You just made shit up... If we don't have materials, then we shouldn't just make it up"), a loop cut from the walkthrough (a promo for Baze, not for Sean), screens beside big numbers (an advert), and the other prototypes (stack, slow pan, moon, animated headline). A new screen on the wall is a real capture. Candidate (2026-12-06), on /lab/hero/ beside the wall with a Wall | Filmstrip switch until Sean picks: a flat filmstrip (`FilmStrip.astro`, its screens, clips, words and links in `src/data/film.ts`). One flat screen at a time on the text column, as wide as it but no taller than the wall (it takes the wall's room, so the caption and controls stay near the first screen; full width from about 1870px), the next one peeking in from the right and running off the window's edge; the screen in front plays its own clip at normal speed and the strip slides one step (the move token) when it ends, and loops. Pointing at it or tabbing into it holds it; pause/play, previous and next sit under it, small, beside a count; arrow keys and swipes move it; reduced motion gets the stills and the buttons. Each screen links to where it's written up. The line under it says what the screen is, then Sean's part in it (placeholders until he writes them).
- **The footer (2026-11-29).** Sean wants the details "personal, but minimal". One line (built by hand in Seoul, last updated), tonight's moon, and under it one question, "Why a moon?", whose answer is its hover card (`CLIENT.card.moon`; opens on hover, focus and tap). The cities Sean has lived in belong to About, which tells that story (`journey` in `src/i18n.ts`): how he moved through them, why Seoul now, and what he wants next. Both are from Sean's notes (2026-11-30); what he studied stays in the jobs table. Tried and removed: a colophon line about the type and paper, the latest commit subject from git, clocks for each city with the years beside them (too much).
- **No "What I'm working on now" (2026-11-29).** Sean asked whether the hero made it unnecessary; it did. Its screenshot is on the wall, its case-study link is under the wall and in the jobs table, and its blurb opens the case study. The home page is hello, wall, Writing, Where I've worked, About. The case study's back link and breadcrumb go to Where I've worked.
- New things on the home page go on these lines. If something doesn't fit them, change the grid here first.

## Tokens (2026-11-23)

Sean asked whether the site runs on a strict system. It didn't: there were 27 font sizes, 19 line heights, ~35 spacing values and 10 radii. Now everything comes from the tokens at the top of `src/styles/global.css`, and `node tests/tokens.mjs` (run by `tests/run.sh`) fails on anything else.

| Kind | Tokens |
| --- | --- |
| Type | `--t-xs` 13 · `sm` 15 · `md` 17 · `lg` 19 · `xl` 24 · `2xl` 32 · `3xl` 48 · `4xl` 64. Phones: xl 21, 2xl 27, 3xl 36 |
| What each is for | xs labels inside figures · sm meta, captions, UI · md body and UI text · lg reading prose · xl titles, deks, h2 · 2xl the hello, next piece · 3xl page titles · 4xl the "Aa" specimen |
| Line height | `--lh-solid` 1 · `display` 1.15 · `heading` 1.3 · `ui` 1.5 · `read` 1.65. Korean redefines them (1.25 / 1.4 / 1.6 / 1.8) |
| Spacing | `--s-4` `8` `12` `16` `20` `24` `32` `48` `72` `120` `160` (margins, paddings, gaps, scroll margins) |
| Radius | `--r-sm` 3 (screens, boxes) · `md` 6 (windows) · `lg` 10 (bubbles) · `pill`; 50% for circles |

Allowed raw values: em (sup, code, list markers scale with their text), 0, 1–3px optical nudges in spacing, pt in print. A new size or step means adding a token here first, never a one-off.

## Color (2026-11-29)

Sean found the site "a bit too black and white": every element was ink in three greys on one paper. Paper and ink stay neutral. One accent, 인주 seal red (`--acc` #a63a24 light / #ec9a82 dark; 5.4:1 and 8.6:1 on the paper). The moon stays paper-white.

- The accent marks only what you can follow or what's open: links in running text (the hello, prose, the jobs table, case studies), every link's underline (`--acc-u`), section labels, the breadcrumb, the writing title you're pointing at and the rule under the last one you picked, the language you're in, selection and focus. One exception: the artifact links under each job (`.art`) stay faint at `--t-xs` and only take the accent on hover, so they're there for whoever looks without competing with the row (Sean, 2026-11-30).
- Titles, body text, meta and the rail's name stay ink. No second accent. Indigo with a gold moon was tried first; Sean chose the red.
- More color should come from the work itself (real screenshots and footage), not from more tokens.

## A piece of writing (2026-11-29)

Sean: the rail's "Writing · Piece 1 of 5 · 8 min read" didn't read as a breadcrumb, the page was text-heavy, and the right side was dead.

- **The breadcrumb is in the page**, above the title: Sean Park / Writing, both links. The rail on a post starts with the contents, right under the name; email and 한 / EN stay at the foot of the screen. The piece's title rolls in above them once you're reading. No piece count in the rail.
- **Titles say what you'll read.** Sean, 2026-11-29: the claim titles ("Nobody updates the board anymore") were too abstract for someone deciding whether to open a piece. A title names the subject and what you get from it ("We replaced Jira with a board that updates itself"); the dek adds the argument and doesn't repeat the title. A living title keeps the words its performance hangs on (src/lib/living.ts), and the share cards (scripts/og.mjs) are re-rendered whenever a title or dek changes.
- **One summary, not three.** The dek is the summary. The TL;DR isn't shown on the page (it still goes to llms.txt and the JSON-LD abstract), because the dek, the TL;DR and the first paragraph said the same thing three times.
- **One grid (2026-11-30).** Sean picked B+C from a layout lab (Now / one column / the margin works / lead with the work): the text column (640px) and the margin (240px at 1200, 288 from 1248, 432 from 1600, after a 48px gap) are one block, centred in the space beside the rail. Everything ends on one of two lines, the text edge or the margin edge. Under 1200 there's no margin: one column, the facts one line under the dek, notes open in place.
- **The header:** breadcrumb, title (across both columns), the dek, the at-a-glance card under it in the text column, then the lead picture across the page. Beside the dek, in the margin, the facts line: lens · stage, then date · reading time (and "Where I tried this" for Baze pieces without links).
- **The lead picture** is the piece's first picture (a figure with an image or a video), or the frontmatter's `lead:` (an image path in the piece) when the first one is a poor opener. It's moved up, never repeated. A piece without a picture has none, and a piece with a live demo opens with the demo instead. Chosen leads: the-sheet opens with the tool's timeline (its first figure is the old sheet), palette with baze.co (its first is the 2023 mint site); redesign-skill, data-model and sola have no lead.
- **The margin lines up with the text (Sean: "the right column content's vertical alignment looks a bit off").** Every margin item sits on a line of the text beside it and never runs past the block it belongs to. The facts line: its first baseline on the dek's first. A note: its first baseline on the baseline of the line holding its reference (a note that would start while the one above it is still there waits for the next line), and its paragraph holds it, so it never runs on beside the next block. A diagram (dd, rules, pxs, kept, split) keeps the text column and its caption sits in the margin, its last baseline on the diagram's bottom edge. A figure that spans text and margin has its caption under it, on the text edge. `tests/e2e.mjs` ('margin') measures all of it from glyph baselines at 1440 and 1920, EN and KO, within 2px.
- **At a glance** (`glance` + `links` in the frontmatter): the facts behind a piece. What I built, my part, the team, how long it took, then the key links. Facts taken from the piece, never a summary of it (that's the dek's job). It goes in the text column right under the dek, at every width, as part of the piece's header and before the prose or the demo (Sean, 2026-11-29: it should be part of the main content right under the subheading). A card of its own (2026-11-29, Sean: "more distinct… more of a box"): a sheet of darker paper (`--card`) under a 2px ink rule (`--card-rule`, a step down from ink in dark so it doesn't outshine the title), like a library catalog card, opening with the piece's one number (`figure` in the frontmatter, set at `--t-2xl`, never as big as the title), then the facts in cells, label in italic (upright in Korean) over the fact in ink, and the links in the accent at its foot. Chosen over a ruled spec plate (too much like a table), a big-number column (the number fought the title) and a museum label (compact, but still a column of text); all four stay in /lab/glance/. On a phone the facts run in after their labels so the card stays short. It sits between the dek and the lead picture; tests check it stays left-aligned with the dek and above what follows.
- **Asides go in the margin.** Sources, credits, side numbers and examples are footnotes (`[^1]`), which render as margin notes, so the text column carries only the argument. Every essay has 3–4.
- **Big screens (≥1600px):** the margin is 432px and figures span ~1070px. The text column stays 640.
- Pictures, the CRUD table and the step diagrams span the text and the margin; the drawn diagrams keep the text column.
- **At most half text (2026-11-29).** Sean: the posts are "too text heavy"; "maximum 40~50% text". Measured as height on a 1440px screen: the header and prose against figures, demos and slots. A passage that describes something you could look at (a screen, a before and after, a sequence, a drawing) is cut and replaced by the visual. The argument stays as text.
- **A visual that doesn't exist yet is a slot**, never a stand-in. In the markdown, a paragraph that starts with `[Screenshot:`, `[Video:`, `[Diagram:`, `[Photo:` or `[Chart:` and says what the real thing has to show. The preview draws it as an empty dashed 16:9 frame across the text and the margin (`src/lib/todo.mjs`, `.prose p.slot`). Sean supplies the material; the paragraph is then replaced by a `<figure>`. Slots count as gaps in `src/lib/launch.ts`, so the site can't go live with one left, and they don't count toward reading time.

## The resume (2026-12-15)
- `/resume/` (engineering-led, the default) and `/resume/pm/` (PM-led) come from one source, `src/data/resume.ts`: shared items have no `only`, the rest say which version they belong to. The copy is Sean's approved wording; change it there, never in the page.
- It's a document in site v2's look (2026-12-23): white, ink, Host Grotesk at 400 and 600, v2's title/h2/lead/body sizes, headings on column 1, text on column 4, dates on column 10, space instead of rules. Riso blue is only on what you can follow or press (the contact links, Download PDF). No handwriting: the hand marks a decision in a story, and a resume has none. Standard headings (Experience, Education, Skills), every line real text in reading order, links written out. No nav, footer, motion, dark theme or toggle between the versions. English only.
- One control: "Download PDF", which downloads the version you're on. CI prints both PDFs from the built pages (`scripts/resume-pdf.sh` in the deploy workflow) with the print rules in `src/styles/resume.css`: one US Letter page, one column, no button. The deploy fails if a PDF runs to a second page or its text can't be extracted, so after a copy change, check it still fits. Both print at 9.75pt on a 7in column; the PM version has fewer lines, so it gets more leading and space.
- `src/styles/resume.css` stands alone (no global.css or v2.css): it copies the few design-system tokens it uses, so carry a palette or type-scale change over by hand. Its fonts are static cuts of Host Grotesk (`scripts/resume-fonts.py`), because Chrome turns a variable font into Type 3 in a PDF. Host Grotesk has no ₩, so the script draws one. The PDF check fails on any fallback font. Copy uses typographic marks (’ and ×) and no →.
- Open to anyone with the link while the rest of the site is gated (its own layout has no gate), but noindex and not linked from any page, the sitemap, the feed or llms.txt until Sean says otherwise.
