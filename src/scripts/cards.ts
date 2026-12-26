// The hover cards of the first design (2026-10 to 2026-12), kept for /lab/popovers/ only. Nothing on the site loads this.
import { labWords as client, type LabPost, type SiteData } from './lab-words';
import { moonPath } from '../lib/moon';
import { slugOf } from './site';
const data = (): SiteData => JSON.parse(document.getElementById('site-data')!.textContent || '{}');

// how far you've read each piece (0–1), kept in this browser only (the cards show it as a moon)
const READ = 'sp-read';
const readAll = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(READ) || '{}'); } catch (e) { return {}; } };
const moonIcon = (f: number) => `<svg class="mi" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6"/>${f > 0 ? `<path d="${moonPath(Math.min(.4999, Math.max(.04, f / 2)), 6, 7)}"/>` : ''}</svg>`;

// where Sean probably is right now, from the time in Seoul (up ~9, at work ~10:30–19:30 on weekdays, asleep from ~2)
function seoulNow(L: ReturnType<typeof client>) {
  const now = new Date(), parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  const m = +parts.hour * 60 + +parts.minute, weekend = parts.weekday === 'Sat' || parts.weekday === 'Sun';
  const state = m >= 120 && m < 540 ? 'asleep' : m >= 540 && m < 630 ? 'up' : m >= 630 && m < 1170 && !weekend ? 'work' : m >= 630 && weekend ? 'weekend' : 'off';
  const time = new Intl.DateTimeFormat(L.locale, { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit' }).format(now);
  return L.seoulNow(L.locale === 'en-US' ? time.toLowerCase() : time, state);
}

// what the card says for a trigger: { rich, html }, or null for no card. /lab/popovers/ lays them all out with this.
export function cardContent(el: HTMLElement) {
  const D = data(), L = client(), C = L.card;
  const ext = (label: string, href: string) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  const job = (k: string, host: string, extra = '') => { const j = D.jobs.find((x) => x.card === k); return j ? `<p><b>${j.company}</b>, ${j.where} · ${j.years}</p><p>${j.role}. ${j.line}</p>${extra}<p class="acts">${ext(host, j.url)}</p>` : ''; };
  // real footage, 600x450 (or 16:9 when wide), in public/v/: Baze's own promo film, mindlogic.ai's recordings, MongoDB's chatbot demo
  const vid = (n: string, wide = false) => `<video class="vid${wide ? ' wide' : ''}" src="/v/${n}.mp4" poster="/v/${n}.jpg" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>`;
  const read = readAll();
  const readLine = (p: LabPost) => { const f = read[p.s] || 0; return `<p class="rd">${moonIcon(f)}<span>${f >= .99 ? L.readDone : f > 0 ? L.readPart(Math.round(f * 100), Math.max(1, Math.round(p.m * (1 - f)))) : L.mins(p.m)}</span></p>`; };
  const RICH: Record<string, () => string> = {
    baze: () => vid('baze-80') + C.baze(D),
    case: () => vid('baze-agent', true) + C.caseText,
    mindlogic: () => vid('informe-call') + C.mindlogic(D),
    mongodb: () => vid('mongodb-chat', true) + job('mongodb', 'mongodb.com', `<p class="faint">${C.mongodbClip}</p>`),
    deloitte: () => job('deloitte', 'deloittedigital.com'),
    email: () => C.email(D, seoulNow(L)),
    moon: () => `<p>${C.moon}</p>`,
    writing: () => C.writing(D.posts.length) + `<ul class="cl wl">${D.posts.map((p) => `<li><a href="${D.base}/writing/${p.s}/">${moonIcon(read[p.s] || 0)}<span>${p.t}</span></a></li>`).join('')}</ul>`,
  };
  const postCard = (slug: string) => { const p = D.posts.find((x) => x.s === slug); return p ? `<p><b>${p.t}</b></p><p>${p.x}</p>${readLine(p)}<p class="faint">${p.l}</p>` : ''; };
  const note = (el: HTMLElement) => {
    if (el.dataset.ff) return el.dataset.ff;
    if (el.id === 'moon') return `<i class="sw" aria-hidden="true"></i>${L.themeTo(document.documentElement.dataset.theme === 'light')}`;
    if (el.matches('[data-copy]')) return L.copyX(el.dataset.copy!);
    if (el instanceof HTMLAnchorElement) {
      if (el.target === '_blank') { try { return L.newTab(new URL(el.href).hostname.replace(/^www\./, '')); } catch (e) {} }
      if (el.hash && el.pathname === location.pathname) {
        const t = document.getElementById(decodeURIComponent(el.hash.slice(1))), h = t && (t.matches('h1,h2,h3') ? t : t.querySelector('h1,h2,h3'));
        const name = (h?.textContent || '').trim();
        return name && name.length < 40 ? L.jumpTo(name) : L.jump;
      }
    }
    return el.getAttribute('aria-label') || '';
  };
  const content = (el: HTMLElement) => {
    const k = el.dataset.card; if (k && RICH[k]) return { rich: true, html: RICH[k]() };
    const m = el instanceof HTMLAnchorElement && slugOf(el.pathname); if (m) return { rich: true, html: postCard(m) };
    const t = note(el); return t ? { rich: false, html: t } : null;
  };
  return content(el);
}
