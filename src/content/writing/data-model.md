---
title: "Finding use cases in the data model: a walkthrough with Spotify"
dek: I draw the things in a product and the relationships between them, then ask the same five questions of each one. Here it is on Spotify, and on the wait for a preview in an AI app builder.
lens: Design
order: 6
stage: essay
updated: 2026-12-27
keywords: ["designing with an engineering mindset", "use cases from an entity relationship diagram", "product design from the data model", "CRUD for product design", "object-oriented UX"]
tldr: "Draw the product’s entities and the relationships between them, then ask Create, Read list, Read details, Update and Delete of each one. Every answer is a possible use case. Then look at what the user is waiting for, and add the data that’s missing."
glance: [["Method", "CRRUD: CRUD with Read split into list and details, asked of every entity and relationship"], ["Example", "Spotify, from my own model of it"], ["Also used on", "The wait for a preview in an AI app builder"]]
---

Every December, millions of people post a screenshot of a database query. Spotify Wrapped is a year of your plays, grouped by song and artist and ranked.

<figure>
<img src="/writing/data-model/wrapped.webp" alt="Five phone screens from Spotify Wrapped 2026, each a ranked list for January 1 to November 15 with a Streams column. Top songs starts with EoO by Bad Bunny at 74, Ain’t in LA by ADÉLA at 73 and Spend Dat by Yung Miami at 65. The others are playlists, albums, podcasts and artists" loading="lazy" width="1458" height="633" data-phone="24 281 287 328">
<figcaption>Listening Receipts, the numbers behind the 2026 Wrapped. Songs and playlists are ranked by streams; the other three have formulas of their own. <a href="https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/">From Spotify’s explainer, December 2026.</a></figcaption>
</figure>

I look for use cases in that kind of data. I draw the things a product is about and how they relate, which is an entity-relationship diagram, or ERD. Then I ask the same five questions of every entity and every relationship. Everyone knows Spotify, so I've modeled it here to show each step.

## Five questions for every box and line

The drawing has no columns, types or foreign keys. An entity is a thing the product is about, in the words people use for it: a song, a playlist, a person. A relationship is a line between two things, and I write on the line what it is: likes, follows, edits.

Engineers will recognize an ERD with the engineering taken out, on purpose. Once it's columns and keys it describes storage, and I want it to describe the product. Designers may recognize [Object-Oriented UX](https://alistapart.com/article/ooux-a-foundation-for-interaction-design/), which lists what people can do with each object.[^1] I make that list for the relationships too.

For every entity and relationship, I ask CRRUD: create, read list, read details, update, delete.

[Screenshot: CRRUD on one box. Five real Spotify screens for Playlist in a row, labeled: New playlist (Create), Your Library (Read list), a playlist page (Read details), rename and reorder (Update), delete (Delete).]

CRRUD is CRUD with the read split in two. I came up with the split myself.[^2] A list answers "which ones?" and a detail page answers "tell me about this one." On screen they're different pages, and they're often different features. Engineers already split it this way: in Rails routes it's `index` and `show`.

Put the five questions across the top of a grid and the entities and relationships down the side, and every cell is a possible use case. Most will be boring or impossible, and some will already exist. A few will be things nobody has built.

## Spotify, modeled

Spotify's schema isn't public, so this is my model of the product, not their database.

<figure class="model">
<figcaption>Nouns in boxes, verbs on the lines. The dashed line is one Spotify infers.</figcaption>
</figure>

The noun that's easy to miss is the Play. A play is a user, a track and a moment, and every press of the play button makes one.

