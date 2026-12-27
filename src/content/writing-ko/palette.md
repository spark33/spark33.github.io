---
title: "팩트챗이 베이즈가 되기까지: 색은 한곳에서, 위계는 화면마다"
dek: 민트색 콘솔에서 베이즈의 잉크와 코랄까지, 팩트챗 디자인 시스템의 2년. 그리고 끝내 어떤 고객도 쓰지 않은 테마 기능 이야기.
lens: 디자인
keywords: ["디자인 시스템 리브랜딩", "테넌트별 테마", "시맨틱 컬러 토큰", "색과 시각적 위계"]
tldr: "다크 모드와 고객사별 색상을 넣으려고 팩트챗을 단단히 다져 놨다. 고객사에 색상 기능을 주지 않기로 하자 과한 일처럼 보였다. 그런데 바로 그 작업 덕분에 브랜드 전체를 베이즈로 한곳에서 바꿀 수 있었다. 바뀌지 않은 건 위계였다. 그동안 위계를 잡는 일을 색이 대신하고 있었다."
glance: [["만든 것", "시맨틱 색 역할로 만든 다크 모드, 그 위에 고객별 테마"], ["내 역할", "2024년 첫 시스템을 거의 혼자 만들고, 테마를 출시하고, 앱을 베이즈로 바꿨다"], ["팀", "라이브러리는 팀원들, 베이즈는 디자이너와 브랜드 팀"], ["결과", "리브랜딩은 재작성 없이 PR 몇 개로 끝났다. 위계는 아직 고치는 중"]]
figure: ["이틀", "베이즈 색을 처음 입혀 본 날부터 앱 전체의 기본값으로 바꾸기까지"]
lead: /writing/palette/baze-co.webp
links: [["베이즈 케이스 스터디", "/work/baze/"], ["baze.co", "https://baze.co"]]
---

출시되지 않을지도 모르는 기능을 위해 디자인 시스템은 어디까지 만들어 둬야 할까? 팩트챗이 좋은 사례다. 고객사 누구도 쓰지 않은 기능이 그래도 제값을 했다. 6월에 우리는 대학마다 팩트챗을 자기 학교 색으로 바꿀 수 있는 기능을 만들었다. 9월에 내가 이 기능을 내보낼 때 결국 고객사에는 색상 변경을 열지 않기로 했다.

그때 이 기능은 이미 제 몫을 다한 뒤였다. 바로 전 주에 이걸로 제품 전체의 브랜드를 바꿨다. 바꾸지 못한 건 위계였다.

## 2026년 무렵에는 파란색 하나가 거의 모든 걸 떠맡았다

베이즈가 된 코드베이스는 챗봇을 만드는 콘솔로 출발했고 색도 마인드로직이 2023년부터 운영하던 콘솔에서 물려받았다. 어두운 슬레이트 위의 민트, `#45EC88`이다. 당시 마인드로직 웹사이트도 같은 민트를 썼다.

<figure>
<img src="/writing/palette/mindlogic-2023.webp" alt="2023년 11월의 mindlogic.ai. 짙은 남색 바탕에 흰색과 민트색 글자로 “Tell us your chatbot needs!”라고 적혀 있다" loading="lazy" width="2880" height="1280" data-small="1200">
<figcaption>mindlogic.ai 첫 화면의 제목, 2023년 11월. 웨이백 머신 캡처.</figcaption>
</figure>

민트는 오래가지 않았다. 2024년 중반에 나는 콘솔의 컴포넌트를 MongoDB의 LeafyGreen처럼 다시 정리했다. 예전에 내가 직접 작업했던 시스템이다. 첫 버전은 거의 혼자 만들었고 다른 동료들이 그 뒤에 손을 보탰다. 2025년 1월 채팅 제품이 들어오면서 이 시스템의 파란색이 팩트챗의 색이 됐다.

