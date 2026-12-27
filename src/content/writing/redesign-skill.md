---
title: Teaching an AI agent to research before it redesigns a UI
dek: Twenty prototypes in twenty minutes were the easy part. Making it study what already works, and why, took two days and three rules.
lens: Building
order: 3
stage: essay
updated: 2026-11-30
keywords: ["AI agent UI redesign", "Jakob's Law", "don't reinvent the wheel UX", "Claude agent skills", "research by information architecture", "red-teaming design variants"]
tldr: "People find familiar patterns easier to use, so I had our agent learn to research what works on other platforms, and why, before it redesigns anything. The redesign it learned from was merged the same day, and about half of it was reworked within 48 hours."
glance: [["Built", "ui-redesign-variants, a skill that makes an agent research before it draws"], ["My part", "Asked for the redesign, caught the steps the agent skipped, had it write three rules"], ["Team", "Our internal Claude agent; a teammate built the chosen variants"], ["Prototypes", "20 variants across 7 pages and 10 gaps found, in about 35 minutes for $22"], ["Result", "About half of what we merged was reworked within 48 hours"]]
figure: ["7", "pull requests merged the first day, before the skill existed"]
links: [["The skill on GitHub", "https://github.com/spark33/spark33.github.io/tree/main/skills/ui-redesign-variants"]]
---

Ask an AI agent for a better layout and you'll have one in minutes, with the same parts moved around until something looks fresh. But people find familiar patterns easier to use. Jakob Nielsen wrote in 2000 that users spend most of their time on other sites, so they expect yours to work the way those do.[^3] I wanted our agent to look at what works on other platforms, and why, before it drew anything.

Our team runs an internal Claude-based Slack agent that can read our repos, run a headless browser and publish pages. I tried it on our training admin, an internal tool with seven pages, including a calendar, a lesson builder and a table of organizations. Nothing was broken, but the pages felt messy, and the headings and controls took up too much room.

[Screenshot: The training admin calendar as it was, with the 287px above the first day marked: title, month picker, legend.]

## Every variant names what it copies

At 10:52 on a Tuesday in October, I posted this in our frontend channel:

> The training internal tools pages feel a bit messy from a UI/UX perspective. I want to do a full redesign. Show multiple variants of each of the pages, based on references from other similar services. It also is missing some design system details like spacing, and UX principle priorities like whether the prioritized module or UI really feels like the primary element on the page (e.g. the calendar view has 20vh reserved for the heading and controls).

20vh is a fifth of the screen's height. The agent captured the real app and measured it, and the calendar grid started 287px down a 900px screen, so closer to a third. The lesson builder's content started at about 640px.

<figure class="pxs">
<div class="pxrow">
<div class="px"><i style="--h:287px"><span>287px of header</span></i><b>Before</b></div>
<div class="px"><i style="--h:104px"><span>104px at most</span></i><b>Every variant</b></div>
</div>
<figcaption>Where the calendar starts on a 900px screen. The rule from the agent’s principles file: everything above the main module fits in 104px.</figcaption>
</figure>

Then it made the parts every variant would share: our existing design tokens, a page frame with the real sidebar, mock data shaped like the real thing, and a short principles file. Separate agents were going to draw the variants, and this kept them all looking like the same product.

Only then did it start several sub-agents in parallel. Each variant had to name a real product, a concrete layout and the interactions that had to work.

[Screenshot: The three calendar variants side by side, each labeled with the product it copies: Google Calendar, Notion Calendar with a side rail, a timeline like Float.]

[Screenshot: The variants index the agent published: twenty clickable variants across seven pages, each next to a screenshot of the page as it is.]

## Red-teaming against the user stories

Next I asked the agent to go looking for problems in its own variants:

> Do a red team pass with use cases and user stories in consideration and create new variants if needed based on those critiques. Indicate your final recommendation on the prototype.

It pulled five personas from the product's planning docs, walked each variant through the end-to-end flow, and reran everything at 1280×800, the laptop someone carries to an on-site training. It found ten gaps, among them:

- No calendar showed which trainings still needed a lesson plan.
- The QR code for the day was behind a hover-only icon. That fails on a touch screen at the venue.

[Screenshot: The red-team report: five personas walked through each variant at 1280×800, with the ten gaps listed.]

It built a fourth variant where a page needed one, mostly from the best parts of the others, then gave one recommendation per page.[^1]

## Built in an afternoon

A teammate built the chosen variants with the agent that same afternoon. Seven pull requests, the first opened at 13:43, all merged by 18:25. Plus 11.4k lines, minus 3.0k. The prototypes used the same tokens as the code.[^4]

<figure class="day">
<ol role="list">
<li style="--a:0;--b:4.42"><b>10:52</b> <span>I posted in the channel. Twenty prototypes about 20 minutes later</span></li>
<li style="--a:37.75;--b:73.73"><b>13:43 to 16:26</b> <span>Seven pull requests opened</span></li>
<li style="--a:99.56;--b:100"><b>18:23 to 18:25</b> <span>All seven merged</span></li>
</ol>
<figcaption>That Tuesday, to scale: seven and a half hours from my message to the last merge. Gray is the time in between.</figcaption>
</figure>

There was no skill yet. That evening, with the redesign already merged, I sent the agent one more message:

> Remember the approach we took in this thread as a skill or something so we can do it again.

It wrote one and named it `ui-redesign-variants`.[^2]

## Each rule is a step it skipped once

