---
title: Jira를 걷어 내고 저절로 업데이트되는 보드를 만들었다
dek: 팀이 실제로 계획을 짜던 스프레드시트 모양 그대로 만들고, 슬랙과 GitHub와 사내 에이전트에 연결했다. 이제 기록은 일하는 과정에서 저절로 남고, 회의는 사람이 내려야 하는 결정에만 쓴다.
lens: 만들기
keywords: ["애자일 다음의 개발 방식", "AI 에이전트 프로젝트 관리", "개발팀의 더블 다이아몬드", "Jira 대체 사내 도구", "pave the cowpaths"]
tldr: "애자일에서 보드를 맞게 유지하는 건 사람이 치르는 의식이었다. 도구를 팀의 모양과 팀의 말로 만들고 일이 실제로 일어나는 곳에 연결하면 보드는 알아서 맞춰진다. 그러면 회의는 진행 상황과 배경 설명을 건너뛰고 곧장 결정으로 간다."
glance: [["만든 것", "Jira 대신 쓰는, 우리 스프레드시트 모양의 계획 도구"], ["내 역할", "첫 버전을 만들고, 다이아몬드가 좁혀지는 곳의 회의를 맡는다"], ["팀", "거의 매주 릴리스하는 열 명 남짓"]]
figure: ["1½주", "첫 버전까지 걸린 시간"]
links: [["Baze 케이스 스터디", "/work/baze/"], ["baze.co", "https://baze.co"]]
---

우리 팀에서는 이제 아무도 보드를 손으로 고치지 않는다. 보드는 일하는 과정에서 알아서 갱신되고, 그 덕에 회의의 쓰임새가 바뀌었다.

워터폴 시절 계획은 누군가 처음에 써 둔 문서에 있었다. 애자일은 계획을 보드로 옮겼고, 그 보드를 맞게 유지하는 일을 팀의 의식으로 만들었다. 스탠드업, 백로그 정리 회의, 다음 칸으로 옮겨야 하는 티켓 같은 것들이다. 이 의식 대부분은 보드가 일을 직접 못 보니 누군가 알려 줘야 해서 생긴 것이다. 그다음에 올 것의 이름은 나도 모르고, 이름을 안다는 사람은 좀 의심한다. 다만 Baze를 만드는 우리 팀에서 그 작은 버전 하나가 일어나는 걸 봤다. 열 명 남짓이 거의 매주 릴리스를 내는 팀인데, 올해 9월까지는 스프레드시트로 계획을 짰다.

## 보드 관리는 또 하나의 일이었다

계획은 구글 시트 한 장에 있었다. 누가 언제 무엇을 하는지 한눈에 보였다.

