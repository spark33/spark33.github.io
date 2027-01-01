// Every part of the site the library shows, in order. Each sample is cut out of a real page (cut.ts), so this list only says where to find it
// and when to use it. A new component gets a line here: tests/e2e/library.mjs fails when a file in src/components, or a class name on
// any page, doesn't show up in the library.
import { CLIENT, type Lang } from '../i18n';

/** A sample in another state. `on` is what changes: a class (ps-hover, ps-focus, ps-press: src/scripts/library.ts), its words, or attributes. */
export interface State { name: string; on: string; cls?: string; text?: string; attr?: Record<string, string | null> }
/** sel: where it is on a page; from: which page (else the first that has it); take: this many elements from there; label: what tells it from the
 *  part's other samples; small: sits in a row with the others; whole: a piece's own end, moon included; wide: not in the phone frame;
 *  drop: a class its parents lose, so a script doesn't take one button for the whole demo. live: a component with a script, rendered itself. */
export interface Sample { sel: string; from?: string; take?: number; label?: string; small?: boolean; whole?: boolean; wide?: boolean; drop?: string; live?: 'mock'; states?: State[] }
/** src: the components it's made of. used: what to look for on the pages, when the samples' own selectors say too much. phone: the height of its phone frame until the frame has measured itself; 0: no frame. */
export interface Part { id: string; name: string; use: string; src?: string[]; used?: string; samples: Sample[]; phone: number; phoneState?: State; onlyEn?: true }

const press = (on: string): State[] => [{ name: 'Hover', on, cls: 'ps-hover' }, { name: 'Focus', on, cls: 'ps-focus' }];

