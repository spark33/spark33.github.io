---
title: AI 에이전트가 리디자인 전에 먼저 조사하게 만들기
dek: 20분 만에 시안 20개를 뽑는 건 쉬운 부분이었다. 이미 잘 돌아가는 걸 찾아보고 그게 왜 되는지 따지게 만드는 데는 이틀과 규칙 세 개가 들었다.
lens: 만들기
keywords: ["AI 에이전트 UI 리디자인", "제이콥의 법칙", "바퀴를 다시 발명하지 마라 UX", "Claude 에이전트 스킬", "정보 구조 기준 레퍼런스 리서치", "시안 레드팀"]
tldr: "에이전트한테 리디자인을 시키면 같은 부품을 이리저리 옮겨 놓기만 한다. 사람은 익숙한 패턴을 더 쉽게 쓴다. 그래서 내 에이전트는 뭘 그리기 전에 이미 잘 돌아가는 걸 찾아보고 그게 왜 되는지부터 따진다. 여기에 규칙이 분명한 디자인 시스템을 붙이면 이슈에서 머지까지 오후 한나절이면 간다. 그래도 얼마나 필요한지는 실제로 쓰는 사람이 정한다."
glance: [["만든 것", "ui-redesign-variants: 에이전트가 그리기 전에 먼저 조사하게 하는 스킬"], ["내 역할", "요청을 쓰고, 건너뛴 단계를 잡아내 규칙 세 개로 만들었다"], ["팀", "사내 Claude 에이전트, 고른 시안은 팀원이 구현"], ["첫 패스", "7개 페이지에 시안 20개, 빈틈 10개. 약 35분, 22달러"], ["결과", "그중 절반쯤은 48시간 안에 다시 손봤다"]]
figure: ["7", "오후 한나절에 머지한 PR"]
links: [["GitHub의 스킬", "https://github.com/spark33/spark33.github.io/tree/main/skills/ui-redesign-variants"]]
---

AI 에이전트한테 더 나은 레이아웃을 달라고 하면 몇 분 만에 나온다. 새로워 보일 때까지 같은 부품을 이리저리 옮겨 놓은 것이다. 일할 때 쓰는 도구에 필요한 건 새로움이 아니다. 제이콥 닐슨이 2000년에 써 둔 얘기다. 사용자는 대부분의 시간을 다른 사이트에서 보내니까 내 사이트도 거기처럼 돌아가길 기대한다. 에이전트가 20분에 레이아웃 20개를 그리는 지금, 할 일은 그리기 전에 이미 잘 돌아가는 게 뭐고 왜 되는지부터 알아내게 만드는 거다.

우리 교육 어드민은 좋은 시험대였다. 고장 난 데 없이 그냥 지저분했다. 에이전트가 취향으로 답하기 딱 좋은 주문이다. 10월의 어느 화요일 오전 10시 52분, 프론트엔드 채널에 어드민 화면이 공간을 낭비한다고 썼다. 우리 팀은 Claude 기반 사내 슬랙 에이전트를 쓴다. 저장소를 읽고 헤드리스 브라우저를 돌리고 페이지를 올릴 줄 안다. 에이전트가 먼저 찾아보게 만드는 데 이틀과 규칙 세 개가 들었다.

[Screenshot: The training admin calendar as it was, with the 287px above the first day marked: title, month picker, legend.]

## 시안마다 뭘 따라 했는지 밝힌다

내 메시지가 요구한 건 세 가지였다. 답 하나가 아니라 시안 여러 개, 취향이 아니라 비슷한 서비스의 레퍼런스, 그리고 우선순위. 페이지에서 제일 중요한 게 정말 제일 중요해 보이는가?

에이전트는 먼저 실제 앱을 캡처하고 문제를 쟀다. 캘린더 격자는 위에서 287px, 수업 빌더 본문은 640px쯤에서 시작했다.

<figure class="pxs">
<div class="pxrow">
<div class="px"><i style="--h:287px"><span>헤더 287px</span></i><b>지금</b></div>
<div class="px"><i style="--h:104px"><span>104px</span></i><b>모든 시안</b></div>
</div>
<figcaption>높이 900px 화면에서 캘린더가 시작하는 위치. 에이전트가 쓴 원칙 파일의 규칙: 핵심 모듈 위에 오는 건 전부 104px 안에 들어가야 한다.</figcaption>
</figure>

그다음 시안보다 기반을 먼저 깔았다. 지금 쓰는 토큰, 실제 사이드바를 그대로 옮긴 셸, 실제 타입 모양을 따른 목 데이터, 짧은 원칙 파일.

