---
title: "데이터 모델에서 유스케이스 찾기: 스포티파이를 예로"
dek: 유스케이스를 찾을 때 나는 제품에 어떤 것들이 있고 서로 어떤 관계인지 그려 놓고 하나씩 다섯 가지를 따져 본다. 스포티파이로 그 과정을 보여 주고, AI 앱 빌더에 써 본 이야기도 적었다.
lens: 디자인
keywords: ["엔지니어링 사고로 디자인하기", "ERD에서 유스케이스 찾기", "데이터 모델에서 시작하는 프로덕트 디자인", "프로덕트 디자인을 위한 CRUD", "객체 지향 UX"]
tldr: "제품의 엔티티와 그 사이의 관계를 그려 놓고 하나씩 생성·목록 조회·상세 조회·수정·삭제를 따져 본다. 여기서 나오는 게 모두 유스케이스 후보다. 그다음에는 사용자가 뭘 기다리는지 보고 모자란 데이터를 더한다."
glance: [["방법", "CRRUD: CRUD에서 조회를 목록과 상세로 나눠, 엔티티와 관계마다 따져 본다"], ["내 역할", "조회를 목록과 상세로 나누는 방식을 생각해 냈다"], ["예시", "스포티파이. 모델은 내가 그렸다"], ["써 본 곳", "AI 앱 빌더에서 미리보기를 기다리는 시간"]]
---

해마다 12월이면 수백만 명이 데이터베이스 쿼리 결과를 캡처해서 올린다. 스포티파이 랩드(Wrapped)는 1년 치 재생 기록을 곡과 아티스트별로 묶어 순위를 매긴 것이다.

<figure>
<img src="/writing/data-model/wrapped.webp" alt="2026년 스포티파이 랩드의 휴대폰 화면 다섯 개. 저마다 1월 1일부터 11월 15일까지의 순위 목록이고 재생 횟수 칸이 있다. 곡은 배드 버니의 EoO 74회, ADÉLA의 Ain’t in LA 73회, 영 마이애미의 Spend Dat 65회 순이다. 나머지는 플레이리스트, 앨범, 팟캐스트, 아티스트다" loading="lazy" width="1458" height="633" data-phone="24 281 287 328">
<figcaption>2026년 랩드 순위 뒤에 있는 숫자들(Listening Receipts). 곡과 플레이리스트는 재생 횟수순이고 나머지 셋은 저마다 다른 기준으로 순위를 매긴다. <a href="https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/">2026년 12월, 스포티파이의 설명 글에서.</a></figcaption>
</figure>

이런 데이터를 보면서 유스케이스를 찾는다. 제품에서 다루는 것들과 그 사이의 관계를 그림으로 그리는데, 이런 그림을 ERD(엔티티 관계 다이어그램)라고 한다. 그런 다음 엔티티와 관계를 하나씩 짚으면서 매번 같은 다섯 가지를 따져 본다. 스포티파이는 다들 아는 앱이니 이걸로 모델을 그려서 차례대로 보여 주겠다.

## 엔티티와 관계마다 따져 보는 다섯 가지

이 그림에는 컬럼도 타입도 외래 키도 없다. 엔티티는 곡, 플레이리스트, 사람처럼 제품이 다루는 대상이고, 이름은 사람들이 평소에 부르는 말을 그대로 쓴다. 관계는 엔티티와 엔티티를 잇는 선이다. 선마다 좋아한다, 팔로우한다, 편집한다처럼 어떤 관계인지 적어 둔다.

