// One part of a real page, with the elements around it kept as empty shells, so it gets the styles and the place on the grid it has there.
import { parse, type HTMLElement } from 'node-html-parser';
import type { Page } from './pages';
import type { Sample, State } from './parts';

export interface Cut { open: string; html: string; close: string; page: Page }

const find = (list: Page[], { sel, from }: Sample) => {
  for (const page of from ? list.filter((p) => p.path.replace(/^\/ko/, '') === from) : list) { const el = page.root.querySelector(sel); if (el) return { page, el }; }
};
/** ids already on this page: a sample that brings one again gets a new name for it, and so does whatever points at it. */
function fresh(html: string, ids: Set<string>, key: string) {
  for (const [, id] of [...html.matchAll(/\sid="([^"]+)"/g)]) {
    if (!ids.has(id)) { ids.add(id); continue; }
    let n = 1; while (ids.has(`${key}-${id}-${n}`)) n++;
    const now = `${key}-${id}-${n}`; ids.add(now);
    html = html.replaceAll(` id="${id}"`, ` id="${now}"`).replace(new RegExp(`( (?:for|aria-labelledby|aria-describedby)=")${id.replace(/\W/g, '\\$&')}"`, 'g'), `$1${now}"`).replaceAll(`="#${id}"`, `="#${now}"`);
  }
  return html;
}
function change(html: string, { on, cls, text, attr = {} }: State) {
  const root = parse(html), el = root.querySelector(on);
  if (!el) return html;
  if (cls) el.classList.add(cls);
  if (text) el.textContent = text;
  for (const k in attr) if (attr[k] === null) el.removeAttribute(k); else el.setAttribute(k, attr[k]!);
  return root.toString();
}
export function cut(list: Page[], s: Sample, ids: Set<string>, key: string, state?: State): Cut | undefined {
  const hit = find(list, s); if (!hit) return;
  const { page, el } = hit;
  let html = el.outerHTML, next: HTMLElement | null = el, open = '', close = '';
  for (let i = 1; i < (s.take ?? 1) && (next = next.nextElementSibling); i++) html += next.outerHTML;
  html = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
  if (state) html = change(html, state);
  for (let a = el.parentNode; a?.tagName && !['MAIN', 'BODY', 'HTML'].includes(a.tagName); a = a.parentNode) {
    const tag = a.tagName.toLowerCase(), keep = ['class', 'style', 'lang', ...(s.whole ? ['data-where'] : [])].filter((k) => a.hasAttribute(k)).map((k) => ` ${k}="${(k === 'class' && s.drop ? a.getAttribute(k)!.split(' ').filter((c) => c !== s.drop).join(' ') : a.getAttribute(k)!).replace(/"/g, '&quot;')}"`).join('');
    open = `<${tag}${keep} data-shell>${open}`; close += `</${tag}>`;
  }
  return { open, html: fresh(html, ids, key), close, page };
}
export const usedOn = (list: Page[], sels: string[]) => list.filter((p) => sels.some((s) => p.root.querySelector(s)));
