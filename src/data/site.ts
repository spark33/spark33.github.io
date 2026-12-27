// Everything the pages share. Edit here, not in the markup.

// Under construction: every page except /under-construction/ is hidden behind a
// preview gate (see Base.astro). Flip to false to publish.
export const UNDER_CONSTRUCTION = true;
// SHA-256 of Sean's preview key. The key itself is never committed: open any page
// with ?preview=<key> once and the browser remembers it (?preview=off forgets).
// This is a curtain, not a lock: the built HTML is public, so don't put secrets in drafts.
export const PREVIEW_HASH = 'bed2d1ba849b13e933561c18ab689a0823f9a87e1c551fa4f67c4f66f528a653';

// Analytics. Paste one (or both) and push; empty means no script is loaded.
// Cloudflare Web Analytics token (cookieless, no consent banner): dash.cloudflare.com → Web Analytics → Add a site.
export const CF_ANALYTICS_TOKEN = '9d066244898a47d5a697eb2073c60951';
// Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'.
export const GA_ID = '';

export const EMAIL = 'seanpark1107@gmail.com';
const EMAIL_IS_REAL = !EMAIL.endsWith('@example.com');

// Who this site is about, for search engines and AI answer engines (JSON-LD, llms.txt, feeds).
// "Sean Park" is a common name: the alternate names, employer and sameAs links are what tell
// Google/ChatGPT/Perplexity which Sean Park this is. Only put facts here that are public.
export const PERSON = {
  name: 'Sean Park',
  alternateName: ['Sanghyun Park', '박상현'],
  jobTitle: 'Product & Frontend Lead',
  employer: { name: 'Mindlogic', url: 'https://mindlogic.ai' },
  city: 'Seoul', country: 'KR',
  alumniOf: { name: 'Carnegie Mellon University', url: 'https://www.cmu.edu' },
  languages: ['English', 'Korean'],
  description: 'Sean Park is the product and frontend lead at Mindlogic in Seoul, leading Baze (formerly FactChat), one account for 80+ AI models. Sean owns the UX and product direction, still writes much of the frontend, and writes about building AI products.',
  knowsAbout: ['AI product management', 'Product design', 'UX design', 'Human-computer interaction', 'Frontend engineering', 'Design systems', 'React', 'Next.js', 'LLM products', 'Multi-model AI platforms'],
  // Profiles that are definitely Sean's (add any others here).
  sameAs: ['https://www.linkedin.com/in/spark6/', 'https://github.com/spark33'],
  email: EMAIL_IS_REAL ? EMAIL : undefined,
};
export const SITE_DESCRIPTION = 'Sean Park leads product and frontend for Baze at Mindlogic in Seoul, and writes about building AI products: attention, trust, data models and teams.';
// The same, for /ko/ (meta and og/twitter descriptions, the home page's JSON-LD). Korean search and KakaoTalk previews show this.
export const SITE_DESCRIPTION_KO = '서울 마인드로직에서 베이즈 프로덕트와 프론트엔드를 이끄는 박상현의 사이트예요. AI 제품을 만들며 생각한 주의력, 신뢰, 데이터 모델, 팀 이야기를 써요.';
export const siteDescription = (lang: 'en' | 'ko' = 'en') => (lang === 'ko' ? SITE_DESCRIPTION_KO : SITE_DESCRIPTION);

export const LINKS = {
  mindlogic: 'https://mindlogic.ai',
  mindlogicEn: 'https://mindlogic.ai/en',
  baze: 'https://baze.co',
  bazeEn: 'https://baze.co/en/', // English pages link to the two En ones: both sites open in Korean (2026-12-26)
  // the Ministry of Education / 한국장학재단 AI 온이음 contract: 120,000 high schoolers (MTN, 2026-09-03)
  onieum: 'https://news.mtn.co.kr/news-detail/2026090316001994138',
};

interface Place {
  company: string; url: string; where: string; role: string; years: string; did: string;
  art?: [label: string, url: string][];
}
export interface Job extends Place { card: string; line?: string }

