// "Set one color and the whole page follows", done on this site (the palette piece, 2026-12-26). The Markdown keeps only
//   <figure class="tint"><figcaption>…</figcaption></figure>
// and this adds the choice and, under it, the site's own parts (menu, button, links, contact field) in the site's own words, so the
// change is in view where you make it. The change itself is real and page-wide: v2-bridge.css, "tint", sets --spec on :root
// while a choice is checked, and every other name for the blue follows it. No script, so nothing flashes and leaving the page undoes it.
// The parts are a picture of the page, not controls: hidden from screen readers, and nothing in them takes focus.
import { EMAIL, forLang } from '../data/site';
import { UI, type Lang } from '../i18n';
const W = {
  en: { pick: 'The color of this page', c: ['This site', 'FactChat blue', 'Violet', 'Ink'] },
  ko: { pick: '이 페이지의 색', c: ['이 사이트', '팩트챗 파랑', '보라', '잉크'] },
};
const KEYS = ['site', 'factchat', 'violet', 'ink'];
/** A piece's Markdown copy has nothing to pick, so the figure stays out of it (src/lib/llms.ts). */
export const noTints = (md: string) => md.replace(/<figure class="tint">[\s\S]*?<\/figure>\n*/g, '');
export const tints = (html: string, lang: Lang) => html.replace(/<figure class="tint">/g, (tag) => {
  const t = UI[lang], v = t.v2, w = W[lang], lead = forLang(lang).BAZE.blurb.split(/(?<=\.)\s/)[0].replace(/·/g, '\u2060·');
  return `${tag}<fieldset class="tint-set"><legend class="sr-only">${w.pick}</legend>${w.c.map((n, i) => `<label class="tint-${KEYS[i]}"><input type="radio" name="tint" value="${KEYS[i]}"${i ? '' : ' checked'} autocomplete="off"><span class="chip"></span>${n}</label>`).join('')}</fieldset>`
    + `<div class="tint-page" aria-hidden="true"><div class="tp-nav"><b>${t.name}</b><span>${v.work}</span><span>${v.writing}</span><span>${v.about}</span><i>${v.email}</i></div>`
    + `<div class="tp-body"><b>${forLang(lang).BAZE.title}</b><div>${lead}<span class="tp-links"><u>${v.readCase}</u> <u>baze.co</u></span></div></div>`
    + `<div class="tp-foot">${v.foot}<b>${EMAIL.replace('@', '<wbr>@')}</b></div></div>`;
});