export const parts = (lang: Lang): [string, Part[]][] => {
  const c = CLIENT[lang];
  return [
    ['The frame', [
      { id: 'menu', name: 'Menu', use: 'On every page. The page you’re on is underlined. The other language goes by its shortest name.', samples: [{ sel: 'header.wrap', from: '/work/', states: press('.links a') }], phone: 68 },
      { id: 'links', name: 'Buttons and links', use: 'A small button has an outline. Everything else is a link. There’s no filled button.', phone: 0, samples: [
        { sel: '.replay', label: 'Small button', small: true, drop: 'mock', states: press('.replay') },
        { sel: '.links.more .link', label: 'Link', small: true, states: press('.link') },
        { sel: '.pend .copy', label: 'Copy link', small: true, states: [...press('.copy'), { name: 'Copied', on: '.copy', text: c.copied }] },
      ] },
      { id: 'footer', name: 'Footer', use: 'On every page. The one field of color. Copy is for people whose mail isn’t set up.', phone: 420, samples: [
        { sel: '.site-foot' }, { sel: '.mailrow .copy', label: 'Copy', small: true, states: [...press('.copy'), { name: 'Copied', on: '.copy', text: c.copied }, { name: 'If it can’t copy', on: '.copy', text: c.picked }] },
      ] },
    ]],
    ['Page heads', [
      { id: 'hello', name: 'Hello', use: 'The home page only. The hello has a line of its own, and what I do starts the next.', used: 'h1.hello', samples: [{ sel: '.page-head > h1', from: '/', take: 2 }], phone: 330 },
      { id: 'head', name: 'Page head', use: 'Title on column 1, lead on column 3. On About the lead has small drawings in it, and my song’s dandelion.', used: '.page-head:not(.essay-head) > h1:not(.hello)', samples: [{ sel: '.page-head', from: '/about/' }], phone: 920 },
      { id: 'piece-head', name: 'Head of a piece', use: 'Title, dek, the facts line, and the glance card on column 9.', src: ['Title', 'PostMeta'], used: '.post .essay-head', samples: [{ sel: '.essay-head', from: '/work/the-sheet/' }], phone: 960 },
      { id: 'case-head', name: 'Head of the case study', use: 'The old name struck out, the film, and the facts.', used: '.case .essay-head', samples: [{ sel: '.essay-head', from: '/work/baze/' }], phone: 1080 },
      { id: 'glance', name: 'Glance card', use: 'The facts behind a piece: one number, then who, how long and where to look. Never a summary.', samples: [{ sel: '.glance', from: '/work/sola/' }], phone: 560 },
    ]],
    ['Text', [
      { id: 'section', name: 'Section', use: 'Heading on column 1, words on column 3. In a piece, # copies a link to the section.', phone: 260, samples: [
        { sel: '.prose > h2', from: '/work/the-sheet/', take: 2, states: [{ name: 'Hover', on: 'h2', cls: 'ps-hover' }] },
      ] },
      { id: 'story', name: 'Story', use: 'The home page: a piece told in place, in its own words, with one of its figures.', src: ['Story'], samples: [{ sel: '.story', from: '/' }], phone: 900 },
      { id: 'notes', name: 'Margin note', use: 'Sources, credits and asides. Beside the line on a wide screen; under 1200px the number opens it.', samples: [{ sel: '.prose > p:has(.sn)' }], phone: 520, phoneState: { name: 'Open', on: '.sntoggle', attr: { checked: '' } } },
      { id: 'gray', name: 'Gray line', use: 'Under the words it belongs to: sources, where I tried it.', samples: [{ sel: '.case .src' }, { sel: '.post .tried' }], phone: 240 },
      { id: 'list', name: 'List', use: 'Steps or parallel things. Numbers only when the order matters.', samples: [{ sel: '.prose > ol' }, { sel: '.prose > ul' }], phone: 420 },
      { id: 'quote', name: 'Typed message', use: 'Something I typed, word for word.', samples: [{ sel: '.prose > blockquote' }], phone: 160 },
      { id: 'code', name: 'Command', use: 'Something to run. Copy sits beside it.', samples: [{ sel: '.prose > pre' }], phone: 160 },
      { id: 'rows', name: 'Rows', use: 'Any list of pieces. Where the case study is listed, it comes first. The whole row is the link, and nothing moves.', src: ['WritingRows'], phone: 900, samples: [
        { sel: '.rows > li', from: '/work/', take: 2 }, { sel: '.keep .rows > li', wide: true, states: press('.row') },
      ] },
      { id: 'places', name: 'Places', use: 'Where I’ve worked, the same on the home page and on About, and what I measured on the case study.', samples: [{ sel: '.cv', from: '/' }], phone: 520 },
      { id: 'end', name: 'End of a piece', use: 'Tonight’s moon after the last line, a way to write back, then what to read next. The case study ends on three rows too.', src: ['KeepReading'], samples: [{ sel: '.prose > p:last-child', from: '/work/the-sheet/', whole: true }, { sel: '.pfoot' }, { sel: '.keep .sec-head' }], phone: 300 },
    ]],
    ['Pictures', [
      { id: 'picture', name: 'Picture', use: 'A real screen, big. A click opens it at full size; on a phone a tap opens it on the part to read.', src: ['Zoom'], samples: [{ sel: '.fig.expand', from: '/work/baze/' }], phone: 700 },
      { id: 'strip', name: 'Strip', use: 'The home page only. One picture per piece: a real screen with pen notes, or its message. It runs off the right edge; a picture you click travels to its story, and a mouse can drag the row. Each picture has one small motion, one picture after another, and a button under the row stops it. The case study and the product are under it.', samples: [{ sel: '.strip', from: '/', take: 2, states: press('li:first-child a') }], phone: 320 },
      { id: 'lead', name: 'Lead picture', use: 'Opens a piece, across the page. Its hand note sits over it.', src: ['LeadSplit'], samples: [{ sel: '.pbody > .lead', from: '/work/the-sheet/' }], phone: 720 },
      { id: 'noted', name: 'Picture with a hand note', use: 'When one spot is the point. The note hangs in the margin and never sits on the picture.', samples: [{ sel: '.prose figure:has(.mnote)' }], phone: 780 },
      { id: 'language', name: 'Language switch', use: 'A Korean screen on an English page. The translated one shows first.', samples: [{ sel: '.prose figure:has(.swap):not(:has(.mnote))' }], phone: 640, onlyEn: true },
      { id: 'pair', name: 'Two pictures', use: 'Two things to compare, the same size.', samples: [{ sel: '.fig.two' }, { sel: '.prose figure.two' }], phone: 720 },
      { id: 'before-after', name: 'Before and after', use: 'The same thing, twice, at the same size, each with its name.', samples: [{ sel: 'figure.ba' }, { sel: '.lens', wide: true }, { sel: 'figure:has(.edge)', wide: true }, { sel: '.ba.join', wide: true }, { sel: '.ba.menu', wide: true }], phone: 980 },
      { id: 'recording', name: 'Recording', use: 'Waits as a picture with one button. Never plays by itself.', samples: [{ sel: '.prose figure:has(.vplay):not(:has(.clip))' }], phone: 380 },
      { id: 'clip', name: 'Clip', use: 'A short silent film. Plays once when you reach it, and a button stops it or plays it again. The color essay’s waits for a press in English. With reduced motion or data saver it’s a picture with a play button.', samples: [{ sel: '.prose figure:has(.clip)' }], phone: 380 },
      { id: 'references', name: 'References', use: 'Products I learned from, one crop each, with what to look at.', samples: [{ sel: '.refs:not(.drained)' }, { sel: '.drained' }], phone: 1500 },
    ]],
    ['Tables and drawings', [
      { id: 'grid-table', name: 'Table', use: 'One answer per cell. It fits a phone without scrolling.', samples: [{ sel: '.crrud' }], phone: 980 },
      { id: 'flow', name: 'Statuses', use: 'Steps in a row. A solid box moves by itself.', samples: [{ sel: '.flow' }], phone: 460 },
      { id: 'lanes', name: 'Two lanes', use: 'Who does what in a loop.', samples: [{ sel: '.lanes' }], phone: 760 },
      { id: 'rules', name: 'What I typed, what it became', use: 'A message, and the rule that came out of it.', samples: [{ sel: '.rules' }], phone: 720 },
      { id: 'diamond', name: 'Double diamond', use: 'Where a team opens up and where it closes.', samples: [{ sel: '.dd' }], phone: 340 },
      { id: 'heights', name: 'Screen heights', use: 'How much of a screen something takes, to scale.', samples: [{ sel: '.pxs' }], phone: 400 },
      { id: 'match', name: 'Many messages, one task', use: 'Requests in different words, and the one thing they ask for. The messages are made up, and the caption says so.', samples: [{ sel: '.match' }], phone: 640 },
      { id: 'screens', name: 'Screens side by side', use: 'Versions of a page I compared, as real screens, each with its name and what it was like. The one I chose is the biggest.', src: ['Screens'], samples: [{ sel: '.screens', from: '/work/baze/' }], phone: 1500 },
      { id: 'kept', name: 'Kept and reworked', use: 'Two short lists side by side.', samples: [{ sel: '.kept' }], phone: 480 },
      { id: 'counts', name: 'A count, before and after', use: 'The two bars of a thing right under each other, all on one scale.', samples: [{ sel: '.drop', from: '/work/redesign-skill/' }], phone: 420 },
      { id: 'moves', name: 'A drawing that changes', use: 'Only for a thing made out of parts of others. The parts stay up long enough to read, then it puts itself together once; the buttons go back.', samples: [{ sel: '.mo-mix', from: '/work/redesign-skill/' }], phone: 620 },
      { id: 'messages', name: 'A day of messages', use: 'Few moments in a long day, to scale.', src: ['AgentDay'], samples: [{ sel: '.sday' }], phone: 620 },
      { id: 'mornings', name: 'Mornings', use: 'The same slots, before and after.', samples: [{ sel: '.mornings', from: '/work/sola/' }], phone: 980 },
      { id: 'records', name: 'Records', use: 'What a tool says, field by field. A gray bar is private.', samples: [{ sel: '.hits' }], phone: 1200 },
      { id: 'grades', name: 'Grades', use: 'A line per case: a full dot passed, a half dot partly.', samples: [{ sel: '.replays' }], phone: 900 },
      { id: 'model', name: 'Data model', use: 'Things in ink boxes, what happens between them in the pen.', samples: [{ sel: '.model', from: '/work/data-model/' }], phone: 780 },
      { id: 'way-here', name: 'Map', use: 'Where I’ve lived, and a line for each move.', samples: [{ sel: '.beside', from: '/about/' }], phone: 720 },
      { id: 'missing-screen', name: 'A screen that doesn’t exist', use: 'A sketch. The caption says the numbers are made up.', samples: [{ sel: '.song' }], phone: 740 },
      { id: 'paints', name: 'Swatches', use: 'Colors a piece is about, big enough to judge.', samples: [{ sel: '.paints' }], phone: 520 },
      { id: 'skins', name: 'One screen, many colors', use: 'The same drawn screen in each set of colors, so only the color changes.', samples: [{ sel: '.skins' }], phone: 1280 },
      { id: 'pairs', name: 'Contrast pairs', use: 'Two colors as they’d meet, with the measured ratio.', samples: [{ sel: '.sends' }], phone: 380 },
    ]],
    ['Demos', [
      { id: 'mock', name: 'Baze demo', use: 'Plays once when you reach it, and stops when you touch it.', src: ['BazeMock'], samples: [{ sel: '.mock', live: 'mock' }], phone: 380 },
      { id: 'tint', name: 'Color choice', use: 'Pick one and every blue on this page follows.', samples: [{ sel: '.tint' }], phone: 640 },
    ]],
    ['Pages of their own', [
      { id: 'not-found', name: '404', use: 'Any address that isn’t there, in either language.', samples: [{ sel: '.nf' }], phone: 520 },
    ]],
  ];
};
/** Components no page of the site uses now: shown from /library/tried/. */
export const TRIED: { name: string; src: string; use: string; h: number }[] = [
  { name: 'Filmstrip', src: 'FilmStrip', use: 'Tried on the home page: one screen at a time.', h: 720 },
  { name: 'Wall of screens', src: 'WorkReel', use: 'Tried on the home page: many screens, drifting.', h: 720 },
  { name: 'Two doors', src: 'SparkleDoors', use: 'One feature behind an icon, and behind words.', h: 420 },
  { name: 'First glance card', src: 'Glance', use: 'The first design’s card. Pieces draw their own now.', h: 420 },
];
/** Components with nothing to look at. */
export const UNSEEN: Record<string, string> = { Analytics: 'Counts visits. Nothing on the page.' };
