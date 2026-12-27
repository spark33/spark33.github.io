// What /lab/ still says from the first design: the hover cards and the titles that acted out their claim. Nothing on the site loads this.
import { client } from '../i18n';
import type { Job, LINKS } from '../data/site';
/** What Base.astro writes into #site-data for these cards: the pieces (slug, title, dek, label, minutes), the jobs and the links. */
export type LabPost = { s: string; t: string; x: string; l: string; m: number };
export type SiteData = { posts: LabPost[]; base: string; email: string; links: typeof LINKS; jobs: Omit<Job, 'did' | 'art'>[] };
const ext = (label: string, href: string) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
// 으로 after a final consonant other than ㄹ, else 로 (Latin words take 로)
const ro = (x: string) => { const j = /[가-힣]$/.test(x) ? (x.charCodeAt(x.length - 1) - 0xac00) % 28 : 0; return j && j !== 8 ? '으로' : '로'; };

const WORDS = {
  en: {
    locale: 'en-US',
    themeTo: (dark: boolean) => `Switch to ${dark ? 'dark' : 'light'} mode`,
    copyX: (x: string) => `Copy ${x}`,
    newTab: (host: string) => `${host} ↗`,
    jump: 'Jump to this section', jumpTo: (x: string) => `Jump to ${x}`,
    mins: (m: number) => `${m} min read`, readDone: 'You’ve read this', readPart: (pct: number, left: number) => `${pct}% read · ${left} min left`,
    seoulNow: (t: string, st: string) => `It’s ${t} in Seoul, ${({ asleep: 'so I’m asleep. I’ll see it in the morning.', up: 'so I’m just up.', work: 'so I’m probably at work.', weekend: 'and it’s the weekend.', off: 'so I’m done with work.' } as Record<string, string>)[st]}`,
    guess: ['summarize?', 'translate?', 'rewrite?', 'explain?', '…anything?'],
    sola: (h: number, m: number) => `sola · 09:17 · next one in ${h}h ${m}m`,
    hasMany: 'has many',
    // living titles that show the work (src/lib/living.ts has the words that sit in the markup)
    pal: ['2023 mint', 'FactChat blue', 'Baze coral'],
    rsRead: (src: string) => `reading ${src}…`,
    rsDraw: (n: number, p: number) => `drawing variant ${n} of 20 · page ${p} of 7`,
    rsEnd: '20 variants, 7 pages, ~35 min, $22',
    card: {
      baze: (D: SiteData) => `<p><b>Baze</b>, formerly FactChat. 80+ AI models and agents in one account. Built for universities, and open to anyone since October 2026, from ₩5,900 a month.</p>
      <p class="acts">${ext('baze.co', D.links.bazeEn)}<a href="${D.base}/work/baze/">The case study →</a></p>`,
      caseText: '<p><b>The Baze case study.</b> The bet, the hardest call, and the result.</p>',
      mindlogic: (D: SiteData) => `<p><b>Mindlogic</b>, Seoul, since 2019. It makes Baze, used by 750K people at 100+ universities, and Informe, the customer-service agent taking the call above. I lead product and frontend there.</p>
      <p class="acts">${ext('mindlogic.ai', D.links.mindlogicEn)}</p>`,
      email: (D: SiteData, now: string) => `<p><b>${D.email}</b></p><p>${now}</p><p class="acts"><a href="mailto:${D.email}">Write an email</a><button data-copy="${D.email}">Copy address</button></p>`,
      writing: (n: number) => `<p><b>Writing.</b> ${n} pieces, all drafts for now. The moon fills as you read.</p>`,
      moon: 'My Korean name is <span lang="ko">상현</span> (Sanghyun), and it sounds like <span lang="ko">상현달</span>, the Korean word for a half-moon. I’ve always tried to see both sides of every coin, and my story has always felt like one where my Korean and American sides sometimes clash and sometimes work together. So a moon felt like the right symbol to sit behind my portfolio.',
      mongodbClip: 'Above: MongoDB’s docs chatbot in 2023, built on lg-chat.',
    },
  },
  ko: {
    locale: 'ko-KR',
    themeTo: (dark: boolean) => `${dark ? '다크' : '라이트'} 모드로 바꾸기`,
    copyX: (x: string) => `${x} 복사`,
    newTab: (host: string) => `${host} ↗`,
    jump: '이 섹션으로 이동', jumpTo: (x: string) => `‘${x}’${ro(x)} 이동`,
    mins: (m: number) => `읽는 데 ${m}분`, readDone: '다 읽은 글', readPart: (pct: number, left: number) => `${pct}% 읽음 · ${left}분 남음`,
    seoulNow: (t: string, st: string) => `서울은 지금 ${t}, ${({ asleep: '자고 있을 시간이에요. 아침에 확인할게요.', up: '막 일어났을 시간이에요.', work: '일하고 있을 시간이에요.', weekend: '주말이에요.', off: '퇴근했을 시간이에요.' } as Record<string, string>)[st]}`,
    guess: ['요약?', '번역?', '다듬기?', '설명?', '…뭐든지?'],
    sola: (h: number, m: number) => `sola · 09:17 · 다음 메시지까지 ${h}시간 ${m}분`,
    hasMany: '1 : N',
    pal: ['2023년 민트', '팩트챗 파랑', '베이즈 코랄'],
    rsRead: (src: string) => `${src} 읽는 중…`,
    rsDraw: (n: number, p: number) => `시안 ${n}/20 그리는 중 · 페이지 ${p}/7`,
    rsEnd: '7개 페이지에 시안 20개, 약 35분, 22달러',
    card: {
      baze: (D: SiteData) => `<p><b>베이즈</b>(Baze, 구 팩트챗). 계정 하나로 AI 모델 80여 개와 에이전트를 쓸 수 있어요. 대학용으로 시작했고 2026년 10월부터는 누구나 쓸 수 있어요. 요금은 월 5,900원부터예요.</p>
      <p class="acts">${ext('baze.co', D.links.baze)}<a href="${D.base}/work/baze/">케이스 스터디 →</a></p>`,
      caseText: '<p><b>베이즈 케이스 스터디.</b> 무엇에 걸었는지, 가장 어려웠던 결정, 그리고 결과.</p>',
      mindlogic: (D: SiteData) => `<p><b>마인드로직</b>. 2019년 서울에서 시작한 AI 회사예요. 대학 100곳 이상, 75만 명이 쓰는 베이즈와 위 영상에서 전화를 받는 고객 상담 에이전트 Informe를 만들어요. 저는 여기서 프로덕트·프론트엔드 리드로 일해요.</p>
      <p class="acts">${ext('mindlogic.ai', D.links.mindlogic)}</p>`,
      email: (D: SiteData, now: string) => `<p><b>${D.email}</b></p><p>${now}</p><p class="acts"><a href="mailto:${D.email}">메일 쓰기</a><button data-copy="${D.email}">주소 복사</button></p>`,
      writing: (n: number) => `<p><b>글.</b> 모두 ${n}편, 아직은 전부 초고예요. 읽을수록 달이 차요.</p>`,
      moon: '제 이름 상현은 반달을 뜻하는 상현달과 소리가 같아요. 저는 늘 어떤 일이든 양쪽을 다 보려고 했어요. 돌아보면 제가 걸어온 길도 제 안의 한국인과 미국인이 때로는 부딪히고 때로는 손을 잡는 이야기였어요. 그래서 이 포트폴리오의 상징으로 달이 잘 어울린다고 생각했어요.',
      mongodbClip: '위 영상: lg-chat으로 만든 2023년 MongoDB 문서 챗봇.',
    },
  },
};
export const labWords = () => ({ ...client(), ...WORDS[document.documentElement.lang === 'ko' ? 'ko' : 'en'] });
