// The design tokens as the stylesheets have them (v2.css and site.css, their :root blocks), for the library's first section. Read at build
// time, so a changed token changes there too and a new one shows up by itself.
import v2 from '../styles/v2.css?raw';
import site from '../styles/site.css?raw';

type Map1 = Record<string, string>;
const PHONE = '(max-width:47.99em)';
const css = (v2 + site).replace(/\/\*[\s\S]*?\*\//g, '');
const wide: Map1 = {}, phone: Map1 = {};
for (const [, media, body] of css.matchAll(/(?:@media\s*([^{]+?)\s*\{\s*)?(?<![\w-]):root\{([^}]*)\}/g)) {
  if (media && media !== PHONE) continue;
  for (const [, k, v] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) (media ? phone : wide)[k] = v.trim();
}
const small = { ...wide, ...phone };
const resolve = (v: string, m: Map1): string => { for (let i = 0; i < 9 && v.includes('var('); i++) v = v.replace(/var\((--[\w-]+)\)/g, (_, k) => m[k] ?? ''); return v; };
export const value = (k: string, m: 'wide' | 'phone' = 'wide') => resolve(`var(${k})`, m === 'wide' ? wide : small);

/** A length in px in a window that wide: rem, vw, clamp() and max() worked out. */
function px(v: string, W: number): number {
  const n = (s: string): number => { const [, a, u] = s.trim().match(/^(-?[\d.]+)(rem|vw|px)?$/) ?? [, '0']; return +a! * (u === 'rem' ? 16 : u === 'vw' ? W / 100 : 1); };
  const f = v.match(/^(clamp|max)\((.*)\)$/), a = f ? f[2].split(',').map(n) : [n(v)];
  return Math.round(f?.[1] === 'clamp' ? Math.max(a[0], Math.min(a[1], a[2])) : Math.max(...a));
}
const names = (re: RegExp) => Object.keys(wide).filter((k) => re.test(k));
export interface Size { k: string; wide: number; phone: number }
const sizes = (re: RegExp): Size[] => names(re).map((k) => ({ k, wide: px(value(k), 1440), phone: px(value(k, 'phone'), 390) }));

// ── colors: one swatch per color, with every name it goes by
const rgb = (c: string): number[] | undefined => {
  const h = c.match(/^#([\da-f]{6})$/i); if (h) return [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16));
  const r = c.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/); if (!r) return;
  const a = +(r[4] ?? 1); return [1, 2, 3].map((i) => +r[i] * a + 255 * (1 - a)); // on the white page
};
const lum = (c: number[]) => c.map((x) => x / 255).map((x) => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
export interface Color { css: string; names: string[]; contrast: string }
const by = new Map<string, Color>();
for (const k of Object.keys(wide)) {
  const v = value(k), c = rgb(v); if (!c) continue;
  const key = v.toUpperCase().replace(/\s/g, ''), had = by.get(key);
  if (had) had.names.push(k); else by.set(key, { css: /^#/.test(v) ? v.toUpperCase() : v, names: [k], contrast: (1.05 / (lum(c) + .05)).toFixed(1) });
}
export const colors = [...by.values()];
export const type = sizes(/^--fs-/).sort((a, b) => b.wide - a.wide || a.k.localeCompare(b.k));
export const steps = sizes(/^--s\d+h?$/).sort((a, b) => a.wide - b.wide);
export const gaps = sizes(/^--gap-/).sort((a, b) => a.wide - b.wide);
export const radii = sizes(/^--r-/).sort((a, b) => a.wide - b.wide);
export const times = names(/^--(dur|t)-/).map((k) => ({ k, ms: parseFloat(value(k)) })).sort((a, b) => a.ms - b.ms);
export const curves = names(/^--ease-/).map((k) => ({ k, v: value(k) }));
export const weights = names(/^--(sans-w|sans-w-strong|hand-pen-w|hand-marker-w)$/).map((k) => ({ k, v: value(k), hand: /hand/.test(k) }));
export const grid = { cols: +value('--cols'), phone: +value('--cols', 'phone'), margin: value('--m'), gutter: value('--gutter'), marginPhone: value('--m', 'phone'), gutterPhone: value('--gutter', 'phone') };