// Where I've worked, newest first. Roles and years from Sean's LinkedIn (2026-10-26). `line` is a shorter version (only /lab/ shows it).
// `art` = public things you can open from that job, [label, url]; only where one exists (Deloitte was client work, so none).
export const EXPERIENCE: Job[] = [
  { company: 'Mindlogic', url: LINKS.mindlogicEn, card: 'mindlogic', where: 'Seoul', role: 'Product & Frontend Lead', years: '2024–now',
    did: '<a href="/work/baze/" data-card="case" style="view-transition-name:baze-title">Baze</a> <span class="faint">(formerly FactChat)</span>: UX, direction, architecture, frontend. Grew with it from 28 to 100+ universities and 750K users; 2,500+ PRs.',
    art: [['mindlogic.ai', LINKS.mindlogicEn], ['Baze docs', 'https://docs.mindlogic.ai']] },
  { company: 'MongoDB', url: 'https://www.mongodb.com', card: 'mongodb', where: 'New York', role: 'UI Engineer', years: '2022–2024',
    did: 'Led the architecture of MongoDB’s first reusable AI chatbot UI library, and of the Next.js docs site (Okta SSO, two CMS migrations).',
    line: 'Led the architecture of lg-chat, MongoDB’s first reusable AI chatbot UI library, and worked on LeafyGreen, its design system.',
    art: [['lg-chat', 'https://github.com/mongodb/leafygreen-ui/tree/main/chat'], ['LeafyGreen design system', 'https://www.mongodb.design']] },
  { company: 'Deloitte Digital', url: 'https://www.deloittedigital.com', card: 'deloitte', where: 'Chicago', role: 'Frontend Engineer', years: '2019–2022',
    did: 'Frontend architect and lead developer on client builds for a telecom and a training platform. Mentored six developers in React, TypeScript and Next.js.',
    line: 'Frontend architect and lead developer on client builds. Mentored six developers.' },
];

// The photo in About. Drop the file in public/ (e.g. public/sean.jpg, ~4:5, at least 600px wide) and set src;
// until then About shows an empty frame where it goes.
export const PHOTO = { src: '', width: 600, height: 750 };

// Education: the last row of the jobs table, below the jobs (Sean, 2026-11-30: About is for the personal story, not the degree).
export const EDUCATION: Place = { company: 'Carnegie Mellon', url: 'https://www.cmu.edu', where: 'Pittsburgh', role: 'BS, Information Systems + HCI', years: '2015–2019',
  did: 'TA’d two programming courses, <span style="white-space:nowrap">15-112</span> and <span style="white-space:nowrap">67-272</span>.' };

// The one project shown in depth.
export const BAZE = {
  title: 'Baze',
  aka: 'formerly FactChat',
  role: 'Product & Frontend Lead',
  team: 'A small team I lead',
  timeline: 'Jan 2025–now',
  stack: 'Next.js · logician-ui, the design system',
  outcome: '750K users · 100+ universities',
  blurb: 'One account for 80+ AI models, plus agents for research, slides, images and video. We launched it for universities as FactChat in March 2025, then renamed it Baze in October 2026 and opened it to everyone from ₩5,900 a month.',
  tldr: 'Placeholder: the product, your role and the result, in two lines.',
  bet: 'Placeholder: the bet. Why one account for every model, and why universities first?',
  call: 'Placeholder: the hardest call. The rename is a candidate: FactChat for institutions becoming Baze for everyone at ₩5,900 a month.',
  result: 'From 28 universities in October 2025 to more than 100 a year later, and 600+ institutions in all. 750,000 people have used it. In September 2026 they ran about 48 times as many tokens as a year before, and the renewal rate among universities that rolled it out campus-wide is 100%.',
  // where those numbers are public: Mindlogic's releases of 15 Oct 2026 (750K, 48x) and 22 Oct 2026 (28 to 100+, 600+, renewals), as reported
  releases: ['https://www.venturesquare.net/en/1120194/', 'https://www.venturesquare.net/en/1122031/'],
};

// sola's day: a real one (Fri 20 Nov 2026, from Slack), with names and a few lines taken out. k: which kind of message it is, in the piece's own words.
export const SOLA_DAY = [
  { t: '07:46', who: 'sola · inbox', k: 'Inbox receipt', m: "Archived 44 promos, newsletters and notices." },
  { t: '09:17', who: 'sola · morning', k: 'Morning reminder', m: "Two friends fly home today. Nothing planned with you. Overdue: Wednesday’s bookings block. Done, or move to Sat 09:30? Tomorrow 3pm: grandma’s birthday lunch. Venue still TBD. Where should I put it on the calendar?" },
  { t: '20:43', who: 'sola · family', k: 'Evening nudge', m: "Friday night, a quick call to your parents in Jeju would be nice. Even a short one counts. If they know about Grandma’s birthday lunch tomorrow, it’s an easy thing to bring up." },
];

