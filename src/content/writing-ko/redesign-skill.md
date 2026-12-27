---
title: AI 에이전트가 리디자인 전에 먼저 조사하게 만들기
dek: 시안 20개는 20분 만에 나왔다. 에이전트가 이미 잘되는 걸 먼저 찾아보고 왜 잘되는지까지 따지게 하는 데는 이틀이 걸렸고, 그사이 규칙이 세 개 생겼다.
lens: 만들기
keywords: ["AI 에이전트 UI 리디자인", "제이콥의 법칙", "바퀴를 다시 발명하지 마라 UX", "Claude 에이전트 스킬", "정보 구조 기준 레퍼런스 리서치", "시안 레드팀"]
tldr: "사람은 익숙한 패턴을 더 쉽게 쓴다. 그래서 우리 에이전트가 리디자인을 하기 전에 다른 플랫폼에서 뭐가 왜 잘되는지부터 조사하도록 가르쳤다. 계기가 된 리디자인은 그날 바로 머지했고, 48시간 안에 절반쯤을 다시 손봤다."
glance: [["만든 것", "ui-redesign-variants: 에이전트가 그리기 전에 먼저 조사하게 하는 스킬"], ["내 역할", "리디자인을 요청하고, 에이전트가 건너뛴 단계를 잡아내 규칙 세 개로 적게 했다"], ["팀", "사내 Claude 에이전트, 고른 시안은 팀원이 구현"], ["시안", "7개 페이지에 시안 20개, 빈틈 10개. 약 35분, 22달러"], ["결과", "머지하고 48시간 안에 절반쯤을 다시 손봤다"]]
figure: ["7", "스킬이 생기기 전, 첫날 하루에 머지한 PR"]
links: [["GitHub에서 스킬 보기", "https://github.com/spark33/spark33.github.io/tree/main/skills/ui-redesign-variants"]]
---

AI 에이전트한테 더 나은 레이아웃을 달라고 하면 몇 분 만에 나온다. 대개는 새로워 보일 때까지 같은 요소를 이리저리 옮겨 놓은 것이다. 하지만 사람은 익숙한 패턴을 더 쉽게 쓴다. 제이콥 닐슨은 2000년에 이렇게 썼다. 사용자는 대부분의 시간을 다른 사이트에서 보내니까 내 사이트도 거기처럼 돌아가길 기대한다고.[^3] 그래서 우리 에이전트도 뭘 그리기 전에 다른 플랫폼에서 뭐가 왜 잘되는지부터 봤으면 했다.

우리 팀은 Claude 기반 사내 슬랙 에이전트를 쓴다. 저장소를 읽고 헤드리스 브라우저를 돌리고 페이지를 올릴 줄 안다. 이 에이전트를 교육 어드민에 써 봤다. 캘린더, 수업 빌더, 기관 표를 비롯해 일곱 페이지로 된 사내 도구다. 고장 난 데는 없었지만 화면이 지저분했고, 제목과 버튼이 자리를 너무 많이 차지했다.

[Screenshot: The training admin calendar as it was, with the 287px above the first day marked: title, month picker, legend.]

## 시안마다 뭘 따라 했는지 밝힌다

10월의 어느 화요일 오전 10시 52분, 프론트엔드 채널에 메시지를 올렸다. 영어로 쓴 걸 옮기면 이렇다.

> 교육용 사내 도구 페이지들이 UI/UX 면에서 좀 지저분해 보여. 전체를 리디자인하고 싶어. 비슷한 다른 서비스를 참고해서 페이지마다 시안을 여러 개 보여 줘. 간격 같은 디자인 시스템 디테일도 빠져 있고, 우선순위 같은 UX 원칙도 빠져 있어. 우선으로 둔 모듈이나 UI가 정말 그 페이지의 중심처럼 느껴지느냐 하는 것 말이야(예를 들어 캘린더 화면은 제목과 컨트롤에 20vh를 쓰고 있어).

20vh면 화면 높이의 5분의 1이다. 에이전트가 실제 앱을 캡처해서 재 보니 캘린더 날짜 칸은 높이 900px 화면에서 287px 내려간 곳에서 시작했다. 3분의 1에 더 가깝다. 수업 빌더 본문은 640px쯤에서 시작했다.

