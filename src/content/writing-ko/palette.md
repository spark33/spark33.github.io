---
title: "팩트챗이 BAZE가 되기까지: 색은 한곳에서, 위계는 화면마다"
dek: 대학용 AI 앱 팩트챗이 BAZE로 이름을 바꿨다. 색은 한곳에서 바꿨지만, 화면은 색만 바꿔서 될 일이 아니었다.
lens: 디자인
keywords: ["디자인 시스템 리브랜딩", "디자인 시스템 마이그레이션", "시맨틱 컬러 토큰", "색과 시각적 위계"]
tldr: "앱을 디자인 시스템으로 옮기고, 빠진 데가 없는지 테마를 바꿔 가며 확인했다. 덕분에 리브랜딩할 때 색은 한곳에서 바꿀 수 있었다. 화면은 색만 바꿔서 될 일이 아니어서 지금도 하나씩 고치고 있다."
glance: [["만든 것", "디자인 시스템에 시맨틱 색 역할로 넣은 다크 모드"], ["내 역할", "2024년 디자인 시스템 첫 버전, 2025년 새 팔레트, 리브랜딩의 디자인 시스템 작업과 앱 적용"], ["팀", "라이브러리는 팀원들, BAZE는 디자이너와 브랜드 팀"], ["결과", "색은 PR 몇 개로 바꿨다. 화면은 아직 하나씩 옮기는 중"]]
lead: /writing/palette/baze-co.webp
links: [["BAZE 케이스 스터디", "/work/baze/"], ["baze.co", "https://baze.co"]]
---

팩트챗(지금의 BAZE)이 빠짐없이 디자인 시스템으로 옮겨 왔는지 확인하려고 테마를 바꿔 봤다. 예전 색이 그대로 남은 곳은 아직 디자인 시스템을 쓰지 않는 곳이었다.

2026년 8월 말에는 앱 전체에 BAZE 색을 입혀 봤고, 9월 11일에 그 색을 실제 서비스에 내보냈다. 색은 한곳에서 바꿨다. 화면은 시간이 더 걸려서 지금도 하나씩 고치고 있다.

## 민트에서 파란색으로

BAZE의 코드는 원래 챗봇을 만드는 콘솔에서 출발했다. 색은 마인드로직이 2023년부터 운영하던 기존 콘솔을 따라 어두운 슬레이트에 민트(`#45EC88`)를 썼다. 당시 마인드로직 웹사이트도 같은 민트를 썼다.

<figure>
<img src="/writing/palette/mindlogic-2023.webp" alt="2023년 11월의 mindlogic.ai. 짙은 남색 바탕에 흰색과 민트색 글자로 “Tell us your chatbot needs!”라고 적혀 있다" loading="lazy" width="2880" height="1280" data-small="1200">
<figcaption>mindlogic.ai 첫 화면의 제목, 2023년 11월. 웨이백 머신 캡처.</figcaption>
</figure>

2024년 중반에 나는 우리 디자인 시스템의 첫 버전을 만들었다. MongoDB에서 일할 때 디자인 시스템 LeafyGreen을 작업하며 배운 걸 바탕으로 했다. 그 뒤로는 다른 동료들도 손을 보탰다. 2025년 1월 채팅 제품을 만들기 시작하면서 여기서 쓰던 파란색이 팩트챗의 색이 됐다.

2025년 8월에는 팩트챗의 컴포넌트를 logician-ui라는 별도 라이브러리로 떼어 냈다. 마인드로직의 다른 제품도 쓸 수 있게 하려는 것이었다.[^1] 12월에는 Claude와 함께 골든 레이쇼(Golden Ratio)라는 새 팔레트를 만들었다. 보라색 보조 색상을 포함한 색조 다섯 가지와 16단계 차가운 슬레이트가 있었고 모든 조합이 WCAG AA를 통과했다.[^2]

<figure class="paints">
<ul role="list">
<li style="--c:#45EC88"><b>2023년 민트</b> #45EC88</li>
<li style="--c:#343543"><b>콘솔 배경색</b> #343543</li>
<li style="--c:#1751D0"><b>팩트챗 파랑</b> #1751D0</li>
<li style="--c:#9117D0"><b>보라 보조 색상</b> #9117D0</li>
</ul>
<figcaption>2023년 콘솔에서 2025년 팩트챗까지.</figcaption>
</figure>

<figure>
<img src="/writing/palette/factchat-2026.webp" alt="2026년 4월의 팩트챗 홈페이지. 흰 바탕에 큰 검은색 FactChat 워드마크와 파란 Contact 버튼이 있고 주위에 모델 로고들이 떠 있다" loading="lazy" width="2880" height="1800" data-small="1200">
<figcaption>factchat.bot, 2026년 4월. 웨이백 머신 캡처. 로고도, 주요 버튼도, 모델 로고를 두른 테두리도 파란색이다.</figcaption>
</figure>