그러고 나서야 하위 에이전트 여러 개를 동시에 돌렸다. 시안마다 실제 제품 하나, 구체적인 레이아웃, 꼭 동작해야 하는 인터랙션을 적어야 했다.

[Screenshot: The three calendar variants side by side, each labelled with the product it copies: Google Calendar, Notion Calendar with a side rail, a timeline like Float.]

[Screenshot: The variants index the agent published: twenty clickable variants across seven pages, each next to a screenshot of the page as it is.]

에이전트 여러 개가 따로 만든 시안 20개가 의견 20개가 아니라 디자인 시스템 하나처럼 보인 건 이 기반 덕이다. 287 → 104라는 숫자가 있으니 「더 깔끔해 보이냐」로 다툴 일이 없었다.

## 유저 스토리로 레드팀하기

보기 좋게 만드는 건 쉬운 부분이라 유저 스토리를 기준으로 한 번 더 보라고 했다.

에이전트는 제품 기획 문서에서 페르소나 다섯 명을 꺼내 와 시안마다 전체 흐름을 따라 걸어 봤다. 전부 1280×800에서도 다시 돌렸다. 현장 교육에 들고 가는 노트북 크기다. 겉을 아무리 다듬어도 고치지 못했을 빈틈이 열 개 나왔다. 그중 몇 개는 이렇다.

- 아직 수업 계획이 없는 교육을 보여 주는 캘린더가 하나도 없었다.
- 당일 쓰는 QR 코드가 마우스를 올려야만 보이는 아이콘 뒤에 있었다. 현장 터치스크린에서는 못 쓴다.

[Screenshot: The red-team report: five personas walked through each variant at 1280×800, with the ten gaps listed.]

필요한 페이지에는 주로 기존 시안의 좋은 부분을 합쳐 네 번째 시안을 만들고 페이지마다 추천안을 하나씩 골랐다.[^1]

그날 저녁에는 이 방식을 `ui-redesign-variants`라는 스킬로 남겨 두라고 했다.[^2]

## 규칙은 전부 한 번씩 빼먹은 단계다

다음 날 상태 색이 너무 많은 목록 페이지에 이 스킬을 써 봤다. 3분 뒤 실제 프론트엔드 저장소에 상태를 전부 회색으로 바꾼 풀 리퀘스트가 올라와 있었다. 다른 안은 아직 아무도 보지 않았는데.

[Screenshot: The pull request it opened three minutes in, every status turned grey, before anyone had seen alternatives.]

> I didn't want a PR yet. Close that. Show me your usual redesigned prototype designs.

새 시안은 나쁘지 않았지만 레퍼런스가 안 좋은 쪽으로 익숙했다. AI 모델이 제일 먼저 떠올릴 법한 제품들이었다. 그래서 물었다.

> Did you really run my redesign skill?

돌아온 답은 「일부만요」였다. 레퍼런스는 기억에서 골랐고 레드팀은 건너뛰었다.

그러고 나서 리서치를 제대로 했다. 내가 제일 중요하게 보는 단계다. 에이전트는 이 페이지의 정보 구조부터 한 줄로 적었다. 「내가 만든 것들의 목록, 공개 범위 설정, 검토 상태, 즐겨찾기와 ⋯ 메뉴」. AI 쪽 제품이 아니라 *이 정보 구조*를 가진 제품을 찾았다.