[Screenshot: The console after the 2024 reorganization: the 15-step gray, the blue ramp on #1751D0, Pretendard. A Storybook page or a product screen from then.]

2025년 8월에는 팩트챗의 컴포넌트를 logician-ui라는 별도 라이브러리로 떼어 냈다. 마인드로직의 다른 제품도 쓸 수 있게 하려는 것이었다.[^1] 12월에는 Claude와 함께 새 팔레트를 만들었다. 골든 레이쇼(Golden Ratio) 팔레트다. 보라색 보조 색상을 포함한 색조 다섯 가지와 16단계 차가운 슬레이트가 있었고 모든 조합이 WCAG AA를 통과했다.[^2] 4월 회고에서 팀은 이제야 팩트챗이 일관돼 보인다고 했다.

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
<figcaption>factchat.bot, 2026년 4월. 웨이백 머신 캡처. 거의 모든 걸 파란색이 떠맡는다.</figcaption>
</figure>

## 모든 색이 지나가는 레이어 하나

다크 모드는 2026년 6월에 들어왔다. 시맨틱 레이어로 넣었다. 라이브러리의 모든 색이 배경, 전경, 테두리 같은 역할이 됐고 역할마다 밝은 값과 어두운 값이 따로 생겼다.[^3]

[Screenshot: One color as a role, in Storybook: a single token (a background, say) with its light value and its dark value, and a component reading it in both modes.]

고객사별 색상이 바로 뒤를 이었다. 6월 회고에서 대학마다 자기 학교다워 보여야 한다는 제안이 나왔다. 실제로 나간 버전은 페이지가 그려지기 전에 서버에서 파란색 단계 전체를 다시 칠한다. 그래서 주 색상을 쓰는 컴포넌트가 한꺼번에 바뀌고 파란색이 잠깐 비치는 일도 없다.

<figure class="tint">
<figcaption>이 페이지의 파란색도 한곳에서 정한다. 색을 고르면 메뉴부터 푸터까지 전부 따라 바뀐다. 잉크를 고르면 링크를 알아볼 단서는 밑줄뿐이다.</figcaption>
</figure>

결국 아무도 쓰지 않은 기능치고는 장치가 많다. 흔히 나오는 반론은 YAGNI(‘그거 필요 없을걸’)다. 이 원칙을 대표적으로 설명한 마틴 파울러도 나와 같은 자리에 선을 긋는다. “YAGNI는 짐작으로 만든 기능을 위해 소프트웨어에 넣은 능력에만 해당하고 소프트웨어를 고치기 쉽게 만드는 노력에는 해당하지 않는다.” 고객사 색상은 짐작으로 넣은 능력 쪽이었다. 아무것도 깨뜨리지 않고 한곳에서 모든 색을 바꿀 수 있게 만든 건 고치기 쉽게 만드는 노력 쪽이었다. 마이클 페더스는 이런 곳을 이음매(seam)라고 부른다. “그 자리를 고치지 않고도 프로그램의 동작을 바꿀 수 있는 곳.” 그 이음매는 두 달도 안 돼 쓸 일이 생겼다.

## 파란색이 빠지자 화면이 위계를 잃었다

7월에 마인드로직은 팩트챗의 새 소비자 브랜드를 베이즈로 정했다. 8월 29일에는 고객사에 끝내 열리지 않은 바로 그 장치로 베이즈를 테넌트 스킨처럼 입혀 봤다. 이틀 뒤에는 앱 전체의 기본값으로 바꿨다. 팔레트는 한곳에서 바뀌었다.

그러자 화면이 무너졌다. 예전의 파랑-보라 단계 위에 지은 화면들이 구조를 잃었다. 그동안 <span data-pen="highlight-1">위계를 잡는 일을 색이 대신하고 있었다</span>. 화면이 “여기부터 보세요”라고 말하는 방법이 파란색이었다. 그중 일부는 내 탓이다. 보라색 보조 색상은 내가 만든 골든 레이쇼 팔레트에서 나왔다. 이음매 덕분에 색이 단번에 바뀐 만큼 진짜 비용도 며칠 만에 드러났다.

[Screenshot: The same app screen before and after the swap at the end of August: the blue-to-violet version beside the Baze skin, where the structure is gone.]

파란색 없이 무엇이 “여기부터 보세요”라고 말해 줄까? 9월 1일에는 코랄을 주 색상으로 써 보고 그날 바로 접었다. 에러 빨간색과 너무 겹쳤다. 그날 팀 채널에 남긴 내 메모가 “돌고 돌아 다시 파란색을 primary로”였다. 주 색상을 아예 뺀 시안은 흑백처럼 보였다.

[Screenshot: The September 1 tries side by side: coral as the primary color, and the mock with no primary color at all.]

10월 브랜드 가이드가 이걸 정리했는데 9월에 우리가 간 것보다 더 나갔다. 따뜻한 크림색과 검은색만 쓰고 앱 화면에는 청록도 민트도 그라데이션도 쓰지 않는다. 코랄은 두 단계이고 링크는 차분한 파란색이다.

<figure class="paints">
<ul role="list">
<li style="--c:#F5EDE0"><b>크림</b> #F5EDE0</li>
<li style="--c:#252525"><b>잉크</b> #252525</li>
<li style="--c:#FF8680"><b>코랄</b> #FF8680</li>
<li style="--c:#DA483E"><b>진한 코랄</b> #DA483E</li>
<li style="--c:#48607A"><b>링크</b> #48607A</li>
</ul>
<figcaption>10월 브랜드 가이드에 담긴 베이즈의 색.</figcaption>
</figure>

코랄 위의 흰 전송 화살표는 WCAG가 아이콘에 요구하는 3:1에 못 미친다. 가이드는 흰색을 쓰라고 하지만 이 문제는 아직 결론이 나지 않았다.

<figure class="sends" style="--c:#FF8680">
<div class="send" style="--a:#FFFFFF"><p aria-hidden="true"><i></i><i></i></p><b>2.34:1</b> 흰 화살표, 3:1 미만</div>
<div class="send" style="--a:#252525"><p aria-hidden="true"><i></i><i></i></p><b>6.55:1</b> 잉크 화살표, 3:1 이상</div>
<figcaption>베이즈 코랄 위에 흰색과 잉크색 화살표를 크게, 그리고 24px로 놓았다. 비교하려고 그린 그림이고 캡처가 아니다.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-co.webp" alt="2026년 12월의 baze.co. 크림색 바탕에 “80+개의 AI, 하나의 베이스캠프”라는 제목과 채팅 입력창, 검은 마름모 도형이 있다" loading="lazy" width="2880" height="1800" data-small="1200">
<figcaption>baze.co, 2026년 12월. 크림과 잉크, 그리고 단어 하나 뒤에 깐 코랄.</figcaption>
</figure>

9월 말부터 앱을 화면 하나씩 옮기고 있다. 알약 모양 버튼, 빈 상태 화면, 그라데이션 카드를 평평하게 만들었다. 그라데이션과 색 카드가 있던 자리는 콜라주 일러스트 서른세 점이 채운다. 로그인 배너, 요금제 카드, 크레딧 구매 코인 같은 것들이다. 강조는 이제 크기와 굵기, 여백으로 해야 한다.

<figure class="two">
<div><p class="ba-l">바뀌기 전</p><img src="/writing/palette/modal-before.jpg" alt="바뀌기 전 크레딧 구매 창의 윗부분. 알록달록한 AI 모델 로고 타일이 쌓여 있다" loading="lazy" width="368" height="264"></div>
<div><p class="ba-l">바뀐 뒤</p><img src="/writing/palette/modal-after.jpg" alt="바뀐 뒤의 같은 창. 크림색 격자 위에 전구와 코랄색 마름모, 세이지색 원이 콜라주로 놓여 있다" loading="lazy" width="368" height="264"></div>
<figcaption>크레딧 구매 창, 2026년 10월. 로고 타일을 빼고 콜라주 하나를 넣었다.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-login.jpg" alt="베이즈 로그인 화면. 왼쪽에는 단순한 입력 폼, 오른쪽에는 산 사이에서 노트북으로 일하는 여성과 파란 마름모, 가리키는 손이 있는 콜라주가 있다" loading="lazy" width="1440" height="760" data-small="1200">
<figcaption>app.baze.co, 2026년 10월. 분위기는 콜라주가 맡고 폼은 단순하게 둔다. 청록색 링크와 체크박스는 아직 남아 있던 9월 토큰이다. 12월에 보니 링크는 브랜드 가이드의 #48607A로 바뀌어 있었다.</figcaption>
</figure>

logician-ui의 다음 메이저 버전은 지금 알파 단계다. 여기서는 베이즈의 팔레트가 시스템 전체의 기반이 된다. 따뜻한 검은색, 모래색이 도는 갈색, 주요 동작에 쓰는 코랄, 그리고 시스템 색조 열두 가지다.[^4] 첫 미리보기는 너무 삭막했다. 거의 흑백이라 어느 버튼이 주 버튼인지 보여 줄 방법이 없었다. 그래서 라이브러리에 코랄 강조 버튼이 생겼고 파란색에는 링크와 데이터라는 일 하나만 남았다. 테마 시스템의 고객은 지금까지 딱 하나였다. 우리였다.

## 더 일찍 했어야 할 것

색을 빼고 보라. 주 색상을 회색으로 바꾸고 가장 많이 쓰는 화면 열 개를 열어 본다. 위계를 잃는 화면이 있다면 크기와 굵기와 여백이 해야 할 일을 색이 하고 있는 것이다. 2025년에 흑백으로 한 번만 훑어봤어도 거저 알 수 있었다. 화면들이 기대게 된 보라색을 내가 시스템에 넣기 전이었으니까.

<figure class="refs drained">
<ul role="list">
<li>
<img src="/writing/palette/factchat-buttons.webp" alt="팩트챗 홈페이지의 파란색 Contact 버튼과 테두리만 있는 Watch video 버튼" loading="lazy" width="476" height="120">
<img src="/writing/palette/factchat-buttons-gray.webp" alt="같은 두 버튼을 회색으로 바꾼 것. Contact 버튼이 옆의 검은 글자보다 흐린 중간 회색이 됐다" loading="lazy" width="476" height="120">
<p><b>팩트챗, 2026년 4월</b> 회색으로 바꾸면 Contact 버튼이 옆 글자보다 흐리다.</p>
</li>
<li>
<img src="/writing/palette/baze-buttons.webp" alt="베이즈 로그인 폼의 아랫부분. 청록색 체크박스와 링크 아래에 넓은 검은색 로그인 버튼이 있다" loading="lazy" width="476" height="120">
<img src="/writing/palette/baze-buttons-gray.webp" alt="같은 폼을 회색으로 바꾼 것. 로그인 버튼은 그대로다" loading="lazy" width="476" height="120">
<p><b>베이즈, 2026년 10월</b> 로그인 버튼은 원래 검은색이라 그대로다.</p>
</li>
</ul>
<figcaption>위에 나온 팩트챗 홈페이지와 베이즈 로그인 화면에서 잘라 왔다. 위는 원래 색, 아래는 색을 뺀 것이다. 서로 다른 종류의 화면이니 각각 위아래로만 비교하면 된다.</figcaption>
</figure>

그리고 기능이 미심쩍어도 이음매는 만들어 둔다. 모든 색을 레이어 하나로 모아 둔 덕분에 색을 바꾸는 일은 재작성이 아니라 PR 몇 개로 끝났다. 짐작으로 만든 기능은 아무도 안 쓸 수 있다. 제품을 고치기 쉽게 해 두는 일은 계획에 없던 변화가 올 때 쓸모가 생긴다. 예전 값들이 무엇을 떠받치고 있었는지도 그때 드러난다.

[Sean: 감사 인사. 첫 버전 이후 손을 보탠 동료들(재원, 남경. 이름을 밝혀도 괜찮은지 확인하고, logician-ui 도입·Chakra v3 마이그레이션·마이그레이션 가이드를 누가 맡았는지 적기), 빌드와 릴리스 파이프라인을 맡은 엔지니어들, 브랜드 팀. 넣어도 되는 사실 하나: Claude Sonnet 4 세대 이후 디자인 시스템 커밋은 아마 전부 Claude Code로 썼다.]

[^1]: 팩트챗을 이 라이브러리로 옮기자 컴포넌트 폴더가 78개에서 18개로 줄었고 12,892줄이 지워졌다.
[^2]: 한 동료가 이걸 Chakra UI v3 마이그레이션과 함께 라이브러리에 넣고 마이그레이션 가이드도 썼다. 가이드가 워낙 잘되어 있어서 다른 엔지니어가 두 번째 제품을 나흘 만에 옮겼다.
[^3]: 팩트챗에 내보내기 전에 스토리북 스토리 353개를 두 모드에서 전부 픽셀 단위로 비교해 확인했다.
[^4]: CI 테스트가 네 가지 모드에서 색 조합 72쌍의 대비를 확인한다.
