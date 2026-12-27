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

// Sean's part in Baze: said on the home page and on the case study's glance card, kept once (drafted 2026-12-27 from what Sean has said)
const PART = {
  en: 'I set the direction and the schedule, lead the frontend team, and handle the UX and a lot of the database design.',
  ko: '제품 방향과 일정을 정하고 프론트엔드 팀을 이끌어요. UX를 맡고 있고 DB 설계도 많이 해요.',
};

// What the holding page says. The home page has its own heading (v2.claim).
export const ROLE = 'I lead product and frontend for Baze, one account for 80+ AI models.';

export const UI = {
  en: {
    locale: 'en-US', ogLocale: 'en_US', name: 'Sean Park',
    title: 'Sean Park · Product & Frontend Lead at Mindlogic, Seoul',
    h1: 'Sean Park, product and frontend lead at Mindlogic in Seoul',
    baze: 'Baze',
    theme: 'Switch theme',
    // only the lab shows these three: the Seoul clock on /lab/hero/, the back button on /lab/popovers/
    clock: '{now} in Seoul', back: '← Back', backFF: 'Back to where you were',
    writing: ['Writing', 'Five pieces about building Baze and working with AI agents. They’re still drafts.'],
    caseStudy: 'Case study',
    about: ['About'],
    // How I work, on About: one paragraph per line. Drafted 2026-12-27 from what Sean said about the team and about agents.
    aboutPh: 'When we meet about a feature, the engineer building it has already had a day with the problem, so we spend the time on whether the design solves it. A lot of people on our product team like to move fast. I set up regular user testing and architecture reviews, so they can go at their own speed in between, and in those sessions I’m the careful one. Otherwise we’d ship too many wrong features.\nI used to keep checking on my agents during long runs, because I was afraid they’d do something badly. By now I’ve taught them everything I know, and it rarely takes me more than a minute to review what they did.',
    // About's story, from Sean's notes (2026-11-30): Singapore, Pittsburgh, Chicago, New York, why Seoul now, and his parents in Jeju. One string per paragraph.
    journey: [
      'I grew up in Singapore and went to an American school there. After graduating I moved to Pittsburgh for Carnegie Mellon. My first job took me to Chicago, and my second to New York.',
      'I came to Seoul to complete my military service, which I finished in 2026, and to spend more time with my extended family. I’m blessed to say I get to see my grandparents on both sides. My parents live in Jeju now, and I spend more time with them than I ever have in my life.',
    ],
    songs: 'I released one song when I lived in New York, and I’ve written a few more that I haven’t recorded.',
    // case study
    caseTitle: 'Baze (formerly FactChat): case study · Sean Park',
    formerly: 'Formerly FactChat.',
    dl: ['Role', 'Team', 'Timeline', 'Stack', 'Outcome', 'Links'],
    bet: 'The bet', call: 'The call', rebuilt: 'Two pages we rebuilt', result: 'The result',
    moreIn: (links: string) => `More in ${links}.`, and: ' and ',
    figcap: 'FactChat being renamed Baze, October 2026.',
    // from baze.co (public/work/baze/): its film and screens, and its own drawings of Super Agent
    shot: {
      film: ['Clips from Baze’s product film, in Korean: picking a model, Super Agent planning a trip, and Baze building a budget dashboard, a video and slides.', 'Clips from Baze’s product film: the model picker; Super Agent turning one request into a Kilimanjaro trip plan; vibe coding building a budget dashboard, then recoloring it; an image becoming a video; slides made from an uploaded file.'],
      agent: ['Super Agent, illustrated: one request instead of four. It searches, then makes the image or video and the deck.'],
      oneRequest: 'Four separate requests (search, image, compare, PPT) beside one request that runs them all, for fewer credits.',
      oneAsk: 'One request, a trip to Sydney as a short video and a slide deck, fans out to web search, video and PPT, all done.',
    },
    sources: (a: string, b: string) => `Figures from Mindlogic’s public releases, as reported on ${a}October 15</a> and ${b}October 22, 2026</a>.`,
    // posts
    note: 'Note',
    mins: (m: number) => `${m} min read`, updated: (d: string) => `updated ${d}`,
    by: 'By', tried: 'Where I tried this:',
    disagree: (a: string) => `Disagree, or tried something like it? ${a}Write to me</a>.`,
    re: 'Re: ', copyLink: 'Copy link',
    keep: 'Keep reading',
    // 404
    nf: 'There’s nothing at this address.', nfBack: 'Back to the home page',
    // ── site v2 (2026-12-21, ported from prototypes/seanpark-site): the shell, the home, the writing index, About
    v2: {
      skip: 'Skip to the content', nav: 'Main', work: 'Work', writing: 'Writing', about: 'About', email: 'Email', otherLang: '한국어',
      foot: 'Email me.', tonight: 'Tonight’s moon: ', copy: ['Copy', 'Copy the email address'], library: 'Library',
      homeTitle: 'Sean Park · Product & Frontend Lead at Mindlogic, Seoul',
      homeDesc: 'I lead product and frontend for Baze, one account for 80+ AI models, at Mindlogic in Seoul. My site has a case study on Baze, a few essays, and a page about me.',
      claim: 'Hi, I’m Sean. I lead product and frontend for Baze in Seoul.',
      lead: 'Baze is one account for 80+ AI models, and a team of 15 works on it. I don’t write code by hand anymore. I teach agents how I’d do it, and spend my time with the team on what to build next.',
      swap: { show: 'Show in English', hide: 'Show the original', note: 'Words translated.' },
      openFull: 'Open at full size: ', play: 'Play the video: ', wasNamed: 'FactChat', asksNote: 'without Super Agent',
      picker: {
        alt: 'Baze’s model picker: Super Agent and Super Agent Lite at the top, then models in groups: OpenAI, Claude, Gemini, xAI, Gemma, Perplexity, Meta, Alibaba Cloud and more.',
        cap: 'Baze’s model picker in December 2026. Super Agent, at the top, picks the model for each step of a job.', try: 'Try it at baze.co',
      },
      // 120,000 = the Ministry of Education's AI 온이음 program (MTN, 2026-09-03; LINKS.onieum), $4 ≈ ₩5,900
      baze: { h: 'Baze', meta: ['Product & Frontend Lead', 'January 2025 to now'],
        lead: 'We launched it for universities as FactChat in March 2025, and more than 100 of them use it now.',
        body: ['It’s also part of a Korean Ministry of Education program that covers 120,000 students. In October 2026 we renamed it Baze and added a plan for individuals, from about $4 a month.',
          PART.en] },
      ask: { alt: 'Baze Super Agent: the request “Look up a trip to Sydney and make a short video and a slide deck about it.” splits into Web search, Video and PPT, each marked Done.',
        cap: 'An illustration of Super Agent in Baze: one request, split into a web search, a video and a slide deck.', note: 'what you type' },
      readCase: 'Read the Baze case study', allWriting: 'All writing',
      aboutDek: 'I started out as a frontend engineer. These days I work across product, UI/UX design, frontend and backend architecture.',
      aboutShort: 'I grew up in Singapore, worked in Chicago and New York, and live in Seoul now. I’ve released one song.',
      moreAbout: 'More about me', aboutTitle: 'About · Sean Park', aboutDesc: 'Sean Park: where I grew up, where I’ve worked, and how I got to Seoul.',
      writingTitle: 'Writing · Sean Park', places: 'Where I’ve worked', glance: 'At a glance', caseFig: ['750K', 'users so far, by Mindlogic’s count'], part: ['My part', PART.en], tldr: 'TL;DR', toWrite: 'To write: ',
      tw: { tldr: 'TL;DR', bet: 'the bet', call: 'the call', how: 'how I work' }, from: 'Where I’m from', how: 'How I work',
    },
  },
  ko: {
    locale: 'ko-KR', ogLocale: 'ko_KR', name: '박상현',
    title: '박상현 · 서울 마인드로직 프로덕트·프론트엔드 리드',
    h1: '박상현, 서울 마인드로직의 프로덕트·프론트엔드 리드',
    baze: '베이즈',
    theme: '테마 바꾸기',
    clock: '서울 {now}', back: '← 돌아가기', backFF: '보던 곳으로',
    writing: ['글', '베이즈를 만들고 AI 에이전트와 일하면서 쓴 글 다섯 편이에요. 아직 모두 초고예요.'],
    caseStudy: '케이스 스터디',
    about: ['소개'],
    aboutPh: '기능 회의를 할 때쯤이면 담당 엔지니어가 이미 하루 정도 고민해 본 뒤예요. 그래서 회의에서는 이 설계로 문제가 풀리는지를 주로 얘기해요. 저희 프로덕트 팀에는 빨리 움직이는 사람이 많아요. 그래서 사용자 테스트와 아키텍처 리뷰를 정기적으로 열기 시작했어요. 평소에는 각자 속도대로 만들고, 그 자리에서는 제가 꼼꼼하게 따져요. 안 그러면 엉뚱한 기능이 너무 많이 나가거든요.\n예전에는 에이전트에게 긴 작업을 맡기면 잘못될까 봐 자꾸 들여다봤어요. 지금은 제가 아는 걸 다 가르쳐 둬서, 결과를 검토하는 데 1분 넘게 걸리는 일이 드물어요.',
    journey: [
      '싱가포르에서 자랐고 거기서 미국계 국제학교를 다녔어요. 졸업하고 카네기멜런대학교에 들어가면서 피츠버그로 갔어요. 첫 직장은 시카고, 두 번째 직장은 뉴욕이었어요.',
      '서울에는 군 복무 때문에 왔고 2026년에 마쳤어요. 친척들과 시간을 더 보내고 싶기도 했어요. 친가와 외가 조부모님을 다 뵐 수 있어서 감사해요. 부모님은 지금 제주에 사시는데, 요즘처럼 부모님과 시간을 많이 보낸 적이 없어요.',
    ],
    songs: '뉴욕에 살 때 노래를 한 곡 냈어요. 써 놓고 아직 녹음하지 않은 곡도 몇 개 있어요.',
    caseTitle: '베이즈(구 팩트챗): 케이스 스터디 · 박상현',
    formerly: '옛 이름은 팩트챗이에요.',
    dl: ['역할', '팀', '기간', '스택', '성과', '링크'],
    bet: '왜 계정 하나로 모았나', call: '가장 어려웠던 결정', rebuilt: '새로 만든 두 화면', result: '결과',
    moreIn: (links: string) => `관련 글: ${links}.`, and: ', ',
    figcap: '2026년 10월, 이름이 팩트챗에서 베이즈로 바뀌는 장면이에요.',
    shot: {
      film: ['베이즈 소개 영상에서 잘라 왔어요. 모델 선택, Super Agent, 바이브 코딩, 이미지로 영상 만들기, 슬라이드 순서예요.', '베이즈 소개 영상의 장면들. 모델 선택 메뉴, 요청 한 번으로 킬리만자로 여행 계획을 짜는 Super Agent, 예산 대시보드를 만들고 색을 바꾸는 바이브 코딩, 이미지로 만든 영상, 올린 파일로 만든 슬라이드.'],
      agent: ['Super Agent가 일하는 방식을 그린 그림이에요. 요청 하나로 검색을 하고 이미지나 영상, PPT까지 만들어요.'],
      oneRequest: '검색, 이미지, 비교, PPT를 네 번 따로 요청할 때와 한 번에 요청할 때를 나란히 놓은 그림. 한 번에 하면 크레딧도 덜 들어요.',
      oneAsk: '시드니 여행 정보를 찾아 소개 영상과 발표용 PPT까지 만들어 달라는 요청 하나가 웹 검색, 영상 생성, PPT 생성으로 나뉘어 모두 끝난 그림.',
    },
    sources: (a: string, b: string) => `수치는 마인드로직 공개 자료 기준이에요. 2026년 ${a}10월 15일</a>과 ${b}10월 22일</a> 기사에서 볼\u00a0수\u00a0있어요.`,
    note: '노트',
    mins: (m: number) => `읽는 데 ${m}분`, updated: (d: string) => `${d} 수정`,
    by: '글쓴이', tried: '직접 적용해 본 곳:',
    disagree: (a: string) => `생각이 다르거나 비슷한 걸 해 보셨다면 ${a}메일 주세요</a>.`,
    re: 'Re: ', copyLink: '링크 복사',
    keep: '다른 글',
    nf: '없는 페이지예요.', nfBack: '첫 화면으로',
    v2: {
      skip: '본문으로 건너뛰기', nav: '주 메뉴', work: '작업', writing: '글', about: '소개', email: '이메일', otherLang: 'English',
      foot: '메일 주세요.', tonight: '오늘 밤 달: ', copy: ['복사', '메일 주소 복사'], library: '라이브러리',
      homeTitle: '박상현 · 베이즈 프로덕트·프론트엔드 리드',
      homeDesc: '서울 마인드로직에서 베이즈(구 팩트챗)의 프로덕트와 프론트엔드를 이끌고 있는 박상현이에요. 베이즈는 계정 하나로 AI 모델 80여 개를 쓰는 서비스예요. 이 사이트에는 베이즈 케이스 스터디와 제가 쓴 글, 소개가 있어요.',
      claim: '안녕하세요, 박상현이에요. 서울에서 베이즈의 프로덕트와 프론트엔드를 이끌고\u00a0있어요.',
      lead: '베이즈는 계정 하나로 AI\u00a0모델 80여\u00a0개를 쓰는 서비스예요. 15명이 함께 만들고 있어요. 저는 이제 코드를 직접 쓰지 않아요. 제 방식을 에이전트에게 가르쳐 맡기고, 저는 팀과 다음에 뭘 만들지 정하는 데 시간을 써요.',
      swap: { show: '영어로 보기', hide: '원본 보기', note: '글자만 번역했다.' },
      openFull: '원본 크기로 보기: ', play: '영상 재생: ', wasNamed: '팩트챗', asksNote: 'Super Agent 없이',
      picker: {
        alt: '베이즈 모델 선택 화면: 맨 위에 Super Agent와 Super Agent Lite, 그 아래로 OpenAI, Claude, Gemini, xAI, Gemma, Perplexity, Meta, Alibaba Cloud 등으로 묶인 모델 목록.',
        cap: '2026년 12월 베이즈 모델 선택 화면. 맨 위에 있는 Super Agent를 고르면 단계마다 맞는 모델을 알아서 써요.', try: 'baze.co에서 써 보기',
      },
      baze: { h: '베이즈', meta: ['프로덕트·프론트엔드 리드', '2025년 1월–현재'],
        lead: '2025년 3월 대학용 팩트챗으로 시작했고, 지금은 대학 100곳 이상이 쓰고 있어요.',
        body: ['고등학생 등 12만 명을 대상으로 하는 교육부·한국장학재단의 AI 온이음 사업에도 들어가 있어요. 2026년 10월에는 이름을 베이즈로 바꾸고 월 5,900원부터 시작하는 개인용 요금제를 냈어요.',
          `저는 ${PART.ko}`] },
      ask: { alt: '베이즈 Super Agent: 시드니 여행 정보를 찾아 영상과 PPT를 만들어 달라는 요청 하나가 웹 검색, 영상, PPT로 나뉘어 모두 완료된 그림.',
        cap: '베이즈 홈페이지에 있는 Super Agent 그림이에요. 요청 하나를 웹 검색, 영상 만들기, PPT 만들기로 나눠 처리해요.', note: '사용자가 쓴 요청' },
      readCase: '베이즈 케이스 스터디 읽기', allWriting: '글 전체 보기',
      aboutDek: '프론트엔드 엔지니어로 시작했어요. 요즘은 제품 방향부터 UI·UX 디자인, 프론트엔드, 백엔드 아키텍처까지 같이 봐요.',
      aboutShort: '싱가포르에서 자랐고 시카고와 뉴욕에서 일하다가 지금은 서울에 살아요. 발표한 노래도 한 곡 있어요.',
      moreAbout: '소개 전체 보기', aboutTitle: '소개 · 박상현', aboutDesc: '싱가포르에서 자라 지금은 서울에서 일하는 박상현의 소개와 이력이에요.',
      writingTitle: '글 · 박상현', places: '이력', glance: '한눈에 보기', caseFig: ['75만 명', '누적 이용자(마인드로직 집계)'], part: ['하는 일', PART.ko], tldr: '요약', toWrite: '작성 예정: ',
      tw: { tldr: '요약', bet: '왜 계정 하나로 모았나', call: '가장 어려웠던 결정', how: '일하는 방식' }, from: '살아온 곳', how: '일하는 방식',
    },
  },
};