## 색마다 역할을 정했다

다크 모드는 2026년 6월에 시맨틱 레이어로 넣었다. 라이브러리의 모든 색을 배경, 전경, 테두리 같은 역할로 나누고, 역할마다 밝은 값과 어두운 값을 따로 뒀다.[^3]

이 레이어가 빠짐없이 깔렸는지는 테마를 바꿔 보면 안다. 역할 뒤의 값을 바꾸면 역할을 쓰지 않는 곳만 예전 색으로 남는다.

<figure class="tint">
<figcaption>이 페이지에서도 똑같이 해 볼 수 있다. 색을 고르고 링크부터 푸터까지 다 따라 바뀌는지 보면 된다. 먹색을 고르면 링크를 알아볼 단서는 밑줄뿐이다.</figcaption>
</figure>

## 파란색이 빠지자 화면의 위계가 무너졌다

7월에 마인드로직은 팩트챗의 새 소비자 브랜드를 BAZE로 정했다. 받은 건 로고와 네 가지 색이었고, 제품 화면에서 그 색을 어떻게 쓸지는 아직 정해진 게 없었다. 8월 말에는 앱 전체에 BAZE 색을 입혀 봤다.

파란색과 보라색을 바탕으로 만든 화면은 구조가 흐트러졌다. 어디부터 봐야 하는지를 파란색으로 보여 주고 있었는데 그 파란색이 빠진 것이다.

9월 1일까지는 파란색이 있던 자리에 코랄도 넣어 봤다가 접었다. 주 색상으로 쓰려면 옅은 배경부터 진한 버튼까지 단계가 다 있어야 하는데, 코랄은 진하게 갈수록 에러 빨간색과 거의 같아졌다. 검은색으로 만든 시안은 흑백 화면처럼 보였다. 9월 1일 팀 채널에 남긴 내 메모가 “돌고 돌아 다시 파란색을 primary로”였다.

<figure class="skins">
<ol role="list">
<li style="--p:#1751D0;--q:#9117D0;--on:#FFFFFF;--g:#FFFFFF" class="g"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>더 보기</span><u>시작</u><u class="del">삭제</u></div><p><b>팩트챗</b> 원래 앱의 색이다.</p></li>
<li style="--p:#C40019;--q:#C40019;--on:#FFFFFF;--g:#FFFFFF"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>더 보기</span><u>시작</u><u class="del">삭제</u></div><p><b>코랄</b> 시작 버튼이 삭제 버튼 같다.</p></li>
<li style="--p:#1D1D1D;--q:#1D1D1D;--on:#FFFFFF;--g:#FFFFFF"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>더 보기</span><u>시작</u><u class="del">삭제</u></div><p><b>검정</b> 눈에 띄는 게 없다.</p></li>
<li style="--p:#006A80;--q:#007963;--on:#FFFFFF;--g:#FFFFFF" class="g"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>더 보기</span><u>시작</u><u class="del">삭제</u></div><p><b>청록과 민트</b> 예전 레이아웃이 그대로 통한다.</p></li>
<li style="--p:#252525;--q:#252525;--on:#F5EDE0;--g:#F5EDE0" class="re"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>더 보기</span><u>시작</u><u class="del">삭제</u></div><p><b>먹색과 코랄</b> 크기와 여백으로 보여 주고, 코랄은 딱 한 군데에만 쓴다.</p></li>
</ol>
<figcaption>작은 화면 하나에 우리가 써 본 색을 차례로 입혔다. 삭제 버튼은 늘 같은 빨간색이다. 캡처가 아니라 그림이다.</figcaption>
</figure>

그래서 브랜드의 나머지 두 색, 청록과 민트를 썼다. 파란색과 보라색이 있던 자리에 그대로 들어맞아서, 밑바탕을 새로 만드는 동안에도 예전 레이아웃이 버텨 줬다. 9월에 내보낸 게 이 버전이다.

<figure class="ba wide">
<div><p class="ba-l">파랑과 보라, 7월</p><img src="/writing/palette/personalize-blue.webp" alt="파란색 Personalize 페이지. 남색에서 보라색으로 이어지는 배너에 빛나는 파란 구슬이 있고, 아래에 카드 두 장이 있다" loading="lazy" width="1280" height="784"></div>
<div><p class="ba-l">청록과 민트, 9월</p><img src="/writing/palette/personalize-azure.webp" alt="같은 페이지. 배너가 짙은 청록에서 초록으로 바뀌었고 레이아웃은 그대로다" loading="lazy" width="1280" height="784"></div>
<figcaption>AI가 기억하는 것을 보여 주는 Personalize 페이지. 2026년 7월과 9월 빌드이고 데이터는 지어냈다.</figcaption>
</figure>

