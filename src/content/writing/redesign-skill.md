---
title: Teaching an AI agent to research before it redesigns a UI
dek: "A messy training calendar that turned into a skill, and some of the redesigns we’ve used it on since: what was wrong and what I decided."
lens: Building
order: 3
stage: essay
updated: 2026-12-28
keywords: ["AI agent UI redesign", "Jakob's Law", "don't reinvent the wheel UX", "Claude agent skills", "research by information architecture", "red-teaming design variants"]
tldr: "Ask an agent for a redesign and it will restyle the layout you already have. After ours redesigned a training calendar, I had it write down how we’d done it, as a skill: measure the page, study products that already solve the problem, and look for what’s wrong with its own versions before I choose one. It skipped steps at first, and those became its rules. We’ve used it since on a page we removed, a menu and a hidden button, among others."
glance: [["Built", "ui-redesign-variants, a skill that makes an agent research before it draws"], ["My part", "Chose the direction, cut what was too much, had the agent write down the steps it skipped"], ["Team", "Our internal Claude agent, and the teammates who asked for and built some of these"], ["Started", "October 2026, on the tool our team plans trainings with"]]
figure: ["18", "layouts for a page we ended up removing"]
links: [["The skill on GitHub", "https://github.com/spark33/spark33.github.io/tree/main/skills/ui-redesign-variants"]]
---

Ask an AI agent for a better layout and you'll have one in minutes, with the same parts moved around until something looks fresh. But people spend most of their time on other sites, and <span data-pen="highlight-1">they expect yours to work the way those do</span>.[^1]

So I taught our agent to look first. It’s a Claude-based agent in our team’s Slack that can read our repos, run a browser and publish pages. For redesigns it now has a skill.[^2] It measures the page, studies products that already solve the same problem, draws several versions, then looks for what’s wrong with them. After that I choose. Here’s the redesign the skill came out of, and some we’ve used it on since.

## Three variants, then a fourth

In October I asked for a redesign of the internal tool our team plans trainings with. There was no skill yet:

> I want to do a full redesign. Show multiple variants of each of the pages, based on references from other similar services.

Its calendar had a title, a month picker and a legend above the first day, 287px in all.

<figure class="pxs">
<div class="pxrow">
<div class="px"><i style="--h:287px"><span>287px of header</span></i><b>Before</b></div>
<div class="px"><i style="--h:104px"><span>104px at most</span></i><b>Every variant</b></div>
</div>
<figcaption>Where the calendar starts on a 900px screen. The rule from the agent’s principles file: everything above the main module fits in 104px.</figcaption>
</figure>

The agent drew three versions of the calendar, each modeled on a real product. Then I asked it to look for problems in its own work. It walked through each version as five kinds of users, and none of the three showed which trainings still needed a lesson plan. So it built a fourth from the best parts.

<figure class="mo mo-mix" data-a="Three variants" data-b="The fourth">
<div class="mo-s">
<div class="v A"><div class="w grid"></div><p><b>A</b> Google Calendar</p></div>
<div class="v B"><div class="w grid"></div><div class="w aside"></div><p><b>B</b> Notion Calendar</p></div>
<div class="v C"><div class="w time"></div><p><b>C</b> Float</p></div>
<div class="v D"><div class="w grid" data-from=".A .grid"></div><div class="w time" data-from=".C .time"></div><i class="flag"></i><i class="flag f2"></i><i class="flag f3"></i><p><b>D</b> A’s month, C’s timeline as a second view, and a mark on each training that’s missing something</p></div>
</div>
<figcaption>A drawing of the four variants and the products they’re modeled on.</figcaption>
</figure>

<figure class="ba wide">
<div><p class="ba-l">Before</p><img src="/writing/redesign-skill/calendar-before.webp" data-en alt="The training calendar before: the month in large red type, a line about the page, a month picker and a legend, and only then the first week" loading="lazy" width="1440" height="900" data-spot="245 0 522 708"></div>
<div><p class="ba-l">After</p><img src="/writing/redesign-skill/calendar-after.webp" data-en alt="The fourth version: one header and one toolbar, then the whole month, with small marks on the trainings that are missing something" loading="lazy" width="1440" height="900" data-spot="220 0 522 708"></div>
<figcaption>The training calendar, October 2026. Before is the old page with no trainings in it. After is the fourth version as a prototype, with made-up organizations and trainers.</figcaption>
</figure>

A teammate built the redesign with the agent, and it was merged the same day.

Then people used the new pages, and about half of it changed within 48 hours.

<figure class="kept">
<div><b>Survived</b>
<ul>
<li>The fixed sizes: header, controls, type</li>
<li>The calendar’s structure</li>
</ul></div>
<div><b>Reworked</b>
<ul>
<li>The dashboard, reversed the same day</li>
<li>The organization drawer, now one table</li>
<li>Accounts, cut back to a single table of people</li>
<li>Organization detail, cut down again two days later</li>
</ul></div>
<figcaption>The training admin, 48 hours after the redesign merged.</figcaption>
</figure>