<figure class="crrud">
<div class="scroll" tabindex="0" role="region" aria-label="The Spotify grid: what you can do with each entity and relationship">
<table>
<thead><tr><th scope="col"><span class="sr-only">Entity or relationship</span></th><th scope="col">Create</th><th scope="col">Read list</th><th scope="col">Read details</th><th scope="col">Update</th><th scope="col">Delete</th></tr></thead>
<tbody>
<tr class="grp"><th colspan="6" scope="colgroup">Entities</th></tr>
<tr><th scope="row">Playlist</th><td>New playlist</td><td>Your Library</td><td>Playlist page</td><td>Rename, reorder</td><td>Delete</td></tr>
<tr><th scope="row">Track</th><td>·</td><td>Search, album page</td><td>Lyrics, credits</td><td>·</td><td>·</td></tr>
<tr><th scope="row">Play</th><td>Press play</td><td>Recently played, daylist, <b>Wrapped</b></td><td>·</td><td>·</td><td>·</td></tr>
<tr class="grp"><th colspan="6" scope="colgroup">Relationships</th></tr>
<tr><th scope="row">User likes Track</th><td>The plus button</td><td>Liked Songs</td><td class="gap">?</td><td>·</td><td>Unlike</td></tr>
<tr><th scope="row">User follows Artist</th><td>Follow</td><td>Following, new releases</td><td>·</td><td>·</td><td>Unfollow</td></tr>
<tr><th scope="row">User follows User</th><td>Follow</td><td>Listening Activity</td><td>·</td><td>·</td><td>Unfollow</td></tr>
<tr><th scope="row">User edits Playlist</th><td>Invite</td><td>Collaborators</td><td>·</td><td>·</td><td>Remove</td></tr>
<tr><th scope="row">Device has Track</th><td>Download</td><td>Downloaded</td><td>·</td><td>·</td><td>Remove</td></tr>
<tr><th scope="row">User is in Session</th><td>Start a Jam</td><td>Who’s in</td><td>·</td><td>·</td><td>Leave</td></tr>
<tr><th scope="row">Plan covers User</th><td>Add member</td><td>Members, Family Mix</td><td>·</td><td>·</td><td>Remove</td></tr>
<tr><th scope="row">User + User, via Plays</th><td>Make a Blend</td><td>The Blend</td><td>·</td><td>·</td><td>Leave</td></tr>
</tbody>
</table>
</div>
<figcaption>My model of Spotify, run through CRRUD. A dot is a cell with nothing in it. The question mark is the one sketched below.</figcaption>
</figure>

Almost every feature you can name is in a cell somewhere. Some belong to an entity, like the playlist page or a song's lyrics. The four below belong to relationships.

<figure class="refs">
<ul role="list">
<li><img src="/writing/data-model/liked-songs.webp" alt="Spotify’s Liked Songs: 8,974 songs, a row of genre filters, and a first song with a green heart beside it" loading="lazy" width="476" height="357"><p><b>Liked Songs</b> User likes Track.</p></li>
<li><img src="/writing/data-model/collaborative-playlist.webp" alt="A Spotify playlist called Our Chill Tunes, by Sarah and three others. Each song has a small photo of a person beside it" loading="lazy" width="476" height="357"><p><b>Collaborative playlist</b> User edits Playlist. Each song shows who added it.</p></li>
<li><img src="/writing/data-model/jam.webp" alt="Sarah’s Jam on Spotify: two faces and a plus button at the top, an End button, then the shared queue" loading="lazy" width="476" height="357"><p><b>Jam</b> User is in Session.</p></li>
<li><img src="/writing/data-model/blend.webp" alt="Spotify’s invitation to a Blend: two overlapping portraits over the words “Join this Blend! See how your taste in music matches, and get a mix of music you both listen to.”" loading="lazy" width="476" height="357"><p><b>Blend</b> User + User, via Plays.</p></li>
</ul>
<figcaption>Four of the relationship rows, as screens. All four are from Spotify’s own announcements: <a href="https://newsroom.spotify.com/2021-02-25/how-to-sort-your-favorite-songs-with-spotifys-new-genre-and-mood-filters/">Liked Songs</a> and <a href="https://newsroom.spotify.com/2021-08-31/how-spotifys-newest-personalized-experience-blend-creates-a-playlist-for-you-and-your-bestie/">Blend</a> from 2021, <a href="https://newsroom.spotify.com/2020-09-29/how-to-make-a-collaborative-playlist/">the playlist</a> from 2020, <a href="https://newsroom.spotify.com/2026-01-07/listening-activity-request-to-jam-messages-updates/">Jam</a> from 2026. The older screens look different today: the heart, for one, became a plus button in 2023.</figcaption>
</figure>

