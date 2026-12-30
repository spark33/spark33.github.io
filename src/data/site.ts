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
  description: 'Sean Park is the product and frontend lead at Mindlogic in Seoul, leading Baze (formerly FactChat), one account for 80+ AI models. Sean sets its direction and schedule, leads its frontend team, and handles its UX.',
  knowsAbout: ['AI product management', 'Product design', 'UX design', 'Human-computer interaction', 'Frontend engineering', 'Design systems', 'React', 'Next.js', 'LLM products', 'Multi-model AI platforms'],
  // Profiles that are definitely Sean's (add any others here).
  sameAs: ['https://www.linkedin.com/in/spark6/', 'https://github.com/spark33'],
  email: EMAIL_IS_REAL ? EMAIL : undefined,
};
export const SITE_DESCRIPTION = 'Sean Park leads product and frontend for Baze at Mindlogic in Seoul. This site has a case study on Baze, a few essays, and an about page.';
// The same, for /ko/ (meta and og/twitter descriptions, the home page's JSON-LD). Korean search and KakaoTalk previews show this.
export const SITE_DESCRIPTION_KO = '서울 마인드로직에서 BAZE 프로덕트와 프론트엔드를 이끄는 박상현의 사이트예요. BAZE 케이스 스터디와 글, 소개가 있어요.';
export const siteDescription = (lang: 'en' | 'ko' = 'en') => (lang === 'ko' ? SITE_DESCRIPTION_KO : SITE_DESCRIPTION);

export const LINKS = {
  mindlogic: 'https://mindlogic.ai',
  mindlogicEn: 'https://mindlogic.ai/en',
  baze: 'https://baze.co',
  bazeEn: 'https://baze.co/en/', // English pages link to the two En ones: both sites open in Korean (2026-12-26)
  // the Ministry of Education / 한국장학재단 AI 온이음 contract: it covers 120,000 students, 고등학생 등 (MTN, 2026-09-03)
  onieum: 'https://news.mtn.co.kr/news-detail/2026090316001994138',
};

interface Place {
  company: string; url: string; where: string; role: string; years: string; did?: string;
}
export interface Job extends Place { did: string; card: string; line?: string }

// Where I've worked, newest first. Roles and years from Sean's LinkedIn (2026-10-26). `line` is a shorter version (only /lab/ shows it).
export const EXPERIENCE: Job[] = [
  { company: 'Mindlogic', url: LINKS.mindlogicEn, card: 'mindlogic', where: 'Seoul', role: 'Product & Frontend Lead', years: '2024–now',
    did: '<a href="/work/baze/" data-card="case" style="view-transition-name:baze-title">Baze</a> <span class="faint">(formerly FactChat)</span> started as an AI service for universities. I decide its direction and schedule with the team, and lead the five people on its frontend, four of whom I hired. I made the first version of our design system, logician-ui, from what I’d learned at MongoDB, and teammates have worked on it with me since.', },
  { company: 'MongoDB', url: 'https://www.mongodb.com', card: 'mongodb', where: 'New York', role: 'UI Engineer', years: '2022–2024',
    did: 'I led lg-chat, MongoDB’s first AI chat UI library. It’s now in MongoDB Compass and the docs chatbot. I also worked on LeafyGreen, the design system, and built a docs site in Next.js.',
    line: 'Led the architecture of lg-chat, MongoDB’s first reusable AI chatbot UI library, and worked on LeafyGreen, its design system.', },
  { company: 'Deloitte Digital', url: 'https://www.deloittedigital.com', card: 'deloitte', where: 'Chicago', role: 'Frontend Engineer', years: '2019–2022',
    did: 'I was frontend architect and lead developer for a telecom client, and mentored six developers in India.',
    line: 'Frontend architect and lead developer on client builds. Mentored six developers.' },
];

// The photos in About, beside the hello, in the order they pass (Sean's own, 2026-12-29). Files in public/, all 960x1200. The timing in
// site.css (photo-2, photo-3) is for three: another number of photos needs its own keyframes.
export const PHOTOS = ['/about/rooftop.webp', '/about/maples.webp', '/about/sea.webp'];

// Sean's song, linked from About (Sean confirmed the link, 2026-12-28).
export const SONG = { title: 'Dandelion', url: 'https://music.apple.com/us/album/dandelion/1706693579?i=1706693580' };

