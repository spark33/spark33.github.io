---
title: AI 에이전트가 리디자인 전에 먼저 조사하게 만들기
dek: "어수선하던 교육 캘린더를 고치다가 스킬이 하나 생겼다. 그 뒤로 이 스킬을 쓴 리디자인 몇 가지까지, 뭐가 문제였고 나는 뭘 골랐는지 적었다."
lens: 만들기
keywords: ["AI 에이전트 UI 리디자인", "제이콥의 법칙", "바퀴를 다시 발명하지 마라 UX", "Claude 에이전트 스킬", "정보 구조 기준 레퍼런스 리서치", "시안 레드팀"]
tldr: "에이전트에게 리디자인을 맡기면 지금 있는 레이아웃을 보기 좋게 다듬어 온다. 그래서 교육 캘린더를 리디자인한 뒤에 그때 한 방식을 스킬로 적어 두게 했다. 화면부터 재고, 같은 문제를 이미 푼 제품을 찾아보고, 자기 시안의 허점까지 찾은 다음에 내가 고른다. 처음에는 에이전트가 단계를 빼먹었고, 빼먹은 단계가 규칙이 됐다. 그 뒤로 없앤 페이지 하나와 메뉴, 안 보이던 버튼 같은 데에 이 스킬을 썼다."
glance: [["만든 것", "ui-redesign-variants: 에이전트가 그리기 전에 먼저 조사하게 하는 스킬"], ["내 역할", "방향을 고르고, 과한 건 덜어 내고, 에이전트가 건너뛴 단계를 규칙으로 적게 했다"], ["팀", "사내 Claude 에이전트, 일부를 요청하고 구현한 팀원들"], ["시작", "2026년 10월, 팀이 교육 일정을 짜는 도구에서"]]
figure: ["18개", "결국 없앤 페이지 하나에 만들어 본 레이아웃"]
links: [["GitHub에서 스킬 보기", "https://github.com/spark33/spark33.github.io/tree/main/skills/ui-redesign-variants"]]
---

AI 에이전트한테 더 나은 레이아웃을 달라고 하면 몇 분 만에 나온다. 대개는 새로워 보일 때까지 같은 요소를 이리저리 옮겨 놓은 것이다. 하지만 사용자는 대부분의 시간을 다른 사이트에서 보내고, <span data-pen="highlight-1">내 사이트도 거기처럼 돌아가길 기대한다</span>.[^1]

그래서 우리 에이전트에게 먼저 찾아보는 법을 가르쳤다. 팀 슬랙에 있는 Claude 기반 에이전트인데, 저장소를 읽고 브라우저를 돌리고 페이지를 올릴 줄 안다. 리디자인을 맡기면 이제 스킬을 하나 불러온다.[^2] 화면부터 재고, 같은 문제를 이미 푼 제품을 찾아보고, 시안을 여러 개 그린 다음 스스로 허점을 찾는다. 고르는 건 그다음에 내가 한다. 먼저 이 스킬이 나온 리디자인을 적고, 그 뒤로 스킬을 쓴 리디자인도 몇 가지 이어서 적는다.

## 시안 세 개, 그리고 네 번째

10월에 에이전트에게 사내 도구 하나를 리디자인해 달라고 했다. 우리 팀이 교육 일정을 짤 때 쓰는 도구다. 아직 스킬이 없을 때였다.

> I want to do a full redesign. Show multiple variants of each of the pages, based on references from other similar services.
>
> (전체를 리디자인하고 싶어. 비슷한 다른 서비스를 참고해서 페이지마다 시안을 여러 개 보여 줘.)

캘린더에는 첫 날짜가 나오기 전에 제목과 월 선택, 범례가 있었다. 다 합쳐 287px이었다.

<figure class="pxs">
<div class="pxrow">
<div class="px"><i style="--h:287px"><span>헤더 287px</span></i><b>이전</b></div>
<div class="px"><i style="--h:104px"><span>104px 이하</span></i><b>모든 시안</b></div>
</div>
<figcaption>높이 900px 화면에서 캘린더가 시작하는 위치. 에이전트가 쓴 원칙 파일의 규칙: 핵심 모듈 위에 오는 건 전부 104px 안에 들어가야 한다.</figcaption>
</figure>