[Screenshot: The planning Google Sheet for one release. A row per person, a column per week, each task a merged cell across the weeks it took, and the two top rows with the week's key dates and the release stage. Blur names if needed.]

시트에 못 담는 건 상태였다. 작업이 진행 중인지 스테이징에 올라갔는지는 Jira에만 있었고 둘을 잇는 건 누군가 칸에 붙여 넣은 티켓 번호뿐이었다. 결국 무엇이 나갔는지는 어느 쪽도 알지 못했다.

[Diagram: One feature in three places: the frontend engineer's row and the backend engineer's row in the sheet, and its Jira ticket. The only link is a ticket key pasted into a cell. Mark where it broke: one half slips and the other doesn't know, and moving the feature to the next release means editing both tools.]

누가 게을러서가 아니었다. 계획은 한 도구에서 세우고 보고는 다른 도구에 하니, 둘을 맞추는 일이 본업 위에 하나 더 얹혀 있었다. Linear나 Monday로 옮겨 봐야 그 일은 그대로 남고 새 보드 사용법만 늘었을 것이다. 그래서 격자를 직접 만들었다.

[Screenshot: The tool's timeline for the same weeks as the sheet above. Same rows and columns; each block is now a task with an owner, a status and a release.]

## 다니는 길은 포장하고 돌아가는 길은 없앤다

W3C의 [HTML 설계 원칙](https://www.w3.org/TR/html-design-principles/#pave-the-cowpaths)에는 「소가 다니는 길을 포장하라(pave the cowpaths)」라는 항목이 있다. 「작성자들 사이에 이미 널리 퍼진 관행이 있다면 금지하거나 새로 발명하기보다 그 관행을 받아들이는 쪽을 고려하라.」 우리 팀에 널리 퍼진 관행은 스프레드시트였다.

유명한 반론은 더 오래됐다. 「이제 소가 다니는 길을 포장하는 일은 그만둘 때다.」[^1] 낡은 프로세스 위에 소프트웨어를 얹으면 낡은 프로세스가 더 빨리 돌 뿐이라는 얘기다. 맞는 말이다. 다만 우리 격자는 멀쩡했다. 다들 매일 그 안에서 계획을 짰고, 망가진 건 그 옆에 붙은 두 번째 시스템이었다.

먼저 시트와 Jira에서 이미 잘 돌던 부분을 옮기고, 그다음 아프던 부분을 고쳤다. 첫 버전을 만드는 데 일주일 반이 걸렸다.[^2]

[Video: Screen recording, about 30 seconds. Drag a task from one release to the next, open the side drawer on a task, then edit the FE and BE halves of one feature together.]

격자 위에 더한 건 시트가 못 하던 것뿐이다. 한 기능의 FE와 BE를 묶는 공통 스펙, 배포 흐름에서 그대로 따온 상태 이름, 계획이 안 맞으면 경고를 띄우는 릴리스 화면.

[Screenshot: One feature's spec. Requirements and decisions in one place, the FE and BE parts side by side, each with its own owner, dates and status.]

<figure class="flow">
<ol>
<li>기획 중<small>planning</small></li>
<li>개발 준비 완료<small>ready</small></li>
<li class="gh">진행 중<small>PR을 열면</small></li>
<li class="gh">dev 머지<small>dev에 머지되면</small></li>
<li>staging 머지<small>스테이징</small></li>
<li class="gh">완료<small>main에 들어가면</small></li>
</ol>
<p class="loop">QA에서 돌아온 작업에는 「dev QA fix 중」, 「staging QA fix 중」이 더 있다.</p>
<figcaption>상태가 곧 배포 단계다. 테두리가 진한 단계는 GitHub가 알아서 옮긴다.</figcaption>
</figure>

[Screenshot: The release view. Every feature's BE and FE listed together, with the warnings showing: backend finishing after frontend, a date past the release, work scheduled on someone's day off.]

온보딩은 필요 없었다. 행과 열은 다들 매일 보던 시트 그대로였고 상태 이름과 릴리스 이름은 회의에서 늘 하던 말이었다. 사용법 교육도 없었고 「도구 쓰는 법」 문서는 지금도 없다.

## 기록은 일에서 저절로 나온다

무엇을 어디에 적으라는 규칙집이 필요한 연동은 하나도 없었다. 도구가 일하면서 원래 생기는 말을 그대로 쓰기 때문이다.

[Video: Screen recording. A PR opens on a feat/TASK-KEY branch and the task moves to 진행 중. It merges to dev and the task moves to dev 머지. It reaches main and the task moves to 완료, with the PR link on the task.]

[Screenshot: A Slack thread where someone asks the company agent to turn the thread into tasks, and the agent's reply listing the tasks it made with their FE and BE parts.]

에이전트는 평일 저녁마다 그날의 팀 채널과 회의록을 읽고 확실히 정해진 것(결정, 바뀐 릴리스, 머지된 PR)은 바로 반영하고 판단이 필요한 건 담당자에게 묻는다.

에이전트는 다른 사람들과 같은 화면을 같은 말로 읽는다. 그래서 따로 설명할 게 거의 없었다. 이건 어느 팀에나 통한다고 본다. 에이전트도 사용자 한 명이고 사람처럼 도구의 말과 팀의 말 사이 거리가 짧아야 한다. 데이터 모델을 에이전트에게 설명하는 데 긴 프롬프트가 필요하다면 사람에게도 교육 문서가 필요할 것이다.

거칠던 첫 버전이 계속 자란 것도 같은 연결 덕이다. 필요한 기능이라고 내가 동의하면 팀의 누구든 에이전트와 함께 그 기능을 넣거나 고칠 수 있었다.[^3]

지금은 회사 누구든 릴리스 페이지를 열거나 에이전트에게 물으면 된다. 아무도 손으로 입력하지 않았으니 답은 늘 최신이다.

## 회의는 다이아몬드가 좁혀지는 곳에서만 한다

보드가 알아서 맞춰지자 기능을 만드는 방식도 같이 바뀌었다. 우리는 기능마다 [더블 다이아몬드](https://www.designcouncil.org.uk/our-resources/the-double-diamond/)로 일한다. 디자인 카운슬이 정리한 모델로, 넓게 펼쳐 탐색하고 좁혀서 결정하는 과정을 두 번 거친다. 한 번은 문제에서, 한 번은 해법에서. 사람 사이에서는 댄 몰과 브래드 프로스트가 말한 [핫 포테이토 프로세스](https://danmall.com/posts/hot-potato-process)처럼 움직인다. 한 번에 크게 넘기지 않고 작게, 자주 주고받는다.

AI는 펼치는 쪽에서 엔지니어 한 명 한 명과 일한다. 기능이 첫 회의에 올라올 때쯤이면 슬랙에서 오간 이야기와 비즈니스 배경이 이미 작업 안에 들어 있다. 에이전트가 넣어 둔 것이다. 엔지니어는 그 문제를 하루 동안 붙잡고 어떻게 풀지 생각해 둔 상태다.

[Screenshot: A task as it arrives at its first meeting, with the Slack discussion and the business reasons already on it, added by the agent.]

그래서 회의는 다이아몬드가 좁혀지는 지점에서만 한다. 이 회의들은 내가 제안했고 내가 진행한다.

예전 기능 회의는 비즈니스 맥락과 이 기능이 왜 필요한지부터 이야기했다. 지금은 다들 같은 이해를 갖고 들어오니 곧장 ERD와 와이어프레임이나 프로토타입을 펴 놓고 우리가 설계한 구조가 이 비즈니스 문제를 푸는지만 따진다.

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

프로젝트 자체는 처음부터 그리 중요하지 않았다. 어디에 가든 가져갈 건 그 뒤의 습관이다. 팀이 일하는 방식에서 막히는 곳을 찾고(우리에겐 일을 못 보는 보드였다) 에이전트까지 포함한 팀과 함께 고친다. 「도구 쓰는 법」 문서는 아직도 안 썼다.

*내 초고와 인터뷰를 바탕으로 에이전트와 초안을 쓰고, 내가 고쳤다.*

[^1]: 마이클 해머, 「Reengineering Work: Don't Automate, Obliterate」, 하버드 비즈니스 리뷰, 1990.
[^2]: 따로 돌던 앱을 Cloudflare Access 뒤로 옮기는 건 동료 한 명이 도와줬다.
[^3]: 백엔드 개발자 한 명은 「내 작업」에 상태 필터가 필요하다며 직접 PR을 올려 넣었다.
