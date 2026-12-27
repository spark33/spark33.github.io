---
title: "데이터 모델에서 유스케이스 찾기: 스포티파이를 예로"
dek: 사용자 스토리를 쓰기 전에 제품의 명사와 그 사이의 선부터 그린다. 그리고 명사 하나, 선 하나마다 다섯 가지를 묻는다. 사람들이 아끼는 기능은 대개 선 위에서 나온다.
lens: 디자인
keywords: ["엔지니어링 사고로 디자인하기", "ERD에서 유스케이스 찾기", "데이터 모델에서 시작하는 프로덕트 디자인", "프로덕트 디자인을 위한 CRUD", "객체 지향 UX"]
tldr: "제품의 엔티티와 그 사이의 관계를 그리고 하나하나에 생성·목록 조회·상세 조회·수정·삭제를 물어본다. 거의 모든 기능이 어느 칸엔가 들어간다. 사랑받는 기능은 대부분 관계 쪽에 있고 다음에 만들 기능은 빈칸에 있다."
glance: [["방법", "CRRUD: 조회를 목록과 상세로 나눈 CRUD를 상자와 선마다 묻는다"], ["시험해 본 곳", "스포티파이, 기능 하나하나"], ["써 본 곳", "지금 만들고 있는 AI 앱 빌더 (세부는 바꿨다)"], ["결과", "대기 화면이 툴 로그 대신 사용자의 요청을 체크리스트로 보여 준다"]]
figure: ["16/20", "표에 그대로 들어맞은 스포티파이 기능"]
---

사람들이 아끼는 기능은 어디서 나올까? 12월 초가 되면 수백만 명이 데이터베이스 쿼리 결과를 캡처해서 올린다. 스포티파이 랩드(Wrapped)는 1년 치 재생 기록을 곡과 아티스트별로 묶어 횟수순으로 정렬한 것이다. 엔티티 하나를 한 번 조회한 결과인데 스포티파이가 1년 내내 하는 마케팅 중에 제일 잘 먹힌다.

<figure>
<img src="/writing/data-model/wrapped.webp" alt="2026년 스포티파이 랩드의 휴대폰 화면 다섯 개. 저마다 1월 1일부터 11월 15일까지의 순위 목록이고 재생 횟수 칸이 있다. 곡은 배드 버니의 EoO 74회, ADÉLA의 Ain’t in LA 73회, 영 마이애미의 Spend Dat 65회 순이다. 나머지는 플레이리스트, 앨범, 팟캐스트, 아티스트다" loading="lazy" width="1458" height="633" data-phone="24 281 287 328">
<figcaption>2026년 랩드 순위 뒤에 있는 숫자들(Listening Receipts). 곡과 플레이리스트는 재생 횟수순이고 나머지 셋은 저마다 다른 기준으로 순위를 매긴다. <a href="https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/">2026년 12월, 스포티파이의 설명 글에서.</a></figcaption>
</figure>

내 유스케이스도 대부분 같은 데서 나온다. 사용자 스토리를 쓰기 전에 제품의 명사들과 그 사이를 잇는 선부터 그린다. 상자 하나, 선 하나마다 이걸로 사람이 뭘 할 수 있는지 묻는다. 시험해 보기엔 스포티파이가 좋다. 누구나 아는 앱이고 랩드처럼 이미 나온 기능에 그림을 대 보면 맞는지 바로 보인다.

## 상자와 선마다 묻는 다섯 가지

이 그림에는 컬럼도 타입도 외래 키도 없다. 엔티티는 제품이 다루는 것이고 이름은 사람들이 부르는 말 그대로 쓴다. 곡, 플레이리스트, 사람. 관계는 두 엔티티 사이의 선이고 선 위에는 그게 무슨 관계인지 적는다. 좋아한다, 팔로우한다, 편집한다.

