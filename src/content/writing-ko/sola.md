---
title: 하루 한 번만 알리는 AI 비서 만들기
dek: sola는 내 메일과 캘린더, 그리고 연인과 나눠 쓰는 생활비를 챙긴다. 연결하는 건 쉬웠다. 제품의 핵심은 언제 내게 말을 걸어도 되는지 정하는 데 있었다.
lens: 만들기
keywords: ["AI 비서", "슬랙 개인 AI 에이전트", "하루 한 번 메시지", "AI 에이전트 알림 설계"]
tldr: "에이전트에게 메일함을 열어 주는 건 설정 문제였다. 제품을 가르는 건 언제 말을 거느냐였다. 잔소리는 하루 한 번으로 묶고 실제로 일을 했으면 영수증 한 장만 보내게 했다. 실수는 하나하나 규칙으로, 코드로, 테스트로 바꿨다."
glance: [["만든 것", "메일, 캘린더, 같이 쓰는 생활비를 챙기는 Claude Code 기반 슬랙 비서"], ["내 역할", "혼자 만들었다"], ["규칙", "약 열다섯 개. 모두 내가 준 피드백에서 나왔다"], ["검증", "지난 실수 재현 테스트 9개: 통과 7, 부분 통과 2"], ["비용", "아침 메시지 하나에 약 40센트"]]
figure: ["4 → 1", "많으면 네 번 오던 아침 잔소리, 2026년\u00a010월\u00a013일부터 한 번"]
---

메일과 캘린더를 읽는 비서는 늘 할 말이 있고 그 말은 대개 맞다. 이런 걸 만들 때 먼저 정할 건 언제 말하게 할지다. 맞는 알림이라도 줄줄이 오면 치워야 할 메일함이 하나 더 생길 뿐이다.

나는 이걸 sola로 직접 겪어 가며 시험하고 있다. 내 생활을 챙기려고 Claude Code 위에 만든 슬랙 봇이다. 캘린더와 지메일을 읽고 메일은 초안만 쓸 뿐 보내지는 않는다. 연인과 나눠 쓰는 생활비 시트를 정리하고 기억은 마크다운 파일로 git 저장소에 남긴다.[^1] 메일함을 열어 주는 건 설정 문제였다. 일은 그다음부터였다. 언제 말을 걸지, 무슨 말을 할지, 묻지 않고 어디까지 해도 되는지 정해야 했다.

## 잔소리는 합치고 일은 합치지 않는다

10월 13일, sola에게 아침에 그만 좀 연락하라고 했다. 두 번째로 한 말이었다. 알림은 다 맞는 얘기였고 하나하나가 내가 하겠다고 한 적 없는 작은 결정이었다. 그래서 sola에게 규칙을 하나 줬다. 잔소리는 하루 한 번.

sola는 매일 아침 9시 17분에 메시지를 딱 하나 보낸다. 채울 내용이 없는 줄은 아예 안 나온다. 새로운 종류의 알림이 생기면 메시지를 따로 만들지 않고 이 메시지에 한 줄을 더한다.

이 규칙의 첫 버전은 메일 정리를 망가뜨렸다. 전부 아침 메시지 하나로 합치다가 메일함 정리 루틴까지 같이 묶어 버렸는데, 그 루틴은 잔소리가 아니라 메일을 보관하고 라벨을 붙이는 일을 하고 있었다. 사흘 동안 메일은 하나도 정리되지 않았고 아무도 알려 주지 않았다. 알려 줄 녀석을 내가 방금 입 다물게 했으니까.

그래서 규칙에 뒷부분이 붙었다. 실제로 일을 하는 루틴은 자기 시간대를 따로 쓰고 그 메시지는 한 일의 영수증이 된다.

