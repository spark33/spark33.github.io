// What a piece of writing does in the browser: links to its sections, Copy on commands and on the piece, its margin notes, and tonight's
// moon after its last line. Loaded by src/views/Post.astro, and by the library (/library/), whose samples are parts of a piece: only a whole one
// (data-where) gets the moon.
import { phaseNow, moonPath, everyPage, onLeave } from './site';
import { client } from '../i18n';
everyPage(() => document.querySelectorAll<HTMLElement>('.post .prose').forEach((prose) => {
  const L = client();
  const url = () => location.origin + location.pathname;
  const back = new WeakMap<HTMLElement, number>(); // per button, the timer that puts its label back
  // the # buttons say "Copied" beside themselves (CSS); the others swap their label for a moment
  const copied = (el: HTMLElement, ok: boolean) => {
    const o = (el.dataset.label ??= el.textContent || ''); // the real label, even if clicked again while it says "Copied"
    if (!el.matches('.anc')) el.style.minWidth = Math.max(el.getBoundingClientRect().width, parseFloat(el.style.minWidth) || 0) + 'px'; // the shorter word keeps the room, so nothing beside it moves
    el.dataset.done = ok ? L.copied : L.pressC; if (!el.matches('.anc')) el.textContent = el.dataset.done;
    clearTimeout(back.get(el)); back.set(el, window.setTimeout(() => { delete el.dataset.done; if (!el.matches('.anc')) el.textContent = o; }, 1400));
  };
  const copy = (el: HTMLElement, text: string) => navigator.clipboard ? navigator.clipboard.writeText(text).then(() => copied(el, true), () => copied(el, false)) : copied(el, false);
  const hs = [...prose.querySelectorAll<HTMLElement>('h2[id]')];

  // every section heading carries a link to itself
  hs.forEach((h) => {
    const b = document.createElement('button'); b.className = 'anc'; b.textContent = '#'; b.setAttribute('aria-label', L.copySectionAria(h.textContent || ''));
    b.onclick = () => { history.replaceState(history.state, '', '#' + h.id); copy(b, url() + '#' + h.id); }; h.append(b);
  });
  // code blocks get a copy button
  prose.querySelectorAll('pre').forEach((pre) => {
    const b = document.createElement('button'); b.className = 'cp'; b.textContent = L.copy;
    b.onclick = () => copy(b, pre.querySelector('code')?.textContent || ''); pre.append(b); pre.removeAttribute('tabindex'); // it wraps, so there's nothing to scroll
  });
  // margin notes: Enter opens one, as Space does (it's a checkbox); pointing at a number lights its note, and the other way round
  prose.querySelectorAll<HTMLInputElement>('.sntoggle').forEach((c) => { c.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) c.click(); } }; });
  prose.querySelectorAll<HTMLLabelElement>('.snref').forEach((r) => {
    const n = document.getElementById(r.htmlFor)?.nextElementSibling as HTMLElement | null; if (!n) return;
    const on = (v: boolean) => { r.classList.toggle('hl', v); n.classList.toggle('hl', v); };
    [r, n].forEach((el) => { el.onpointerenter = () => on(true); el.onpointerleave = () => on(false); });
  });
  // the end mark: tonight's moon, after the last line
  const last = [...prose.children].reverse().find((el) => el.matches('p'));
  if (last && prose.dataset.where !== undefined) last.insertAdjacentHTML('beforeend', `<svg class="endmark" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.5"/><path d="${moonPath(Math.min(Math.max(phaseNow(), .001), .999), 7.5, 9)}"/></svg>`);
  document.querySelectorAll<HTMLElement>('[data-copylink]').forEach((cl) => { cl.onclick = () => copy(cl, url()); });
}));
// the hand marks on a piece (src/annotate): their script comes only where there are some. The library draws its own list of them (library.ts)
everyPage(() => {
  const marked = [...document.querySelectorAll<HTMLElement>('.post')].filter((p) => p.querySelector('[data-pen]') && !p.closest('.lib-pens')); if (!marked.length) return;
  let left = false; onLeave(() => { left = true; });
  import('../annotate/annotate').then(({ annotate }) => { if (!left) marked.forEach((p) => onLeave(annotate(p).stop)); });
});