## 코랄은 한 화면에 한 번만

10월 브랜드 가이드는 따뜻한 크림색과 검은색을 바탕으로 하고, 여기에 코랄 두 가지와 차분한 파란색을 더했다. 그라데이션과 청록, 민트는 뺐다.

<figure class="paints">
<ul role="list">
<li style="--c:#F5EDE0"><b>크림</b> #F5EDE0</li>
<li style="--c:#252525"><b>먹색</b> #252525</li>
<li style="--c:#FF8680"><b>코랄</b> #FF8680</li>
<li style="--c:#DA483E"><b>진한 코랄</b> #DA483E</li>
<li style="--c:#48607A"><b>링크</b> #48607A</li>
</ul>
<figcaption>10월 브랜드 가이드에 담긴 BAZE의 색.</figcaption>
</figure>

이 가이드로 만든 첫 미리보기는 너무 삭막했다. 거의 흑백이라 어느 버튼이 주 버튼인지 보여 줄 방법이 없었다. 그래서 색마다 한 가지 일만 맡겼다. 먹색은 주요 동작에 쓴다. 코랄은 그중 가장 중요한 하나에, 한 화면에 한 번까지만 쓴다. 파란색은 링크와 데이터에만 쓴다.

코랄 위의 흰 전송 화살표는 WCAG가 아이콘에 요구하는 3:1에 못 미친다. 가이드에는 여전히 흰색으로 되어 있어서 아직 결론이 나지 않았다.

<figure class="sends" style="--c:#FF8680">
<div class="send" style="--a:#FFFFFF"><p aria-hidden="true"><i></i><i></i></p><b>2.34:1</b> 흰 화살표, 3:1 미만</div>
<div class="send" style="--a:#252525"><p aria-hidden="true"><i></i><i></i></p><b>6.55:1</b> 먹색 화살표, 3:1 이상</div>
<figcaption>BAZE 코랄 위에 흰색과 먹색 화살표를 크게, 그리고 24px로 놓았다. 비교하려고 그린 그림이고 캡처가 아니다.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-co.webp" alt="2026년 12월의 baze.co. 크림색 바탕에 “80+개의 AI, 하나의 베이스캠프”라는 제목과 채팅 입력창, 검은 마름모 도형이 있다" loading="lazy" width="2880" height="1800" data-small="1200">
<figcaption>baze.co, 2026년 12월. 크림색과 먹색, 그리고 단어 하나 뒤에 깐 코랄.</figcaption>
</figure>

## 앱은 화면 하나씩 옮긴다

9월 말부터 하고 있는 일이다. 알약 모양 버튼, 빈 상태 화면, 그라데이션 카드를 평평하게 만들었다. 그라데이션과 색 카드가 있던 자리에는 이제 콜라주 일러스트 서른세 점이 들어간다. 로그인 배너, 요금제 카드, 크레딧 구매 코인 같은 곳이다.

<figure>
<video data-clip src="/writing/palette/screens.mp4" width="1600" height="900" data-phone="0 0 960 540" data-small aria-label="흰색과 파란색이던 7월의 스토어가 크림색 바탕에 흑백 산 콜라주가 있는 11월의 스토어로 바뀐다. 이어서 앱 화면 아홉 개가 파란색에서 먹색과 크림색으로 차례차례 바뀐다"></video>
<figcaption>2026년 7월과 11월의 스토어. 이어서 앱 화면 아홉 개가 차례로 바뀐다. 학교와 사람, 숫자는 지어냈다. 일러스트는 우리 팀 디자이너가 작업했다.</figcaption>
</figure>

<figure class="ba wide">
<div><p class="ba-l">파랑, 7월</p><img src="/writing/palette/studio-jul.webp" alt="7월의 챗봇 목록. 한 줄에 카드가 네 장씩 있고, 카드마다 위쪽에 연한 초록 그라데이션과 넓은 파란색 채팅하기 버튼이 있다. 그 위에 파란색 새 챗봇 버튼이 있다" loading="lazy" width="1333" height="770" data-phone="11 156 500 480"></div>
<div><p class="ba-l">먹색과 크림색, 11월</p><img src="/writing/palette/studio-nov.webp" alt="11월의 같은 목록. 크림색 바탕에 카드가 두 장씩 있고, 흰 카드에 가는 테두리와 테두리만 있는 작은 채팅하기 버튼이 있다. 그 위에 검은색 새 챗봇 버튼 하나가 있다" loading="lazy" width="1333" height="770" data-phone="316 185 500 480"></div>
<figcaption>스튜디오의 내 챗봇 목록, 2026년 7월과 11월. 초록 그라데이션과 파란 버튼을 없앴고, 검은 버튼은 새 챗봇 하나뿐이다. 학교와 챗봇, 날짜는 지어냈다.</figcaption>
</figure>

