---
title: "Finding use cases in the data model: a walkthrough with Spotify"
dek: Before I write a single user story, I draw the nouns of a product and the lines between them, then ask five questions of every noun and every line. Most of the features people love turn up on the lines.
lens: Design
order: 6
stage: essay
updated: 2026-12-26
keywords: ["designing with an engineering mindset", "use cases from an entity relationship diagram", "product design from the data model", "CRUD for product design", "object-oriented UX"]
tldr: "Draw the product’s entities and the relationships between them, then ask Create, Read list, Read details, Update and Delete of each one. Almost every feature lands in a cell. The loved ones are mostly on relationships, and the empty cells are where the next ones are."
glance: [["Method", "CRRUD: CRUD with Read split into list and details, asked of every box and line"], ["Tested on", "Spotify, feature by feature"], ["Used on", "An AI app builder I’m working on (details changed)"], ["Result", "Its wait screen shows your request as a checklist instead of a tool log"]]
figure: ["16 of 20", "Spotify features fit the grid as they are"]
---

Where do the features people love come from? Every December, millions of people post a screenshot of a database query. Spotify Wrapped is a year of your plays, grouped by song and artist and sorted by count. It's one read on one entity, and it's the best marketing Spotify does all year.

<figure>
<img src="/writing/data-model/wrapped.webp" alt="Five phone screens from Spotify Wrapped 2026, each a ranked list for January 1 to November 15 with a Streams column. Top songs starts with EoO by Bad Bunny at 74, Ain’t in LA by ADÉLA at 73 and Spend Dat by Yung Miami at 65. The others are playlists, albums, podcasts and artists" loading="lazy" width="1458" height="633" data-phone="24 281 287 328">
<figcaption>Listening Receipts, the numbers behind the 2026 Wrapped. Songs and playlists are ranked by streams; the other three have formulas of their own. <a href="https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/">From Spotify’s explainer, December 2026.</a></figcaption>
</figure>

Most of my use cases come from the same place. Before I write a user story, I draw the product's nouns and the lines between them, then ask what someone could do with each box and each line. Spotify makes a good test, because everyone knows it and you can check the drawing against what it has already shipped, like Wrapped.

## Five questions for every box and line

The drawing has no columns, types or foreign keys. An entity is a thing the product is about, in the words people use for it: a song, a playlist, a person. A relationship is a line between two things, and I write on the line what it is: likes, follows, edits.

Engineers will recognize an ER diagram with the engineering taken out, on purpose. Once it's columns and keys it describes storage, and I want it to describe the product. Designers may recognize [Object-Oriented UX](https://alistapart.com/article/ooux-a-foundation-for-interaction-design/).[^1] Where I'd differ: I put the verbs on the relationships themselves, because that's where the Spotify grid below finds the interesting features.

For every entity and relationship, I ask CRRUD: create, read list, read details, update, delete.

[Screenshot: CRRUD on one box. Five real Spotify screens for Playlist in a row, labeled: New playlist (Create), Your Library (Read list), a playlist page (Read details), rename and reorder (Update), delete (Delete).]

CRRUD is CRUD with the read split in two. I came up with the split myself.[^2] A list answers "which ones?" and a detail page answers "tell me about this one." On screen they're different pages, and they're often different features. Engineers already split it this way: in Rails routes it's `index` and `show`. The design side mostly doesn't.

Every cell in that grid is a possible use case. Most will be boring or impossible, and some will already exist. A few will be things nobody has built.

## On Spotify, the loved features are on the lines

Spotify's schema isn't public, so this is my model of the product, not their database.

<figure class="model">
<figcaption>Nouns in boxes, verbs on the lines. The dashed line is one Spotify infers.</figcaption>
</figure>

The noun that's easy to miss is the Play. A play is a user, a track and a moment. Every press of the play button makes one, and it ends up the most valuable thing in the model.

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
<figcaption>My model of Spotify, run through CRRUD. A dot is a cell with nothing in it. The question mark is the one I’d build next.</figcaption>
</figure>

Three things jump out.

First, almost every feature you can name is in a cell.[^3]

Second, the features people talk about are all on the relationship rows. Wrapped and daylist sit on plays, and a play is a relationship too, a person and a song at a moment in time. The entity rows are mostly the furniture: make a playlist, open a playlist, delete a playlist.