Three of the four reworks took things away.

The evening it merged, I had sent the agent one more message:

> Remember the approach we took in this thread as a skill or something so we can do it again.

## Each rule is a step it skipped once

The next day I asked for a list page with fewer status colors, and told it to use its UX design skills. Three minutes later there was a pull request against the real repo, with every status turned gray, before I'd seen a single alternative. At my request it closed that one and made prototypes. They copied the products any AI model would name first, so I asked:

> Did you really run my redesign skill? Can we look for other comparable sites too? Anything with a similar IA even if they're not in the AI space?

"Only partly," it said. It had picked them from memory and skipped looking for problems. IA is information architecture, meaning what's on a page and how it's organized. So the agent wrote this page's IA in one line, "a list of things you made, plus a visibility setting, a review status, and favorite and ⋯ menus," and went looking for products with the same one.

<figure class="refs">
<ul role="list">
<li><img src="/writing/redesign-skill/github.webp" alt="Three rows of a GitHub repository list. Each name has the word Public beside it in a gray outline" loading="lazy" width="476" height="252"><p><b>GitHub</b> Public is a gray outline.</p></li>
<li><img src="/writing/redesign-skill/spaces.webp" alt="Two cards on Hugging Face Spaces, one red and one blue. Each has a small chip that says it’s running" loading="lazy" width="476" height="252"><p><b>Hugging Face Spaces</b> The color belongs to the Space. Its status is a small chip.</p></li>
<li><img src="/writing/redesign-skill/app-store.webp" alt="Apple’s help page: a red indicator means you need to act before the app distributes, a yellow one that a process is still happening, a green one that the app is ready for distribution" loading="lazy" width="476" height="252"><p><b>App Store Connect</b> Yellow means it’s still happening. Red means it needs you.</p></li>
<li><img src="/writing/redesign-skill/polaris.webp" alt="Shopify’s status badges: Active and In stock in green, Scheduled and Low stock in orange, Archived and Out of stock in red" loading="lazy" width="476" height="252"><p><b>Shopify Polaris</b> The counter-example: the whole badge is colored.</p></li>
</ul>
<figcaption>Four of the references. The research was in October; these captures are from December 2026. App Store Connect needs a login, so that one is <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-submission-statuses/">Apple’s help page</a>. Polaris is from <a href="https://shopify.dev/docs/api/app-home/latest/web-components/feedback-and-status-indicators/badge">its badge guide</a>.</figcaption>
</figure>

The skill now opens with six rules. The first three came from that day:

1. A redesign request means prototypes, not a pull request.
2. Every step runs, even for one component. If one is skipped, the reply says so first.
3. References come from research, not memory, and every variant has to point at one.

It's public, rewritten without anything specific to our tools, and works with Claude Code, Codex, Cursor and others:

```sh
npx skills add spark33/spark33.github.io --skill ui-redesign-variants
```

## Eighteen layouts for a page we removed

Baze had a page called Personalize, for what the AI remembers about you and the data it can use. The page went through eighteen layouts in three rounds. The first six showed the data well but felt flat. My note:

> Great for displaying data, but doesn't really represent the personality behind each data type, and doesn't quite feel like a "Personalize" page.

One reason was that the agent had drawn letters in place of the connector logos the product already had. A layout from the second round looked good to me, but the agent opened the third by correcting itself. The categories and dates that made that one look rich were made up, and our API had neither.

<figure>
<img src="/writing/redesign-skill/studio-18.webp" alt="Eighteen small pictures of the Personalize page in three rows of six, from plain lists in the first row to profile pages with a blue-green orb and charts in the other two" loading="lazy" width="1480" height="466">
<figcaption>All eighteen, October 2026, one round to a row. Blurred so that nobody’s name or saved memories can be read.</figcaption>
</figure>

None of them shipped as its own page. My call was to merge it into Studio, where people already make their chatbots. The overview mostly counted what was on the other tabs, so it went. Old links still land in the right place.

<figure class="ba join">
<div><p class="ba-l">Before <span>Two pages</span></p><div class="pgs"><div class="pg"><b>Personalize</b><ul role="list"><li><del>Overview</del></li><li>Memory</li><li>Data connections</li></ul></div><div class="pg"><b>Studio</b><ul role="list"><li>My chatbots</li></ul></div></div></div>
<div><p class="ba-l">After <span>One page</span></p><div class="pgs"><div class="pg"><b>Studio</b><ul role="list"><li>My chatbots</li><li>Memory</li><li>Data connections</li></ul></div></div></div>
<figcaption>A drawing of what moved. The overview was dropped.</figcaption>
</figure>

