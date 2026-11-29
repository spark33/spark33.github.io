---
title: Jira를 걷어 내고 알아서 갱신되는 보드를 만들었다
dek: 팀이 실제로 계획을 짜던 스프레드시트 모양 그대로, 사내 에이전트와 함께 만든 도구다. 에이전트가 틀릴 때마다 내 지적은 규칙으로 남는다. 이제 기록은 일하면서 저절로 쌓이고 회의는 사람이 내려야 하는 결정에만 쓴다.
lens: 만들기
keywords: ["애자일 다음의 개발 방식", "AI 에이전트 프로젝트 관리", "AI 에이전트로 사내 도구 만들기", "개발팀의 더블 다이아몬드", "Jira 대체 사내 도구", "pave the cowpaths"]
tldr: "애자일에서 보드를 실제와 맞춰 두는 건 사람이 치르는 의식이었다. 팀이 일하던 모양과 팀이 쓰던 말 그대로 계획 도구를 사내 에이전트와 함께 만들었다. 지적할 때마다 규칙으로 남겼고 도구는 일이 실제로 일어나는 곳에 연결했다. 보드는 알아서 맞춰지고, 회의는 진행 상황과 배경 설명을 건너뛰고 곧장 결정으로 간다."
glance: [["만든 것", "Jira 대신 쓰는, 우리 스프레드시트 모양의 계획 도구"], ["내 역할", "사내 에이전트와 함께 만들고 다이아몬드가 좁혀지는 곳의 회의를 맡는다"], ["팀", "거의 매주 릴리스하는 열 명 남짓"]]
figure: ["1½주", "첫 버전까지 걸린 시간"]
links: [["베이즈 케이스 스터디", "/work/baze/"], ["에이전트가 리디자인을 배운 과정", "/writing/redesign-skill/"], ["baze.co", "https://baze.co"]]
---

우리 팀에서는 이제 아무도 보드를 손으로 고치지 않는다. 보드는 일하는 과정에서 알아서 갱신되고 그 덕에 회의의 쓰임새가 바뀌었다.

워터폴 시절 계획은 누군가 처음에 써 둔 문서에 있었다. 애자일은 계획을 보드로 옮겼고 그 보드를 실제와 맞춰 두는 일을 팀의 의식으로 만들었다. 스탠드업, 백로그 정리 회의, 다음 칸으로 옮겨야 하는 티켓 같은 것들이다. 이 의식 대부분은 보드가 일을 직접 못 보니 누군가 알려 줘야 해서 생긴 것이다. 애자일 다음에 올 것의 이름은 나도 모르고, 이름을 안다는 사람은 좀 의심한다. 다만 베이즈를 만드는 우리 팀에서 그 작은 예고편 하나를 봤다. 열 명 남짓이 거의 매주 릴리스를 내는 팀인데, 올해 9월까지는 스프레드시트로 계획을 짰다. 그 자리를 대신한 도구는 내가 일주일 반 만에 만들었다.

## 보드 관리는 또 하나의 일이었다

계획은 구글 시트 한 장에 있었다. 누가 언제 무엇을 하는지 한눈에 보였다.