에이전트는 캘린더 시안을 세 개 그렸고, 시안마다 본뜬 제품이 하나씩 있었다. 그다음 자기 시안의 허점을 찾아보라고 했다. 에이전트가 다섯 부류의 사용자가 되어 시안을 하나씩 써 보니, 아직 수업 계획이 없는 교육을 보여 주는 시안이 하나도 없었다. 그래서 좋은 부분만 모아 네 번째를 만들었다.

<figure class="mo mo-mix" data-a="시안 세 개" data-b="네 번째">
<div class="mo-s">
<div class="v A"><div class="w grid"></div><p><b>A</b> 구글 캘린더</p></div>
<div class="v B"><div class="w grid"></div><div class="w aside"></div><p><b>B</b> 노션 캘린더</p></div>
<div class="v C"><div class="w time"></div><p><b>C</b> Float</p></div>
<div class="v D"><div class="w grid" data-from=".A .grid"></div><div class="w time" data-from=".C .time"></div><i class="flag"></i><i class="flag f2"></i><i class="flag f3"></i><p><b>D</b> A의 월간 화면에 C의 타임라인을 두 번째 보기로 넣고, 빠진 게 있는 교육에는 표시를 달았다</p></div>
</div>
<figcaption>시안 네 개와 각각 참고한 제품을 간단히 그렸다.</figcaption>
</figure>

<figure class="ba wide">
<div><p class="ba-l">이전</p><img src="/writing/redesign-skill/calendar-before.webp" alt="예전 교육 캘린더. 큰 빨간 글씨의 ‘10월’과 설명 한 줄, 월 선택과 범례가 먼저 나오고 그 아래에서야 첫 주가 시작된다" loading="lazy" width="1440" height="900" data-spot="245 0 522 708"></div>
<div><p class="ba-l">이후</p><img src="/writing/redesign-skill/calendar-after.webp" alt="네 번째 시안. 헤더 한 줄과 툴바 한 줄 아래로 한 달이 다 보이고, 빠진 게 있는 교육에는 작은 표시가 붙어 있다" loading="lazy" width="1440" height="900" data-spot="220 0 522 708"></div>
<figcaption>교육 캘린더, 2026년 10월. 이전은 교육을 하나도 넣지 않은 예전 화면이다. 이후는 네 번째 시안의 프로토타입이고, 기관과 강사는 지어냈다.</figcaption>
</figure>

팀원 한 명이 에이전트와 함께 구현했고 그날 바로 머지됐다.

그런데 사람들이 새 화면을 쓰기 시작하자 48시간 안에 절반쯤이 바뀌었다.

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

머지된 날 저녁에 나는 에이전트에게 메시지를 하나 더 보내 뒀다.

> Remember the approach we took in this thread as a skill or something so we can do it again.
>
> (이 스레드에서 한 방식을 스킬 같은 걸로 기억해 둬. 다음에 또 할 수 있게.)

## 규칙은 전부 에이전트가 한 번씩 빼먹은 단계다

다음 날에는 목록 페이지에 상태 색이 너무 많으니 UX 디자인 스킬을 써서 줄여 달라고 했다. 3분 뒤 실제 저장소에 상태를 전부 회색으로 바꾼 PR이 올라와 있었다. 다른 안은 하나도 못 본 때였다. PR을 닫게 하고 프로토타입부터 보여 달라고 했다. 그랬더니 이번에는 AI라면 누구나 맨 먼저 떠올릴 제품만 따라 했다. 그래서 물었다.

> Did you really run my redesign skill? Can we look for other comparable sites too? Anything with a similar IA even if they're not in the AI space?
>
> (내 리디자인 스킬 정말 돌린 거야? 비슷한 다른 사이트도 찾아볼 수 있을까? AI 쪽이 아니어도 IA만 비슷하면 돼.)

돌아온 답은 “일부만요”였다. 레퍼런스는 기억에서 골랐고 허점 찾기는 건너뛰었다. IA는 정보 구조, 그러니까 페이지에 무엇이 어떻게 짜여 있는지를 말한다. 에이전트는 이 페이지의 정보 구조를 “내가 만든 것들의 목록, 공개 범위 설정, 검토 상태, 즐겨찾기와 ⋯ 메뉴”라고 한 줄로 적고, 구조가 같은 제품을 찾아 나섰다.