// School, for llms.txt. On the site it's a sentence in About's story and nothing else (Sean, 2026-12-28).
export const EDUCATION: Place = { company: 'Carnegie Mellon', url: 'https://www.cmu.edu', where: 'Pittsburgh', role: 'BS, Information Systems and Human-Computer Interaction', years: '2015–2019' };

// The one project shown in depth.
export const BAZE = {
  title: 'Baze',
  aka: 'formerly FactChat',
  role: 'Product & Frontend Lead',
  team: '15 people, five of them on the frontend team I lead',
  timeline: 'Jan 2025–now',
  stack: 'Next.js · logician-ui, our design system',
  blurb: 'One account for 80+ AI models, plus agents for research, slides, images and video. We launched it for universities as FactChat in March 2025, then renamed it Baze in October 2026 and opened it to individuals, from ₩5,900 (about $4) a month.',
  // tldr and bet: drafted 2026-12-27 from the bet Sean confirmed (2026-12-06) and what Sean has said since. The call is still Sean's to tell.
  tldr: 'We started building it in January 2025, and universities got it that March, as FactChat. In October 2026 we renamed it Baze and opened it to individuals. The team and I decide what goes in next, I lead the frontend side, and agents write the code now.',
  bet: 'I think the best model will keep changing, and most people can’t pay for all of them. So we bet on the account, and change the models inside it as new ones come out. The universities, the Ministry of Education program for 120,000 students and the ₩5,900 plan for individuals all run on that same product.',
  call: 'Placeholder: the hardest call. The rename is a candidate: FactChat for institutions becoming Baze for everyone at ₩5,900 a month.',
  // rebuilt: from the write-up Sean sent on 2026-12-27 (the redesign during the rename). Its counts stay out. Its screens are in Screens.astro (2026-12-29).
  rebuilt: [
    'The rename meant touching every screen anyway, so on Studio and the Store we fixed how they worked as well as how they looked.',
    'Studio is where people build chatbots. We merged Personalize into it, the page for what Baze remembers about you. I had three layouts built for the merged page and compared them.',
    'Then I worked through the details. Three filter menus became one, and the banner went. Your numbers show up once, next to the things they count. Connecting a data source was going to send you to the Store and back, so we put the catalog inside Studio.',
    'The Store is where people find chatbots and skills. It followed every rule we’d just written, and it was flat. So we gave it a tinted background and a big search box at the top. Searching used to feel like a jump to a different page. Now the top shrinks, and the search box stays where you’re typing.',
  ],
  // from the resume's engineering version, numbers unchanged. The last one in each is the share that's left, for its bar: 250 to 30 KB is .12
  engineering: 'Long chats draw only part of their history at a time. A coding agent opens more than 80% of the pull requests we merge now, and each one has to pass the type checks, lint, accessibility and AI-review gates I added.',
  measured: [['DOM nodes, 250-turn chat', '92% fewer', .08], ['JS heap, 250-turn chat', '8× smaller', .125], ['Translations each user downloads', '~60% smaller', .4], ['Charting dependency', '250 KB to 30 KB', .12], ['TypeScript errors', '290 to 0', 0], ['Lint errors', '1,236 to 0', 0]] as [string, string, number][],
  result: '28 universities had it in October 2025, and more than 100 did a year later. Counting other institutions, it’s over 600. In September 2026 people used about 48 times as many tokens, the unit AI use is measured in, as in September 2025, six months after launch.',
  // where those numbers are public: Mindlogic's releases of 15 Oct 2026 (48x, and the glance card's 750K) and 22 Oct 2026 (28 to 100+, 600+), as reported
  releases: ['https://www.venturesquare.net/en/1120194/', 'https://www.venturesquare.net/en/1122031/'],
};