// What the browser scripts say: tonight's moon, copy buttons, the picture viewer. (The lab's words are in src/scripts/lab-words.ts.)
export const CLIENT = {
  en: {
    phases: ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'],
    copied: 'Copied', picked: 'Selected', mailCopied: 'Email address copied', mailPicked: 'Email address selected, ready to copy', close: 'Close', pan: 'Drag or scroll to see the rest', pressC: 'Press ⌘C or Ctrl+C', copy: 'Copy', copyCode: 'Copy the code',
    copySection: 'Copy a link to this section', copySectionAria: (t: string) => `Copy a link to “${t}”`,
  },
  ko: {
    phases: ['삭', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달'],
    copied: '복사됨', picked: '선택됨', mailCopied: '메일 주소를 복사했어요', mailPicked: '메일 주소를 선택했어요. 바로 복사할 수 있어요', close: '닫기', pan: '끌거나 스크롤해서 나머지 보기', pressC: '⌘C나 Ctrl+C를 누르세요', copy: '복사', copyCode: '코드 복사',
    copySection: '이 섹션의 링크 복사', copySectionAria: (t: string) => `“${t}” 섹션의 링크 복사`,
  },
};
export const client = (): typeof CLIENT.en => CLIENT[document.documentElement.lang === 'ko' ? 'ko' : 'en'];