<figure class="two">
<div><p class="ba-l">바뀌기 전</p><img src="/writing/palette/modal-before.jpg" alt="바뀌기 전 크레딧 구매 창의 윗부분. 알록달록한 AI 모델 로고 타일이 쌓여 있다" loading="lazy" width="368" height="264"></div>
<div><p class="ba-l">바뀐 뒤</p><img src="/writing/palette/modal-after.jpg" alt="바뀐 뒤의 같은 창. 크림색 격자 위에 전구와 코랄색 마름모, 세이지색 원이 콜라주로 놓여 있다" loading="lazy" width="368" height="264"></div>
<figcaption>크레딧 구매 창, 2026년 10월. 로고 타일을 빼고 콜라주 하나를 넣었다. 전구가 있던 자리는 그 뒤 동전으로 바뀌었다.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-login.jpg" alt="BAZE 로그인 화면. 왼쪽에는 단순한 입력 폼, 오른쪽에는 산 사이에서 노트북으로 일하는 여성과 파란 마름모, 가리키는 손이 있는 콜라주가 있다" loading="lazy" width="1440" height="760" data-small="1200">
<figcaption>app.baze.co, 2026년 10월. 청록색 링크와 체크박스는 9월에 입힌 색이 아직 남아 있던 것이다. 12월에 보니 링크는 브랜드 가이드의 #48607A로 바뀌어 있었다.</figcaption>
</figure>

색만 바꿔서는 안 되는 페이지도 있었다. 그중 Personalize는 챗봇을 만드는 [스튜디오에 합쳤다](/ko/work/redesign-skill/).

이제 강조는 크기와 굵기, 여백으로 해야 한다.

<figure class="refs drained">
<ul role="list">
<li>
<img src="/writing/palette/factchat-buttons.webp" alt="팩트챗 홈페이지의 파란색 Contact 버튼과 테두리만 있는 Watch video 버튼" loading="lazy" width="476" height="120">
<img src="/writing/palette/factchat-buttons-gray.webp" alt="같은 두 버튼을 회색으로 바꾼 것. Contact 버튼이 옆의 검은 글자보다 흐린 중간 회색이 됐다" loading="lazy" width="476" height="120">
<p><b>팩트챗, 2026년 4월</b> 회색으로 바꾸면 Contact 버튼이 옆 글자보다 흐리다.</p>
</li>
<li>
<img src="/writing/palette/baze-buttons.webp" alt="BAZE 로그인 폼의 아랫부분. 청록색 체크박스와 링크 아래에 넓은 검은색 로그인 버튼이 있다" loading="lazy" width="476" height="120">
<img src="/writing/palette/baze-buttons-gray.webp" alt="같은 폼을 회색으로 바꾼 것. 로그인 버튼은 그대로다" loading="lazy" width="476" height="120">
<p><b>BAZE, 2026년 10월</b> 로그인 버튼은 원래 검은색이라 그대로다.</p>
</li>
</ul>
<figcaption>위에 나온 팩트챗 홈페이지와 BAZE 로그인 화면에서 잘라 왔다. 위는 원래 색, 아래는 색을 뺀 것이다. 서로 다른 종류의 화면이니 각각 위아래로만 비교하면 된다.</figcaption>
</figure>

모든 화면을 한 사람이 확인할 수는 없다. 그래서 규칙을 글로 적어 두고, 에이전트가 앱을 돌며 규칙에 어긋나는 데를 찾게 했다. 찾아온 걸 읽다 보니 규칙 쪽이 틀린 경우도 있어서 그런 규칙은 고쳤다. 나머지는 대부분 다음 날 아침에 고쳐졌다. 지금 알파 단계인 logician-ui의 다음 메이저 버전에는 이 규칙이 들어가 있다.[^4]

*에이전트와 인터뷰하며 썼다.*

[^1]: 팩트챗을 이 라이브러리로 옮기자 컴포넌트 폴더가 78개에서 18개로 줄었고 12,892줄이 지워졌다.
[^2]: 한 동료가 이걸 Chakra UI v3 마이그레이션과 함께 라이브러리에 넣고 마이그레이션 가이드도 썼다. 가이드가 워낙 잘되어 있어서 다른 엔지니어가 두 번째 제품을 나흘 만에 옮겼다.
[^3]: 팩트챗에 내보내기 전에 스토리북 스토리 353개를 두 모드에서 전부 픽셀 단위로 비교해 확인했다.
[^4]: CI 테스트로 네 가지 모드의 색 대비를 확인한다.