The next day I had a list page with too many status colors. I asked the agent for a redesign that cut them down, and told it to "use your UX design skills." Three minutes later I had a pull request against the real frontend repo, with every status turned gray. Nobody had looked at alternatives yet.

[Screenshot: The pull request it opened three minutes in, every status turned gray, before anyone had seen alternatives.]

> I didn't want a PR yet. Close that. Show me your usual redesigned prototype designs.

It closed the pull request and made four prototypes. They were fine, but they copied the usual names, like Notion, Linear, Vercel and Figma. So I asked:

> Did you really run my redesign skill? Can we look for other comparable sites too? Anything with a similar IA even if they're not in the AI space?

It answered "only partly." It had picked the references from memory and skipped the red team.

Then it did the research properly. IA is information architecture, meaning what's on a page and how it's organized. The agent wrote this page's IA as one line, "a list of things you made, plus a visibility setting, a review status, and favorite and ⋯ menus," and went looking for products with the same one, outside AI too.

<figure class="refs">
<ul role="list">
<li><img src="/writing/redesign-skill/github.webp" alt="Three rows of a GitHub repository list. Each name has the word Public beside it in a gray outline" loading="lazy" width="476" height="252"><p><b>GitHub</b> Public is a gray outline.</p></li>
<li><img src="/writing/redesign-skill/spaces.webp" alt="Two cards on Hugging Face Spaces, one red and one blue. Each has a small chip that says it’s running" loading="lazy" width="476" height="252"><p><b>Hugging Face Spaces</b> The color belongs to the Space. Its status is a small chip.</p></li>
<li><img src="/writing/redesign-skill/app-store.webp" alt="Apple’s help page: a red indicator means you need to act before the app distributes, a yellow one that a process is still happening, a green one that the app is ready for distribution" loading="lazy" width="476" height="252"><p><b>App Store Connect</b> Yellow means it’s still happening. Red means it needs you.</p></li>
<li><img src="/writing/redesign-skill/polaris.webp" alt="Shopify’s status badges: Active and In stock in green, Scheduled and Low stock in orange, Archived and Out of stock in red" loading="lazy" width="476" height="252"><p><b>Shopify Polaris</b> The counter-example: the whole badge is colored.</p></li>
</ul>
<figcaption>Four of the references. The research was in October; these captures are from December 2026. App Store Connect needs a login, so that one is <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-submission-statuses/">Apple’s help page</a>. Polaris is from <a href="https://shopify.dev/docs/api/app-home/latest/web-components/feedback-and-status-indicators/badge">its badge guide</a>.</figcaption>
</figure>

That research turned up a bug in our product. One status was shown to the item's owner as a different one, so they'd never find out about it. Every comparable product shows it as a status of its own.

I told the agent to "update the redesign skill to make sure this is done next time," and it added three rules at the top:

1. A redesign request means prototypes, not a PR. No repo edits until someone picks a variant.
2. Every step runs, even for one component. Scale the counts down, never the steps. If a step is skipped, the first line of the reply says so.
3. References come from research, not memory. Describe the IA in one line, find six to eight products with the same IA, including ones outside your domain, and include one counter-example. Every variant points back at that list.

Each rule has its date and the reason beside it, so nobody trims it away later.

I use the skill now to get agents straight from an issue to architecture and design. That also takes a design system with its basic rules written down. For the training admin they're things like five type sizes, 32px controls, one filled button per page, and color only where it means something.

The skill is public, rewritten without anything specific to our tools and with three more rules at the top. It works with Claude Code, Codex, Cursor and the other agents the `skills` CLI supports:

```sh
npx skills add spark33/spark33.github.io --skill ui-redesign-variants
```

## Cut back in two days

Meanwhile, two teammates had started using the redesigned training admin, and about half of it was reworked within 48 hours of the merge.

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

Three of the four reworks cut things back.

[Screenshot: The calendar page before and after, in production, at the same window size.]

Next time I'd narrow the scope before anything gets built. I think asking for everything at once, the layout and the colors and the usability, makes the request too general. I'd start with the big picture, then go through one concern at a time, and build once the scope is clear.

## The agent also does motion and video

For animation, the agent uses skills written by Emil Kowalski, a design engineer. They cover building a new animation, giving existing motion a strict review, and auditing the animation across a whole codebase.

For demo videos, it builds on a method a teammate came up with. It rebuilds our UI as components instead of recording the screen, so every frame can be edited. You mark a region on a review page and paste back a timestamp, the area and a comment, and each round is one re-render. Camera moves follow written rules, like eased curves and a zoom that changes on a log scale, so a push-in doesn't kink or stutter.

When a release video is finished, a model watches it and answers ship, fix or reshoot. It flags narration that drifts out of sync with the picture, and personal data such as an email address left in a sidebar. A release video costs about $0.05–0.10.

A demo made from rebuilt UI doesn't show the real product running, though. When we need to show that a feature works, the agent logs into the real product, runs the flow in a headless browser and records it.

*Drafted with my agent from an interview.*

[^1]: Both passes took about 35 minutes and $22.
[^2]: A skill is a markdown file with a name, a trigger and a procedure, which loads into any session that matches.
[^3]: This is known as Jakob's Law. Parts of our own product will look familiar too: the learning platform is a lot like Duolingo's, and the store is a lot like the App Store.
[^4]: One gap: the spacing steps and the 44px row height were deferred and never made it into the theme.
