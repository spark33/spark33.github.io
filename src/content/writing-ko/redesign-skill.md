---
title: AI 에이전트가 리디자인 전에 먼저 조사하게 만들기
dek: 20분 만에 시안 20개를 뽑는 건 쉬웠다. 이미 잘 돌아가는 걸 찾아보고 그게 왜 되는지 따지게 만드는 데는 이틀과 규칙 세 개가 들었다.
lens: 만들기
keywords: ["AI 에이전트 UI 리디자인", "제이콥의 법칙", "바퀴를 다시 발명하지 마라 UX", "Claude 에이전트 스킬", "정보 구조 기준 레퍼런스 리서치", "시안 레드팀"]
tldr: "에이전트한테 리디자인을 시키면 같은 부품을 이리저리 옮겨 놓기만 한다. 사람은 익숙한 패턴을 더 쉽게 쓴다. 그래서 내 에이전트는 뭘 그리기 전에 이미 잘 돌아가는 걸 찾아보고 그게 왜 되는지부터 따진다. 여기에 규칙이 분명한 디자인 시스템을 붙이면 이슈에서 머지까지 오후 한나절이면 간다. 그래도 그중 얼마만큼이 필요한지는 실제로 쓰는 사람이 정한다."
glance: [["만든 것", "ui-redesign-variants: 에이전트가 그리기 전에 먼저 조사하게 하는 스킬"], ["내 역할", "요청을 쓰고, 건너뛴 단계를 잡아내 규칙 세 개로 만들었다"], ["팀", "사내 Claude 에이전트, 고른 시안은 팀원이 구현"], ["첫 패스", "7개 페이지에 시안 20개, 빈틈 10개. 약 35분, 22달러"], ["결과", "그중 절반쯤은 48시간 안에 다시 손봤다"]]
figure: ["7", "오후 한나절에 머지한 PR"]
links: [["GitHub에서 스킬 보기", "https://github.com/spark33/spark33.github.io/tree/main/skills/ui-redesign-variants"]]
---

AI 에이전트한테 더 나은 레이아웃을 달라고 하면 몇 분 만에 나온다. 새로워 보일 때까지 같은 부품을 이리저리 옮겨 놓은 것이다. 일할 때 쓰는 도구는 새로울 필요가 없다. 제이콥 닐슨이 2000년에 써 둔 얘기다. 사용자는 대부분의 시간을 다른 사이트에서 보내니까 내 사이트도 거기처럼 돌아가길 기대한다. 에이전트가 20분에 레이아웃 20개를 그리는 지금, 할 일은 그리기 전에 이미 잘 돌아가는 게 뭐고 왜 되는지부터 알아내게 만드는 거다.

우리 교육 어드민은 좋은 시험대였다. 고장 난 데 없이 그냥 지저분했다. ‘지저분하다’는 말에 에이전트는 취향으로 답한다. 10월의 어느 화요일 오전 10시 52분, 프론트엔드 채널에 어드민 화면이 공간을 낭비한다고 썼다. 우리 팀은 Claude 기반 사내 슬랙 에이전트를 쓴다. 저장소를 읽고 헤드리스 브라우저를 돌리고 페이지를 올릴 줄 안다. 에이전트가 먼저 찾아보게 만드는 데 이틀과 규칙 세 개가 들었다.

[Screenshot: The training admin calendar as it was, with the 287px above the first day marked: title, month picker, legend.]

## 시안마다 뭘 따라 했는지 밝힌다

내 메시지가 요구한 건 세 가지였다. 답 하나가 아니라 시안 여러 개, 취향 대신 비슷한 서비스의 레퍼런스, 그리고 우선순위. 페이지에서 제일 중요한 게 정말 제일 중요해 보이는가?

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

이 기반 덕분에 에이전트 여러 개가 따로 만든 시안 20개가 의견 20개로 흩어지지 않고 디자인 시스템 하나처럼 보였다. 287 → 104라는 숫자가 있으니 “더 깔끔해 보이냐”로 다툴 일이 없었다.

## 사용자 스토리로 레드팀하기

보기 좋게 만드는 건 어렵지 않았으니 사용자 스토리를 기준으로 한 번 더 보라고 했다.