## One empty cell

Every dot is a question: is this empty because it makes no sense, or because nobody's built it?

Take *User likes Track*, Read details. Spotify knows when I first played a song, how many times I've played it, and which year I played it most. The weekly listening stats mostly show rankings. The 2026 Wrapped goes further: for your top three songs, it says how many times you played each one and when you first discovered it.[^4] But that's only the songs at the top, and only once a year. A details page would have it for any song I like, whenever I wanted to look.

<figure class="song">
<div class="song-both mk-layer">
<div class="song-row">
<p><b>User likes Track</b></p>
<dl>
<div><dt>Create</dt><dd>The plus button</dd></div>
<div><dt>Read list</dt><dd>Liked Songs</dd></div>
<div class="ask-me"><dt>Read details</dt><dd><span class="t-pen"><span data-arrow-to="#song-edge" data-from="right" data-at="left" data-bend="-.8" data-from-phone="right" data-at-phone="top" data-seed="131">?</span></span></dd></div>
<div><dt>Update</dt><dd>·</dd></div>
<div><dt>Delete</dt><dd>Unlike</dd></div>
</dl>
</div>
<div class="song-screen"><span id="song-edge" aria-hidden="true"></span>
<p class="song-name"><b>A song you like</b><span>Artist</span></p>
<dl>
<div><dt>First played</dt><dd>Mar 14, 2021</dd></div>
<div><dt>Times played</dt><dd>214</dd></div>
</dl>
<p class="song-most"><b>Most played in 2023</b></p>
<ol role="list">
<li style="--n:31"><b>31<span class="sr-only"> plays in </span></b><i aria-hidden="true"></i><span>2021</span></li>
<li style="--n:18"><b>18<span class="sr-only"> plays in </span></b><i aria-hidden="true"></i><span>2022</span></li>
<li class="most" style="--n:97"><b>97<span class="sr-only"> plays in </span></b><i aria-hidden="true"></i><span>2023</span></li>
<li style="--n:40"><b>40<span class="sr-only"> plays in </span></b><i aria-hidden="true"></i><span>2024</span></li>
<li style="--n:6"><b>6<span class="sr-only"> plays in </span></b><i aria-hidden="true"></i><span>2025</span></li>
<li style="--n:22"><b>22<span class="sr-only"> plays in </span></b><i aria-hidden="true"></i><span>2026</span></li>
</ol>
</div>
</div>
<figcaption>A sketch of the missing screen, for one liked song. The numbers are made up; a real one would count your plays.</figcaption>
</figure>

## Then let the user's problem change the data

You can use this on something that isn't a catalog like Spotify, too. My team works on an AI app builder: you describe an app, and an agent writes it. We wanted to reduce the frustration people feel before it can manage to cough up a preview.

We started with the data we had, which was the tool calls (the steps the agent runs along the way). We grouped those into entities, looked at how they relate, and found a way to visualize them that would make sense to the user.

We wanted to make the most of that data, but also to solve the real problem. So we looked at what people are waiting for when they wait for a preview, and sent more data along with the tool calls to cover it.

## Where it breaks

The grid doesn't cover qualities. Speed, sound quality, how a screen feels, and whether it works on a train don't live in any cell.

Some relationships aren't stored anywhere. Radio, DJ and Discover Weekly run on "this track is like that one," a line Spotify infers from millions of plays and playlists. If I only drew what's saved, I'd miss the recommendations Spotify is best known for. So I draw inferred lines too, dashed.

The grid also doesn't tell you which features are worth building. For that I try to say in one line what someone would get out of the feature, and if I can't, I drop it.

*Drafted with my agent from an interview.*

[^1]: Sophia Prater's method from 2015. I found it while writing this post.
[^2]: Some people call a version of it CRUDL.
[^4]: Spotify calls it [Top Song Journey](https://newsroom.spotify.com/2026-12-02/2026-wrapped-user-experience/). The Listening Receipts at the top of this page also break down the streams of up to 20 top songs by month.