<figure class="mornings">
<ol role="list">
<li><p><b>10월 13일 전</b> 많으면 다섯 번</p><ul role="list" class="was"><li class="does"><time>8:47</time><span>메일 정리</span></li><li><time>9:11</time><span>돈 관련 할 일</span></li><li><time>9:17</time><span>오늘 저녁</span></li><li><time>9:23</time><span>기념일</span></li><li><time>9:41</time><span>밀린 일</span></li></ul></li>
<li><p><b>10월 13일부터</b> 한 번</p><ul role="list"><li class="gone"><em>사흘 동안 멈춤</em><time>8:47</time><span><i><del data-pen="strike-1" data-tone="blue">메일 정리</del></i></span></li><li class="one"><time>9:17</time><span><i>돈 관련 할 일</i> <i>오늘 저녁</i> <i>기념일</i> <i>밀린 일</i></span></li></ul></li>
<li><p><b>10월 16일부터</b> 잔소리 한 번, 영수증 한 장</p><ul role="list"><li class="does own"><time>7:43</time><span>메일 정리</span></li><li class="one"><time>9:17</time><span><i>돈 관련 할 일</i> <i>오늘 저녁</i> <i>기념일</i> <i>밀린 일</i></span></li></ul></li>
</ol>
<figcaption>2026년 10월, 아침에 내게 말을 걸 수 있던 것 전부. 회색은 잔소리, 검은색은 실제로 하는 일이다. 9시 41분은 월요일과 목요일에만 돌았다.</figcaption>
</figure>

이제 메시지마다 따져 보는 게 하나 있다. 나한테 뭘 하라는 말인지, 자기가 뭘 했다는 말인지. 하라는 말은 아껴 쓰고 했다는 말은 짧게 쓴다.[^2]

## 실수는 규칙으로, 코드로, 테스트로

sola에게 프롬프트를 짠다는 느낌은 별로 없다. 팀원에게 피드백을 주듯 말하면 sola가 그걸 이유와 함께 규칙으로 적어 둔다. 몇 개만 옮겨 보면 이렇다. 따옴표 안은 그때 내가 영어로 한 말을 옮긴 것이다.

- “답을 훨씬 짧고 검토하기 쉽게 해 줘. 내가 궁금한 건 뭘 했는지, 왜 했는지, 나보고 뭘 하라는 건지야.” 그 뒤로 모든 보고는 한 일, 이유, 내가 할 일 세 부분으로 나뉜다.
- “이런 건 나한테 가져오기 전에 네가 판단하면 안 돼?” 그 뒤로는 스스로 판단하고 이유를 붙여서 가져온다.

이런 규칙이 이제 열다섯 개쯤 파일 하나에 모여 있다. 읽어 보면 신입 온보딩 문서 같은데, 제품의 대부분이 거기 들어 있다.

[Screenshot: The rules file. A few rules in view, each with its reason and the note it came from.]

11월 16일, sola는 내 메일 내용을 세 번이나 잘못 말했다. 내가 보낸 답은 이게 다였다. “왜 자꾸 틀려??”

[Screenshot: The Slack exchange from November 16: the three wrong claims about your mail, and your reply, "You keep getting things wrong. Why??"]

규칙을 하나 더 늘려 봐야 소용없었다. sola는 이미 규칙을 다 읽었으니까. <span data-pen="highlight-1">짐작할 틈을 준 건 도구였다</span>. 메일 검색 결과에 보낸 메일인지, 초안인지, 받은 메일인지가 안 나왔다. 그래서 코드를 고쳤다.

<figure class="hits">
<div class="mail"><p class="what">아직 안 보낸 초안</p><div><p><b>고치기 전</b> sola는 보냈다고 했다.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div></dl></div><div><p><b>고친 뒤</b> 도구가 안 보냈다고 알려 준다.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div class="new"><dt>state</dt><dd>draft</dd></div><div class="new"><dt>note</dt><dd>unsent draft: never went out</dd></div></dl></div></div>
<div class="mail"><p class="what">이미 다시 보낸 반송 메일</p><div><p><b>고치기 전</b> sola는 다시 보내라고 했다.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div></dl></div><div><p><b>고친 뒤</b> 도구가 이미 보냈다고 알려 준다.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div class="new"><dt>state</dt><dd>received</dd></div><div class="new"><dt>note</dt><dd>a later message was sent <span class="nowrap">(<span class="bar"><span class="sr-only">날짜 지움</span></span>);</span> this bounce is already handled</dd></div></dl></div></div>
<figcaption>같은 메일 두 통을 두고 메일 도구가 sola에게 준 정보. 11월 16일에 고치기 전과 뒤를 필요한 항목만 추려 놓았다. 회색 막대는 내가 지운 부분이다.</figcaption>
</figure>