<figure class="ba wide">
<div><p class="ba-l">Before, Personalize</p><img src="/writing/redesign-skill/studio-before.webp" data-en alt="Personalize: a wide dark banner that counts chats, memories and data sources, then a sentence that counts them again and two cards" loading="lazy" width="1440" height="580" data-spot="345 76 572 340"></div>
<div><p class="ba-l">After, Studio</p><img src="/writing/redesign-skill/studio-after.webp" data-en alt="Studio: my chatbots, memory and data connections in one side list, the counts in a small card over it, and two chatbots beside them" loading="lazy" width="1440" height="580" data-spot="246 60 572 340"></div>
<figcaption>A test account. The counts now show once, in one small card. Chat titles and one chatbot name blurred.</figcaption>
</figure>

## Eleven menu items, five jobs

A professor had built a question bank and wanted advice on its UX. The menu had an item for every feature, so putting together one exam meant visiting several of them.

The agent looked at how Canvas and Blackboard organize the same work. There, a course is something you're *in*, and everything you open belongs to it. We regrouped the menu around what a professor sits down to do.

<figure class="ba menu">
<div><p class="ba-l">Before <span>By feature</span></p><div class="nv"><ul role="list"><li>Overview</li><li>Courses</li><li>Question library</li><li>AI questions</li><li>Review</li><li>Exam blueprint</li><li>Interview exams</li><li>Oral questions</li><li>Results</li><li>Export</li><li>Guide</li></ul></div></div>
<div><p class="ba-l">After <span>By job</span></p><dl class="nv by"><div><dt>Home</dt><dd><ul role="list"><li>Overview</li></ul></dd></div><div><dt>Questions</dt><dd><ul role="list"><li>Question library</li><li>AI questions</li><li>Review</li><li>Oral questions</li></ul></dd></div><div><dt>Exams</dt><dd><ul role="list"><li>Exam blueprint</li><li>Interview exams</li></ul></dd></div><div><dt>Results</dt><dd><ul role="list"><li>Results</li></ul></dd></div><div><dt>Course setup</dt><dd><ul role="list"><li>Courses</li><li>Export</li></ul></dd></div><div><dt>Help</dt><dd><ul role="list"><li>Guide</li></ul></dd></div></dl></div>
<figcaption>A drawing of the menu, with its labels translated. Everything is still there. The guide sits apart, under the five jobs.</figcaption>
</figure>

The question library was one page with every question on it, each as a full card, approved one card at a time.

<figure class="ba lens">
<div><p class="ba-l">Before <span>Every question on one page, <b class="nowrap">117 screens</b> long.</span></p><div class="len" data-n="117" aria-hidden="true"></div></div>
<div><p class="ba-l">After <span><b>Pages of 50.</b> This is one. Twenty rows show at once, and you can approve them in bulk.</span></p><div class="len" data-n="2.5" aria-hidden="true"></div></div>
<figcaption>Each box is one 1080px screen. The old page measured 126,461px. At twenty rows a screen, a page of 50 is about two and a half screens.</figcaption>
</figure>

The agent's first full version fixed the structure, then filled it to the edges. My note this time:

> Some of the designs have resulted in some very dense and verbose pages.

<figure class="drop">
<dl>
<div><dt>New exam</dt><dd class="was" style="--n:68"><span>Its version</span><i></i><b>68</b></dd><dd style="--n:41"><span>After my note</span><i></i><b>41</b></dd></div>
<div><dt>Course setup</dt><dd class="was" style="--n:108"><span>Its version</span><i></i><b>108</b></dd><dd style="--n:31"><span>After my note</span><i></i><b>31</b></dd></div>
</dl>
<figcaption>Buttons, fields and menus on the screen at 1920×1080. New exam went from 68 to 41, and Course setup from 108 to 31.</figcaption>
</figure>

## Save was below the edge

Our coding agent sometimes stops to ask for something, like an API key. It asks in a card over the message box, in a space 360px tall. This card was 542px.

<figure class="ba">
<div><p class="ba-l">Before <span>The black box is what you could see. <b>Save</b> was under it, and so was the next card.</span></p><div class="edge past" aria-hidden="true"><div class="crd"><b>API keys</b><div class="fl"><i class="tx"></i><i></i><i></i><i></i></div><u>Save</u></div><div class="crd next"><b>The next card</b></div></div></div>
<div><p class="ba-l">The version it drew <span>One card at a time. The fields scroll, and the title and <b>Save</b> stay put.</span></p><div class="edge" aria-hidden="true"><div class="crd"><b>API keys</b><div class="fl"><i></i><i></i><i></i></div><u>Save</u></div></div></div>
<figcaption>A drawing. Before is to scale.</figcaption>
</figure>

A teammate ran the skill on this one. The other coding tools it studied treat a request as one decision, with the buttons right there. The version it drew does the same.

## What I'd do differently

First, narrow the scope before anything gets built. On the training tool I asked for the layout, the colors and the usability all at once, which made the request too general. Next time I'd start with the big picture, then go through one concern at a time.

Then, record how people use the old page before drawing a new one. This piece can show what changed and why, but not by how much.

*Written with my agent from an interview and our work logs.*

[^1]: Jakob Nielsen wrote this down in 2000. It's known as Jakob's Law.
[^2]: A skill is a markdown file with a name, a trigger and a procedure, which loads into any session that matches.
