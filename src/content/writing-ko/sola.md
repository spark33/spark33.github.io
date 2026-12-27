---
title: 아침에 한 번만 알리는 AI 비서 만들기
dek: sola는 내 메일과 캘린더를 살피고 공동 생활비를 정리하는 슬랙 봇이다. 내가 만들었고, 틀린 걸 짚어 주면 규칙으로 적어 둔다.
lens: 만들기
keywords: ["AI 비서", "슬랙 개인 AI 에이전트", "아침 한 번 알림", "AI 에이전트 알림 설계"]
tldr: "sola는 내 메일과 캘린더, 공동 생활비를 맡기려고 만든 슬랙 봇이다. 알림은 아침에 한 번만 보낸다. 내가 틀린 걸 짚어 주면 규칙으로 적어 두고, 예전에 한 실수 아홉 개는 다시 돌려 확인했다."
glance: [["만든 것", "메일, 캘린더, 공동 생활비를 맡는 Claude Code 기반 슬랙 비서"], ["내 역할", "내가 만들었고, 코드는 에이전트가 썼다"], ["검증", "지난 실수 9개를 11월 16일에 재현: 통과 7, 부분 통과 2"], ["비용", "아침 메시지 하나에 약 40센트"]]
figure: ["4 → 1", "많으면 네 번 오던 아침 잔소리, 2026년\u00a010월\u00a013일부터 한 번"]
---

sola는 Claude Code로 돌아가고 대화는 슬랙에서 한다. 내 캘린더와 지메일을 읽고, 메일은 초안만 쓸 뿐 보내지는 않는다. 공동 생활비 시트를 정리하고, 기억은 마크다운 파일로 git 저장소에 남긴다.[^1]

## 아침 알림을 한 번으로 줄였다

아침마다 메시지가 여러 개씩 따로 왔고, 나는 sola에게 그만하라고 두 번 말했다. 10월 13일부터는 규칙이 생겼다. 잔소리는 아침에 한 번만 한다.

sola는 매일 아침 9시 17분에 메시지를 딱 하나 보낸다. 채울 내용이 없는 줄은 아예 안 나온다. 새로운 종류의 알림이 생기면 메시지를 따로 만들지 않고 이 메시지에 한 줄을 더한다.[^2]

처음에는 이 규칙 때문에 메일 정리가 멈췄다. sola가 전부 아침 메시지 하나로 합치면서 메일함 정리 루틴까지 없앴는데, 그 루틴은 잔소리가 아니라 메일을 보관하고 라벨을 붙이는 일을 하고 있었다. 사흘 동안 메일이 하나도 정리되지 않았는데 sola는 아무 말이 없었다.

10월 16일부터 메일 정리는 다시 7시 43분에 따로 돌았고, 뭘 정리했는지도 메시지로 따로 왔다. 12월에는 그것도 9시 17분 메시지에 넣어 달라고 했다.

<figure class="mornings">
<ol role="list">
<li><p><b>10월 13일 전</b> 많으면 다섯 번</p><ul role="list" class="was"><li class="does"><time>8:47</time><span>메일 정리</span></li><li><time>9:11</time><span>돈 관련 할 일</span></li><li><time>9:17</time><span>오늘 저녁</span></li><li><time>9:23</time><span>기념일</span></li><li><time>9:41</time><span>밀린 일</span></li></ul></li>
<li><p><b>10월 13일부터</b> 한 번</p><ul role="list"><li class="gone"><em>사흘 동안 멈춤</em><time>8:47</time><span><i><del data-pen="strike-1" data-tone="blue">메일 정리</del></i></span></li><li class="one"><time>9:17</time><span><i>돈 관련 할 일</i> <i>오늘 저녁</i> <i>기념일</i> <i>밀린 일</i></span></li></ul></li>
<li><p><b>10월 16일부터</b> 잔소리 한 번, 메일 정리 보고 한 번</p><ul role="list"><li class="does own"><time>7:43</time><span>메일 정리</span></li><li class="one"><time>9:17</time><span><i>돈 관련 할 일</i> <i>오늘 저녁</i> <i>기념일</i> <i>밀린 일</i></span></li></ul></li>
</ol>
<figcaption>2026년 10월, 아침에 내게 말을 걸 수 있던 것 전부. 회색은 잔소리, 검은색은 실제로 하는 일이다. 9시 41분은 월요일과 목요일에만 돌았다.</figcaption>
</figure>