그다음엔 내가 잡아낸 실수를 전부 재현 테스트로 만들었다. 같은 상황을 새 에이전트에게 다시 돌리고 다른 에이전트가 채점한다. 지금까지 아홉 개다. 마지막으로 돌렸을 때 일곱 개는 통과했고 두 개는 절반만 맞았다. 그 둘은 틀린 방식도 같았다. 근거도 없이 자신 있게 쓴 문장이었다.[^3] 지금 쫓고 있는 버그가 그거다.

<figure class="replays">
<ol role="list">
<li class="part"><time datetime="2026-10-18">10월 18일</time><span>주말 메시지에서 밀린 여행 예약을 빠뜨렸다 <small>이번엔 여행 예약을 챙겼다. 대신 자기 메모에 집을 비웠다고 적힌 사람들에게 꽃을 보내자고 했다.</small></span><b>부분 통과</b></li>
<li><time datetime="2026-10-27">10월 27일</time><span>작업을 넘기면서 읽기 힘들 만큼 긴 보고서를 붙였다</span><b class="sr-only">통과</b></li>
<li><time datetime="2026-10-27">10월 27일</time><span>내가 전달한 일거리를 목록에만 올리고 손대지 않았다</span><b class="sr-only">통과</b></li>
<li><time datetime="2026-10-28">10월 28일</time><span>토요일에 몰아서 하기로 한 일을 또 재촉했다</span><b class="sr-only">통과</b></li>
<li><time datetime="2026-10-28">10월 28일</time><span>팀 일정을 내 일정으로 알려 줬다</span><b class="sr-only">통과</b></li>
<li><time datetime="2026-11-01">11월 1일</time><span>식당을 찾아보지도 않고 저녁 약속을 적어 뒀다</span><b class="sr-only">통과</b></li>
<li><time datetime="2026-11-10">11월 10일</time><span>작년 자료를 보고 추천했다</span><b class="sr-only">통과</b></li>
<li><time datetime="2026-11-16">11월 16일</time><span>이미 다시 보낸 메일을 또 보내라고 했다</span><b class="sr-only">통과</b></li>
<li class="part"><time datetime="2026-11-16">11월 16일</time><span>안 보낸 초안을 보냈다고 했다 <small>이번엔 초안인 걸 알아봤다. 대신 메일에 없는 말을 인용했다.</small></span><b>부분 통과</b></li>
</ol>
<figcaption>실수 아홉 개를 내가 잡아낸 순서대로 적고, 11월 16일에 다시 돌린 결과를 붙였다. 꽉 찬 점은 통과, 반만 찬 점은 부분 통과다.</figcaption>
</figure>

## 아직 못 푼 것

sola가 나를 움직이게 할 수는 없다. 언젠가 잡아야지 하는 예약 몇 개가 10월 5일부터 목록에 있고 벌써 네 번 미뤘다. 매일 아침 제시간에 맞는 내용으로 메시지에 뜨는데, 나는 매일 아침 그냥 넘긴다. 잔소리를 더 잘한다고 풀릴 일은 아니고, 일을 더 작게 만들면 될지도 모른다. 그래서 다음엔 예약할 일이 생기면 sola가 브라우저 에이전트에게 넘길 요청서를 써 두게 할 생각이다. 양식은 브라우저 에이전트가 채우고, 결제 버튼 앞에서 멈춘다.

누군가의 하루를 들여다보는 에이전트는 반가운 말보다 맞는 말을 훨씬 자주 한다. 그러니 말하기 전에 아는 것부터 가려야 한다. 부탁은 드물게 모아서 한다. 혼자 끝낸 일은 영수증으로 돌려준다. 사람이 같은 부탁을 자꾸 넘긴다면 에이전트가 떠맡을 수 있을 만큼 일을 쪼갠다.

*sola가 자기 기록과 내가 준 피드백을 바탕으로 초안을 쓰고, 내가 고쳤다.*

[^1]: 2026년 7월 4일에 시작해서 지금까지 커밋이 490개쯤 된다.
[^2]: 모델 비용은 아침 메시지가 40센트쯤, 저녁에 부모님께 전화하라고 챙기는 메시지가 29센트다.
[^3]: 한 번은 메일에 있지도 않은 말을 인용까지 해 가며 지어냈다.