<figure class="refs">
<ul role="list">
<li><img src="/writing/data-model/liked-songs.webp" alt="Spotify’s Liked Songs: 8,974 songs, a row of genre filters, and a first song with a green heart beside it" loading="lazy" width="476" height="357"><p><b>Liked Songs</b> User likes Track.</p></li>
<li><img src="/writing/data-model/collaborative-playlist.webp" alt="A Spotify playlist called Our Chill Tunes, by Sarah and three others. Each song has a small photo of a person beside it" loading="lazy" width="476" height="357"><p><b>Collaborative playlist</b> User edits Playlist. Each song shows who added it.</p></li>
<li><img src="/writing/data-model/jam.webp" alt="Sarah’s Jam on Spotify: two faces and a plus button at the top, an End button, then the shared queue" loading="lazy" width="476" height="357"><p><b>Jam</b> User is in Session.</p></li>
<li><img src="/writing/data-model/blend.webp" alt="Spotify’s invitation to a Blend: two overlapping portraits over the words “Join this Blend! See how your taste in music matches, and get a mix of music you both listen to.”" loading="lazy" width="476" height="357"><p><b>Blend</b> User + User, via Plays.</p></li>
</ul>
<figcaption>Four of the relationship rows, as screens. All four are from Spotify’s own announcements: <a href="https://newsroom.spotify.com/2021-02-25/how-to-sort-your-favorite-songs-with-spotifys-new-genre-and-mood-filters/">Liked Songs</a> and <a href="https://newsroom.spotify.com/2021-08-31/how-spotifys-newest-personalized-experience-blend-creates-a-playlist-for-you-and-your-bestie/">Blend</a> from 2021, <a href="https://newsroom.spotify.com/2020-09-29/how-to-make-a-collaborative-playlist/">the playlist</a> from 2020, <a href="https://newsroom.spotify.com/2026-01-07/listening-activity-request-to-jam-messages-updates/">Jam</a> from 2026. The older screens look different today: the heart, for one, became a plus button in 2023.</figcaption>
</figure>

The features people love are verbs on a relationship, and that's the main reason I draw lines and not just boxes. A list of objects gives you the screens. The lines give you the reasons to open them.

Third, the Update column is empty on every relationship row. Relationships are born and they end, but they rarely change. You like a song or you don't. When I see an Update cell filled on a relationship, it's usually a sign the line should have been an entity with its own page.

## The next feature is in an empty cell

The grid is most useful where it's blank. Every dot is a question: is this empty because it makes no sense, or because nobody's built it?

Take *User likes Track*, Read details. Spotify knows when I first played a song, how many times I've played it, and which year it was my most-played. The weekly listening stats mostly show rankings. The 2026 Wrapped goes further: for your top three songs, it says how many times you played each one and when you first discovered it.[^4] But that's only the songs at the top, and only once a year. I haven't found a screen that shows it for any one song, any day: when this song came into my life and what it was doing there. That's a feature, and I found it by looking at an empty box on a line.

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
<figcaption>A sketch of the missing screen, for one liked song. The numbers are made up; a real one would get all three from plays.</figcaption>
</figure>

## Then let the user's problem change the data

Using the data model to find use cases is an engineering habit applied to design. It works better when it runs the other way too. My example is a feature I'm working on, an AI app builder.[^5]

You describe an app, and the agent writes it. Before you see a preview, there's a wait of a minute or two, and the question was what to show in it. The first version was accurate, and it meant nothing to anyone who doesn't write code. People got frustrated, and some of them refreshed and lost the run.

[Screenshot: The app builder's first wait screen: a spinner over a scrolling tool log (write_file, install, run). Redrawn with the details changed if it can't be shown as is.]

Our first fix started from the data, the engineering-to-design direction. We pulled the tool calls from a set of real runs, sorted them into entities and drew the relationships. With CRRUD on those, the log turned into something you could look at.

[Diagram: The tool calls sorted into entities (pages, files, packages, commands, errors, the preview) with the relationships drawn: a page is made of files, a file needs packages, a command builds files, an error belongs to a file.]

That made the wait legible, but it didn't make it shorter or calmer. So we went the other way, from design back to data, and asked what people want to know while they wait. It came down to two questions: "is it building what I asked for?" and "is it almost done?" The tool calls didn't carry that information, so we added it. Each tool call now says which part of the person's request it serves ("the sign-up page," "the booking form"), and the agent sends its plan at the start.

The wait screen now shows your own request as a checklist, ticking off in your words, with the files underneath if you want them.

[Video: The wait screen now, one full run: the request as a checklist ticking off in the person's own words, with the files underneath.]

## Where it breaks

It doesn't cover qualities. Speed, sound quality, how a screen feels, and whether it works on a train don't live in any cell.

Some relationships aren't stored anywhere. Radio, DJ and Discover Weekly run on "this track is like that one," a line Spotify infers from millions of plays and playlists. If I only drew what's saved, I'd miss the recommendations Spotify is best known for. So I draw inferred lines too, dashed.

And the grid doesn't have taste. It hands you fifty candidates and can't tell you which three matter. A cell earns a build when one look at it makes someone want it. The grid only makes sure you looked at all of them.

The rule I'd keep works on any product: if a feature someone asks for won't fit in any cell, don't force it. Look for the entity you haven't drawn yet. In the app builder, that was the person's request, split into parts like "the sign-up page." What's the empty cell in your product?

*Drafted with my agent from an interview; edited by me.*

[^1]: Sophia Prater's method from 2015. I found it while writing this post.
[^2]: Some people call a version of it CRUDL.
[^3]: Of 20 Spotify features run through the grid, 16 fit as they are.
[^4]: Spotify calls it [Top Song Journey](https://newsroom.spotify.com/2026-12-02/2026-wrapped-user-experience/). The Listening Receipts at the top of this page also break down the streams of up to 20 top songs by month.
[^5]: It isn't out yet, so I've changed the details.
