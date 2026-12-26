// Token check (2026-11-23): the site's type, leading, spacing and radii come only from the tokens in src/styles/v2.css, the names
// v2-bridge.css gives them, and the spacing at the top of global.css (see DESIGN.md, "Tokens"). Run from the repo root: node tests/tokens.mjs. Exits 1 on any miss.
// Allowed raw values: em (sup, code, list markers scale with their text), 0, 1–3px optical nudges in spacing,
// 50% radius for circles, pt inside @media print, and the token definitions themselves.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
// Site v2 (2026-12-21): the sizes are the design system's (--fs-*: display, h2, hand, body, small; prototypes/seanpark-ds/ds.css).
// src/styles/v2.css is assembled from that design system and the prototype's shell (its own source of truth, checked there),
// so here it only has to take its type sizes from those tokens; every hand-written stylesheet gets the full check below.
const strip = (x) => x.replace(/\/\*[\s\S]*?\*\//g, '');
const GEN = ['v2.css'];
const bad = [];
for (const f of GEN) for (const m of strip(readFileSync(join('src/styles', f), 'utf8')).matchAll(/(?<![-\w])font-size\s*:\s*([^;{}]+)/g))
  if (!/^(var\(--fs-\w+\)|calc\(var\(--fs-\w+\) \* var\(--[\w-]+\)\)|[\d.]+em|inherit)$/.test(m[1].trim())) bad.push(`v2.css font-size:${m[1].trim()}`);
// every other stylesheet in src/styles
let css = readdirSync('src/styles').filter((f) => f.endsWith('.css') && !GEN.includes(f)).map((f) => readFileSync(join('src/styles', f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
css = css.replace(/@media print\{[\s\S]*?\n\}/g, ''); // print sizes stay in pt (every stylesheet's print block)
const decls = [...css.matchAll(/(?<![-\w])([a-z-]+)\s*:\s*([^;{}]+)/g)].map((m) => [m[1], m[2].trim()]);
for (const [prop, val] of decls) {
  if (prop === 'font-size' && !/^(var\(--(t|fs)-[\w]+\)|[\d.]+em|inherit)$/.test(val)) bad.push(`${prop}:${val}`);
  if (prop === 'font' && !/^inherit$/.test(val) && !/^(\d{3} )?(var\(--t-\w+\)|[\d.]+em)(\/(var\(--lh-\w+\)))? /.test(val)) bad.push(`${prop}:${val}`);
  if (prop === 'line-height' && !/^(var\(--lh-\w+\)|0|normal|inherit)$/.test(val)) bad.push(`${prop}:${val}`);
  if (/^(margin|padding|scroll-margin)(-[a-z-]+)?$|^(row-|column-)?gap$/.test(prop)) for (const n of val.matchAll(/(\d+(?:\.\d+)?)px/g)) if (+n[1] > 3) bad.push(`${prop}:${val}`);
  if (prop === 'border-radius' && !/^(var\(--r-\w+\)|50%|0)( (var\(--r-\w+\)|50%|0))*$/.test(val)) bad.push(`${prop}:${val}`);
}
// type follows the text size set in the reader's browser (2026-12-26): sizes in rem, page widths in em, and nothing resets what a rem is
const page = strip(readFileSync('src/pages/under-construction.astro', 'utf8')), all = readdirSync('src/styles').filter((f) => f.endsWith('.css')).map((f) => strip(readFileSync(join('src/styles', f), 'utf8'))).join('\n') + page;
for (const m of all.matchAll(/--(?:fs-[\w-]+|maxw)\s*:\s*[^;}]*\dpx[^;}]*/g)) bad.push(`px, not rem: ${m[0].trim()}`);
for (const m of page.matchAll(/font(?:-size)?\s*:\s*[^;}]*\dpx[^;}]*/g)) bad.push(`under-construction, px, not rem: ${m[0].trim()}`);
for (const m of all.matchAll(/(?:^|[},;\s])(?:html|:root)(?:[.:[][^{},\s]*)?\s*(?:,[^{}]*)?\{[^{}]*?(?<![-\w])font(?:-size)?\s*:[^;}]+/g)) bad.push(`a font size on html changes every rem: ${m[0].trim().slice(0, 80)}`);
const every = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? every(join(d, f)) : [join(d, f)]));
for (const f of every('src').filter((f) => /\.(css|astro|ts)$/.test(f))) for (const m of readFileSync(f, 'utf8').matchAll(/(?:@(?:media|container)[^{]*|(?:matchMedia\(|media=)[^)]*)width\s*[:<>=]+\s*[\d.]+px/g)) bad.push(`${f}: a page width in px, not em: ${m[0].slice(0, 80)}`);
// inline styles in templates may not set type or spacing either
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk('src').filter((f) => /\.(astro|ts|md)$/.test(f) && !/under-construction/.test(f)))
  for (const m of readFileSync(f, 'utf8').matchAll(/style=["'{`][^"'}`]*(font-size|line-height|margin|padding)\s*:\s*[^;"'}`]*\d+px/g)) bad.push(`${f}: ${m[0].slice(0, 80)}`);
const uniq = [...new Set(bad)];
console.log(uniq.length ? 'FAIL tokens:\n  ' + uniq.join('\n  ') : 'PASS tokens: type, leading, spacing and radii all come from the scale');
process.exit(uniq.length ? 1 : 0);