엔지니어가 보기에는 엔지니어링이 빠진 ERD일 텐데, 일부러 뺐다. 컬럼과 키를 넣으면 데이터를 어떻게 저장하는지 설명하는 그림이 된다. 필요한 건 제품을 설명하는 그림이다. 디자이너라면 [객체 지향 UX(OOUX)](https://alistapart.com/article/ooux-a-foundation-for-interaction-design/)가 떠오를 수도 있다. OOUX에서는 객체마다 사용자가 뭘 할 수 있는지 정리한다.[^1] 여기서는 관계를 놓고도 똑같이 정리한다.

정리할 때는 CRRUD를 쓴다. 생성, 목록 조회, 상세 조회, 수정, 삭제, 이렇게 다섯 가지다.

[Screenshot: CRRUD on one box. Five real Spotify screens for Playlist in a row, labeled: New playlist (Create), Your Library (Read list), a playlist page (Read details), rename and reorder (Update), delete (Delete).]

CRRUD는 CRUD에서 조회(Read)를 둘로 나눈 것이다.[^2] 목록을 볼 때는 “어떤 것들이 있지?”가 궁금하고, 상세 페이지를 볼 때는 “이건 어떤 거지?”가 궁금하다. 화면도 따로 있고 아예 다른 기능일 때도 많다. Rails 라우트에도 비슷하게 `index`와 `show`가 따로 있다.

이 다섯 가지를 가로에, 엔티티와 관계를 세로에 놓고 표를 만들면 <span data-pen="highlight-1">칸 하나하나가 유스케이스 후보가 된다</span>. 대부분은 시시하거나 말이 안 된다. 이미 있는 기능도 있고, 아직 아무도 안 만든 기능도 몇 개 나온다.

## 스포티파이 모델 그려 보기

스포티파이의 실제 스키마는 공개돼 있지 않다. 그래서 제품을 보고 내가 모델을 그렸다. 실제 데이터베이스와는 다를 것이다.

<figure class="model">
<figcaption>상자에는 명사, 선에는 동사를 적었다. 점선은 스포티파이가 추론한 관계다.</figcaption>
</figure>

재생(Play)은 빠뜨리기 쉬운 엔티티다. 재생 버튼을 누를 때마다 누가 언제 무슨 곡을 들었는지 기록이 하나씩 남는다.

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
<tr><th scope="row">사용자가 세션에 참여함</th><td>Jam 시작</td><td>참여 중인 사람</td><td>·</td><td>·</td><td>나가기</td></tr>
<tr><th scope="row">사용자가 요금제를 함께 씀</th><td>멤버 추가</td><td>멤버, Family Mix</td><td>·</td><td>·</td><td>빼기</td></tr>
<tr><th scope="row">두 사용자의 재생 기록을 합침</th><td>Blend 만들기</td><td>Blend 플레이리스트</td><td>·</td><td>·</td><td>나가기</td></tr>
</tbody>
</table>
</div>
<figcaption>직접 그린 스포티파이 모델을 CRRUD로 따져 본 표. 점은 비어 있는 칸이고, 물음표 칸에 들어갈 화면은 아래에 그려 봤다.</figcaption>
</figure>

스포티파이 기능 가운데 상당수가 이 표 어딘가에 있다. 플레이리스트 페이지나 가사는 엔티티에 딸린 기능이고, 아래 네 가지는 관계에 딸린 기능이다.

<figure class="refs">
<ul role="list">
<li><img src="/writing/data-model/liked-songs.webp" alt="스포티파이의 좋아요 표시한 곡 화면. 8,974곡이 있고 장르 필터가 한 줄로 놓여 있다. 첫 곡 옆에 초록색 하트가 있다" loading="lazy" width="476" height="357"><p><b>좋아요 표시한 곡</b> 사용자가 곡을 좋아함.</p></li>
<li><img src="/writing/data-model/collaborative-playlist.webp" alt="Our Chill Tunes라는 스포티파이 플레이리스트. Sarah 외 3명이 함께 만들고, 곡마다 옆에 작은 사람 사진이 있다" loading="lazy" width="476" height="357"><p><b>공유 플레이리스트</b> 사용자가 플레이리스트를 편집함. 곡마다 누가 넣었는지 보인다.</p></li>
<li><img src="/writing/data-model/jam.webp" alt="스포티파이의 Sarah’s Jam 화면. 위쪽에 두 사람의 얼굴과 더하기 버튼, 종료 버튼이 있고 아래로 함께 듣는 대기열이 이어진다" loading="lazy" width="476" height="357"><p><b>Jam</b> 사용자가 세션에 참여함.</p></li>
<li><img src="/writing/data-model/blend.webp" alt="스포티파이 Blend 초대 화면. 겹쳐진 두 사람의 사진 아래에 “Join this Blend!”라고 적혀 있고, 음악 취향이 얼마나 맞는지 보고 둘 다 듣는 음악을 모아 준다는 안내가 있다" loading="lazy" width="476" height="357"><p><b>Blend</b> 두 사용자의 재생 기록을 합침.</p></li>
</ul>
<figcaption>표에 있는 관계 가운데 네 개를 실제 화면으로 모았다. 모두 스포티파이가 직접 공개한 화면이다. <a href="https://newsroom.spotify.com/2021-02-25/how-to-sort-your-favorite-songs-with-spotifys-new-genre-and-mood-filters/">좋아요 표시한 곡</a>과 <a href="https://newsroom.spotify.com/2021-08-31/how-spotifys-newest-personalized-experience-blend-creates-a-playlist-for-you-and-your-bestie/">Blend</a>는 2021년, <a href="https://newsroom.spotify.com/2020-09-29/how-to-make-a-collaborative-playlist/">공유 플레이리스트</a>는 2020년, <a href="https://newsroom.spotify.com/2026-01-07/listening-activity-request-to-jam-messages-updates/">Jam</a>은 2026년 자료다. 오래된 화면은 지금 앱과 다르다. 하트만 해도 2023년에 플러스 버튼으로 바뀌었다.</figcaption>
</figure>

## 빈칸 하나

점이 찍힌 칸을 보면서 왜 비어 있는지 생각해 본다. 말이 안 돼서 빈 걸까, 아무도 안 만들어서 빈 걸까?

‘사용자가 곡을 좋아함’ 줄의 상세 조회 칸을 보자. 스포티파이는 내가 어떤 곡을 언제 처음 들었고, 지금까지 몇 번 들었고, 어느 해에 제일 많이 들었는지 다 안다. 그런데 주간 청취 통계에서 볼 수 있는 건 대개 순위다. 2026년 랩드는 조금 더 알려 준다. 가장 많이 들은 세 곡은 몇 번 들었는지, 언제 처음 들었는지까지 나온다.[^4] 그래도 1년에 한 번뿐이고, 그것도 상위 몇 곡뿐이다. 상세 페이지가 있다면 좋아하는 곡 아무거나 골라서 언제든 볼 수 있을 거다.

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

## 사용자가 뭘 기다리는지 보고 데이터를 더한다

스포티파이 같은 앱이 아니어도 쓸 수 있다. 우리 팀이 만드는 AI 앱 빌더에도 써 봤다. 만들고 싶은 앱을 설명하면 에이전트가 코드를 써 주는 기능인데, 미리보기가 겨우 뜰 때까지 기다리는 동안 사용자가 덜 답답했으면 했다.

먼저 우리한테 있는 데이터를 봤다. 에이전트가 앱을 만들면서 어떤 툴을 호출했는지 기록이 남아 있었다. 비슷한 호출끼리 묶어 엔티티로 정리하고, 서로 어떤 관계인지 살펴봤다. 그렇게 해서 사용자가 봐도 알 수 있게 보여 줄 방법을 찾았다.

있는 데이터를 최대한 활용하면서 사용자가 실제로 겪는 문제도 풀고 싶었다. 그래서 미리보기를 기다리는 사람이 정작 뭘 기다리는지 살펴보고, 거기에 필요한 데이터를 툴 호출에 더 실어 보냈다.

## 이 방법으로 안 되는 것

속도, 음질, 화면을 만질 때의 느낌, 지하철 안에서도 잘되는지 같은 품질은 표에 들어갈 칸이 없다.

어디에도 저장되지 않는 관계도 있다. 라디오, DJ, 디스커버 위클리는 ‘이 곡은 저 곡과 비슷하다’는 관계를 보고 곡을 추천하는데, 이건 스포티파이가 수많은 재생 기록과 플레이리스트에서 추론한 관계다. 저장된 것만 그렸다면 스포티파이에서 제일 유명한 추천 기능이 빠졌을 거다. 그래서 추론한 관계도 점선으로 그린다.

어떤 기능이 만들 만한지도 표만 봐서는 모른다. 그건 사용자에게 뭐가 좋은지 한 줄로 써 보고 정한다. 한 줄로 설명이 안 되면 뺀다.

*에이전트와 인터뷰하며 초안을 썼다.*

[^1]: 소피아 프레이터(Sophia Prater)가 2015년에 내놓은 방법인데 이 글을 쓰다가 알게 됐다.
[^2]: 비슷한 걸 CRUDL이라고 부르는 사람도 있다.
[^4]: 이름은 [Top Song Journey](https://newsroom.spotify.com/2026-12-02/2026-wrapped-user-experience/)다. 글 맨 위 그림의 Listening Receipts에서는 많이 들은 곡을 최대 20곡까지, 월별 재생 횟수도 볼 수 있다.