// sola's day: a real one (Fri 20 Nov 2026, from Slack), with names and a few lines taken out. k: which kind of message it is, in the piece's own words.
export const SOLA_DAY = [
  { t: '07:46', who: 'sola · inbox', k: 'Inbox receipt', m: "Archived 44 promos, newsletters and notices." },
  { t: '09:17', who: 'sola · morning', k: 'Morning reminder', m: "Two friends fly home today. Nothing planned with you. Overdue: Wednesday’s bookings block. Done, or move to Sat 09:30? Tomorrow 3pm: grandma’s birthday lunch. Venue still TBD. Where should I put it on the calendar?" },
  { t: '20:43', who: 'sola · family', k: 'Evening nudge', m: "Friday night, a quick call to your parents in Jeju would be nice. Even a short one counts. If they know about Grandma’s birthday lunch tomorrow, it’s an easy thing to bring up." },
];

// ── 한국어 (/ko/). The same facts, said in Korean, roles included. Names of products stay as they are.
const EXPERIENCE_KO: Job[] = [
  { ...EXPERIENCE[0], company: '마인드로직', url: LINKS.mindlogic, where: '서울', role: '프로덕트·프론트엔드 리드', years: '2024–현재',
    did: '<a href="/ko/work/baze/" data-card="case" style="view-transition-name:baze-title">BAZE</a> <span class="faint">(구 팩트챗)</span>는 대학용 AI 서비스로 시작했어요. 팀과 함께 제품 방향과 일정을 정하고, 다섯 명인 프론트엔드 팀을 이끌고 있어요. 그중 네 명은 제가 뽑았어요. 디자인 시스템 logician-ui의 첫 버전은 MongoDB에서 배운 걸 바탕으로 만들었고, 그 뒤로는 동료들과 함께 다듬고 있어요.', },
  { ...EXPERIENCE[1], where: '뉴욕', role: 'UI 엔지니어',
    did: 'MongoDB의 첫 AI 챗봇 UI 라이브러리 lg-chat 개발을 이끌었어요. 지금은 MongoDB Compass와 문서 챗봇에 쓰이고 있어요. 디자인 시스템 LeafyGreen 작업도 했고, Next.js로 문서 사이트도 만들었어요.',
    line: 'MongoDB에서 처음 만든 공용 AI 챗봇 UI 라이브러리 lg-chat을 설계부터 이끌었고 디자인 시스템 LeafyGreen 작업도 했어요.', },
  { ...EXPERIENCE[2], where: '시카고', role: '프론트엔드 엔지니어',
    did: '통신사 프로젝트에서 프론트엔드 아키텍트 겸 리드 개발자로 일했고, 인도에 있는 개발자 여섯 명을 멘토링했어요.',
    line: '클라이언트 프로젝트에서 프론트엔드 아키텍트이자 리드 개발자로 일하며 개발자 여섯 명을 멘토링했어요.' },
];
const BAZE_KO = {
  ...BAZE,
  title: 'BAZE',
  aka: '구 팩트챗',
  role: '프로덕트·프론트엔드 리드',
  team: '15명, 그중 다섯 명이 제가 이끄는 프론트엔드 팀',
  stack: 'Next.js · logician-ui(자체 디자인 시스템)',
  timeline: '2025년 1월–현재',
  blurb: '계정 하나로 AI 모델 80여 개를 골라 쓰는 서비스예요. 리서치, 슬라이드, 이미지, 영상 작업을 맡기는 에이전트도 있어요. 2025년 3월 대학용 팩트챗으로 시작했어요. 2026년 10월에는 이름을 BAZE로 바꾸고 월 5,900원부터 시작하는 개인용 요금제를 냈어요.',
  tldr: '2025년 1월에 만들기 시작해서 3월에 팩트챗이라는 이름으로 대학에 내놨어요. 2026년 10월에는 이름을 BAZE로 바꾸고 개인용 요금제도 냈어요. 저는 다음에 뭘 만들지 팀과 함께 정하고 프론트엔드를 이끌어요. 코드는 이제 에이전트가 써요.',
  bet: '제일 좋은 모델은 앞으로도 계속 바뀔 것 같은데, 모델마다 따로 구독할 수 있는 사람은 많지 않아요. 그래서 계정은 하나로 두고, 새 모델이 나올 때마다 그 안의 모델을 바꾸기로 했어요. 대학도, 고등학생 등 12만 명을 대상으로 하는 AI 온이음 사업도, 월 5,900원짜리 개인용 요금제도 모두 이 제품으로 운영해요.',
  call: '작성 예정: 가장 어려웠던 결정. 유력한 후보는 기관용 팩트챗을 누구나 월 5,900원에 쓰는 BAZE로 바꾼 리브랜딩.',
  rebuilt: [
    '이름을 바꾸려면 어차피 모든 화면을 손봐야 했어요. 그래서 스튜디오와 스토어는 겉모습뿐 아니라 쓰는 방식까지 고쳤어요.',
    '스튜디오는 챗봇을 만드는 곳이에요. 여기에 BAZE가 나에 대해 뭘 기억하는지 보여 주던 Personalize 페이지를 합쳤어요. 합친 화면은 레이아웃을 세 가지로 만들어 놓고 비교했어요.',
    '그다음엔 세부를 다듬었어요. 필터 메뉴 세 개를 하나로 줄이고 배너는 뺐어요. 숫자는 관련된 항목 옆에 한 번만 나와요. 데이터를 연동하려면 스토어에 다녀와야 할 뻔했는데, 연동 목록을 스튜디오 안으로 옮겨서 그럴 일이 없어졌어요.',
    '스토어는 챗봇과 스킬을 찾는 곳이에요. 새로 정한 디자인 규칙을 다 지켰는데도 밋밋했어요. 그래서 옅은 배경색을 깔고 맨 위에 큰 검색창을 뒀어요. 전에는 검색하면 다른 페이지로 넘어가는 것 같았어요. 이제는 윗부분만 줄어들고, 검색창은 입력하던 자리에 그대로 있어요.',
  ],
  engineering: '긴 채팅은 대화 기록을 한 번에 다 그리지 않고 일부만 그려요. 지금 머지하는 PR은 80% 이상을 코딩 에이전트가 올려요. 모두 제가 붙인 타입 검사, 린트, 접근성 검사, AI 리뷰를 통과해야 머지돼요.',
  measured: [['DOM 노드, 250턴 채팅', '92% 감소', .08], ['JS 힙, 250턴 채팅', '8분의 1로 감소', .125], ['사용자마다 내려받는 번역 데이터', '약 60% 감소', .4], ['차트 라이브러리', '250KB에서 30KB로', .12], ['TypeScript 에러', '290개에서 0개로', 0], ['린트 에러', '1,236개에서 0개로', 0]] as [string, string, number][],
  result: '2025년 10월에는 대학 28곳이 쓰고 있었고, 1년 뒤에는 100곳이 넘었어요. 다른 기관까지 합치면 600곳이 넘어요. 2026년 9월 토큰(AI 사용량을 재는 단위) 사용량은 출시 6개월째였던 2025년 9월의 약\u00a048배였어요.',
  releases: ['https://www.venturesquare.net/1120178/', 'https://www.venturesquare.net/1122024/'],
};
const SOLA_DAY_KO = [
  { t: '07:46', who: 'sola · 메일함', k: '메일 정리', m: '프로모션, 뉴스레터, 공지 44통 보관했어요.' },
  { t: '09:17', who: 'sola · 아침', k: '아침 잔소리', m: '친구 둘이 오늘 귀국해요. 같이 잡힌 일정은 없어요. 밀린 일: 수요일에 하려던 예약. 다 하셨나요? 아니면 토요일 9시 30분으로 옮길까요? 내일 오후 3시 할머니 생신 점심, 장소는 아직 미정이에요. 캘린더에 어떻게 넣어 둘까요?' },
  { t: '20:43', who: 'sola · 가족', k: '저녁 전화 알림', m: '금요일 밤이니 제주 부모님께 잠깐 전화해 보면 좋겠어요. 짧아도 괜찮아요. 내일 할머니 생신 점심 얘기를 꺼내 보셔도 좋고요.' },
];

/** Baze's site in the page's language. */
export const bazeSite = (lang: 'en' | 'ko') => (lang === 'ko' ? LINKS.baze : LINKS.bazeEn);
/** Everything above that changes with the language. */
export const forLang = (lang: 'en' | 'ko') => lang === 'ko'
  ? { EXPERIENCE: EXPERIENCE_KO, BAZE: BAZE_KO, SOLA_DAY: SOLA_DAY_KO }
  : { EXPERIENCE, BAZE, SOLA_DAY };
/** Copy that's still to be written: shown faint. */
export const isPh = (s: string) => /^(Placeholder|\[|작성 예정)/.test(s);
