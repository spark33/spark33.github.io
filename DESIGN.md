# Design rules

Rules for the parts of the site that could otherwise fill up with anything.
Check a change against these before adding to them.

## Site v2 (2026-12-21)

The site is built from Sean's design system (prototype: sean-prototypes.pages.dev/seanpark-ds/, tokens in `prototypes/seanpark-ds/ds.css`
in the assistant repo) and the v2 site prototype (sean-prototypes.pages.dev/seanpark-site/). Here they are `src/styles/v2.css`,
assembled from those two files; never edit a token there by hand, change the design system and re-assemble.
`src/styles/site.css` holds what the prototype doesn't have: this site's page layouts, a piece and its figures, the demos, the viewer.

1. **Palette:** Riso original on white. Ink #111 for type, graphite #5C5C66 for the one secondary role, Riso Blue #0078BF for
   links, Sean's hand, and the footer field; yellow, green and fluorescent pink only in marks.
2. **Type:** six sizes (display 64, title 48, h2 30, hand, leads and a section's heading beside its text 24, body 18, small 14; phones 34/32/26/22/17/14; from 768 to 1080 a title is at least 36, so it stays above an h2, and the Korean hello 35 up to 800, or it would need a third line). Display is the
   glance card's one figure; every h1 and the footer's email are title size, the home's hello too (Sean, 2026-12-29; it was 64). The hello is always broken after its first sentence: hi on one line, what he does on the next, which takes two on a phone. The Korean one is a little smaller there (`.hello`, site.css), or it would take three. Host Grotesk + Pretendard for
   reading, Shantell Sans + IM혜민체 for the hand. Weights 400/600 (sans), 400 pen / 700 marker (hand). No mono in v2.
3. **Grid:** 12 columns, 64px margins (48 under 1200, 20 and 4 columns on phones), 24px gutter. Three text edges only:
   column 1 (headings), column 3 (leads, body, rows; `--col-text`), column 9 (the glance card, hand notes, a row's second fact). Margin notes in a piece sit on 10-12, so column 9
   stays empty between them and the text. Figures run from column 3 to 12. The text was on column 4 until 2026-12-29 (Sean: "that's a lot of room on the left and not a lot on the right"), and still is
   under 1200px and on paper. A lead picture's note stays on column 4 too, so its arrow has room to reach back.
   A section heading beside its text has two columns and is 24 (`--fs-side`), at most three lines. From 768 to 1343 section headings, in a piece, on About and in the case study, go above their text
   at h2 size, still on column 1: beside it they'd break over four lines or more. Keep reading has a row to itself and is h2 size everywhere. On the home, Work and About are title size (2026-12-29): the stories' titles under them are h2, and a section can't be the same size as what's in it.
   From 768 to 1023 the glance card has its own row, so a lead takes columns 4-12. The case study's facts, a few words each, go in two columns there.
   The holding page has nothing in its margin, so all its text is on column 1 (2026-12-27: the step in to column 4 looked like a mistake).
4. **The hand:** a mark or note shows a decision, a change, a rejected option or Sean's aside, and repeats what the page already
   says. On the home's screens it's what a person would really write on the printout: wrong, missing, repeated, worth asking, never a label (Sean, 2026-12-29; "The pen on the screens" below). Never decoration, never a note about the site itself. (About's small drawings are rule 23.) Each mark edits, stresses or points, and there's no count per screen (2026-12-27). Notes are
   2-8 words, set straight. A mark may go on a screenshot (Sean, 2026-12-29); the words never cover what it says: they hang in the margin (the columns left of the text) with an arrow to what they point
   at, above the picture on phones and on a piece's lead picture, beside the screen in the home's strip, or in an empty part of the screen. Marks draw once, the first time they're on screen; `?still=1` and reduced
   motion show them drawn. **In a piece** they're the kit's (`data-pen`, `src/annotate/`), and few: two or three marked spots from top to bottom. At most one yellow
   highlight, on the sentence to remember, and none where a heading, italics or a caption already does that. A picture gets a mark only when one spot in it is the point.
   Options that lost are set in type and struck, and the one that won gets the pink circle. A word that was dropped is a `<del>`. On paper and without script a mark is its
   plain version: a yellow background, a line through, a ring; arrows are for screens.
5. **The frame:** nav (moon + name, Work, About, the other language) and the footer field on every page. Work is one list: the Baze case
   study, then the pieces (2026-12-28: there was a Writing page beside it, and an Email button, which the footer already does). The other language goes by its shortest
   name, 한 or EN, never a flag, with its full name for screen readers. On a phone it all fits one row. The other language is the same page under /ko/ (or without it), and switching keeps your place. Beside the footer's address a quiet Copy button copies it, for anyone whose mail isn't set up
   on that machine; when the browser won't copy, it selects the address and says that (2026-12-27). A jump down a page is a jump: nothing scrolls by itself.
6. **Real screens** are never redrawn, recolored, retyped or rearranged to make a better picture (Sean, 2026-12-29: "instead of redrawing my screens, i want the pen notes just to annotate my screens"). They may be cut, sized, set
   side by side, blurred where something is private, and translated (rule 19). They are shown big and open at full size on a click (`Zoom.astro`; in a piece, `src/lib/figures.ts`), in a native
   dialog: Esc, Close or a click off the picture (over or under a wide one) closes it. From 768px up, a phone on its side included, it opens at the capture's own width, bigger than the window or not
   (2026-12-27: at 1440 a lead used to open at the size it already had). A file over 1600px stops at one and a half windows. The spot you clicked stays under the pointer; a scroll, a drag or
   the arrow keys move it, between Close and the caption, which stay off it. On phones the picture is
   at least twice the screen's width and pans. A figure that already shows the capture nearly that big (under 1.2 times) has no link and no zoom cursor. When the picture goes on past the edges, one line across from Close says how to see the rest (two people took a cropped view for the whole of it). The only
   hover cue is the cursor; nothing moves. **A figure shows its whole capture at every width, a phone too** (Sean, 2026-12-31: "might as well apply this as a style rule on all images"): no phone cuts and no other
   file for a phone, except a smaller copy of the same picture (`data-small`). Until then a wide one showed a readable part of itself there, and what the part left out was often the point: the old Store was mostly blank,
   a month showed two of its weeks. Its words are small whole, so a tap opens it at a size you can read, on the part that matters: `data-spot` in a piece and `spot` in `Zoom.astro`, in px of the capture, as wide as the figure
   and with the titles in it at least 9px. One with no spot opens at its left edge, or at the right when that's where its point is (`data-start="right"`). The line over or under it says what to look at.
   Two exceptions. The plan check in the Jira piece (`data-part`; Sean, 2026-12-31) is about two small warning triangles that nearly vanish when it's whole, so up to 560px it shows only its spot, from the same file; a new one needs Sean's yes.
   And the home's strip: its pictures are links with a mark on them, not figures, and have phone files of their own. A capture with its own baked-in corners is framed at their radius or a little more (`corner`), so no second corner shows. A recording waits as its poster
   with one play button in ink (`.vplay`, `src/lib/figures.ts`), in the middle, or lower when the middle has words on it (`data-play`), never under the browser's control bar; the bar comes with the first play. The case study's film waits on an answer, where the button in the middle covers no words, on a phone too.
   A clip (`data-clip`, since 2026-12-28) is the one film that starts by itself (the strip's pictures on the home move too, but they aren't films): under 20 seconds, no sound, once, when most of it is on screen. It loads nothing before that and shows a picture until then, holds its last frame, stops while it's off screen, and has one small button in the corner to stop it or see it again. With reduced motion, data saver, no script or on paper it's the picture (with a play button on screen). If its words can't be read on a phone (`data-clip="wide"`), it waits there for a tap and opens the film full screen. One film per story, and never the place where a thing is explained: the text says it too.
   A clip marked `data-clip="wait"` never starts by itself: it's a picture with a play button until you press it. The color essay's is one on the English pages, on the home and in the piece (2026-12-29): its picture is translated, the film is in Korean, and playing by itself it went from one to the other. The Korean pages' still plays.
   From a tablet up, a picture in a page is never wider, in CSS pixels, than its file. A page that still shows what the piece says is captured at 2x and its caption gets the new month, with a 1200px copy for phones (`data-small`), as lossless WebP: lossy files shift a flat color by a step or two, and the color essay is about those colors. When the
   piece is about how a page looked then (the login page's teal, October 2026), the old capture and its date stay. An archived page is shown only as far as the archive kept it: mindlogic.ai's 2023 logo is a file from 2025
   there, so the picture is cut to the headline and the caption says so.
   An English page shows and links to the English version of a thing when there is one (baze.co/en/, 2026-12-26), and a caption says the month of a screen that will age.
   A caption is as wide as about 60 characters (`--cap`), and left-aligned in the viewer too. What to follow next goes on a line of its own under it, not at the end of it (2026-12-27). The case study opens with the model picker at full width: the choice it's about.
7. **Copy Sean hasn't written** isn't on the page, and never shows as invented text.
8. **A few things travel, and only when you click** (2026-12-24): a picture grows out of its figure into the viewer (250ms) and goes
   back into it (200ms, and it turns around if you change your mind halfway); a row's title, or a story's on the home, goes to the top of its piece (280ms), and
   back to where it was when you go back. Each shows where you came from. A picture in the home's strip also travels, into its story (2026-12-28, "The strip" below). Nothing else on the page moves with them, nothing moves on hover except that strip's pictures,
   and reduced motion and `?still=1` skip both.
9. **A heading's line adds something.** It doesn't repeat what the lead just said (a role, a number, a name); if it has nothing new, the heading stands alone, as Keep reading does.
10. **No last line of one word.** One rule sets it for the whole page (`text-wrap:pretty` on `main` and the footer, 2026-12-27); titles, headings and hand notes balance instead. A paragraph
   with a margin note is the exception: Chrome doesn't do it beside a float, and Firefox doesn't do it at all. In titles, leads, hand notes and the places, no year and no word with two hyphens is cut across two lines
   (`.nowrap`, `Title.astro`).

11. **A drawing of a model** (`src/lib/model.ts`, 2026-12-25) puts nouns in ink boxes and writes the verbs on the lines in the pen, because
   the piece is about the lines. It shows only what the piece already names or rests on: every direct relationship in its grid, plus the
   lines its text describes. The verbs are labels on one drawing, so they count as one hand moment (rule 4). An inferred line is dashed. One marker circle at most, on the noun the next sentence is about. Two layouts, never one
   squeezed: wide from a 680px figure up, tall below it. Names stay at about 13px or more, and no line or verb touches another's box.
   The screen its grid finds missing (`.song`, 2026-12-26) is a sketch of a thing that doesn't exist, so there is nothing to capture: the grid's own row, word for word, and
   an arrow from the empty cell to the screen. It has the model's ink outline, a gray square for the cover and no brand, so nobody takes it for Spotify's. It shows only the three facts the paragraph over it names. Its numbers
   are made up, agree with each other, and the caption says they're made up.
12. **Colors a piece is about** (`.paints`, 2026-12-25) are one strip, with no gaps, as wide as a figure: name and hex under each, beside it on phones. The same
   piece shows a contrast claim as the two pairs themselves (`.sends`), on the color, with the measured ratio under each. Neither draws a
   control the captures don't show.
   Its closing advice, take the color out and look, is done on its own captures (`.refs.drained`, 2026-12-26): one crop in color, the same crop in gray under
   it, and one line on what changed. The gray is computed from the crop, nothing is redrawn.
   Its claim that one place recolors everything is done on this site (`.tint`, `src/lib/tint.ts`, 2026-12-26): a choice of four colors sets `--spec` on `:root`, the one value every blue follows, so
   the real menu, links and footer change with the parts shown under it. They are this site's own parts in its own words, not a stand-in for the product. CSS only, no
   transition, gone when you leave the page. A color joins the choice only at 4.5:1 on white or more.
13. **Tried and cut: a result drawn as counted dots** (2026-12-25, #20). Sean wasn't sure he liked it, so the case study's result is a paragraph again.
14. **sola's records are drawn from the records** (`.mornings`, `.hits`, `.replays`, 2026-12-25): its own schedule file, the fields and notes its mail
   tools return, and its replay log. Nothing in them is made up; they may be cut to the fields that matter, and what's private is a gray bar, and the caption says both. In the timetable black is
   work and gray is a reminder, and a name keeps its column in every row, so four boxes closing into one is the picture. In the replays a full dot is a pass and a
   half dot a partial, with the grader's reason under it. The counts match the piece's text and its glance card.
   The piece opens on a real day of its messages (`.sday`, 2026-12-26): the whole day as one bar, a mark at each message's minute, a line down to what it said (a list under the
   bar on phones). Ink here only marks a time; which kind of message it was is written beside it, in the piece's words. The three columns are even, so the middle one
   leaves rule 3's edges. The empty part of the bar is the point. It was a box that typed the messages in when you reached it, blank until then. A demo may still play, but what it says is readable before it does, and it stops as soon as you use it.
15. **References are shown, not listed** (`.refs`, 2026-12-25): one crop of each product's public page, all the same size, with one line under it saying what
   it does. The caption says when they were captured and which ones are a help page or a guide. The line under a crop says only what the crop shows. Nothing is redrawn. It never opens a piece.
   Phone screens are cropped 4:3 (data-model: Spotify's own announcement videos, each line naming the row of the grid it shows). When a product
   changes a name or ships what a piece says is missing, the piece changes with it, and an old screen's year is in the caption.
16. **A day is drawn to scale** (`.day`, 2026-12-25): one gray bar from the first time to the last, ink where the source gives a time, and that time in the label.
   Only times the piece or its source gives; across from a 680px figure up, down below it.
17. **On paper a page is a document** (`src/styles/print.css`, 2026-12-26). Printed or saved as a PDF, a piece keeps its two edges (headings on column 1,
   text on column 4), its type in pt, as plain blocks, because a grid breaks across pages badly. The head keeps the name and the address, the foot the email. The menu,
   buttons, play buttons and Keep reading stay on the screen, and so do the hand's arrows, which are drawn for the window. A margin note sits under its
   paragraph and on the same page, a figure never splits from its caption, demos show their finished state. `tests/e2e/print.mjs` reads the PDFs.

18. **Korean text arrives once** (2026-12-26). A Korean page gets its Hangul in one 92KB file with only the characters the site uses. In Pretendard's
   slices it took about 20 files, and on a slow phone the text changed shape for five seconds. After adding Korean copy, run `scripts/ko-font.py`; until then a new
   character comes from a slice, and `tests/e2e/ko.mjs` fails at more than one. The Korean hand can't be cut (its license), so it loads after the page.

19. **An English page shows its Korean screens in English** (`data-en`, 2026-12-27). The capture with its words translated comes first, and one line under it says
   so: "Words translated. Show the original." One press brings back the original of every such screen on the page, and the viewer opens, and says, whichever version the page shows.
   It was the other way round for a day, the original first. Two people reading the Jira piece fresh stopped at a screen they couldn't read and didn't see the small link under it.
   The Korean page shows the originals and has no switch. The translations are listed box by box in `scripts/translate-shots.json` and drawn by `scripts/translate-shots.mjs`. Only words
   change: nothing is moved, added or unblurred, words too small to read in the capture stay as they are, and `tests/e2e/swap.mjs` compares the two pictures outside the boxes
   and checks that the files are as new as the words. What the capture blurs is blurred in both. A screen too small to open switches where it stands (the color essay's dialogs and buttons).
   A film's still is translated too (2026-12-29: the case study's and the Store's; the board recording's since 2027-01-01), with no switch, because pressing play shows the original. Its caption says the still is translated and the film is in Korean.
20. **A before and an after show the same thing at the same size** (`figure.ba`, 2026-12-27): one card beside that card, or over it on a phone, neither drawn past its own pixels, and each with its name over it (`.ba-l`): Before, After. When the after
   comes from a bigger page, it's cut out of it and the caption says so.
   Two whole screens are `figure.ba.wide` (2026-12-28): half the figure each, one over the other on a phone. As a piece's first picture the pair opens it.
   The case study's two rebuilt pages are screens too (`Screens.astro`, 2026-12-29; they were drawn as boxes until Sean said to go ahead with the company's screens): Studio's two rejected layouts side by side and the chosen one under them, as wide as both,
   then the Store before and after, and a search in it before and after. Each has its name and one line on what it was like. Studio's have the page's own white margin put back on top, where a toast's shadow was cut off. All are cut on a gap or a card's edge at one height per pair, above the test build's own button in the corner.
   On a phone all seven stay whole (rule 6), one under the other.
   Two drawings can be a pair too (`.len`, `.edge`, 2026-12-30): the length of a page as one box per screen, and a card in the space it has. Both used to change in place with two buttons, and the smaller after stood in the
   room the before had needed, over up to 236px of nothing. So do the two pages that became one (`.pgs`), the menu (`.nv`: eleven items in one list, then the same eleven under what they're for) and the counts (`.drop`: an after's bar right
   under its before's, one scale), since 2027-01-01: at rest they showed only the result, so a reader who didn't press the button never saw what changed. What didn't come along is a `<del>` in the before.
   One drawing still changes in place (`.mo`), the fourth calendar, because it's made out of parts of the other three and they stay on the page beside it. A new one needs that reason.
21. **The grid is read without scrolling** (`.crrud`, 2026-12-27). Its empty cell is the point of the piece, so from 360px up all five columns are on the screen: from 768 to 1023 it takes the page's full width, on a
   phone each name goes over its five answers, which stay in their columns. It's one `<table>` at every width, with its roles written out (`tables` in `src/lib/figures.ts`), because a table laid out as a grid stops being one for some screen readers.
22. **A message Sean typed is set as a message** (`.prose blockquote`, 2026-12-27): his exact words in quote marks, at the text's size, on the card gray. Never at a heading's size: readers took it for one.
23. **About has four small drawings in the pen** (`src/lib/pen.ts`, `src/lib/drawings.ts`, 2026-12-28), from the page Sean had Informe draw: a ball, a controller and a puzzle piece in the hello, each after the
   word it draws, and the dandelion of Sean's song. `pen.ts` turns a few points into the hand's line, a little off at every point and the same for the same seed. The page is built with each of them drawn, so without a
   script, with reduced motion, with `?still=1` and on paper they're all there. `src/scripts/drawn.ts` makes them move, at 8 frames a second: the three wiggle once for three seconds; the dandelion plays once,
   in under five seconds so it needs no button to stop it (WCAG 2.2.2), and again, slower, when you point at the song or tap by it. In the library they're still. Nothing loops, a timer ends with its drawing, nothing on the page moves to make room, and nothing crosses the text or the edge of the window. Screen readers skip them.
   The map beside the story isn't a drawing: gray land, one blue line for each move, no line through a name, names at 13px or more, and the route in words for screen readers (`src/lib/route.ts`).
24. **Sean's photos pass beside About's hello** (`.photos`, 2026-12-29; Sean: "an auto-animating carousel with no controls"). Three, cut to 4:5 with his face about the same size in each, and lightly graded so they look like one set (Sean, the same day: "subtle filters"): the sea photo's blue cast taken out, the lawn's green calmed, shadows opened. Color only, nothing retouched, and it's in the files, not in CSS. Each stays five seconds, then the
   next fades in over it, and it goes around. CSS only (`photo-2`, `photo-3`). It was a sliding row for an hour: with reduced motion that showed one photo, and Safari lost track of where the row was. A fade moves nothing, so reduced
   motion has it too. There's no button, at his ask, though it runs past the five seconds after which WCAG 2.2.2 wants one. `?still=1`, the library and paper hold the first photo. The files are 960px wide, for phones that show 350 at 3x. They stand on columns 10-12, clear of the dandelion's seeds; beside the lead on a tablet; over it, square, on a phone.

## Nothing unfinished shows (2026-11-22)

The site goes live only when everything on it is real (Sean: "I want all the real content to be completed before the site is live").

- A piece is listed only once it has a body: `stage: essay` (a full piece) or `stage: note` (150–300 words). An `idea` keeps its page for the preview but stays off the home, Work, Keep reading and the case study.
- Nothing on the site says it's a draft (Sean, 2026-12-28), and copy that isn't written yet isn't shown: the case study has no call until Sean has told it. A "To write" box still catches a placeholder in the TL;DR or the bet, and the site can't go live while one is left.
- Inside a draft, a paragraph that starts with `[Sean:` is a note about what's still to write. The preview shows it as a dashed "To write" box (`src/lib/todo.mjs`).
- `src/lib/launch.ts` fails the build if `UNDER_CONSTRUCTION` is false while any of the above is left.
- Every listed piece shows its month at its head: of its last edit until it's published, then of the day it was. Going live needs a `published` date on each. A row on Work has the kind of piece and no date (Sean, 2026-12-29); the date is also in the feed and the page's data.

## Tokens (2026-11-23)

Sean asked whether the site runs on a strict system. It didn't: there were 27 font sizes, 19 line heights, about 35 spacing values and 10 radii.
Now everything comes from tokens, and `node tests/tokens.mjs` (run by `npm test`) fails on anything else in the stylesheets written by hand, and on any other font size in `v2.css`.

- **Type, color, fonts and the page's spacing** are the design system's, in `src/styles/v2.css` (`--fs-*`, `--lh-*`, `--ink`, `--link`, `--s1` to `--s13`, `--gap-*`).
- **`src/styles/site.css` adds a few of its own** at its top: two grays and the demos' stripes (`--card`, `--wash`, `--hatch`), a 20px half step (`--s4h`), the pill radius,
  leading that changes for Korean (`--lh-ui`, `--lh-read`, `--lh-heading`) and the motion (`--t-press`, `--t-move`, `--t-reveal`). The first
  design's names (`--fg`, `--t-sm`, `--s-12`) are left only in the `/lab/` files, and `lab.css` points them at these (2026-12-27).
- **A small button you can press has an outline you can see** (`--control`, 3:1 or more on what it sits on, 2026-12-27); `--line` is for edges that only divide. What's picked in a menu is bold with a check, not only a shade.
- **Type follows the reader** (2026-12-26). Type sizes and the page's widest width are in rem, breakpoints in em (container queries in rem), and `html` has no font size,
  so a browser set to larger text gets larger type on every page, in the layout for that much room. At the usual 16px it all comes to the same px as before.
  Spacing, lines and pictures stay in px; a height that has to hold text is in rem. A drawing's own text is sized in the drawing's units, and the drawing grows.
  Paired breakpoints end on .99em, so no window falls between them. `tests/e2e/textsize.mjs` reads every page outside `/lab/` at 150% and 200%, and at 125% on a phone.
- Allowed raw values: em (sup, code and list markers scale with their text), 0, 1–3px optical nudges in spacing, pt in print. A new size or step
  means adding a token first, never a one-off.

## A piece of writing (2026-11-29)

- **Titles say what you'll read.** Sean, 2026-11-29: the claim titles ("Nobody updates the board anymore") were too abstract for someone deciding whether to open a piece. A title names the subject and what you get from it ("We replaced Jira with a board that updates itself"); the dek adds the argument and doesn't repeat the title. The share cards (`scripts/og.mjs`) are re-rendered whenever a title or dek changes.
- **One summary, not three.** The dek is the summary. The TL;DR isn't shown on the page (it still goes to llms.txt and the JSON-LD abstract), because the dek, the TL;DR and the first paragraph said the same thing three times.
- **The lead picture** is the piece's first picture (a figure with an image or a video), or the frontmatter's `lead:` (an image path in the piece) when the first one is a poor opener. It's moved up, never repeated. A piece without a picture has none, and a piece with a demo or its own opening drawing (sola's day) opens with that instead.
- **At a glance** (`glance`, `figure` and `links` in the frontmatter): the facts behind a piece. The piece's one number set big, what I built, my part, the team, how long it took, then the key links. Facts taken from the piece, never a summary of it (that's the dek's job). It's part of the header, before the prose or the demo.
- **Asides go in the margin.** Sources, credits, side numbers and examples are footnotes (`[^1]`), which render as margin notes, so the text column carries only the argument. A note's first baseline sits on the line that refers to it, and its paragraph holds it, so it never runs on beside the next block. A diagram's caption ends on the diagram's bottom edge. `tests/e2e/post.mjs` measures this. Under 1200px there's no margin, and the number opens the note in place, as wide as its paragraph, by tap or by keyboard (`tests/e2e/notes.mjs` opens every one).
- **One hand for marks and spelling (2026-12-26).** Curly quotes and apostrophes everywhere, captions, alt text and front matter included (Markdown only curls the prose). US spelling (color, gray, labeled), "frontend" as one word. In Korean, BAZE for Baze, in capitals (Sean, 2026-12-29; it was 베이즈, and the particle after it is still the one you'd say after 베이즈: BAZE는, BAZE가, BAZE를, BAZE로) and Super Agent as the product writes it. `tests/e2e/links.mjs` checks the marks, the spelling and Super Agent on every page but the resume and `/lab/`.
- **At most half text (2026-11-29).** Sean: the posts are "too text heavy"; "maximum 40~50% text". Measured as height on a 1440px screen: the header and prose against figures, demos and slots. A passage that describes something you could look at (a screen, a before and after, a sequence, a drawing) is cut and replaced by the visual. The argument stays as text.
- **Space around a figure is one group gap over it and the same under it** (64px, 48 on phones), and a block gap (128, 80) when a section starts right after. A figure, an empty frame and a code block set the gap over themselves and none under (`site.css`), because grid margins add up instead of collapsing. Only a taller neighbor makes it more: a heading beside its text, or a long margin note. The lead picture keeps its own block gap. `tests/e2e/rhythm.mjs` measures it.
- **A visual that doesn't exist yet is a slot**, never a stand-in. In the markdown, a paragraph that starts with `[Screenshot:`, `[Video:`, `[Diagram:`, `[Photo:` or `[Chart:` and says what the real thing has to show. The preview draws it as an empty dashed 16:9 frame across the text and the margin (`src/lib/todo.mjs`, `.prose p.slot`). Sean supplies the material; the paragraph is then replaced by a `<figure>`. Slots count as gaps in `src/lib/launch.ts`, so the site can't go live with one left, and they don't count toward reading time.

## The rows never move (2026-11-30)

Sean: rows that opened on hover pushed the list around. So a row is a title with its dek beside it (under it on a phone), the whole row is the link, and
pointing at it only underlines the title. `tests/e2e/rows.mjs` checks that every row's box stays the same on pointer and keyboard.
Between two pieces there is a group gap (64px, 48 on phones) on every page that lists them, Keep reading included, so a dek
clearly belongs to its own title (2026-12-26). It's measured there too. The home has no rows since 2026-12-28; its stories are further apart (next section).

**The case study and every piece end the same way** (`KeepReading.astro`, 2026-12-30): three rows, then All work. A piece lists the case study first,
because someone who opens a piece from a link has often not seen it, then the next two pieces in order. The case study lists the first three pieces, with baze.co beside All work.

## The home tells the pieces (2026-12-28)

The hello, a strip of five pictures, five stories, a short About. It replaced one big picture of the model picker, a section on Baze and the list of rows; the picker is on the case study.

- **The strip** (`.strip`) is the one thing that leaves the margins: it starts on column 1 and runs off the right edge of the window, with part of the next picture showing. A picture is 35% of the window wide (up to 576px, 84% of a phone), so about two and a half show. A picture jumps to its story, and the case study and baze.co are linked right under the row. Four pictures are real screens with pen notes and one is sola's message, all put together by `scripts/og.mjs` into `public/strip/`; run it when a title, a note or a piece's picture changes.
  The work fills the picture to every edge: no colored field, frame or border around it (Sean, 2026-12-28: "get rid of the blue borders"). sola's message is ink on `--card`, which is also the margin the notes stand in, and a 6% ink hairline keeps a white screen off the white page. The share cards keep the blue field.
  **The share cards** (2026-12-31) show the same thing as the page they stand for, in its language. The home's breaks its hello where the page does. A piece with a marked-up screen shows that screen, cut for the card (`card` in `noted.ts`):
  a card is seen about 500px wide in a chat, so its notes are 43px and up. The pen is white on the field and blue on a light screen, where an arrow stops at the edge.
  **The pen on the screens** (Sean, 2026-12-29; `src/data/noted.ts` has every picture: which file, which part, which marks, which words, in the order the pen goes). A note here is something a person going over the printout would really write: this is wrong,
  missing, repeated, or worth asking (Sean: "insightful and things that people would actually annotate if it were printed, not just random notes"). It never says what the screen already shows, like "the one black button", and the piece has the answer to it
  (`from`, which e2e looks for on the page). The mark fits the thought: a ring round what the question is about, a line through what should go, numbers on what's repeated, an arrow when the words are away from the thing. One thought to a picture, two at most, each 8 words or fewer.
  Korean notes are what a Korean speaker would scribble, not the English put into Korean, and the marks are placed on the Korean capture. A screen is a plain cut of the file the piece shows, in the page's language, and `strip` compares it with that file outside the pen. The words stand beside it or on an empty part of it and cover
  nothing it says, and no mark is cut off by the picture's edge; `strip` checks both. When the screen isn't ours, its owner and year are in small type in the corner. Phones get a cut of their own (`-phone`, under 768px), tighter, with the same thought and as many of the marks as fit whole. To change a picture, edit its entry and run `og.mjs`.
  **How it moves** (from julius.fm, at Sean's ask, 2026-12-28; `src/scripts/strip.ts`): a picture you click leaves the row, grows and lands on its story's figure, so that the screen in it lies on the same screen there (`src/data/strip.ts`; its margin is cut off at the figure's edge), or fades into it when the story shows something else. It's a copy (420ms, `--ease-inout`); the link itself is a plain jump, so the address, focus and scrolling never wait. Pointing at a picture brings it 3% closer, inside the gap, so no box moves. A mouse can drag the row; it glides on and stops on a picture. On the first page of a visit the row closes up toward its first picture, which stays where it is. Reduced motion, `?still=1` and the keyboard get none of it. Left out on purpose: his cards tilt on the way.
  **The row moves by itself** (Sean, 2026-12-29: "Add the carousel auto-scroll his way"; `src/scripts/strip-drift.ts`; it was left out until then). 35px a second to the left, as measured on julius.fm. It stops dead under the mouse and goes on when the mouse has left; the wheel, a trackpad, a drag, a finger and the keyboard move it as before. It has no end: the five pictures stand in the row again, hidden from the keyboard and from screen readers, and after two rounds it steps back by exactly one, onto the same pictures and between two pen drawings, so nothing on screen changes. Ours alone: the button under the row stops it too, and it holds while a key has the focus in it, under a finger, for three seconds after you moved it, while a picture travels, and off screen. Reduced motion, `?still=1`, data saver, paper and no script: the plain row, five pictures and an end.
  **What moves inside the pictures** (Sean, 2026-12-28: "can we have each gallery item lightly animated like julius.fm?"; `src/scripts/strip-play.ts`). His cards are short silent films of the work. Here the pen marks up its screen again in the order a person would: the marks one by one (a number right after its ring), then each note line by line with its arrow, and the screen itself never moves. However much there is to draw, the pen is done in 3.3 seconds: with more marks it goes faster. In sola's picture the message arrives under the time. The strokes are the picture's own, uncovered along the way the pen went (`og.mjs` writes that to `src/data/strip-pen.json`) over the same screens without the pen (`-bare-`). It's a layer over the still picture, it ends on the still picture, and then it's gone, so the still picture is the first and the last thing you see.
  They take turns from left to right: one starts every 2.4 seconds, each lasts about 3 to 4.7 and then rests at least 7. Only pictures at least half on screen, after the page has loaded. All of it holds still while the row moves, while a picture travels (it leaves as it is at that moment) and in a hidden tab. It repeats, so a small button at the end of the links' row stops it (WCAG 2.2.2), for the rest of the visit. Reduced motion, `?still=1`, data saver, paper and no script: the still pictures, and no button.
- **A story** (`Story.astro`) has no words of its own: the piece's title and dek, the link, and one of its figures, cut out of the built piece. One paragraph, the dek, since 2026-12-29; a second one from the piece made each story longer than it needed to be here. To change a story, change the piece. Which figure is `PICK` in `src/views/Home.astro`; the build stops when one is gone, or when a listed piece has no story.
- **The home's spacing** (2026-12-29, Sean: "isn't the space between the heading and body for each project on the landing page a bit narrow??"): in a story, 48 from the title to its words, 16 to the link, 64 to the figure, picture or drawing alike, and 128 to the next story. On a phone 24, 8, 48 and 80. A note over a picture counts as the picture's top. Work and About stand 64 (48) over what they name, and the short About's places 48 under its paragraph and 32 over its link, at every width. Each step up is a step out, so a gap says what belongs together. `tests/e2e/home.mjs` measures it.
- **One short film**, on the Baze story (`.clip`, `src/lib/figures.ts`): in Korean it plays once, silent, when you reach it; in English it waits for a press (rule 6). It's there because it shows the change from the old look to the new one. The planning board keeps its picture here, and its film is in the piece (Sean, 2026-12-28): the board only shows up 11 seconds in.
- **The hand** is on the strip's screens and on the planning board's figure. Marks in the text stay in the piece.
- **The order is the home's own**, Baze first. Work keeps the pieces' own order after it.

## The library (2026-12-27)

[`/library/`](https://seanpark.page/library/) shows every part of the site on one page: colors, type and spacing, each component with its states and on a phone, the hand-drawn annotations, and which
pages use what. It's behind the gate and noindex. The one way in is a link in the footer: it's in no menu, sitemap or feed.
Its own bar keeps the groups, the part you're in and a step either way on screen; all of it is drawn from `src/library/contents.ts`.

- **It never keeps a copy.** Components are cut out of the real pages while the site builds, sizes and colors are read from the stylesheets, and the annotations come from `src/annotate/variants.ts`. Change the site and the library has changed.
- **A new component gets a line in `src/library/parts.ts`**: where it is on a page, and when to use it. The `library` tests fail when a component or a class name isn't shown.
- **The pieces use the annotations**: put `data-pen` on words the text already has, or `data-note` on a figure, and the piece brings the kit's script and styles by itself. The home brings the kit's styles for the note one of its figures carries. The case study still uses the marks in `src/scripts/hand.ts`.

## Tried and cut

What the first design had (October to December 2026) and v2 doesn't. The code is in the git history; `/lab/` keeps the pieces worth comparing.

- **A fixed rail** beside the page with the section, the contents and the email. v2 has a nav and a footer on every page, and no contents list.
- **Cream paper, a serif and one seal-red accent, with a dark theme.** v2 is ink on white, and the color is in the marks.
- **Titles that acted out their claim** when you pointed at them, **hover cards** on links, and an opening animation of the moon. In v2 nothing moves on hover, and the page shows at once.
- **A tilted wall of drifting screens** as the home page's picture. v2 showed one real screen, big enough to read, until the strip (2026-12-28). Since 2026-12-29 the strip's row moves by itself, at Sean's ask, straight and slowly enough to read, and since 2026-12-28 something small moves inside its pictures.
- **A strip of sample decks** in that spot, and until 2026-12-27 on the case study. Sean: it "doesn't really represent my work".
- **A schematic with invented tool names.** Sean: "If we don't have materials, then we shouldn't just make it up". Everything shown as the product is a real capture, and a drawing says it's a drawing.

## The resume (2026-12-15)
- `/resume/` (engineering-led, the default) and `/resume/pm/` (PM-led) come from one source, `src/data/resume.ts`: shared items have no `only`, the rest say which version they belong to. The copy is Sean's approved wording; change it there, never in the page.
- It's a document in site v2's look (2026-12-23): white, ink, Host Grotesk at 400 and 600, v2's title/h2/lead/body sizes, headings on column 1, text on column 4, dates on column 10, space instead of rules. Riso blue is only on what you can follow or press (the contact links, Download PDF). No handwriting: the hand marks a decision in a story, and a resume has none. Standard headings (Experience, Education, Skills), every line real text in reading order, links written out. No nav, footer, motion, dark theme or toggle between the versions. English only.
- One control: "Download PDF", which downloads the version you're on. CI prints both PDFs from the built pages (`scripts/resume-pdf.sh` in the deploy workflow) with the print rules in `src/styles/resume.css`: one US Letter page, one column, no button. The deploy fails if a PDF runs to a second page or its text can't be extracted, so after a copy change, check it still fits. Both print at 9.75pt on a 7in column; the PM version has fewer lines, so it gets more leading and space.
- `src/styles/resume.css` stands alone (no v2.css or site.css): it copies the few design-system tokens it uses, so carry a palette or type-scale change over by hand. Its fonts are static cuts of Host Grotesk (`scripts/resume-fonts.py`), because Chrome turns a variable font into Type 3 in a PDF. Host Grotesk has no ₩, so the script draws one. The PDF check fails on any fallback font. Copy uses typographic marks (’ and ×) and no →.
- Open to anyone with the link while the rest of the site is gated (its own layout has no gate), but noindex and not linked from any page, the sitemap, the feed or llms.txt until Sean says otherwise.