[Screenshot: The planning Google Sheet for one release. A row per person, a column per week, each task a merged cell across the weeks it took, and the two top rows with the week's key dates and the release stage. Blur names if needed.]

시트에 못 담는 건 상태였다. 작업이 진행 중인지 스테이징에 올라갔는지는 Jira에만 있었고 둘을 잇는 건 누군가 칸에 붙여 넣은 티켓 번호뿐이었다. 결국 무엇이 나갔는지는 어느 쪽도 알지 못했다.

누가 게을러서가 아니었다. 계획은 한 도구에서 세우고 보고는 다른 도구에 하니, 둘을 맞추는 일이 본업 위에 하나 더 얹혀 있었다. Linear나 Monday로 옮겨 봐야 그 일은 그대로 남고 새 보드 사용법만 늘었을 것이다. 그래서 시트의 격자를 그대로 살린 도구를 직접 만들었다.

## 다니는 길은 포장하고 돌아가는 길은 없앤다

W3C의 [HTML 설계 원칙](https://www.w3.org/TR/html-design-principles/#pave-the-cowpaths)에는 “소가 다니는 길을 포장하라(pave the cowpaths)”라는 항목이 있다. “작성자들 사이에 이미 널리 퍼진 관행이 있다면 금지하거나 새로 발명하기보다 그 관행을 받아들이는 쪽을 고려하라.” 우리 팀에 널리 퍼진 관행은 스프레드시트였다.

유명한 반론은 더 오래됐다. “이제 소가 다니는 길을 포장하는 일은 그만둘 때다.”[^1] 낡은 프로세스 위에 소프트웨어를 얹으면 낡은 프로세스가 더 빨리 돌 뿐이라는 얘기다. 맞는 말이다. 다만 우리 격자는 멀쩡했다. 다들 매일 그 안에서 계획을 짰고, 망가진 건 그 옆에 붙은 두 번째 시스템이었다.

그래서 먼저 잘 돌던 부분을 옮겼다. 타임라인과, 작업 상세를 여는 사이드 드로어다. 그다음 불편하던 부분을 고쳤다. 작업을 이번 릴리스에서 다음 릴리스로 옮기는 일, 릴리스 일정을 바꿀 때마다 Jira와 타임라인을 오가던 일, Jira 타임라인에는 하위 작업이 없어서 한 기능의 FE 작업과 BE 작업을 따로따로 고치던 일이다.[^2]

[Video: Screen recording, about 30 seconds. Drag a task from one release to the next, open the side drawer on a task, then edit the FE and BE halves of one feature together.]

격자 위에 더한 건 시트가 못 하던 것뿐이다. 한 기능의 FE와 BE를 묶는 공통 스펙, 배포 흐름에서 그대로 따온 상태 이름, 계획이 안 맞으면 경고를 띄우는 릴리스 화면.

<figure class="flow">
<ol>
<li>기획 중<small>planning</small></li>
<li>개발 준비 완료<small>ready</small></li>
<li class="gh">진행 중<small>PR을 열면</small></li>
<li class="gh">dev 머지<small>dev에 머지되면</small></li>
<li>staging 머지<small>스테이징</small></li>
<li class="gh">완료<small>main에 들어가면</small></li>
</ol>
<p class="loop">QA에서 돌아온 작업에는 ‘dev QA fix 중’, ‘staging QA fix 중’이 더 있다.</p>
<figcaption>상태가 곧 배포 단계다. 테두리가 진한 단계는 GitHub이 알아서 옮긴다.</figcaption>
</figure>

[Screenshot: The release view. Every feature's BE and FE listed together, with the warnings showing: backend finishing after frontend, a date past the release, work scheduled on someone's day off.]

온보딩은 필요 없었다. 행과 열은 다들 매일 보던 시트 그대로였고 상태 이름과 릴리스 이름은 회의에서 늘 하던 말이었다. ‘도구 쓰는 법’ 문서는 지금도 없다.

## 지적은 한 번 하면 규칙이 된다

이 도구는 요즘 내가 프론트엔드 일 대부분을 하는 방식대로 만들었고 지금도 그렇게 만든다. 팀 슬랙의 에이전트에게 맡기는 방식이다. 내 요청은 스펙으로 시작하는 일이 거의 없다. 스크린샷 한 장에 “이거 좀 이상한데”, 아니면 빈자리가 너무 많은 화면 하나로 시작한다. 스펙을 너무 일찍 쓰면 내 첫 짐작이 그대로 굳는다.

<figure class="lanes">
<p class="key"><span class="me">나</span><span class="ag">에이전트</span></p>
<ol>
<li class="me">어색한 데를 발견한다</li>
<li class="ag">출처를 붙여 조사한다</li>
<li class="ag">화면을 재고 시안을 만든다</li>
<li class="me">시안을 고른다</li>
<li class="ag">PR을 열고 리뷰하고 코멘트를 전부 정리한다</li>
<li class="ag">전후 화면을 캡처한다</li>
<li class="me">“머지”라고 말한다</li>
<li class="me">놓친 걸 규칙으로 남긴다</li>
</ol>
<figcaption>스크린샷 한 장에서 머지된 코드까지 한 바퀴. 나는 네 번 결정하고 그 사이 일은 에이전트가 한다.</figcaption>
</figure>

내가 의견을 정하기 전에 에이전트가 먼저 조사한다. 사용자에게 가장 좋은 것과 만들기 쉬운 것은 따로 적게 한다.[^3] 그다음 에이전트는 그대로 결정 문서가 되는 프로토타입을 만든다. 프로토타입에는 지금 화면을 잰 수치, 실제 레퍼런스 몇 개, 클릭해 볼 수 있는 시안 두세 개가 들어간다. 시안은 진짜 디자인 토큰과 지저분한 실데이터로 만들고 에이전트는 그중 하나를 추천한다. 에이전트가 이 형식을 익힌 과정은 [다른 글](/ko/writing/redesign-skill/)에 따로 썼다.

<figure class="ba">
<img src="/writing/the-sheet/card-before.jpg" alt="리디자인 전 베이즈 바이브 코딩 프로젝트 카드. 위에 카페 앱 미리보기가 있고, 아래에 흐리게 가린 프로젝트 이름, 회색 ‘쉬는 중’ 상태와 ‘20시간 전’, ‘앱 멈춤’ 표시가 세 줄로 쌓여 있다" loading="lazy" width="560" height="490">
<img src="/writing/the-sheet/option-b.jpg" alt="프로토타입 페이지의 시안 B. 프로젝트 카드 여섯 장이 세 열로 놓여 있고, 상태는 미리보기 위 작은 칩으로 올라가 있고, 그 아래 제목, 그 밑에 앱 상태와 시간이 한 줄로 놓여 있다. 두 번째 카드는 마우스를 올린 상태로 메뉴가 열려 있다" loading="lazy" width="1194" height="818">
<figcaption>프로토타입 단계를 거친 베이즈 기능 하나, 2026년 11월. 원래의 바이브 코딩 프로젝트 카드와, 시안 세 개가 담긴 페이지에서 에이전트가 추천한 시안 B다. 개발 서버의 테스트 프로젝트이고 이름과 웹 주소 일부는 흐리게 가렸다.</figcaption>
</figure>

내가 고르면 일은 도구에 작업으로 들어간다. 제안 하나에 작업 하나가 아니라 화면 하나에 작업 하나다. 한 페이지의 작은 수정 세 개는 한 덩어리 일이고 PR도 하나다. QA 한 바퀴가 끝나면 그런 작업을 묶음째 에이전트에게 넘긴다. 완료 기준은 하나로 정해 두고 PR마다 새로 정하지 않는다. 리뷰를 통과할 것, 코멘트는 전부 고치거나 답할 것, CI가 통과할 것, 화면이 바뀌면 실제 앱에서 찍은 전후 캡처를 붙일 것.

이 기준을 다 채우면 내가 “머지”라고 할 때 그냥 머지된다. 이미 리뷰를 거친 PR에 두 줄짜리 후속 수정이 붙으면 리뷰를 처음부터 다시 돌리지 않는다. ‘고쳤다’는 보여 줘야 고친 것이다. 버그는 에이전트가 코드를 건드리기 전에 프로덕션에서 먼저 재현한다. 이 기준들은 모두 내가 한 번 짚은 데서 시작해 지금은 그 뒤의 모든 작업에 적용된다.

<figure class="rules">
<ol>
<li><time>10월 16일</time><q>triage all pr comments and get it ready to merge by your standards</q><span>모든 PR에 같은 완료 기준</span></li>
<li><time>10월 21일</time><q>No need to go through a whole new round … for such a small change</q><span>작은 후속 수정은 리뷰를 새로 돌리지 않는다</span></li>
<li><time>10월 28일</time><q>I already told you you can merge PRs like this</q><span>검사를 통과하면 “머지”는 곧 머지</span></li>
<li><time>11월 10일</time><q>Remember this for future redesign work</q><span>위의 프로토타입 형식</span></li>
<li><time>11월 10일</time><q>You always have caching issues</q><span>전후 비교 페이지마다 커밋 해시와 캡처 시각을 단다</span></li>
</ol>
<figcaption>올가을 내가 에이전트에게 보낸 말(줄여서 옮겼다)과 그 말이 남긴 규칙.</figcaption>
</figure>

첫 버전이 직관적으로 느껴지기까지는 단축키나 알림처럼 채울 게 아직 많았다. 사내 에이전트로 만든 도구라서 팀 전체가 같은 방식으로 계속 만들어 갈 수 있었다. 필요한 기능이라고 내가 동의하면 팀의 누구든 그 기능을 넣거나 고칠 수 있었다.[^4]

## 기록은 일에서 저절로 나온다

어느 연동에도 무엇을 어디에 적으라는 규칙집은 필요 없었다. 일하면서 원래 생기는 말을 도구가 그대로 쓰기 때문이다. 작업 키를 이름에 단 브랜치에서 PR이 열리고 머지되면 작업이 위의 상태를 따라 저절로 옮겨 간다. 슬랙 스레드에서 에이전트에게 부탁하면 스레드를 FE와 BE로 나뉜 작업으로 바꿔 준다. 에이전트는 평일 저녁마다 그날의 팀 채널과 회의록을 읽고 확실히 정해진 것(결정, 바뀐 릴리스, 머지된 PR)은 바로 반영하고 판단이 필요한 건 담당자에게 묻는다.

[Screenshot: A Slack thread where someone asks the company agent to turn the thread into tasks, and the agent's reply listing the tasks it made with their FE and BE parts.]

에이전트는 다른 사람들과 같은 화면을 같은 말로 읽는다. 그래서 따로 설명할 게 거의 없었다. 에이전트도 사용자 한 명이다. 사람에게 그렇듯 에이전트에게도 도구의 말과 팀의 말이 가까워야 한다. 데이터 모델을 에이전트에게 설명하는 데 긴 프롬프트가 필요하다면 사람에게도 교육 문서가 필요할 것이다.

지금은 영업팀을 포함해 회사 누구든 릴리스 페이지를 열거나 에이전트에게 물으면 무엇이 언제 나가는지 안다. 아무도 손으로 입력하지 않았으니 답은 늘 최신이다.

## 회의는 다이아몬드가 좁혀지는 곳에서만 한다

보드가 알아서 맞춰지자 기능을 만드는 방식도 같이 바뀌었다. 우리는 기능마다 [더블 다이아몬드](https://www.designcouncil.org.uk/our-resources/the-double-diamond/)로 일한다. 디자인 카운슬이 정리한 모델로, 넓게 펼쳐 탐색하고 좁혀서 결정하는 과정을 두 번 거친다. 한 번은 문제에서, 한 번은 해법에서. 사람끼리 일을 넘기는 방식은 댄 몰과 브래드 프로스트가 말한 [핫 포테이토 프로세스](https://danmall.com/posts/hot-potato-process)에 가깝다. 한 번에 크게 넘기지 않고 작게, 자주 주고받는다.

AI는 펼치는 쪽에서 엔지니어 한 명 한 명과 일한다. 기능이 첫 회의에 올라올 때쯤이면 슬랙에서 오간 이야기와 비즈니스 배경이 이미 작업 안에 들어 있다. 에이전트가 넣어 둔 것이다. 엔지니어는 그 문제를 하루 동안 붙잡고 어떻게 풀지 생각해 둔 상태다. 그래서 회의는 다이아몬드가 좁혀지는 지점에서만 한다. 이 회의들은 내가 제안했고 내가 진행한다.

예전 기능 회의는 비즈니스 맥락과 이 기능이 왜 필요한지부터 이야기했다. 지금은 다들 같은 내용을 알고 들어오니 곧장 ERD와 와이어프레임이나 프로토타입을 펴 놓고 우리가 설계한 구조가 이 비즈니스 문제를 푸는지만 따진다.

<figure class="dd">
<svg viewBox="-6 0 412 120" role="img" aria-label="더블 다이아몬드. 펼치는 두 구간은 엔지니어와 AI가 함께 일하는 곳으로 칠해져 있고, 다이아몬드가 좁혀지는 두 지점에 회의를 뜻하는 점이 있다.">
<polygon class="op" points="0,60 100,4 100,116"/><polygon class="cl" points="100,4 200,60 100,116"/>
<polygon class="op" points="200,60 300,4 300,116"/><polygon class="cl" points="300,4 400,60 300,116"/>
<circle cx="200" cy="60" r="6"/><circle cx="400" cy="60" r="6"/>
</svg>
<ol>
<li>발견<small>엔지니어 + AI</small></li>
<li>정의<small>회의: ERD와 프로토타입</small></li>
<li>개발<small>엔지니어 + AI</small></li>
<li>전달<small>회의: 사용자 테스트</small></li>
</ol>
<figcaption>다이아몬드가 펼쳐지는 곳에서는 AI가 엔지니어와 일하고 좁혀지는 곳에서는 사람이 모인다.</figcaption>
</figure>

이건 스프레드시트로 계획을 짜던 열 명 남짓한 팀의 이야기다. 컴플라이언스 요건이 있는 큰 조직은 문제가 다르다.

프로젝트 자체는 처음부터 그리 중요하지 않았다. 어디에 가든 가져갈 건 그 뒤의 습관이다. 팀이 일하는 방식에서 막히는 곳을 찾고(우리에겐 일을 못 보는 보드였다) 에이전트까지 포함한 팀과 함께 고친다. 놓친 건 규칙으로 남겨 두 번 일어나지 않게 한다. ‘도구 쓰는 법’ 문서는 아직도 안 썼다.

*내 초고와 인터뷰를 바탕으로 에이전트와 초안을 쓰고, 내가 고쳤다.*

[^1]: 마이클 해머, “Reengineering Work: Don't Automate, Obliterate”, 하버드 비즈니스 리뷰, 1990.
[^2]: 따로 돌던 앱을 Cloudflare Access 뒤로 옮기는 건 동료 한 명이 도와줬다.
[^3]: 구현상의 제약은 따로 한 칸에 적는다. 그래야 제약이 내 눈을 피해 추천을 바꾸지 못한다.
[^4]: 백엔드 개발자 한 명은 ‘내 작업’에 상태 필터가 필요하다며 직접 PR을 올려 그 필터를 넣었다.