엔지니어 눈에는 엔지니어링을 일부러 덜어 낸 ER 다이어그램으로 보일 거다. 컬럼과 키가 붙는 순간 그림은 저장 방식을 설명하게 되는데, 나는 제품을 설명하는 그림이 필요하다. 디자이너라면 [객체 지향 UX(OOUX)](https://alistapart.com/article/ooux-a-foundation-for-interaction-design/)가 떠오를 수도 있다.[^1] 다른 점도 있다. 나는 동사를 관계 자체에 붙인다. 아래 스포티파이 표에서 흥미로운 기능이 나오는 곳이 거기다.

엔티티와 관계마다 CRRUD를 묻는다. 생성, 목록 조회, 상세 조회, 수정, 삭제.

[Screenshot: CRRUD on one box. Five real Spotify screens for Playlist in a row, labeled: New playlist (Create), Your Library (Read list), a playlist page (Read details), rename and reorder (Update), delete (Delete).]

CRRUD는 CRUD에서 조회를 둘로 쪼갠 것이다. 이렇게 나누는 방식은 내가 직접 생각해 냈다.[^2] 목록은 “어떤 것들이 있지?”에 답하고 상세 페이지는 “이건 어떤 거지?”에 답한다. 화면에서는 서로 다른 페이지이고 기능도 다른 경우가 많다. 엔지니어들은 이미 이렇게 나눠 쓴다. Rails 라우트로 치면 `index`와 `show`다. 디자인 쪽에서는 이걸 잘 나누지 않는다.

이 표의 칸 하나하나가 유스케이스 후보다. 대부분은 시시하거나 말이 안 된다. 몇 개는 이미 있고 몇 개는 아직 아무도 만들지 않은 것이다.

## 스포티파이에서 사랑받는 기능은 선 위에 있다

스포티파이의 실제 스키마는 공개돼 있지 않으니 이건 내가 그린 제품 모델이지 그쪽 데이터베이스가 아니다.

<figure class="model">
<figcaption>상자에는 명사, 선에는 동사를 적었다. 점선은 스포티파이가 추론한 관계다.</figcaption>
</figure>

놓치기 쉬운 명사가 하나 있는데, 재생(Play)이다. 재생은 한 사람과 한 곡, 그리고 한 순간이다. 누가 재생 버튼을 누를 때마다 하나씩 생기는데 결국 이 모델에서 가장 값진 엔티티가 된다.

<figure class="crrud">
<div class="scroll" tabindex="0" role="region" aria-label="스포티파이 표: 엔티티와 관계마다 할 수 있는 일">
<table>
<thead><tr><th scope="col"><span class="sr-only">엔티티 또는 관계</span></th><th scope="col">생성</th><th scope="col">목록 조회</th><th scope="col">상세 조회</th><th scope="col">수정</th><th scope="col">삭제</th></tr></thead>
<tbody>
<tr class="grp"><th colspan="6" scope="colgroup">엔티티</th></tr>
<tr><th scope="row">플레이리스트</th><td>새 플레이리스트</td><td>내 라이브러리</td><td>플레이리스트 페이지</td><td>이름 변경, 순서 변경</td><td>삭제</td></tr>
<tr><th scope="row">곡</th><td>·</td><td>검색, 앨범 페이지</td><td>가사, 크레딧</td><td>·</td><td>·</td></tr>
<tr><th scope="row">재생</th><td>재생 버튼</td><td>최근 재생, daylist, <b>랩드</b></td><td>·</td><td>·</td><td>·</td></tr>
<tr class="grp"><th colspan="6" scope="colgroup">관계</th></tr>
<tr><th scope="row">사용자가 곡을 좋아함</th><td>플러스 버튼</td><td>좋아요 표시한 곡</td><td class="gap">?</td><td>·</td><td>좋아요 취소</td></tr>
<tr><th scope="row">사용자가 아티스트를 팔로우함</th><td>팔로우</td><td>팔로우 목록, 새 발매</td><td>·</td><td>·</td><td>언팔로우</td></tr>
<tr><th scope="row">사용자가 사용자를 팔로우함</th><td>팔로우</td><td>청취 활동</td><td>·</td><td>·</td><td>언팔로우</td></tr>
<tr><th scope="row">사용자가 플레이리스트를 편집함</th><td>초대</td><td>참여자</td><td>·</td><td>·</td><td>빼기</td></tr>
<tr><th scope="row">기기에 곡이 있음</th><td>다운로드</td><td>다운로드한 곡</td><td>·</td><td>·</td><td>삭제</td></tr>
<tr><th scope="row">사용자가 세션에 있음</th><td>Jam 시작</td><td>참여 중인 사람</td><td>·</td><td>·</td><td>나가기</td></tr>
<tr><th scope="row">요금제가 사용자를 묶음</th><td>멤버 추가</td><td>멤버, Family Mix</td><td>·</td><td>·</td><td>빼기</td></tr>
<tr><th scope="row">사용자 + 사용자, 재생으로</th><td>Blend 만들기</td><td>Blend 플레이리스트</td><td>·</td><td>·</td><td>나가기</td></tr>
</tbody>
</table>
</div>
<figcaption>내가 그린 스포티파이 모델에 CRRUD를 돌린 결과. 점은 비어 있는 칸이고 물음표는 내가 다음으로 만들 칸이다.</figcaption>
</figure>

눈에 띄는 게 세 가지 있다.

첫째, 이름을 댈 수 있는 기능은 거의 다 어느 칸엔가 들어간다.[^3]

둘째, 사람들이 입에 올리는 기능은 전부 관계 줄에 있다. 랩드와 daylist는 재생 줄에 있지만 재생도 결국 관계다. 한 사람과 한 곡이 어느 순간에 만난 기록이니까. 엔티티 줄에 있는 건 대개 기본기다. 플레이리스트를 만들고, 열고, 지운다.

<figure class="refs">
<ul role="list">
<li><img src="/writing/data-model/liked-songs.webp" alt="스포티파이의 좋아요 표시한 곡 화면. 8,974곡이 있고 장르 필터가 한 줄로 놓여 있다. 첫 곡 옆에 초록색 하트가 있다" loading="lazy" width="476" height="357"><p><b>좋아요 표시한 곡</b> 사용자가 곡을 좋아함.</p></li>
<li><img src="/writing/data-model/collaborative-playlist.webp" alt="Our Chill Tunes라는 스포티파이 플레이리스트. Sarah 외 3명이 함께 만들고, 곡마다 옆에 작은 사람 사진이 있다" loading="lazy" width="476" height="357"><p><b>공유 플레이리스트</b> 사용자가 플레이리스트를 편집함. 곡마다 누가 넣었는지 보인다.</p></li>
<li><img src="/writing/data-model/jam.webp" alt="스포티파이의 Sarah’s Jam 화면. 위쪽에 두 사람의 얼굴과 더하기 버튼, 종료 버튼이 있고 아래로 함께 듣는 대기열이 이어진다" loading="lazy" width="476" height="357"><p><b>Jam</b> 사용자가 세션에 있음.</p></li>
<li><img src="/writing/data-model/blend.webp" alt="스포티파이 Blend 초대 화면. 겹쳐진 두 사람의 사진 아래에 “Join this Blend!”라고 적혀 있고, 음악 취향이 얼마나 맞는지 보고 둘 다 듣는 음악을 모아 준다는 안내가 있다" loading="lazy" width="476" height="357"><p><b>Blend</b> 사용자 + 사용자, 재생으로.</p></li>
</ul>
<figcaption>관계 줄 가운데 네 개의 실제 화면이다. 모두 스포티파이가 직접 공개한 화면이다. <a href="https://newsroom.spotify.com/2021-02-25/how-to-sort-your-favorite-songs-with-spotifys-new-genre-and-mood-filters/">좋아요 표시한 곡</a>과 <a href="https://newsroom.spotify.com/2021-08-31/how-spotifys-newest-personalized-experience-blend-creates-a-playlist-for-you-and-your-bestie/">Blend</a>는 2021년, <a href="https://newsroom.spotify.com/2020-09-29/how-to-make-a-collaborative-playlist/">공유 플레이리스트</a>는 2020년, <a href="https://newsroom.spotify.com/2026-01-07/listening-activity-request-to-jam-messages-updates/">Jam</a>은 2026년 자료다. 오래된 화면은 지금 앱과 다르다. 하트만 해도 2023년에 플러스 버튼으로 바뀌었다.</figcaption>
</figure>

그러니까 사람들이 아끼는 기능은 <span data-pen="highlight-1">관계에 붙은 동사다</span>. 내가 상자만 그리지 않고 선까지 긋는 가장 큰 이유다. 객체 목록에서는 화면이 나오고 선에서는 그 화면을 열 이유가 나온다.

셋째, 관계 줄에서는 수정 칸이 전부 비어 있다. 관계는 생기고 끝나지만 좀처럼 바뀌지 않는다. 곡을 좋아하거나, 안 좋아하거나 둘 중 하나다. 관계 줄에 수정 칸이 차 있으면 대개 그 선이 처음부터 자기 페이지가 있는 엔티티였어야 했다는 신호다.

## 다음 기능은 빈칸에 있다

이 표가 제일 쓸모 있는 곳은 비어 있는 데다. 점 하나하나가 질문이다. 말이 안 돼서 빈 걸까, 아무도 안 만들어서 빈 걸까?

‘사용자가 곡을 좋아함’ 줄의 상세 조회 칸을 보자. 스포티파이는 내가 이 곡을 처음 들은 날, 지금까지 몇 번 들었는지, 어느 해에 제일 많이 들었는지 다 안다. 주간 청취 통계가 보여 주는 건 대개 순위다. 2026년 랩드는 한발 더 나아갔다. 가장 많이 들은 세 곡은 몇 번 들었는지, 언제 처음 만났는지까지 알려 준다.[^4] 그래도 1년에 한 번, 많이 들은 곡만 볼 수 있다. 이 곡이 언제 내 삶에 들어왔고 거기서 어떤 자리를 차지했는지, 곡 하나를 골라 언제든 볼 수 있는 화면은 아직 못 찾았다. 이거면 기능 하나다. 선 위의 빈 상자 하나를 들여다보다가 찾았다.

<figure class="song">
<div class="song-both mk-layer">
<div class="song-row">
<p><b>사용자가 곡을 좋아함</b></p>
<dl>
<div><dt>생성</dt><dd>플러스 버튼</dd></div>
<div><dt>목록 조회</dt><dd>좋아요 표시한 곡</dd></div>
<div class="ask-me"><dt>상세 조회</dt><dd><span class="t-pen"><span data-pen="arrow-1" data-to="#song-edge" data-from="right" data-at="left" data-at-phone="top" data-flip>?</span></span></dd></div>
<div><dt>수정</dt><dd>·</dd></div>
<div><dt>삭제</dt><dd>좋아요 취소</dd></div>
</dl>
</div>
<div class="song-screen"><span id="song-edge" aria-hidden="true"></span>
<p class="song-name"><b>좋아하는 곡</b><span>아티스트</span></p>
<dl>
<div><dt>처음 들은 날</dt><dd>2021년 3월 14일</dd></div>
<div><dt>들은 횟수</dt><dd>214번</dd></div>
</dl>
<p class="song-most"><b>제일 많이 들은 해는 2023년</b></p>
<ol role="list">
<li style="--n:31"><b>31<span class="sr-only">번, </span></b><i aria-hidden="true"></i><span>2021</span></li>
<li style="--n:18"><b>18<span class="sr-only">번, </span></b><i aria-hidden="true"></i><span>2022</span></li>
<li class="most" style="--n:97"><b>97<span class="sr-only">번, </span></b><i aria-hidden="true"></i><span>2023</span></li>
<li style="--n:40"><b>40<span class="sr-only">번, </span></b><i aria-hidden="true"></i><span>2024</span></li>
<li style="--n:6"><b>6<span class="sr-only">번, </span></b><i aria-hidden="true"></i><span>2025</span></li>
<li style="--n:22"><b>22<span class="sr-only">번, </span></b><i aria-hidden="true"></i><span>2026</span></li>
</ol>
</div>
</div>
<figcaption>빈칸에 들어갈 화면을 곡 하나로 그려 봤다. 숫자는 지어낸 것이다. 실제 화면이라면 재생 기록에서 뽑는다.</figcaption>
</figure>

## 사용자의 문제로 데이터를 바꾼다

데이터 모델로 유스케이스를 찾는 건 엔지니어링 습관을 디자인에 가져온 것이다. 그런데 반대 방향으로도 돌려야 더 잘된다. 예시는 지금 만들고 있는 AI 앱 빌더 기능이다.[^5]

만들고 싶은 앱을 설명하면 에이전트가 코드를 쓴다. 미리보기가 뜨기까지 1~2분이 걸리는데, 문제는 그동안 뭘 보여 주느냐였다. 첫 버전은 정확하긴 했지만 코드를 안 쓰는 사람에게는 아무 의미가 없었다. 사람들은 답답해했고 몇몇은 새로 고침을 눌렀다가 작업을 통째로 날렸다.

[Screenshot: The app builder's first wait screen: a spinner over a scrolling tool log (write_file, install, run). Redrawn with the details changed if it can't be shown as is.]

첫 번째 해법은 데이터에서 출발했다. 엔지니어링에서 디자인으로 가는 방향이다. 실제 실행 기록에서 툴 호출을 뽑아 엔티티로 나누고 관계를 그렸다. 여기에 CRRUD를 대 보니 로그가 눈으로 따라갈 수 있는 화면이 됐다.

[Diagram: The tool calls sorted into entities (pages, files, packages, commands, errors, the preview) with the relationships drawn: a page is made of files, a file needs packages, a command builds files, an error belongs to a file.]

이제 기다리는 동안 무슨 일이 일어나는지는 알 수 있었다. 하지만 기다림이 짧아지거나 덜 답답해지지는 않았다. 그래서 반대로, 디자인에서 데이터로 갔다. 사람들이 기다리는 동안 알고 싶은 게 뭔지 물었더니 두 가지로 좁혀졌다. “내가 말한 걸 만들고 있나?”와 “거의 다 됐나?”. 툴 호출에는 그런 정보가 아예 없었으니 정보를 더했다. 툴 호출마다 그게 요청의 어느 부분을 위한 건지(‘가입 페이지’, ‘예약 폼’) 적혀 있고 에이전트는 시작할 때 계획부터 보낸다.

이제 대기 화면에는 사용자가 한 요청이 체크리스트로 뜨고 그 사람이 쓴 말 그대로 하나씩 체크된다. 궁금한 사람은 그 아래에서 파일까지 볼 수 있다.

[Video: The wait screen now, one full run: the request as a checklist ticking off in the person's own words, with the files underneath.]

## 안 통하는 데

품질은 못 다룬다. 속도, 음질, 화면을 만질 때의 느낌, 지하철 안에서도 잘되는지 같은 건 어느 칸에도 없다.

어디에도 저장되지 않는 관계도 있다. 라디오, DJ, 디스커버 위클리는 ‘이 곡은 저 곡과 비슷하다’는 관계로 돌아가는데, 이 선은 스포티파이가 수많은 재생 기록과 플레이리스트에서 추론한 것이다. 저장된 것만 그렸다면 스포티파이가 제일 잘한다는 추천을 놓쳤을 거다. 그래서 추론한 선도 점선으로 그린다.

그리고 표에는 안목이 없다. 후보는 쉰 개를 내놓지만 그중 중요한 세 개가 뭔지는 말해 주지 않는다. 한 번 보자마자 누군가 갖고 싶어 하는 칸이어야 만들 가치가 있다. 표는 모든 칸을 한 번씩은 보게 만드는 데서 그친다.

남기고 싶은 규칙은 어떤 제품에든 통한다. 누가 요청한 기능이 어느 칸에도 안 들어가면 억지로 끼워 넣지 말 것. 아직 안 그린 엔티티를 찾을 것. 앱 빌더에서는 그 엔티티가 사용자의 요청을 ‘가입 페이지’처럼 부분별로 나눈 조각이었다. 지금 만드는 제품의 빈칸은 어디인가?

*에이전트와 인터뷰하며 초안을 쓰고 내가 고쳤다.*

[^1]: 소피아 프레이터(Sophia Prater)가 2015년에 내놓은 방법인데 이 글을 쓰다가 알게 됐다.
[^2]: 비슷한 걸 CRUDL이라고 부르는 사람도 있다.
[^3]: 스포티파이 기능 20개를 표에 대 보면 16개가 그대로 들어맞는다.
[^4]: 이름은 [Top Song Journey](https://newsroom.spotify.com/2026-12-02/2026-wrapped-user-experience/)다. 글 맨 위 그림의 Listening Receipts에서는 많이 들은 곡을 최대 20곡까지, 월별 재생 횟수도 볼 수 있다.
[^5]: 아직 나오지 않은 기능이라 세부는 바꿨다.