에이전트는 제품 기획 문서에서 페르소나 다섯 명을 꺼내 와 시안마다 전체 흐름을 처음부터 끝까지 밟아 봤다. 전부 1280×800에서도 다시 돌렸다. 현장 교육에 들고 가는 노트북 크기다. 겉을 아무리 다듬어도 고치지 못했을 빈틈이 열 개 나왔다. 그중 몇 개는 이렇다.

- 아직 수업 계획이 없는 교육을 보여 주는 캘린더가 하나도 없었다.
- 당일 쓰는 QR 코드가 마우스를 올려야만 보이는 아이콘 뒤에 있었다. 현장 터치스크린에서는 못 쓴다.

[Screenshot: The red-team report: five personas walked through each variant at 1280×800, with the ten gaps listed.]

필요한 페이지에는 주로 기존 시안의 좋은 부분을 합쳐 네 번째 시안을 만들고 페이지마다 추천안을 하나씩 골랐다.[^1]

그날 저녁에는 이 방식을 `ui-redesign-variants`라는 스킬로 남겨 두라고 했다.[^2]

## 규칙은 전부 한 번씩 빼먹은 단계다

다음 날 상태 색이 너무 많은 목록 페이지에 이 스킬을 써 봤다. 3분 뒤 실제 프론트엔드 저장소에 상태를 전부 회색으로 바꾼 PR이 올라와 있었다. 다른 안은 아직 아무도 보지 않았는데.

[Screenshot: The pull request it opened three minutes in, every status turned grey, before anyone had seen alternatives.]

> I didn't want a PR yet. Close that. Show me your usual redesigned prototype designs.
>
> (아직 PR은 필요 없었어. 닫아 줘. 늘 하던 대로 리디자인 시안을 프로토타입으로 보여 줘.)

새 시안은 나쁘지 않았지만 레퍼런스가 너무 뻔했다. AI 모델이 제일 먼저 떠올릴 법한 제품들이었다. 그래서 물었다.

> Did you really run my redesign skill?
>
> (내 리디자인 스킬 정말 돌린 거야?)

돌아온 답은 “일부만요”였다. 레퍼런스는 기억에서 골랐고 레드팀은 건너뛰었다.

그러고 나서 리서치를 제대로 했다. 내가 제일 중요하게 보는 단계다. 에이전트는 이 페이지의 정보 구조부터 한 줄로 적었다. “내가 만든 것들의 목록, 공개 범위 설정, 검토 상태, 즐겨찾기와 ⋯ 메뉴”. AI 쪽 제품이 아니라 *정보 구조가 같은* 제품을 찾았다.

<figure class="refs">
<ul role="list">
<li><img src="/writing/redesign-skill/github.webp" alt="GitHub 저장소 목록 세 줄. 이름마다 옆에 회색 테두리를 두른 Public이 붙어 있다" loading="lazy" width="476" height="252"><p><b>GitHub</b> 공개 범위는 회색 테두리로만 표시한다.</p></li>
<li><img src="/writing/redesign-skill/spaces.webp" alt="Hugging Face Spaces 카드 두 장. 하나는 빨강, 하나는 파랑인데 둘 다 똑같이 작은 Running 칩이 달려 있다" loading="lazy" width="476" height="252"><p><b>Hugging Face Spaces</b> 색은 Space마다 다르다. 상태는 작은 칩이 알려 준다.</p></li>
<li><img src="/writing/redesign-skill/app-store.webp" alt="Apple 도움말. 빨간 표시는 배포 전에 직접 할 일이 있다는 뜻, 노란 표시는 아직 진행 중, 초록 표시는 배포 준비가 끝났다는 뜻이라고 적혀 있다" loading="lazy" width="476" height="252"><p><b>App Store Connect</b> 노랑은 아직 진행 중, 빨강은 내가 나설 차례.</p></li>
<li><img src="/writing/redesign-skill/polaris.webp" alt="Shopify의 상태 배지. Active와 In stock은 초록, Scheduled와 Low stock은 주황, Archived와 Out of stock은 빨강" loading="lazy" width="476" height="252"><p><b>Shopify Polaris</b> 반례. 여기서는 상태마다 색이 있다.</p></li>
</ul>
<figcaption>레퍼런스 중 네 개를 이 글에 쓰려고 2026년 12월에 다시 캡처했다. App Store Connect는 로그인해야 볼 수 있어서 <a href="https://developer.apple.com/help/app-store-connect/reference/app-and-submission-statuses/">Apple 도움말</a>로, Polaris는 <a href="https://shopify.dev/docs/api/app-home/polaris-web-components/feedback-and-status-indicators/badge">배지 가이드</a>로 대신했다. YouTube Studio도 <a href="https://support.google.com/youtube/answer/157177">도움말</a>로 확인했다. 공개 범위는 동영상 줄에 있는 메뉴에서 바로 바꾼다.</figcaption>
</figure>