<figure class="pxs">
<div class="pxrow">
<div class="px"><i style="--h:287px"><span>헤더 287px</span></i><b>이전</b></div>
<div class="px"><i style="--h:104px"><span>104px 이하</span></i><b>모든 시안</b></div>
</div>
<figcaption>높이 900px 화면에서 캘린더가 시작하는 위치. 에이전트가 쓴 원칙 파일의 규칙: 핵심 모듈 위에 오는 건 전부 104px 안에 들어가야 한다.</figcaption>
</figure>

그다음 모든 시안이 같이 쓸 것부터 만들었다. 지금 쓰는 디자인 토큰, 실제 사이드바를 그대로 옮긴 화면 틀, 실제 데이터처럼 생긴 예시 데이터, 짧은 원칙 파일이다. 에이전트 여러 개가 따로 그려도 한 제품처럼 보이게 하려는 것이었다.

그러고 나서야 하위 에이전트 여러 개를 동시에 돌렸다. 시안마다 실제 제품 하나, 구체적인 레이아웃, 꼭 동작해야 하는 인터랙션을 적어야 했다.

[Screenshot: The three calendar variants side by side, each labeled with the product it copies: Google Calendar, Notion Calendar with a side rail, a timeline like Float.]

[Screenshot: The variants index the agent published: twenty clickable variants across seven pages, each next to a screenshot of the page as it is.]

## 사용자 스토리로 허점 찾기

그다음에는 에이전트에게 레드팀을 맡겼다. 자기 시안의 허점을 일부러 찾아보는 일이다.

> Do a red team pass with use cases and user stories in consideration and create new variants if needed based on those critiques. Indicate your final recommendation on the prototype.
>
> (유스 케이스와 사용자 스토리를 놓고 레드팀을 돌려 줘. 거기서 나온 비판을 바탕으로 필요하면 시안도 새로 만들어. 최종 추천은 프로토타입에 표시해 줘.)

에이전트는 제품 기획 문서에서 페르소나 다섯 명을 꺼내 와 시안마다 전체 흐름을 처음부터 끝까지 밟아 봤다. 전부 1280×800에서도 다시 돌렸다. 현장 교육에 들고 가는 노트북 크기다. 그렇게 빈틈 열 개를 찾았다. 그중 두 개는 이렇다.

- 아직 수업 계획이 없는 교육을 보여 주는 캘린더가 하나도 없었다.
- 당일 쓰는 QR 코드가 마우스를 올려야만 보이는 아이콘 뒤에 있었다. 현장 터치스크린에서는 못 쓴다.

[Screenshot: The red-team report: five personas walked through each variant at 1280×800, with the ten gaps listed.]

필요한 페이지에는 주로 기존 시안의 좋은 부분을 합쳐 네 번째 시안을 만들고 페이지마다 추천안을 하나씩 골랐다.[^1]

## 오후 한나절에 만들었다

골라 둔 시안은 그날 오후 팀원 한 명이 에이전트와 함께 구현했다. PR 일곱 개. 첫 번째가 13시 43분에 올라왔고 18시 25분에 전부 머지됐다. 약 11,400줄 추가, 약 3,000줄 삭제. 시안은 처음부터 코드와 같은 토큰을 썼다.[^4]

<figure class="day">
<ol role="list">
<li style="--a:0;--b:4.42"><b>10:52</b> <span>채널에 글을 올림. 20분쯤 뒤 시안 20개</span></li>
<li style="--a:37.75;--b:73.73"><b>13:43~16:26</b> <span>PR 일곱 개가 올라옴</span></li>
<li style="--a:99.56;--b:100"><b>18:23~18:25</b> <span>일곱 개 모두 머지</span></li>
</ol>
<figcaption>그 화요일을 실제 시간 비율로 그렸다. 메시지부터 마지막 머지까지 일곱 시간 반. 회색은 그 사이 시간이다.</figcaption>
</figure>

이때까지 스킬은 없었다. 머지가 다 끝난 그날 저녁, 에이전트에게 메시지를 하나 더 보냈다.

> Remember the approach we took in this thread as a skill or something so we can do it again.
>
> (이 스레드에서 한 방식을 스킬 같은 걸로 기억해 둬. 다음에 또 할 수 있게.)

에이전트는 스킬을 하나 쓰고 `ui-redesign-variants`라는 이름을 붙였다.[^2]

## 규칙은 전부 에이전트가 한 번씩 빼먹은 단계다

