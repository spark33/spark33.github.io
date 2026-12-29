// How each title performs (Living titles). The same markup is used in the home list, on the piece itself,
// and in "Keep reading". Slugs without an entry just stay still. Scripts: src/scripts/living.ts.
// Each language has its own markup: the performance hangs on particular words (the sparkle, the two
// entities, the letters of "chemistry", the moon), so a translation has to place them again.
import type { Lang } from '../i18n';
const SPARK = 'M8 1c.5 3.2 1.8 5.5 7 7-5.2 1.5-6.5 3.8-7 7-.5-3.2-1.8-5.5-7-7 5.2-1.5 6.5-3.8 7-7z';
const words = (t: string) => t.split(' ').map((w) => '<span class="w">' + w + '</span>').join(' ');
const spark = `<span class="lspk"><svg viewBox="0 0 16 16"><path d="${SPARK}"/></svg><span class="guess"></span></span>`;
// Titles that show the work: what floats above them comes from the piece itself (its figures, glance and day log).
// The floats sit inside .lt and are placed against the host by src/scripts/living.ts; they never take up room.
const pill = (who: string, txt: string, cls = '') => `<span class="pill${cls}"><span class="who">${who}</span> <span class="tx">${txt}</span></span>`;
const cellTag = `<span class="fl pill cv"><span class="tx"></span> <span class="who">GitHub</span></span>`; // GitHub, as a sheet names the last editor
const PALIMG = ['/writing/palette/mindlogic-2023-1200.webp', '/writing/palette/factchat-2026-1200.webp', '/writing/palette/baze-co-1200.webp'];
const palFloats = `<span class="fl swt"><i></i><span class="hex num"></span><span class="nm"></span></span><span class="fl thumb">${PALIMG.map((u) => `<img data-src="${u}" alt="" width="1440" height="900" decoding="async">`).join('')}</span>`;
const agent = (src: string[]) => `<span class="fl pill stat num"><span class="tx"></span></span><span class="fl cites">${src.map((x) => `<span>${x}</span>`).join('')}</span>`;
const day = (pings: string[], morning: string, inbox: [string, string]) => `<span class="fl stk">${pings.map((x) => pill('sola', x, ' pg')).join('')}${pill('sola · 09:17', morning, ' pg mg')}</span><span class="fl pill rcp"><span class="who">${inbox[0]}</span> ${inbox[1]}</span>`;
const chem = (w: string) => '<span class="chem">' + [...w].map((c) => '<span class="ch">' + c + '</span>').join('') + '</span>';
const LIVE: Record<Lang, Record<string, string>> = {
  en: {
    attention: words('Attention is the new bottleneck'),
    sparkle: `The ${spark} icon was a shrug`,
    'the-sheet': `We replaced <span class="jira">Jira</span> with <span class="cell">a board</span> that updates itself${cellTag}`,
    palette: `Rebranding <span class="fc">FactChat</span> as <span class="bz">Baze</span>: <span class="tok">colors</span> in one place, hierarchy screen by screen${palFloats}`,
    'redesign-skill': `Teaching an AI agent to <span class="rs">research</span> before it <span class="rd">redesigns a UI</span>${agent(['Google Calendar', 'Notion Calendar', 'Float'])}`,
    'data-model': `Finding <span class="ent" data-e="a">use cases</span> in the <span class="ent" data-e="b">data model</span>: a walkthrough with Spotify`,
    chemistry: `Team ${chem('chemistry')} is something you can design`,
    // the separate pushes sola.md names, then the real Nov 20 morning message and inbox receipt (SOLA_DAY in src/data/site.ts)
    sola: `Building an AI assistant that sends me <span class="once">one reminder a morning</span>${day(['a bill coming up', 'a birthday in two weeks', 'a to-do going stale'], 'Two friends fly home today…', ['07:46 · inbox', 'Archived 44 promos…'])}`,
    'this-site': `Paper, grain and a m<span class="mo" data-moon></span><span class="mo" data-moon></span>n`,
  },
  ko: {
    attention: words('이제 병목은 사람의 주의력이다'),
    sparkle: `${spark} 아이콘은 사실 ‘글쎄요’였다`,
    'the-sheet': `<span class="jira">Jira</span>를 걷어 내고 알아서 갱신되는 <span class="cell">보드</span>를 만들었다${cellTag}`,
    palette: `<span class="fc">팩트챗</span>이 <span class="bz">BAZE</span>가 되기까지: <span class="tok">색</span>은 한곳에서, 위계는 화면마다${palFloats}`,
    'redesign-skill': `AI 에이전트가 <span class="rd">리디자인</span> 전에 먼저 <span class="rs">조사</span>하게 만들기${agent(['구글 캘린더', '노션 캘린더', 'Float'])}`,
    'data-model': `<span class="ent" data-e="b">데이터 모델</span>에서 <span class="ent" data-e="a">유스케이스</span> 찾기: 스포티파이를 예로`,
    chemistry: `팀 ${chem('케미스트리')}도 설계할 수 있다`,
    sola: `<span class="once">아침에 한 번</span>만 알리는 AI 비서 만들기${day(['다가오는 결제일', '2주 뒤 생일', '밀린 할 일'], '친구 둘이 오늘 귀국해요…', ['07:46 · 메일함', '44통 보관했어요'])}`,
    // no o's to fill in Korean: tonight's moon follows 달 instead
    'this-site': `한지, 결, 그리고 달<span class="mo end" data-moon></span>`,
  },
};
export const liveTitle = (slug: string, title: string, lang: Lang = 'en') => LIVE[lang][slug] ?? title;
