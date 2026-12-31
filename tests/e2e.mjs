// The browser checks: the built site, both languages, in Chrome. Run them with `npm run test:e2e`: tests/run.sh builds with
// a throwaway preview key, serves dist/ on $PORT and starts this file. Screenshots go to $OUT/shots.
// Each group is a file in tests/e2e/ and runs in the order below. PART=layout,nav runs only those; all of them take about
// 35 minutes. Exits 1 if a check fails.
import fs from 'node:fs';
import { browser, errors, fails, ok, openBrowser, OUT, passes, setPhase } from './helpers.mjs';

const GROUPS = [
  // the frame and the grid, on every page
  'layout', 'widths', 'tablet', 'rhythm', 'post', 'notes', 'cls', 'styles',
  // what it does: page swaps, keys, touch, reduced motion, the gate
  'nav', 'paper', 'copy', 'touch', 'mock', 'reduced', 'firstvisit', 'gate',
  // links, words and pages
  'links', 'ko', 'home', 'about', 'strip', 'strip-play', 'strip-drift', 'rows', 'screens', 'lab', 'library', 'resume',
  // the picture viewer, the recordings and the figures
  'travel', 'passes', 'play', 'clips', 'pictures', 'model', 'paints', 'records', 'board', 'spotify', 'song', 'sources', 'english', 'swap',
  // on paper, and at the reader's own text size
  'print', 'textsize',
];
const WITH = { spotify: ['song'] }; // the drawn screen sits among Spotify's own, so asking for spotify checks it too

const PART = process.env.PART || 'all';
const asked = PART === 'all' ? GROUPS : PART.split(',').flatMap((k) => [k, ...(WITH[k] || [])]);
// a typo in PART would run nothing and pass, and so would a file that isn't in the list
const stop = (why) => { console.log(`FAIL ${why}`); process.exit(1); };
const unknown = asked.filter((k) => !GROUPS.includes(k));
if (unknown.length) stop(`no such group: ${unknown.join(', ')}. There are: ${GROUPS.join(', ')}`);
const unlisted = fs.readdirSync(new URL('./e2e/', import.meta.url)).filter((f) => f.endsWith('.mjs') && !GROUPS.includes(f.slice(0, -4)));
if (unlisted.length) stop(`not in GROUPS, so it never runs: ${unlisted.join(', ')}`);

// all of them load first, so one with a broken import stops every run, not only the one that asks for it
const groups = Object.fromEntries(await Promise.all(GROUPS.map(async (k) => [k, (await import(`./e2e/${k}.mjs`)).default])));

fs.mkdirSync(OUT + '/shots', { recursive: true });
await openBrowser();
for (const name of GROUPS.filter((k) => asked.includes(k))) {
  setPhase(name);
  await groups[name]();
}
ok('no JS errors anywhere', errors.length === 0, [...new Set(errors)].slice(0, 15).join('\n   '));
console.log(`\n${passes} passing, ${fails} failing`);
await browser.close();
process.exit(fails ? 1 : 0);