이 리서치에서 우리 제품의 진짜 버그가 하나 나왔다. 소유자가 꼭 알아야 하는 상태 하나가 정작 소유자에게 안 보였다. 비슷한 제품은 전부 그 상태를 보여 준다. 우리 레이아웃만 옮겼다면 절대 못 찾았을 거다. 다른 제품이 같은 상태를 어떻게 다루는지 읽어 보니까 찾았다.

스킬을 단단하게 고치라고 했다. 이제 스킬은 규칙 세 개로 시작한다. 하나같이 에이전트가 한 번씩 건너뛴 단계다.

1. 리디자인 요청은 PR이 아니라 시안을 뜻한다. 누가 시안을 고르기 전에는 저장소를 건드리지 않는다.
2. 컴포넌트 하나라도 모든 단계를 돈다. 시안 개수는 줄여도 단계는 줄이지 않는다. 건너뛴 단계가 있으면 답장 첫 줄에 쓴다.
3. 레퍼런스는 기억이 아니라 리서치에서 온다. 정보 구조를 한 줄로 적는다. 정보 구조가 같은 제품을 우리 분야 밖까지 넓혀 여섯에서 여덟 개 찾고 반례도 하나 넣는다. 시안마다 그 목록에서 무엇을 따왔는지 밝혀야 한다.

규칙마다 날짜와 이유를 달아 뒀다. 나중에 누가 ‘간단하게’ 줄여 버리지 못하게. 세 번째 규칙은 제이콥의 법칙을 에이전트가 건너뛸 수 없는 단계로 바꿔 놓은 거다.[^3]

이 스킬은 우리 도구에만 해당하는 내용을 빼고 다시 써서 공개해 뒀다. Claude Code, Codex, Cursor 등 `skills` CLI가 지원하는 에이전트에서 쓸 수 있다.

```sh
npx skills add spark33/spark33.github.io --skill ui-redesign-variants
```

## 오후 한나절에 만들고 이틀 만에 덜어 냈다

페이지가 어떤 페이지여야 하는지는 리서치가 정한다. 그 페이지를 무엇으로 만드는지는 디자인 시스템이 정한다.

첫날인 그 화요일에는 리디자인안이 정해지자 더 정할 게 거의 없었다. 그날 오후 골라 둔 시안을 팀원 한 명이 에이전트와 함께 구현했다. PR 일곱 개. 첫 번째가 13시 43분에 올라왔고 18시 25분에 전부 머지됐다. 11.4k줄 추가, 3.0k줄 삭제. 시안이 코드와 같은 토큰을 썼으니 작업 대부분은 옮겨 적기였다.[^4]

<figure class="day">
<ol role="list">
<li style="--a:0;--b:4.42"><b>10:52</b> <span>채널에 글을 올림. 20분쯤 뒤 시안 20개</span></li>
<li style="--a:37.75;--b:73.73"><b>13:43~16:26</b> <span>PR 일곱 개가 올라옴</span></li>
<li style="--a:99.56;--b:100"><b>18:23~18:25</b> <span>일곱 개 모두 머지</span></li>
</ol>
<figcaption>그 화요일을 실제 시간 비율로 그렸다. 메시지부터 마지막 머지까지 일곱 시간 반.</figcaption>
</figure>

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
<li>기관 드로어: 표 하나로</li>
<li>계정: 사람 목록 표 하나로 축소</li>
<li>기관 상세: 이틀 뒤 한 번 더 축소</li>
</ul></div>
<figcaption>리디자인이 머지되고 48시간 뒤의 교육 어드민.</figcaption>
</figure>