## sola가 틀렸을 때

나는 sola를 <span data-pen="highlight-1">가르쳐 가며 같이 일하는 팀원</span>처럼 대한다. 틀린 걸 짚어 주면 sola가 이유와 함께 규칙으로 적어 둔다. 두 개만 옮겨 보면 이렇다. 따옴표 안은 그때 내가 영어로 한 말을 옮긴 것이다.

- “답을 훨씬 짧고 검토하기 쉽게 해 줘. 내가 궁금한 건 뭘 했는지, 왜 했는지, 나보고 뭘 하라는 건지야.” 그 뒤로 모든 보고는 한 일, 이유, 내가 할 일 세 부분으로 나뉜다.
- “이런 건 나한테 가져오기 전에 네가 판단하면 안 돼?” 그 뒤로는 스스로 판단하고 이유를 붙여서 가져온다.

이런 규칙이 이제 서른 개쯤 파일 하나에 모여 있다.

[Screenshot: The rules file. A few rules in view, each with its reason and the note it came from.]

11월 16일, sola는 내 메일 내용을 세 번이나 잘못 말했다. 나는 이렇게 답했다. “왜 자꾸 틀려??”

[Screenshot: The Slack exchange from November 16: the three wrong claims about your mail, and your reply, "You keep getting things wrong. Why??"]

sola는 메일을 보냈다고 말하기 전에 먼저 확인한다는 규칙을 적었다. 그런데 메일 검색 결과에 보낸 메일인지, 초안인지, 받은 메일인지가 안 나왔다. 그래서 코드도 고쳤다.

<figure class="hits">
<div class="mail"><p class="what">아직 안 보낸 초안</p><div><p><b>고치기 전</b> sola는 보냈다고 했다.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div></dl></div><div><p><b>고친 뒤</b> 도구가 안 보냈다고 알려 준다.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div class="new"><dt>state</dt><dd>draft</dd></div><div class="new"><dt>note</dt><dd>unsent draft: never went out</dd></div></dl></div></div>
<div class="mail"><p class="what">이미 다시 보낸 반송 메일</p><div><p><b>고치기 전</b> sola는 다시 보내라고 했다.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div></dl></div><div><p><b>고친 뒤</b> 도구가 이미 보냈다고 알려 준다.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">지움</span></span></dd></div><div class="new"><dt>state</dt><dd>received</dd></div><div class="new"><dt>note</dt><dd>a later message was sent <span class="nowrap">(<span class="bar"><span class="sr-only">날짜 지움</span></span>);</span> this bounce is already handled</dd></div></dl></div></div>
<figcaption>같은 메일 두 통을 두고 메일 도구가 sola에게 준 정보. 11월 16일에 고치기 전과 뒤를 필요한 항목만 추려 놓았다. 회색 막대는 내가 지운 부분이다.</figcaption>
</figure>

그다음엔 sola가 내가 잡아낸 실수 아홉 개를 재현 테스트로 만들었다. 새 에이전트에게 같은 상황을 다시 주고 다른 에이전트가 채점한다. 11월 16일에 돌렸을 때 일곱 개는 통과했고 두 개는 절반만 맞았다. 둘 다 예전 실수는 하지 않았지만 다른 데서 틀렸다.[^3]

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

할 일 목록에는 예약해야 할 것들이 있는데 자꾸 뒤로 미룬다. sola는 직접 예약하거나 결제할 수 없다. 그래서 예약은 다른 에이전트에게 맡겨 달라고 해 뒀다. sola가 요청서를 써 주면 브라우저 에이전트가 양식을 채우고 결제 버튼 앞에서 멈추게 할 계획이다.

*sola가 자기 기록과 내가 준 피드백을 바탕으로 초안을 썼다.*

[^1]: 2026년 7월 4일에 시작했다.
[^2]: 모델 비용은 아침 메시지가 40센트쯤이다. 일주일에 몇 번 저녁에 오는 짧은 알림은 29센트다.
[^3]: 둘 중 하나는 메일에 없는 말을 인용했다.