<figure class="refs">
<ul role="list">
<li><img src="/writing/redesign-skill/github.webp" alt="GitHub 저장소 목록 세 줄. 이름마다 옆에 회색 테두리를 두른 Public이 붙어 있다" loading="lazy" width="476" height="252"><p><b>GitHub</b> Public은 회색 테두리로 표시한다.</p></li>
<li><img src="/writing/redesign-skill/spaces.webp" alt="Hugging Face Spaces 카드 두 장. 하나는 빨강, 하나는 파랑인데 둘 다 실행 중이라는 작은 칩이 달려 있다" loading="lazy" width="476" height="252"><p><b>Hugging Face Spaces</b> 색은 Space마다 다르다. 상태는 작은 칩이 알려 준다.</p></li>
<li><img src="/writing/redesign-skill/app-store.webp" alt="Apple 도움말. 빨간 표시는 배포 전에 직접 할 일이 있다는 뜻, 노란 표시는 아직 진행 중, 초록 표시는 배포 준비가 끝났다는 뜻이라고 적혀 있다" loading="lazy" width="476" height="252"><p><b>App Store Connect</b> 노랑은 아직 진행 중, 빨강은 내가 나설 차례.</p></li>
<li><img src="/writing/redesign-skill/polaris.webp" alt="Shopify의 상태 배지. Active와 In stock은 초록, Scheduled와 Low stock은 주황, Archived와 Out of stock은 빨강" loading="lazy" width="476" height="252"><p><b>Shopify Polaris</b> 반례. 배지를 통째로 색칠한다.</p></li>
</ul>
<figcaption>레퍼런스 중 네 개. 리서치는 10월에 했고 이 캡처는 2026년 12월에 새로 떴다. App Store Connect는 로그인해야 볼 수 있어서 <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-submission-statuses/">Apple 도움말</a>로 대신했다. Polaris는 <a href="https://shopify.dev/docs/api/app-home/latest/web-components/feedback-and-status-indicators/badge">배지 가이드</a>에서 가져왔다.</figcaption>
</figure>

지금 스킬 맨 위에는 규칙이 여섯 개 있다. 앞의 세 개는 이날 생겼다.

1. 리디자인을 부탁받으면 PR 말고 시안부터 보여 준다.
2. 컴포넌트 하나라도 모든 단계를 돈다. 건너뛴 단계가 있으면 답장 첫 줄에 쓴다.
3. 레퍼런스는 기억에서 꺼내지 말고 직접 조사해서 찾는다. 시안마다 근거로 삼은 레퍼런스를 단다.

우리 도구에만 해당하는 내용은 빼고 공개해 뒀다. Claude Code, Codex, Cursor 등에서 쓸 수 있다.

```sh
npx skills add spark33/spark33.github.io --skill ui-redesign-variants
```

## 없앤 페이지 하나에 레이아웃 열여덟 개

BAZE에는 Personalize라는 페이지가 있었다. AI가 나에 대해 기억하는 것과 AI가 쓸 수 있는 데이터를 관리하는 곳이다. 이 페이지 레이아웃을 세 번에 걸쳐 열여덟 개 봤다. 처음 여섯 개는 데이터는 잘 보여 줬지만 밋밋했다. 그래서 이렇게 말했다.

> Great for displaying data, but doesn't really represent the personality behind each data type, and doesn't quite feel like a "Personalize" page.
>
> (데이터를 보여 주기에는 좋은데, 데이터마다 가진 개성이 안 드러나고 ‘Personalize’ 페이지 같지도 않아.)

이유 중 하나는 에이전트가 제품에 이미 있는 연동 서비스 로고 대신 글자를 그려 넣은 것이었다. 두 번째에서 마음에 드는 레이아웃이 나왔는데, 세 번째를 시작하면서 에이전트가 스스로 바로잡았다. 그 화면을 풍성해 보이게 한 분류와 날짜는 지어낸 것이고, 우리 API에는 둘 다 없다고 했다.

<figure>
<img src="/writing/redesign-skill/studio-18.webp" alt="Personalize 페이지 시안 열여덟 개를 여섯 개씩 세 줄로 놓은 그림. 첫 줄은 단순한 목록이고, 나머지 두 줄은 청록색 구슬과 차트가 있는 프로필 화면이다" loading="lazy" width="1480" height="466">
<figcaption>열여덟 개 전부, 2026년 10월. 한 줄이 한 번이다. 이름과 저장된 기억을 읽을 수 없게 흐리게 가렸다.</figcaption>
</figure>

