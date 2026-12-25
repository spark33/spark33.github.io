// Two languages: English at the root, Korean under /ko/. Every page exists in both, with the same
// structure, so the other-language link in the nav lands on the same page and the same spot.
// Words the pages and scripts share live here; what the site says about Sean lives in data/site.ts.
// Plain TS (no astro: imports), so the browser scripts can use it too.

export type Lang = 'en' | 'ko';
export const LANGS: Lang[] = ['en', 'ko'];
export const other = (l: Lang): Lang => (l === 'ko' ? 'en' : 'ko');
/** Which language a path is in. */
export const langOf = (path: string): Lang => (/^\/ko(\/|$)/.test(path) ? 'ko' : 'en');
/** The path without its language prefix: /ko/work/baze/ → /work/baze/ */
export const strip = (path: string) => path.replace(/^\/ko(?=\/|$)/, '') || '/';
/** A site path in a language: ('/work/baze/', 'ko') → /ko/work/baze/ ; ('/#writing', 'ko') → /ko/#writing */
export const loc = (path: string, l: Lang) => (l === 'ko' ? '/ko' + path : path);
/** The same page in the other language. */
export const counterpart = (path: string) => loc(strip(path), other(langOf(path)));

const ext = (label: string, href: string) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;

export const UI = {
  en: {
    locale: 'en-US', ogLocale: 'en_US', name: 'Sean Park',
    title: 'Sean Park · Product lead at Mindlogic, Seoul',
    h1: 'Sean Park, product lead at Mindlogic in Seoul',
    intro: (ml: string) => `Product lead at ${ml}, Seoul.`,
    mindlogic: 'Mindlogic', baze: 'Baze',
    toTop: 'Back to the top', theme: 'Switch theme', langNav: 'Language', toc: 'Contents',
    switchTo: 'Read in English', // feedforward on the EN link (shown on Korean pages)
    built: (d: string) => `Built by hand in Seoul. Last updated ${d}.`,
    // home
    hi: '{greet} I lead product for {baze} at {ml} in Seoul, and I build a lot of its frontend myself. Baze puts 80+ AI models in one account.',
    // the Seoul clock sits in the meta column beside the hello (phones: under the intro)
    clock: '{now} in Seoul',
    // Greeting POC: the first sentence follows where the visit came from (Base.astro). {name} is from ?for=.
    greet: { default: "Hi, I'm Sean.", for: "Hi, {name} team. I'm Sean.", linkedin: "Hi, and welcome over from LinkedIn. I'm Sean.",
      hiring: "Hi, thanks for reading past the résumé. I'm Sean.", github: "Hi, and welcome over from GitHub. I'm Sean." },
    // the bet behind Baze (Sean, 2026-12-06); 120,000 = the Ministry of Education's AI 온이음 program (MTN, 2026-09-03), $4 ≈ ₩5,900
    more: 'The best model keeps changing, and most people can’t pay for all of them. So we give them one place with every model: 100+ universities, 120,000 high schoolers through {prog}a\u00a0Ministry of Education program</a>, and anyone else for about $4 a month.',
    writing: ['Writing', 'What I keep noticing about building AI products. Five drafts so far.'],
    worked: ['Where I\'ve worked', 'Newest first: Seoul, New York, Chicago, then school in Pittsburgh.'],
    th: ['Company', 'Role', 'What I did', 'Years'],
    caseStudy: 'Case study',
    about: ['About', 'How I work, and the rest of me.'],
    aboutPh: 'Placeholder: how I work, in my own words.',
    // About's story, from Sean's notes (2026-11-30): Singapore, Pittsburgh, Chicago, New York, why Seoul now, his parents in Jeju, and what's next (open-ended). One string per paragraph.
    journey: [
      'I grew up in Singapore and went to an American school there. After graduating I moved to Pittsburgh for Carnegie Mellon. My first job took me to Chicago, and my second to New York.',
      'I came to Seoul to complete my military service, which I finished in 2026, and to spend more time with my extended family. I’m blessed to say I see my grandparents on both sides every month. My parents live in Jeju now: I visit them there, they visit me here, and I spend more time with them than I ever have in my life.',
      'Where I go next is still open.',
    ],
    // the footer's question; its answer is the hover card (CLIENT.card.moon)
    moonQ: 'Why a moon?',
    songs: 'I also write songs.',
    // case study
    back: '← Back', backFF: 'Back to where you were',
    caseTitle: 'Baze (formerly FactChat): case study · Sean Park',
    formerly: 'Formerly FactChat.',
    dl: ['Role', 'Team', 'Timeline', 'Stack', 'Outcome', 'Links'],
    bet: 'The bet', call: 'The call', result: 'The result',
    moreIn: (links: string) => `More in ${links}.`, and: ' and ',
    figcap: 'The rename, performed: FactChat becomes Baze.',
    // the line above the wall, linked to the case study, and the caption under it
    hero: ['Interfaces I’ve worked on: Baze, and MongoDB’s docs chatbot.', 'What I’m building now, and how it’s going'],
    // real screens, from baze.co (public/work/baze/)
    shot: {
      film: ['From Baze’s product film: pick any model, or hand Super Agent the whole job, from a trip plan to an app, a video or a deck.', 'Clips from Baze’s product film: the model picker; Super Agent turning one request into a Kilimanjaro trip plan; vibe coding building a budget dashboard, then recolouring it; an image becoming a video; slides made from an uploaded file.'],
      picker: ['One account, every major model: the model picker in Baze.', 'Baze’s model picker: Super Agent at the top, then every model grouped by provider: OpenAI, Claude, Gemini, Grok, Perplexity, DeepSeek and more.'],
      agent: ['Super Agent: one request instead of four. It searches, makes the video and the deck, and picks the model for each step.'],
      oneRequest: 'Four separate requests (search, image, compare, PPT) beside one request that runs them all, for fewer credits.',
      oneAsk: 'One request, a trip to Sydney as a short video and a slide deck, fans out to web search, video and PPT, all done.',
      decks: ['Sample decks from the presentation agent, each from one conversation.', 'A row of slide decks in different styles: a travel budget, Field Notes, Space Form Light, Common Objects, a portfolio.'],
    },
    jobShots: {
      mongodb: {
        cap: 'MongoDB’s docs assistant, built on lg-chat, the chat library I led, and LeafyGreen’s Table, whose rewrite I led. Others have worked on both since I left. Captured in December 2026.',
        each: [
          ['MongoDB Assistant, the chat window on MongoDB’s docs site: someone asks what port MongoDB uses by default. The answer says 27017, then lists the ports a shard server and a config server use, with a box below for the next question.', 'MongoDB’s docs assistant, built on lg-chat, the chat library I led. Others have worked on it since I left. Captured in December 2026.'],
          ['LeafyGreen’s Table in dark mode, with the first row open and three more nested under it. The columns are the date created, the frequency, the cluster type and, at full size, whether encryption is on.', 'LeafyGreen’s Table, whose rewrite I led. Others have worked on it since I left. Captured in December 2026.'],
        ],
      },
    } as Record<string, { cap: string; each: [alt: string, cap: string][] }>,
    photo: 'A photo of me, coming soon',
    sources: (a: string, b: string) => `Figures from Mindlogic’s public releases, as reported on ${a}October 15</a> and ${b}October 22, 2026</a>.`,
    grown: {
      universities: ['Universities using it', '28 in October 2025', '100+ in October 2026', 'Universities using it: 28 in October 2025, 100+ in October 2026'],
      tokens: ['Tokens used in September', '2025', 'about 48 times as many in 2026', 'Tokens used in September: about 48 times as many in 2026 as in 2025'],
      cap: 'Black is 2025, and blue is what the next year added. Above, a dot is one university. Below, a dot is all the tokens used in September 2025, in the product’s first year.',
    },
    next: 'Next', theWriting: 'The writing',
    // posts
    backW: 'Writing', backWFF: 'Back to the writing', crumbs: 'Breadcrumb', homeFF: 'Go to the home page',
    note: 'Note',
    mins: (m: number) => `${m} min read`, updated: (d: string) => `updated ${d}`,
    by: 'By', tried: 'Where I tried this:',
    disagree: (a: string) => `Disagree, or tried something like it? ${a}Write to me</a>. I read everything.`,
    re: 'Re: ', copyLink: 'Copy link', copyLinkFF: 'Copy a link to this piece', rssFF: 'The RSS feed, for new pieces',
    keep: ['Keep reading', 'The other pieces, starting with the next one.'],
    secs: (n: number) => (n === 1 ? '1 section' : `${n} sections`),
    // 404
    nf: 'Nothing here tonight.', nfBack: 'Back to the work',
    // ── site v2 (2026-12-21, ported from prototypes/seanpark-site): the shell, the home, the writing index, About
    v2: {
      skip: 'Skip to the content', nav: 'Main', work: 'Work', writing: 'Writing', about: 'About', email: 'Email', otherLang: '한국어',
      foot: 'Tell me what you’re building. I read everything.', tonight: 'Tonight’s moon: ', built: 'Built by hand in Seoul.',
      homeTitle: 'Sean Park · I lead product for Baze',
      homeDesc: 'Hi, I’m Sean. I lead product for Baze at Mindlogic in Seoul, and I build a lot of its frontend myself. Baze puts 80+ AI models in one account.',
      claim: 'Hi, I’m Sean. I lead product for Baze, and I build a lot of its frontend myself.',
      lead: 'Baze puts 80+ AI models in one account. I’ve led it at Mindlogic in Seoul since January 2025, and 750,000 people have used it.',
      openFull: 'Open at full size: ', play: 'Play the video: ', wasNamed: 'FactChat', asksNote: 'four asks become one',
      picker: {
        alt: 'Baze’s model picker: Super Agent and Super Agent Lite at the top, then models grouped by maker: OpenAI, Claude, Gemini, xAI, Gemma, Perplexity, Meta, DeepSeek, Upstage and more.',
        cap: 'Baze’s model picker, as shipped: Super Agent first, then the models grouped by maker.', try: 'Try it at baze.co',
      },
      wb: { teams: ['product', 'design', 'eng'], asks: ['Which model do we bet on?', '80 models in one menu?', 'Every maker’s API is different.'],
        answer: ['One account,', ' every model behind it.'],
        cap: 'How teammates describe my part in a meeting: many asks, one answer that works for product, design and engineering. Drawn for this page, not taken from a meeting.' },
      baze: { h: 'Baze', meta: ['Product & Frontend Lead', 'January 2025 to now'],
        lead: 'The best model keeps changing, and most people can’t pay for all of them. So we give them one place with every model.',
        body: ['Today that’s 100+ universities, 120,000 high schoolers through a Ministry of Education program, and anyone else for about $4 a month. We launched it for universities as FactChat in March 2025 and renamed it Baze in October 2026.',
          'My part: UX and product direction, much of the architecture, and the key frontend features, which I still build myself.'] },
      ask: { alt: 'Baze Super Agent: the request “Look up a trip to Sydney and make a short video and a slide deck about it.” splits into Web search, Video and PPT, each marked Done.',
        cap: 'Super Agent in Baze, as shipped: one request, split into a web search, a video and a slide deck.', note: 'one ask, three jobs' },
      readCase: 'Read the Baze case study', allWriting: 'All writing',
      aboutDek: 'I work across backend architecture, UI and UX design, and frontend, and I can lead all three in the same meeting. Teammates say I make those meetings more fun.',
      aboutLead: 'I work across backend architecture, UI and UX design, and frontend, and I can lead all three in the same meeting.',
      aboutShort: 'I grew up in Singapore and live in Seoul now, where I get to see my grandparents every month. I also write songs.',
      moreAbout: 'More about me', aboutTitle: 'About · Sean Park', aboutDesc: 'Sean Park: where I grew up, where I’ve worked, and how I got to Seoul.',
      writingTitle: 'Writing · Sean Park', places: 'Where I’ve worked', glance: 'At a glance', caseFig: ['750K', 'people have used it'], tldr: 'TL;DR', toWrite: 'To write: ',
      tw: { tldr: 'TL;DR', bet: 'the bet', call: 'the call', how: 'how I work' }, from: 'Where I’m from', how: 'How I work', caseRead: 'The Baze case study',
    },
  },
  ko: {
    locale: 'ko-KR', ogLocale: 'ko_KR', name: '박상현',
    title: '박상현 · 서울 마인드로직 프로덕트 리드',
    h1: '박상현, 서울 마인드로직의 프로덕트 리드',
    intro: (ml: string) => `서울 ${ml}의 프로덕트 리드.`,
    mindlogic: '마인드로직', baze: '베이즈',
    toTop: '맨 위로', theme: '테마 바꾸기', langNav: '언어', toc: '목차',
    switchTo: '한국어로 보기', // feedforward on the 한 link (shown on English pages)
    built: (d: string) => `서울에서 손수 만들었어요. 마지막 수정 ${d}.`,
    hi: '{greet} 서울\u00a0{ml}에서 {baze} 프로덕트 리드를 맡고 있고, 프론트엔드도 직접 많이 만들어요. 베이즈는 계정 하나로 AI 모델 80여 개를 쓰는 서비스예요.',
    clock: '서울 {now}',
    greet: { default: '안녕하세요, 박상현이에요.', for: '{name} 팀 여러분, 안녕하세요. 박상현이에요.', linkedin: '안녕하세요, LinkedIn 보고 오셨군요. 박상현이에요.',
      hiring: '이력서만 보지 않고 여기까지 와 주셔서 고마워요. 박상현이에요.', github: '안녕하세요, GitHub 보고 오셨군요. 박상현이에요.' },
    more: '제일 좋은 모델은 계속 바뀌는데, 모델마다 따로 구독할 수 있는 사람은 많지 않아요. 그래서 모든 모델을 한곳에 모았어요. 100곳 넘는 대학에서, 교육부·한국장학재단의 {prog}AI\u00a0온이음</a> 사업으로 고등학생 12만 명이 쓰고 있고, 개인도 월 5,900원이면 쓸 수 있어요.',
    writing: ['글', 'AI 제품을 만들면서 자꾸 눈에 들어온 것들. 아직은 초고 다섯 편.'],
    worked: ['일해 온 곳', '최신순. 서울, 뉴욕, 시카고, 그리고 대학을 다닌 피츠버그.'],
    th: ['회사', '역할', '한 일', '기간'],
    caseStudy: '케이스 스터디',
    about: ['소개', '일하는 방식, 그리고 일 말고 다른 이야기.'],
    aboutPh: '작성 예정: 제가 어떻게 일하는지, 직접 쓴 글로.',
    journey: [
      '싱가포르에서 자랐고 거기서 미국 학교를 다녔어요. 졸업한 뒤 카네기멜런대학교에 가려고 피츠버그로 옮겼어요. 첫 직장을 따라 시카고로, 두 번째 직장을 따라 뉴욕으로 갔어요.',
      '지금은 군 복무를 마치고 친척들과 더 많은 시간을 보내려고 서울에 있어요. 감사하게도 친가와 외가 조부모님을 매달 찾아뵙고 있어요. 부모님은 지금 제주에 사세요. 제가 제주로 가기도 하고 부모님이 서울로 오시기도 해서 요즘은 그 어느 때보다 부모님을 자주 봬요.',
      '다음에 어디로 갈지는 아직 정하지 않았어요.',
    ],
    moonQ: '왜 달인가요?',
    songs: '노래도 만들어요.',
    back: '← 돌아가기', backFF: '보던 곳으로',
    caseTitle: '베이즈(구 팩트챗): 케이스 스터디 · 박상현',
    formerly: '옛 이름은 팩트챗이에요.',
    dl: ['역할', '팀', '기간', '스택', '성과', '링크'],
    bet: '무엇에 걸었나', call: '가장 어려웠던 결정', result: '결과',
    moreIn: (links: string) => `관련 글: ${links}.`, and: ', ',
    figcap: '팩트챗이 베이즈로 바뀌는 과정을 다시 그려 봤어요.',
    hero: ['제가 작업한 인터페이스예요. 베이즈, 그리고 MongoDB 문서 챗봇.', '지금 만들고 있는 베이즈 이야기'],
    shot: {
      film: ['베이즈 소개 영상에서 가져왔어요. 모델을 골라 쓰거나, 여행 계획부터 앱, 영상, 슬라이드까지 Super Agent에게 통째로 맡길 수 있어요.', '베이즈 소개 영상의 장면들. 모델 선택 메뉴, 요청 한 번으로 킬리만자로 여행 계획을 짜는 Super Agent, 예산 대시보드를 만들고 색을 바꾸는 바이브 코딩, 영상이 되는 이미지, 올린 파일로 만든 슬라이드.'],
      picker: ['계정 하나에 주요 모델이 다 있어요. 베이즈의 모델 선택 메뉴예요.', '베이즈 모델 선택 메뉴. 맨 위에 Super Agent가 있고, 그 아래로 OpenAI, Claude, Gemini, Grok, Perplexity, DeepSeek 등 회사별 모델이 모여 있어요.'],
      agent: ['Super Agent는 요청 네 번을 한 번으로 줄여요. 검색하고 영상과 PPT를 만들면서 단계마다 맞는 모델을 알아서 골라요.'],
      oneRequest: '검색, 이미지, 비교, PPT를 네 번 따로 요청할 때와 한 번에 요청할 때를 나란히 놓은 화면. 한 번에 하면 크레딧도 덜 들어요.',
      oneAsk: '시드니 여행 정보를 찾아 소개 영상과 발표용 PPT까지 만들어 달라는 요청 하나가 웹 검색, 영상 생성, PPT 생성으로 나뉘어 모두 끝난 화면.',
      decks: ['프레젠테이션 에이전트 샘플이에요. 모두 대화 한 번으로 만든 슬라이드예요.', '여러 스타일의 슬라이드: 여행 예산, Field Notes, Space Form Light, Common Objects, 포트폴리오.'],
    },
    jobShots: {
      mongodb: {
        cap: '제가 이끈 채팅 라이브러리 lg-chat으로 만든 MongoDB 문서 어시스턴트, 그리고 제가 개편을 이끈 LeafyGreen 테이블이에요. 퇴사한 뒤에는 다른 분들이 이어서 개발했어요. 2026년 12월 화면이에요.',
        each: [
          ['MongoDB 문서 사이트의 채팅 창 MongoDB Assistant. 기본 포트가 뭐냐는 질문에 27017이라고 답하고, 샤드 서버와 설정 서버가 쓰는 포트도 알려 줘요. 그 아래에 다음 질문을 쓰는 칸이 있어요.', '제가 이끈 채팅 라이브러리 lg-chat으로 만든 MongoDB 문서 어시스턴트예요. 퇴사한 뒤에는 다른 분들이 이어서 개발했어요. 2026년 12월 화면이에요.'],
          ['다크 모드로 본 LeafyGreen 테이블. 맨 위 행을 펼쳐서 그 아래 딸린 행 세 개가 보여요. 열은 생성일, 주기, 클러스터 종류이고, 크게 보면 암호화 여부도 있어요.', '제가 개편을 이끈 LeafyGreen 테이블이에요. 퇴사한 뒤에는 다른 분들이 이어서 개발했어요. 2026년 12월 화면이에요.'],
        ],
      },
    } as Record<string, { cap: string; each: [alt: string, cap: string][] }>,
    photo: '사진은 곧 올릴게요',
    sources: (a: string, b: string) => `수치는 마인드로직 공개 자료 기준이에요. 2026년 ${a}10월 15일</a>과 ${b}10월 22일</a> 기사에서 볼 수 있어요.`,
    grown: {
      universities: ['도입한 대학', '2025년 10월 28곳', '2026년 10월 100곳 이상', '도입한 대학: 2025년 10월 28곳, 2026년 10월 100곳 이상'],
      tokens: ['9월 한 달 토큰 사용량', '2025년', '2026년 약 48배', '9월 한 달 토큰 사용량: 2026년이 2025년의 약 48배'],
      cap: '검은 점은 2025년, 파란 점은 그 뒤 1년 동안 늘어난 만큼이에요. 위쪽 점 하나는 대학 한 곳, 아래쪽 점 하나는 출시 첫해인 2025년 9월 한 달 사용량이에요.',
    },
    next: '다음', theWriting: '글',
    backW: '글', backWFF: '글 목록으로', crumbs: '현재 위치', homeFF: '첫 화면으로',
    note: '노트',
    mins: (m: number) => `읽는 데 ${m}분`, updated: (d: string) => `${d} 수정`,
    by: '글쓴이', tried: '직접 적용해 본 곳:',
    disagree: (a: string) => `생각이 다르거나 비슷한 걸 해 보셨다면 ${a}메일 주세요</a>. 하나도 빠짐없이 읽어요.`,
    re: 'Re: ', copyLink: '링크 복사', copyLinkFF: '이 글의 링크 복사', rssFF: '새 글을 받아 보는 RSS 피드',
    keep: ['이어서 읽기', '다음 편부터 차례로.'],
    secs: (n: number) => `섹션 ${n}개`,
    nf: '오늘 밤 여기엔 아무것도 없네요.', nfBack: '처음으로',
    v2: {
      skip: '본문으로 건너뛰기', nav: '주 메뉴', work: '작업', writing: '글', about: '소개', email: '이메일', otherLang: 'English',
      foot: '무엇을 만들고 계신지 들려주세요. 메일은 전부 읽어요.', tonight: '오늘 밤 달: ', built: '서울에서 손수 만들었어요.',
      homeTitle: '박상현 · 베이즈 프로덕트 리드',
      homeDesc: '안녕하세요, 박상현이에요. 서울 마인드로직에서 베이즈 프로덕트 리드를 맡고 있고, 프론트엔드도 직접 많이 만들어요. 베이즈는 계정 하나로 AI 모델 80여 개를 쓰는 서비스예요.',
      claim: '안녕하세요, 박상현이에요. 베이즈 프로덕트 리드를 맡고 있고, 프론트엔드도 직접 많이 만들어요.',
      lead: '베이즈는 계정 하나로 AI 모델 80여 개를 쓰는 서비스예요. 2025년 1월부터 서울 마인드로직에서 이끌고 있고, 지금까지 75만 명이 썼어요.',
      openFull: '원본 크기로 보기: ', play: '영상 재생: ', wasNamed: '팩트챗', asksNote: '요청 네 번이 한 번으로',
      picker: {
        alt: '베이즈 모델 선택 화면: 맨 위에 Super Agent와 Super Agent Lite, 그 아래로 OpenAI, Claude, Gemini, xAI, Gemma, Perplexity, Meta, DeepSeek, Upstage 등 회사별 모델.',
        cap: '출시된 베이즈 모델 선택 화면이에요. 슈퍼 에이전트가 맨 위에 있고, 그 아래로 모델을 회사별로 묶었어요.', try: 'baze.co에서 써 보기',
      },
      wb: { teams: ['프로덕트', '디자인', '개발'], asks: ['어느 모델에 걸죠?', '메뉴 하나에 모델 80개?', 'API가 회사마다 달라요.'],
        answer: ['계정 하나에', ' 모든 모델을.'],
        cap: '동료들이 말하는 회의 속 제 역할을 그려 봤어요. 요청은 여럿이어도 답은 프로덕트·디자인·개발 모두에 맞는 하나예요. 실제 회의록은 아니에요.' },
      baze: { h: '베이즈', meta: ['프로덕트·프론트엔드 리드', '2025년 1월부터 지금까지'],
        lead: '제일 좋은 모델은 계속 바뀌는데, 모델마다 따로 구독할 수 있는 사람은 많지 않아요. 그래서 모든 모델을 한곳에 모았어요.',
        body: ['지금은 100곳 넘는 대학에서, 교육부·한국장학재단의 AI 온이음 사업으로 고등학생 12만 명이 쓰고 있고, 개인도 월 5,900원이면 쓸 수 있어요. 2025년 3월 대학용 팩트챗으로 시작해 2026년 10월 베이즈로 이름을 바꿨어요.',
          '저는 UX와 제품 방향, 아키텍처의 많은 부분을 맡고, 핵심 프론트엔드 기능은 지금도 직접 만들어요.'] },
      ask: { alt: '베이즈 슈퍼 에이전트: 시드니 여행 정보를 찾아 영상과 PPT를 만들어 달라는 요청 하나가 웹 검색, 영상, PPT로 나뉘어 모두 완료된 화면.',
        cap: '출시된 베이즈 슈퍼 에이전트. 요청 하나를 웹 검색, 영상, 슬라이드로 나눠 처리해요.', note: '요청 하나, 일 세 개' },
      readCase: '베이즈 케이스 스터디 읽기', allWriting: '글 전체 보기',
      aboutDek: '백엔드 아키텍처, UI·UX 디자인, 프론트엔드를 오가며 일하고, 한 회의에서 세 분야를 다 이끌 수 있어요. 동료들은 제가 있으면 회의가 더 즐거워진다고 해요.',
      aboutLead: '백엔드 아키텍처, UI·UX 디자인, 프론트엔드를 오가며 일하고, 한 회의에서 세 분야를 다 이끌 수 있어요.',
      aboutShort: '싱가포르에서 자랐고 지금은 서울에 살아요. 덕분에 조부모님을 매달 찾아뵙고 있어요. 노래도 만들어요.',
      moreAbout: '더 알아보기', aboutTitle: '소개 · 박상현', aboutDesc: '박상현: 어디서 자랐고, 어디서 일했고, 어떻게 서울에 왔는지.',
      writingTitle: '글 · 박상현', places: '일해 온 곳', glance: '한눈에 보기', caseFig: ['75만', '명이 써 봤어요'], tldr: 'TL;DR', toWrite: '작성 예정: ',
      tw: { tldr: '한 줄 요약', bet: '무엇에 걸었나', call: '가장 어려웠던 결정', how: '일하는 방식' }, from: '어디서 왔나', how: '일하는 방식', caseRead: '베이즈 케이스 스터디 읽기',
    },
  },
};