[Screenshot: The reference board from the research, one crop per product showing how it marks visibility and status: GitHub's repository list, Hugging Face Spaces, App Store Connect, YouTube Studio, and Shopify Polaris as the counter-example.]

이 리서치에서 우리 제품의 진짜 버그가 하나 나왔다. 소유자가 꼭 알아야 하는 상태 하나가 정작 소유자에게 안 보였다. 비슷한 제품은 전부 그 상태를 보여 준다. 우리 레이아웃만 옮겼다면 절대 못 찾았을 거다. 다른 제품이 같은 상태를 어떻게 다루는지 읽어 보니까 찾았다.

스킬을 단단하게 고치라고 했다. 이제 스킬은 한 번씩 빠뜨린 적이 있는 규칙 세 개로 시작한다.

1. 리디자인 요청은 PR이 아니라 시안을 뜻한다. 누가 시안을 고르기 전에는 저장소를 건드리지 않는다.
2. 컴포넌트 하나라도 모든 단계를 돈다. 개수는 줄여도 단계는 줄이지 않는다. 건너뛴 단계가 있으면 답장 첫 줄에 쓴다.
3. 레퍼런스는 기억이 아니라 리서치에서 온다. 정보 구조를 한 줄로 적는다. 같은 정보 구조를 가진 제품을 우리 분야 밖까지 넓혀 여섯에서 여덟 개 찾고 반례도 하나 넣는다. 시안마다 그 목록을 가리켜야 한다.

규칙마다 날짜와 이유를 달아 뒀다. 나중에 누가 「간단하게」 줄여 버리지 못하게. 세 번째 규칙은 제이콥의 법칙을 에이전트가 건너뛸 수 없는 단계로 바꿔 놓은 거다.[^3]

이 스킬은 우리 도구에만 해당하는 내용을 빼고 다시 써서 공개해 뒀다. Claude Code, Codex, Cursor 등 `skills` CLI가 지원하는 에이전트에서 쓸 수 있다.

```sh
npx skills add spark33/spark33.github.io --skill ui-redesign-variants
```

## 오후 한나절에 만들고 이틀 만에 덜어 냈다

페이지가 뭐여야 하는지는 리서치가 정한다. 그 페이지가 뭘로 만들어지는지는 디자인 시스템이 정한다.

첫날인 그 화요일에는 리디자인안이 정해지자 더 정할 게 거의 없었다. 팀원 한 명이 그날 오후 에이전트와 함께 고른 시안을 만들었다. 풀 리퀘스트 일곱 개. 첫 번째가 13시 43분에 올라왔고 18시 25분에 전부 머지됐다. 11.4k줄 추가, 3.0k줄 삭제. 시안이 코드와 같은 토큰을 썼으니 작업 대부분은 옮겨 적기였다.[^4]

[Screenshot: GitHub's list of the seven pull requests, the first opened at 13:43, all merged by 18:25.]

그다음 사람들이 쓰기 시작했고 48시간 안에 절반쯤이 바뀌었다.

<figure class="kept">
<div><b>남은 것</b>
<ul>
<li>정해 둔 크기: 헤더, 컨트롤, 글자</li>
<li>캘린더 구조</li>
</ul></div>
<div><b>다시 만든 것</b>
<ul>
<li>대시보드: 그날 바로 되돌림</li>
<li>기관 서랍: 표 하나로</li>
<li>계정: 사람 목록 표 하나로 축소</li>
<li>기관 상세: 이틀 뒤 한 번 더 축소</li>
</ul></div>
<figcaption>리디자인이 머지되고 48시간 뒤의 교육 어드민.</figcaption>
</figure>

다시 만든 넷 중 셋은 덜어 내는 쪽이었다. 기반은 버텼다. 바뀐 건 그 위에 얼마나 얹느냐였다.

[Screenshot: The calendar page before and after, in production, at the same window size.]

레드팀에는 페르소나가 다섯 명 있었지만 페르소나는 반박하지 않는다. 페이지마다 어떻게 돌아가야 하는지는 리서치가 알려 줬다. 그중 얼마나 필요한지는 쓰는 사람만 알려 줄 수 있었다.

[Sean: 절반이 줄어든 걸 알고 난 지금, 다음엔 뭘 다르게 할지.]

그리는 일이 싸지면 취향은 레이아웃을 정할 근거가 못 된다. 남는 건 찾아보는 일이다. 사용자에게 익숙한 제품(제이콥의 법칙), 그 제품들이 같은 상태를 다루는 방식, 그 페이지를 쓰는 사람에게 필요한 것. 에이전트는 단계로 적어 두지 않은 일은 건너뛴다. 그러니 적어 두고 건너뛴 게 있으면 그렇다고 말하게 해야 한다.

*내 초고와 인터뷰를 바탕으로 에이전트와 초안을 쓰고, 내가 고쳤다.*

[^1]: 두 번을 합쳐 35분쯤, 22달러쯤 들었다.
[^2]: 스킬은 이름과 트리거와 절차를 적은 마크다운 파일인데 조건이 맞는 세션이면 알아서 불러온다.
[^3]: 우리가 내놓는 것도 대부분 이렇게 만들었다. 듀오링고 같은 학습 플랫폼, 앱스토어 같은 스토어, ChatGPT 같은 스튜디오, Lovable 같은 바이브 코딩, 다른 클라우드 플랫폼 대시보드 같은 어드민 화면.
[^4]: 빈틈도 하나 있었다. 간격 단계와 44px 행 높이는 첫 풀 리퀘스트에서 미뤄졌고 끝내 테마에 들어가지 못했다.