그중 따로 한 페이지로 나간 건 하나도 없다. Personalize를 챗봇을 만드는 스튜디오에 합쳤다. 개요 탭은 다른 탭에 있는 걸 세어 보여 주는 게 거의 전부라 뺐다. 예전 링크로 들어와도 맞는 자리로 간다.

<figure class="ba join">
<div><p class="ba-l">이전 <span>두 페이지</span></p><div class="pgs"><div class="pg"><b>Personalize</b><ul role="list"><li><del>개요</del></li><li>메모리</li><li>데이터 연동</li></ul></div><div class="pg"><b>스튜디오</b><ul role="list"><li>내 챗봇</li></ul></div></div></div>
<div><p class="ba-l">이후 <span>한 페이지</span></p><div class="pgs"><div class="pg"><b>스튜디오</b><ul role="list"><li>내 챗봇</li><li>메모리</li><li>데이터 연동</li></ul></div></div></div>
<figcaption>무엇이 어디로 옮겨 갔는지 간단히 그렸다. 개요는 뺐다.</figcaption>
</figure>

<figure class="ba wide">
<div><p class="ba-l">이전, Personalize</p><img src="/writing/redesign-skill/studio-before.webp" alt="Personalize. 대화와 기억, 데이터 소스를 세는 넓고 어두운 배너가 있고, 그 아래 문장이 같은 수를 다시 센다. 맨 아래에는 카드 두 장이 있다" loading="lazy" width="1440" height="580" data-spot="345 76 572 340"></div>
<div><p class="ba-l">이후, 스튜디오</p><img src="/writing/redesign-skill/studio-after.webp" alt="스튜디오. 내 챗봇, 메모리, 데이터 연동이 옆 목록 하나에 모여 있고, 그 위 작은 카드에 수가 적혀 있다. 옆에는 챗봇 두 개가 있다" loading="lazy" width="1440" height="580" data-spot="246 60 572 340"></div>
<figcaption>테스트 계정 화면이다. 수는 이제 작은 카드 하나에 한 번만 나온다. 채팅 제목과 챗봇 이름 하나는 흐리게 가렸다.</figcaption>
</figure>

## 메뉴는 열한 개, 할 일은 다섯 가지

한 교수님이 직접 만든 문제은행의 UX를 봐 달라고 했다. 기능마다 메뉴가 하나씩 있어서 시험 하나를 내려면 여러 메뉴를 돌아다녀야 했다.

에이전트는 Canvas와 Blackboard가 같은 일을 어떻게 정리해 뒀는지 봤다. 거기서는 강좌 *안으로* 들어가고, 여는 화면은 전부 그 강좌에 딸려 있다. 우리도 메뉴를 교수가 하려는 일을 기준으로 다시 묶었다.

<figure class="ba menu">
<div><p class="ba-l">이전 <span>기능별</span></p><div class="nv"><ul role="list"><li>개요</li><li>강좌</li><li>문항 목록</li><li>AI 문항</li><li>검토</li><li>시험 설계</li><li>면접 시험</li><li>구술 문항</li><li>결과</li><li>내보내기</li><li>사용법</li></ul></div></div>
<div><p class="ba-l">이후 <span>할 일별</span></p><dl class="nv by"><div><dt>홈</dt><dd><ul role="list"><li>개요</li></ul></dd></div><div><dt>문항</dt><dd><ul role="list"><li>문항 목록</li><li>AI 문항</li><li>검토</li><li>구술 문항</li></ul></dd></div><div><dt>시험</dt><dd><ul role="list"><li>시험 설계</li><li>면접 시험</li></ul></dd></div><div><dt>결과</dt><dd><ul role="list"><li>결과</li></ul></dd></div><div><dt>강좌 설정</dt><dd><ul role="list"><li>강좌</li><li>내보내기</li></ul></dd></div><div><dt>도움말</dt><dd><ul role="list"><li>사용법</li></ul></dd></div></dl></div>
<figcaption>메뉴를 간단히 그렸다. 빠진 항목은 없고, 사용법은 다섯 가지 아래에 따로 뒀다.</figcaption>
</figure>

문항 목록은 한 페이지였다. 모든 문항이 큰 카드로 펼쳐져 있었고, 승인도 카드마다 하나씩 해야 했다.