다시 만든 넷 중 셋은 덜어 내는 쪽이었다. 기반은 버텼다. 바뀐 건 그 위에 얼마나 얹느냐였다.

[Screenshot: The calendar page before and after, in production, at the same window size.]

레드팀에는 페르소나가 다섯 명 있었지만 페르소나는 반박하지 않는다. 페이지마다 어떻게 돌아가야 하는지는 리서치가 알려 줬다. 그중 얼마나 필요한지는 쓰는 사람만 알려 줄 수 있었다.

[Sean: 절반이 줄어든 걸 알고 난 지금, 다음엔 뭘 다르게 할지.]

## 화면이 움직여도 방식은 같다

에이전트는 모션과 영상도 같은 방식으로 만든다. 애니메이션에는 에밀 코왈스키(Emil Kowalski)의 모션 스킬을 불러온다. 그러면 빌려 온 취향에도 이름이 붙는다. 같은 스킬로 기존 모션을 깐깐하게 리뷰하고 코드베이스 전체 애니메이션을 점검할 수도 있다.

데모 영상을 만들 때는 화면을 녹화하지 않고 우리 UI를 컴포넌트로 다시 만든다. 그래서 프레임 하나하나를 고칠 수 있다. 리뷰 페이지에서 영역을 표시하고 타임스탬프, 영역, 코멘트를 한 덩어리로 붙여 넣으면 된다. 한 번 주고받을 때마다 렌더링은 한 번이다. 카메라 움직임은 적어 둔 규칙을 따른다. 곡선은 부드럽게 가감속하고 줌 배율은 로그 스케일로 바뀐다. 그래야 줌인이 꺾이거나 끊기지 않는다.

릴리스 영상이 완성되면 모델이 끝까지 보고 내보낼지, 고칠지, 다시 찍을지 답한다. 화면과 어긋난 내레이션이나 사이드바에 남은 이메일 주소 같은 개인 정보를 잡아낸다. 릴리스 영상 하나에 5~10센트쯤 든다.

[Sean: 이렇게 만든 영상이나 애니메이션 하나와 리뷰에서 걸린 것.]

에이전트가 남긴 메모에도 적혀 있듯 UI를 다시 짜서 만든 데모는 증거보다 마케팅에 가까워 보인다. 그 안에서 제품은 하나도 돌아가지 않았으니까. 기능이 실제로 된다는 걸 보여 줘야 할 때는 진짜 제품에 로그인해서 헤드리스 브라우저로 흐름을 돌리고 그걸 녹화한다.

그리는 일이 싸지면 취향은 레이아웃을 정할 근거가 못 된다. 남는 건 찾아보는 일이다. 사용자에게 익숙한 제품(제이콥의 법칙), 그 제품들이 같은 상태를 다루는 방식, 그 페이지를 쓰는 사람에게 필요한 것. 에이전트는 단계로 적어 두지 않은 일은 건너뛴다. 그러니 적어 두고 건너뛴 게 있으면 그렇다고 말하게 해야 한다.

*내 초고와 인터뷰를 바탕으로 에이전트와 초안을 쓰고, 내가 고쳤다.*

[^1]: 두 번을 합쳐 35분쯤, 22달러쯤 들었다.
[^2]: 스킬은 이름과 트리거와 절차를 적은 마크다운 파일인데 조건이 맞는 세션이면 알아서 불러온다.
[^3]: 우리가 내놓는 것도 대부분 이렇게 만들었다. 듀오링고 같은 학습 플랫폼, 앱스토어 같은 스토어, ChatGPT 같은 스튜디오, Lovable 같은 바이브 코딩, 다른 클라우드 플랫폼 대시보드 같은 어드민 화면.
[^4]: 빈틈도 하나 있었다. 간격 단계와 44px 행 높이는 첫 PR에서 미뤄졌고 끝내 테마에 들어가지 못했다.