다음 날에는 상태 색이 너무 많은 목록 페이지를 맡겼다. 색을 줄여서 리디자인해 달라고 하면서 “UX 디자인 스킬을 써”라고 했다. 3분 뒤 실제 프론트엔드 저장소에 상태를 전부 회색으로 바꾼 PR이 올라와 있었다. 다른 안은 아직 아무도 보지 않았는데.

[Screenshot: The pull request it opened three minutes in, every status turned gray, before anyone had seen alternatives.]

> I didn't want a PR yet. Close that. Show me your usual redesigned prototype designs.
>
> (아직 PR은 필요 없었어. 닫아 줘. 늘 하던 대로 리디자인 시안을 프로토타입으로 보여 줘.)

에이전트는 PR을 닫고 시안 네 개를 만들었다. 나쁘지 않았지만 레퍼런스가 너무 뻔했다. Notion, Linear, Vercel, Figma 같은 데였다. 그래서 물었다.

> Did you really run my redesign skill? Can we look for other comparable sites too? Anything with a similar IA even if they're not in the AI space?
>
> (내 리디자인 스킬 정말 돌린 거야? 비슷한 다른 사이트도 찾아볼 수 있을까? AI 쪽이 아니어도 IA만 비슷하면 돼.)

돌아온 답은 “일부만요”였다. 레퍼런스는 기억에서 골랐고 레드팀은 건너뛰었다.

그러고 나서 리서치를 제대로 했다. IA는 정보 구조, 그러니까 페이지에 무엇이 어떻게 짜여 있는지를 말한다. 에이전트는 이 페이지의 정보 구조부터 한 줄로 적었다. “내가 만든 것들의 목록, 공개 범위 설정, 검토 상태, 즐겨찾기와 ⋯ 메뉴”. 그리고 AI 밖까지 넓혀서 정보 구조가 같은 제품을 찾았다.

<figure class="refs">
<ul role="list">
<li><img src="/writing/redesign-skill/github.webp" alt="GitHub 저장소 목록 세 줄. 이름마다 옆에 회색 테두리를 두른 Public이 붙어 있다" loading="lazy" width="476" height="252"><p><b>GitHub</b> Public은 회색 테두리로 표시한다.</p></li>
<li><img src="/writing/redesign-skill/spaces.webp" alt="Hugging Face Spaces 카드 두 장. 하나는 빨강, 하나는 파랑인데 둘 다 실행 중이라는 작은 칩이 달려 있다" loading="lazy" width="476" height="252"><p><b>Hugging Face Spaces</b> 색은 Space마다 다르다. 상태는 작은 칩이 알려 준다.</p></li>
<li><img src="/writing/redesign-skill/app-store.webp" alt="Apple 도움말. 빨간 표시는 배포 전에 직접 할 일이 있다는 뜻, 노란 표시는 아직 진행 중, 초록 표시는 배포 준비가 끝났다는 뜻이라고 적혀 있다" loading="lazy" width="476" height="252"><p><b>App Store Connect</b> 노랑은 아직 진행 중, 빨강은 내가 나설 차례.</p></li>
<li><img src="/writing/redesign-skill/polaris.webp" alt="Shopify의 상태 배지. Active와 In stock은 초록, Scheduled와 Low stock은 주황, Archived와 Out of stock은 빨강" loading="lazy" width="476" height="252"><p><b>Shopify Polaris</b> 반례. 배지를 통째로 색칠한다.</p></li>
</ul>
<figcaption>레퍼런스 중 네 개. 리서치는 10월에 했고 이 캡처는 2026년 12월에 새로 떴다. App Store Connect는 로그인해야 볼 수 있어서 <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-submission-statuses/">Apple 도움말</a>로 대신했다. Polaris는 <a href="https://shopify.dev/docs/api/app-home/latest/web-components/feedback-and-status-indicators/badge">배지 가이드</a>에서 가져왔다.</figcaption>
</figure>

이 리서치에서 우리 제품의 진짜 버그가 하나 나왔다. 어떤 상태 하나가 소유자에게는 다른 상태로 표시돼서, 소유자는 그걸 알 길이 없었다. 비슷한 제품은 전부 그 상태를 따로 보여 준다.

다음에는 꼭 이렇게 하도록 리디자인 스킬을 고쳐 달라고 했더니, 에이전트가 맨 위에 규칙 세 개를 넣었다.