// ── 한국어 (/ko/). The same facts, said in Korean. Names of roles and products stay as they are.
const EXPERIENCE_KO: Job[] = [
  { ...EXPERIENCE[0], company: '마인드로직', url: LINKS.mindlogic, where: '서울', years: '2024–현재',
    did: '<a href="/ko/work/baze/" data-card="case" style="view-transition-name:baze-title">베이즈</a> <span class="faint">(구 팩트챗)</span>: UX, 제품 방향, 아키텍처, 프론트엔드. 대학 28곳이던 서비스를 100곳 이상, 사용자 75만 명까지 함께 키웠어요. <span class="nowrap">PR 2,500개 이상.</span>',
    art: [['mindlogic.ai', LINKS.mindlogic], ['베이즈 문서', 'https://docs.mindlogic.ai']] },
  { ...EXPERIENCE[1], where: '뉴욕',
    did: 'MongoDB에서 처음 만든 공용 AI 챗봇 UI 라이브러리를 설계부터 이끌었어요. Next.js 문서 사이트(Okta SSO, CMS 마이그레이션 두 번)의 아키텍처도 맡았어요.',
    line: 'MongoDB에서 처음 만든 공용 AI 챗봇 UI 라이브러리 lg-chat을 설계부터 이끌었고 디자인 시스템 LeafyGreen 작업도 했어요.',
    art: [['lg-chat', 'https://github.com/mongodb/leafygreen-ui/tree/main/chat'], ['디자인 시스템 LeafyGreen', 'https://www.mongodb.design']] },
  { ...EXPERIENCE[2], where: '시카고',
    did: '통신사와 교육 플랫폼 클라이언트 프로젝트에서 프론트엔드 아키텍트이자 리드 개발자로 일했어요. 개발자 여섯 명에게 React, TypeScript, Next.js를 멘토링했어요.',
    line: '클라이언트 프로젝트에서 프론트엔드 아키텍트이자 리드 개발자로 일하며 개발자 여섯 명을 멘토링했어요.' },
];
const EDUCATION_KO: Place = { ...EDUCATION, company: '카네기멜런', where: '피츠버그', role: '정보시스템·HCI 학사',
  did: '프로그래밍 수업 두 개(<span style="white-space:nowrap">15-112</span>, <span style="white-space:nowrap">67-272</span>)에서 조교를 했어요.' };
const BAZE_KO = {
  ...BAZE,
  title: '베이즈',
  aka: '구 팩트챗',
  team: '제가 이끄는 작은 팀',
  stack: 'Next.js · logician-ui(디자인 시스템)',
  timeline: '2025년 1월–현재',
  outcome: '사용자 75만 명 · 대학 100곳 이상',
  blurb: '계정 하나로 AI 모델 80여 개, 그리고 리서치·슬라이드·이미지·영상 에이전트까지 쓸 수 있는 서비스예요. 2025년 3월 대학용 팩트챗으로 시작했고 2026년 10월 이름을 베이즈로 바꾸면서 누구나 월 5,900원부터 쓸 수 있게 열었어요.',
  tldr: '작성 예정: 제품, 제 역할, 결과를 두 줄로.',
  bet: '작성 예정: 무엇에 걸었나. 왜 모든 모델을 계정 하나로, 그리고 왜 대학부터였나?',
  call: '작성 예정: 가장 어려웠던 결정. 유력한 후보는 기관용 팩트챗을 누구나 월 5,900원에 쓰는 베이즈로 바꾼 리브랜딩.',
  result: '도입한 대학은 2025년 10월 28곳에서 1년 만에 100곳을 넘었어요. 기관 전체로는 600곳이 넘어요. 지금까지 75만 명이 썼어요. 2026년 9월 토큰 사용량은 1년 전의 약 48배였고 전교생이 쓰도록 도입한 대학의 재계약률은\u00a0100%예요.',
  releases: ['https://www.venturesquare.net/1120178/', 'https://www.venturesquare.net/1122024/'],
};
const SOLA_DAY_KO = [
  { t: '07:46', who: 'sola · 메일함', k: '메일함 영수증', m: '프로모션, 뉴스레터, 공지 44통 보관했어요.' },
  { t: '09:17', who: 'sola · 아침', k: '아침 잔소리', m: '친구 둘이 오늘 귀국해요. 같이 잡힌 일정은 없어요. 밀린 일: 수요일에 예약하려고 비워 둔 시간. 끝내셨어요, 아니면 토요일 9시 30분으로 옮길까요? 내일 오후 3시 할머니 생신 점심, 장소는 아직 미정이에요. 캘린더에 어떻게 넣어 둘까요?' },
  { t: '20:43', who: 'sola · 가족', k: '저녁 전화 알림', m: '금요일 밤이니 제주 부모님께 잠깐 전화해 보면 좋겠어요. 짧아도 괜찮아요. 부모님도 내일 할머니 생신 점심이 있는 걸 아신다면 그 얘기를 꺼내기 좋을 거예요.' },
];

/** Baze's site in the page's language. */
export const bazeSite = (lang: 'en' | 'ko') => (lang === 'ko' ? LINKS.baze : LINKS.bazeEn);
/** Everything above that changes with the language. */
export const forLang = (lang: 'en' | 'ko') => lang === 'ko'
  ? { EXPERIENCE: EXPERIENCE_KO, EDUCATION: EDUCATION_KO, BAZE: BAZE_KO, SOLA_DAY: SOLA_DAY_KO }
  : { EXPERIENCE, EDUCATION, BAZE, SOLA_DAY };
/** Copy that's still to be written: shown faint. */
export const isPh = (s: string) => /^(Placeholder|\[|작성 예정)/.test(s);