<figure class="ba lens">
<div><p class="ba-l">이전 <span>모든 문항이 한 페이지에, 화면 <b>117개</b> 길이.</span></p><div class="len" data-n="117" aria-hidden="true"></div></div>
<div><p class="ba-l">이후 <span><b>한 페이지에 50개.</b> 그림은 그중 한 페이지다. 한 화면에 스무 줄이 보이고, 여러 개를 한꺼번에 승인할 수 있다.</span></p><div class="len" data-n="2.5" aria-hidden="true"></div></div>
<figcaption>네모 하나가 1080px 화면 하나다. 예전 페이지는 126,461px이었다. 한 화면에 스무 줄씩 보이니 50개짜리 한 페이지는 두 화면 반쯤 된다.</figcaption>
</figure>

에이전트가 처음 완성한 버전은 구조는 바로잡았는데 화면을 빈틈없이 채워 놨다. 그래서 이렇게 말했다.

> Some of the designs have resulted in some very dense and verbose pages.
>
> (몇몇 시안은 화면이 너무 빽빽하고 말이 많아졌어.)

<figure class="drop">
<dl>
<div><dt>새 시험</dt><dd class="was" style="--n:68"><span>에이전트 버전</span><i></i><b>68</b></dd><dd style="--n:41"><span>내 말을 듣고 나서</span><i></i><b>41</b></dd></div>
<div><dt>강좌 설정</dt><dd class="was" style="--n:108"><span>에이전트 버전</span><i></i><b>108</b></dd><dd style="--n:31"><span>내 말을 듣고 나서</span><i></i><b>31</b></dd></div>
</dl>
<figcaption>1920×1080 화면에 보이는 버튼, 입력란, 메뉴의 수. 새 시험은 68개에서 41개로, 강좌 설정은 108개에서 31개로 줄었다.</figcaption>
</figure>

## 저장 버튼이 화면 밖에 있었다

우리 코딩 에이전트는 일하다가 API 키 같은 게 필요하면 멈추고 물어본다. 메시지 입력창 위에 카드를 띄우는데, 그 자리의 높이가 360px이다. 카드는 542px이었다.

<figure class="ba">
<div><p class="ba-l">이전 <span>검은 네모가 실제로 보이던 부분이다. <b>저장</b>도, 다음 카드도 그 아래에 있었다.</span></p><div class="edge past" aria-hidden="true"><div class="crd"><b>API 키</b><div class="fl"><i class="tx"></i><i></i><i></i><i></i></div><u>저장</u></div><div class="crd next"><b>다음 카드</b></div></div></div>
<div><p class="ba-l">에이전트 시안 <span>카드는 한 번에 하나만 뜬다. 입력란은 스크롤되고 제목과 <b>저장</b>은 제자리에 있다.</span></p><div class="edge" aria-hidden="true"><div class="crd"><b>API 키</b><div class="fl"><i></i><i></i><i></i></div><u>저장</u></div></div></div>
<figcaption>캡처가 아니라 그림이다. ‘이전’은 실제 비율에 맞췄다.</figcaption>
</figure>

이번에는 팀원이 스킬을 돌렸다. 에이전트가 찾아본 다른 코딩 도구들은 요청 하나를 결정 하나로 다루고 버튼을 바로 옆에 둔다. 에이전트가 그린 시안도 그렇게 했다.

## 다시 한다면

만들기 전에 범위부터 좁힌다. 교육 도구 때는 레이아웃도 색도 사용성도 한꺼번에 봐 달라고 해서 요청이 두루뭉술해졌다. 다음에는 큰 그림에서 시작해 한 번에 하나씩 보려고 한다.

새로 그리기 전에 사람들이 예전 화면을 어떻게 쓰는지도 기록해 둔다. 이 글로는 뭐가 왜 바뀌었는지는 보여 줄 수 있어도 얼마나 나아졌는지는 말할 수 없다.

*에이전트와 인터뷰한 내용과 작업 기록으로 썼다.*

[^1]: 제이콥 닐슨이 2000년에 쓴 말이다. 흔히 ‘제이콥의 법칙’이라고 한다.
[^2]: 스킬은 이름과 트리거와 절차를 적은 마크다운 파일인데 조건이 맞는 세션이면 알아서 불러온다.