1. 리디자인을 부탁받으면 PR 말고 시안부터 보여 준다. 누가 시안을 고르기 전에는 저장소를 건드리지 않는다.
2. 컴포넌트 하나라도 모든 단계를 돈다. 시안 개수는 줄여도 단계는 줄이지 않는다. 건너뛴 단계가 있으면 답장 첫 줄에 쓴다.
3. 레퍼런스는 기억이 아니라 리서치에서 온다. 정보 구조를 한 줄로 적는다. 정보 구조가 같은 제품을 우리 분야 밖까지 넓혀 여섯에서 여덟 개 찾고 반례도 하나 넣는다. 시안마다 그 목록에서 무엇을 따왔는지 밝혀야 한다.

규칙마다 날짜와 이유를 달아 뒀다. 나중에 누가 ‘간단하게’ 줄여 버리지 못하게.

지금은 이 스킬로 이슈 하나에서 설계와 디자인까지 에이전트에게 바로 맡긴다. 그러려면 디자인 시스템의 기본 규칙도 문서로 적혀 있어야 한다. 교육 어드민이라면 글자 크기는 다섯 가지만 쓰고, 컨트롤 높이는 32px로 맞추고, 채운 버튼은 페이지마다 하나만 두고, 색은 의미가 있을 때만 쓰는 식이다.

이 스킬은 우리 도구에만 해당하는 내용을 빼고 맨 위 규칙을 세 개 더 넣어서 공개해 뒀다. Claude Code, Codex, Cursor 등 `skills` CLI가 지원하는 에이전트에서 쓸 수 있다.

```sh
npx skills add spark33/spark33.github.io --skill ui-redesign-variants
```

## 이틀 만에 덜어 냈다

그사이 팀원 두 명이 새 교육 어드민을 쓰기 시작했고, 머지하고 48시간 안에 절반쯤이 바뀌었다.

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

다시 만든 넷 중 셋은 덜어 내는 쪽이었다.

[Screenshot: The calendar page before and after, in production, at the same window size.]

다음에는 만들기 전에 범위부터 좁히려고 한다. 레이아웃도 색도 사용성도 한꺼번에 봐 달라고 하면 요청이 너무 두루뭉술해지는 것 같다. 큰 그림에서 시작해 한 번에 하나씩 보고, 범위가 분명해지면 그때 만들 생각이다.

## 모션과 영상도 맡긴다

애니메이션을 만들 때 에이전트는 디자인 엔지니어 에밀 코왈스키(Emil Kowalski)가 쓴 스킬을 불러온다. 같은 스킬로 기존 모션을 깐깐하게 리뷰하고 코드베이스 전체 애니메이션을 점검할 수도 있다.

데모 영상을 만들 때는 팀원이 고안한 방법을 바탕으로 한다. 화면을 녹화하지 않고 우리 UI를 컴포넌트로 다시 만든다. 그래서 프레임 하나하나를 고칠 수 있다. 리뷰 페이지에서 영역을 표시하고 타임스탬프, 영역, 코멘트를 한 덩어리로 붙여 넣으면 된다. 한 번 주고받을 때마다 렌더링은 한 번이다. 카메라 움직임은 적어 둔 규칙을 따른다. 곡선은 부드럽게 가감속하고 줌 배율은 로그 스케일로 바뀐다. 그래야 줌인이 꺾이거나 끊기지 않는다.

릴리스 영상이 완성되면 모델이 끝까지 보고 내보낼지, 고칠지, 다시 찍을지 답한다. 화면과 어긋난 내레이션이나 사이드바에 남은 이메일 주소 같은 개인 정보를 잡아낸다. 릴리스 영상 하나에 5~10센트쯤 든다.

다만 UI를 다시 만들어 찍은 데모는 실제 제품을 돌린 게 아니다. 기능이 실제로 된다는 걸 보여 줘야 할 때는 에이전트가 진짜 제품에 로그인해서 헤드리스 브라우저로 흐름을 돌리고 그걸 녹화한다.

*에이전트와 인터뷰하며 초안을 썼다.*

[^1]: 두 번을 합쳐 35분쯤, 22달러쯤 들었다.
[^2]: 스킬은 이름과 트리거와 절차를 적은 마크다운 파일인데 조건이 맞는 세션이면 알아서 불러온다.
[^3]: 흔히 ‘제이콥의 법칙’이라고 한다. 우리 제품에도 익숙한 구석이 많다. 학습 플랫폼은 듀오링고와, 스토어는 앱스토어와 많이 비슷하다.
[^4]: 빈틈도 하나 있었다. 간격 단계와 44px 행 높이는 뒤로 미뤘고 끝내 테마에 들어가지 못했다.