// 으로 after a final consonant other than ㄹ, else 로 (Latin words take 로)
const ro = (x: string) => { const j = /[가-힣]$/.test(x) ? (x.charCodeAt(x.length - 1) - 0xac00) % 28 : 0; return j && j !== 8 ? '으로' : '로'; };

// What the browser scripts say: the rail, the footer, hover cards, copy buttons, living titles.
export const CLIENT = {
  en: {
    locale: 'en-US',
    phases: ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'],
    copied: 'Copied', close: 'Close', pressC: 'Press ⌘C', copy: 'Copy', copyCode: 'Copy the code',
    copySection: 'Copy a link to this section', copySectionAria: (t: string) => `Copy a link to “${t}”`,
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
      baze: (D: any) => `<p><b>Baze</b>, formerly FactChat. 80+ AI models and agents in one account. Built for universities, and open to anyone since October 2026, from ₩5,900 a month.</p>
      <p class="acts">${ext('baze.co', D.links.baze)}<a href="${D.base}/work/baze/">The case study →</a></p>`,
      caseText: '<p><b>The Baze case study.</b> The bet, the hardest call, and the result.</p>',
      mindlogic: (D: any) => `<p><b>Mindlogic</b>, Seoul, since 2019. It makes Baze, used by 750K people at 100+ universities, and Informe, the customer-service agent taking the call above. I lead product there.</p>
      <p class="acts">${ext('mindlogic.ai', D.links.mindlogic)}</p>`,
      email: (D: any, now: string) => `<p><b>${D.email}</b></p><p>${now}</p><p class="acts"><a href="mailto:${D.email}">Write an email</a><button data-copy="${D.email}">Copy address</button></p>`,
      writing: (n: number) => `<p><b>Writing.</b> ${n} pieces, all drafts for now. The moon fills as you read.</p>`,
      moon: 'My Korean name is <span lang="ko">상현</span> (Sanghyun), and it sounds like <span lang="ko">상현달</span>, the Korean word for a half-moon. I’ve always tried to see both sides of every coin, and my story has always felt like one where my Korean and American sides sometimes clash and sometimes work together. So a moon felt like the right symbol to sit behind my portfolio.',
      mongodbClip: 'Above: MongoDB’s docs chatbot in 2023, built on lg-chat.',
    },
  },
  ko: {
    locale: 'ko-KR',
    phases: ['삭', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달'],
    copied: '복사됨', close: '닫기', pressC: '⌘C를 누르세요', copy: '복사', copyCode: '코드 복사',
    copySection: '이 섹션의 링크 복사', copySectionAria: (t: string) => `“${t}” 섹션의 링크 복사`,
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
      baze: (D: any) => `<p><b>베이즈</b>(Baze, 구 팩트챗). 계정 하나로 AI 모델 80여 개와 에이전트를 쓸 수 있어요. 대학용으로 시작했고 2026년 10월부터는 누구나 쓸 수 있어요. 요금은 월 5,900원부터예요.</p>
      <p class="acts">${ext('baze.co', D.links.baze)}<a href="${D.base}/work/baze/">케이스 스터디 →</a></p>`,
      caseText: '<p><b>베이즈 케이스 스터디.</b> 무엇에 걸었는지, 가장 어려웠던 결정, 그리고 결과.</p>',
      mindlogic: (D: any) => `<p><b>마인드로직</b>. 2019년 서울에서 시작한 AI 회사예요. 대학 100곳 이상, 75만 명이 쓰는 베이즈와 위 영상에서 전화를 받는 고객 상담 에이전트 Informe를 만들어요. 저는 여기서 프로덕트 리드로 일해요.</p>
      <p class="acts">${ext('mindlogic.ai', D.links.mindlogic)}</p>`,
      email: (D: any, now: string) => `<p><b>${D.email}</b></p><p>${now}</p><p class="acts"><a href="mailto:${D.email}">메일 쓰기</a><button data-copy="${D.email}">주소 복사</button></p>`,
      writing: (n: number) => `<p><b>글.</b> 모두 ${n}편, 아직은 전부 초고예요. 읽을수록 달이 차요.</p>`,
      moon: '제 이름 상현은 반달을 뜻하는 상현달과 소리가 같아요. 저는 늘 어떤 일이든 양쪽을 다 보려고 했어요. 돌아보면 제가 걸어온 길도 제 안의 한국인과 미국인이 때로는 부딪히고 때로는 손을 잡는 이야기였어요. 그래서 이 포트폴리오의 상징으로 달이 잘 어울린다고 생각했어요.',
      mongodbClip: '위 영상: lg-chat으로 만든 2023년 MongoDB 문서 챗봇.',
    },
  },
};
export const client = (): typeof CLIENT.en => CLIENT[document.documentElement.lang === 'ko' ? 'ko' : 'en'];
