---
title: We replaced Jira with a board that updates itself
dek: I kept the parts of our spreadsheet and Jira that worked, fixed the parts that were a pain, and connected it all to GitHub and Slack. Now anyone in the company can look up what’s going out when.
lens: Building
order: 1
stage: essay
updated: 2026-12-27
project: baze
keywords: ["what comes after agile", "AI agent project management", "building internal tools with an AI agent", "double diamond for engineering teams", "replacing Jira with an internal tool"]
tldr: "I built a planning tool from the parts of our spreadsheet and Jira that worked, and connected it to GitHub and Slack. Pull requests move tasks along, and our company agent turns Slack threads into tasks. Engineers get the background on a feature before we meet, so feature meetings start from the design."
glance: [["Built", "A planning tool shaped like our spreadsheet, in place of Jira"], ["My part", "Directed the build; set up and run the feature meetings"], ["Connected to", "GitHub, Slack and our company agent"]]
figure: ["1½", "weeks to the first version"]
links: [["Baze case study", "/work/baze/"], ["How the agent learned to redesign", "/writing/redesign-skill/"], ["baze.co", "https://baze.co/en/"]]
lead: /writing/the-sheet/timeline.jpg
---

Our team makes Baze, which puts a lot of AI models in one account, and we ship almost every week. We used to plan those releases in a Google Sheet, track the work in Jira and keep our testing notes in Notion. In September 2026 I started on one tool to replace all three. The first version took a week and a half, and we closed Jira in mid-October.

Most of the board updates itself now, from GitHub and Slack. That also changed what we talk about in meetings.

## The sheet, Jira and Notion

Our plan lived in one Google Sheet. You could see who was doing what, and when, at a glance.

<figure data-note="typed in by hand, every one" data-target="12.6 21.4 7.6 2.8" data-target-phone="28.4 21.4 6.6 2.8">
<img src="/writing/the-sheet/old-sheet.jpg" data-en alt="The September 2026 tab of the old planning sheet. Weeks run across the top from 9/1 to 9/18, with a row for the week’s key dates and a row for the release stage, such as ‘R21 Dev + QA; R22 Dev’ and ‘R22 deploy’. Below, each person has a colored block of rows, and each task is a merged cell, many with a Jira key like FTC-2055 typed under its title" loading="lazy" width="1310" height="824" data-phone="0 0 515 683">
<figcaption>The old sheet, September 2026: a block of rows per person, the weeks across the top, and each task’s cell stretched over the days it took. The top rows hold the week’s key dates and release stage. Every Jira key was typed in by hand. Names blurred.</figcaption>
</figure>

What the sheet couldn't hold was state. Whether a task was in progress or on staging lived in Jira, and the only link between the two was a ticket key somebody pasted into a cell. You couldn't tell from either one alone what had shipped. The sales team had to check both to find out what was going out when, and they weren't used to Jira.

Notes from testing a release went to a third place, Notion. Initials in brackets meant an owner, two question marks meant nobody knew, and a crossed-out line meant done. It was quick to write, but the sheet and Jira never knew about any of it.

So I built one tool for all of it, laid out like the sheet.

<figure data-note="releases get their own row" data-target="11.8 12 2.8 2.4" data-target-phone="35.9 12 3.2 2.4">
<img src="/writing/the-sheet/timeline.jpg" data-en alt="The tool’s timeline for three weeks from November 23. Days run across the top, a release row marks R30 QA, R31 QA and the R31 release on December 7, and one person’s row below holds task cards that stretch across their days, each labeled with its release and ship date, like ‘R32 · out 12/15’" loading="lazy" width="1600" height="730" data-phone="539 0 534 602">
<figcaption>The same layout in the tool, late November 2026. Each person still gets a row and the weeks still run across the top. Releases get a row of their own, and each task is a card across its days. Names, avatars and six task titles blurred.</figcaption>
</figure>

## The parts I kept and the parts I fixed

I first moved over what already worked, the timeline and the side drawer with a task's details. Then I fixed what hurt: moving work from one release to the next, switching between Jira and the timeline to update release dates, and editing a feature's frontend and backend tasks one by one, because Jira had no subtasks on its timeline.[^2]

<figure>
<video controls data-play="70" muted playsinline preload="metadata" poster="/writing/the-sheet/drag-drawer.jpg" width="1600" height="900" aria-label="Screen recording of the project board: a feature card is dragged from R32 to R33, its side drawer opens, the shared spec is edited, then the FE and BE statuses are changed"><source src="/writing/the-sheet/drag-drawer.mp4" type="video/mp4"></video>
<figcaption>The project board, in Korean, with throwaway test data. One drag moves a feature from one release (R32) to the next (R33). The frontend (FE) and backend (BE) tasks share one spec in the side drawer, so it’s edited once, and then each task’s status is changed. Names blurred.</figcaption>
</figure>

Then I added what the sheet couldn't do: one spec for both halves of a feature, status names taken from our deploy pipeline, and warnings on the cards and in a task's details when the plan doesn't add up.

<figure class="flow">
<ol>
<li>Planning<small lang="ko">기획 중</small></li>
<li>Ready<small lang="ko">개발 준비 완료</small></li>
<li class="gh">PR opened<small lang="ko">진행 중</small></li>
<li class="gh">Merged to dev<small lang="ko">dev 머지</small></li>
<li>On staging<small lang="ko">staging 머지</small></li>
<li class="gh">On main<small lang="ko">완료</small></li>
</ol>
<p class="loop">Plus “dev QA fix” and “staging QA fix” for work that bounced back from QA.</p>
<figcaption>The statuses are the deploy pipeline. GitHub moves a task through the ones in solid boxes by itself.</figcaption>
</figure>

<figure>
<img src="/writing/the-sheet/warnings.jpg" data-en alt="The timeline with a task’s detail panel open. A card for a newsletter feature in R32 has a warning triangle, and in the panel the BE tab and the backend assignee row carry the same triangle, beside the spec and its open questions" loading="lazy" width="1600" height="1139" data-phone="580 513 560 626">
<figcaption>A plan check on the timeline. The backend half of a newsletter feature in R32 is scheduled to finish after its frontend, so its card and the BE tab in its details both carry a warning. Names blurred.</figcaption>
</figure>

There wasn't much to teach. The rows and columns were the sheet everyone had looked at every day, and the status and release names were the words we already said in meetings.

## How I work on it with our agent

I work on the tool the way I now do most of my frontend work: through the agent in our team's Slack. My requests rarely start as specs. Usually it's a screenshot and a note, or a screen I've noticed that wastes space.

<figure class="lanes">
<p class="key"><span class="me">Me</span><span class="ag">The agent</span></p>
<ol>
<li class="me">Notice something off</li>
<li class="ag">Research it, with sources</li>
<li class="ag">Measure the screen, prototype options</li>
<li class="me">Choose an option</li>
<li class="ag">Open the PRs, review, triage every comment</li>
<li class="ag">Capture before and after</li>
<li class="me">Say “merge”</li>
<li class="me">Turn the miss into a rule</li>
</ol>
<figcaption>One loop, from a screenshot to merged code. I do four of the steps and the agent does the rest.</figcaption>
</figure>

The agent researches first, and keeps what's best for the user apart from what's easy to build.[^3] Then it makes a prototype page. That has the current screen with its measurements, a few references from other products, and two or three options I can click through, on our own design tokens and with messy data. The agent says which one it would pick. I wrote up how the agent learned to work like this [in another piece](/writing/redesign-skill/).

<figure class="ba">
<div><p class="ba-l">Before</p><img src="/writing/the-sheet/card-before.jpg" data-en alt="A Baze vibe-coding project card before the redesign: a café app preview on top, then a blurred project name, a gray ‘idle’ status, ‘20 hours ago’ and an ‘app off’ tag stacked in three rows" loading="lazy" width="560" height="490"></div>
<div><p class="ba-l">After, option B</p><img src="/writing/the-sheet/option-b.jpg" data-en alt="The same café project’s card in option B: the ‘idle’ status is a small chip on the preview, and under the blurred project name ‘app off’ and ‘20 hours ago’ share one line. At full size, all six cards on the option’s page, the second with its hover menu open" loading="lazy" width="1194" height="818" data-cut="13 182 390 321"></div>
<figcaption>The prototype step on a Baze feature, November 2026: one vibe-coding project card as it was, and the same card in option B, which the agent recommended out of three. It’s one of the six cards on option B’s page. Test projects on our dev server, with some names and web addresses blurred.</figcaption>
</figure>

Once I choose, the work goes into the tool as tasks, one per screen. Every PR has the same definition of done: the reviews pass, every comment is fixed or answered, CI is green, and anything visual comes with before and after captures from the real app.

When all of that is true and I say "merge", it merges. Most of these habits came from something I typed to it while we were working, and at least one I had to say twice.

<figure class="rules">
<ol>
<li><time>Oct 16</time><q>triage all pr comments and get it ready to merge by your standards</q><span>A fixed definition of done for every PR</span></li>
<li><time>Oct 21</time><q>No need to go through a whole new round … for such a small change</q><span>A fast path for small follow-ups</span></li>
<li><time>Oct 28</time><q>I already told you you can merge PRs like this</q><span>“Merge” means merge, once the checks pass</span></li>
<li><time>Nov 10</time><q>Remember this for future redesign work</q><span>The prototype format above</span></li>
<li><time>Nov 10</time><q>You always have caching issues</q><span>Every before-and-after page carries the commit hash and capture time</span></li>
</ol>
<figcaption>Things I typed to the agent in autumn 2026, trimmed, and the rule each one became.</figcaption>
</figure>

The first version needed a lot more to feel intuitive, like hotkeys and notifications. The tool is connected to our company agent, so the whole team could keep building it the same way: once I agreed a feature was needed, anyone could add it or change it.[^4]

## Updates from GitHub and Slack

A pull request on a branch named after the task moves the task through the statuses above. Ask the agent in a Slack thread and it turns the thread into tasks, split into FE and BE, with its reasoning on each and the thread as the source. A task holds what to build, how we'll know it's done and the decisions so far. Quotes and transcripts are one click away, and contract and pricing details stay out.

Every weekday evening it reads the day's team channels and meeting notes, applies what's clearly settled (a decision, a release that moved, a merged PR) and asks the owner about anything that needs judgment. People still move and edit tasks by hand too, and the agent follows the same rules they do: it can't double-book someone or start work on their day off, and its edits show up in the same history.

<figure>
<img src="/writing/the-sheet/merged-task.jpg" data-en alt="The detail panel of a task in R28 titled ‘Mail-bounce page improvements’. Its spec opens by saying three improvements were bundled into one task and why, then begins the first section, on hiding old bounce rows for people who have since signed up" loading="lazy" width="1274" height="547">
<figcaption>A teammate suggested three fixes to the mail-bounce page in Slack. I replied “do it. R28”, and the agent made three tasks, each split into FE and BE. I asked for one, since it was one screen’s work. This is the merged task, with the three fixes as sections of its spec.</figcaption>
</figure>

Anyone in the company, sales included, can open the releases page or ask the agent what goes out when.

## “Didn't we get a similar request before?”

Customers rarely ask for the same thing in the same words, or through the same colleague. Noticing that two requests were really one used to depend on somebody remembering. Now I ask the agent, right in the Slack thread, and it searches past conversations and the plan together.

<figure class="match">
<ul role="list">
<li><b>Sales</b> <q>They’d like a separate budget for the research project.</q></li>
<li><b>Support</b> <q>Everyday chats used up the credits they were saving.</q></li>
<li><b>A customer call</b> <q>Can we stop people from spending this on other things?</q></li>
</ul>
<div><b>Set credits aside for a project</b>
<dl>
<div><dt>Asked by</dt><dd>3 customers, in 3 places</dd></div>
<div><dt>Fits</dt><dd>One setting for all three</dd></div>
<div><dt>Won’t solve</dt><dd>Credits that are already spent</dd></div>
</dl></div>
<figcaption>What a search turns up: three messages, one need. A drawing, with made-up messages.</figcaption>
</figure>

In October, two customers raised the same problem a day apart, in separate threads. Everyday use was draining credits they'd set aside for specific projects. The agent compared the two, recommended one setting for both, and listed what it wouldn't solve. I approved the direction, and both pull requests were up that evening. Other times it tells me we're already building it.

The requests stay attached to the feature, so whoever builds it can see who asked and why.

## Testing notes are tasks as you type them

We test each release together. When the notes were in Notion, the agent turned them into tasks afterwards, and once that list wasn't ready until the next afternoon.

Now the changes in a release sit on the left as a list of things to test. On the right you type what you found, paste a screenshot and name an owner, and it's a task when you press Enter. That has to be as quick as writing a note, or people go back to notes.

[Screenshot: A testing round in the tool: what to test on the left, what we found on the right, with owners and screenshots. Made-up data.]

## Our feature meetings, before and after

We run each feature as a [double diamond](https://www.designcouncil.org.uk/resources/the-double-diamond/). Each engineer explores on their own with the AI and then we meet to decide, and we do that twice, once for the problem and once for the solution. In between we talk often and pass the work back and forth in small pieces, [hot potato](https://danmall.com/learn/process-craft/the-hot-potato-process/) style.

By the time a feature reaches its first meeting, the Slack discussion and the business reasons behind it are already on the task, because the agent put them there, and the engineer has had a day to think about how to solve it.

Our feature meetings used to open with the business context and why we needed the feature at all. Now everyone walks in on the same page, so we go straight to the ERD (a diagram of what's in the feature and how the parts relate) and the wireframes or prototype, and ask whether what we've architected solves the business problem. In the meetings I set up and run, we also fit the frontend and backend together, check that the architecture will scale with the business, and test the feature ourselves the way a user would.

<figure class="dd">
<svg viewBox="-6 0 412 120" role="img" aria-label="A double diamond. The two opening halves are shaded for AI work with each engineer; a dot marks a meeting at each point where a diamond closes.">
<polygon class="op" points="0,60 100,4 100,116"/><polygon class="cl" points="100,4 200,60 100,116"/>
<polygon class="op" points="200,60 300,4 300,116"/><polygon class="cl" points="300,4 400,60 300,116"/>
<circle cx="200" cy="60" r="6"/><circle cx="400" cy="60" r="6"/>
</svg>
<ol>
<li>Discover<small>engineer + AI</small></li>
<li>Define<small>meeting: ERD + prototype</small></li>
<li>Develop<small>engineer + AI</small></li>
<li>Deliver<small>meeting: user testing</small></li>
</ol>
<figcaption>In the shaded halves each engineer works with the AI. The dots are meetings.</figcaption>
</figure>

## What I'm still working on

Filing work is now easier than deciding on it. The agent can write a good task in a minute, but choosing whether to do it still takes a person, so tasks pile up waiting for one.

Testing items don't always get closed, either. A merged pull request moves its task by itself, and what we find in testing needs something like that too.

The question I had in mind for this piece was what comes after waterfall and agile. I think it'll look something like how we work now. The agent keeps the plan up to date from work people are doing anyway, and an engineer gets a day with the problem and the AI before anyone meets about it. We're one team, though, and we've only worked this way since October 2026.

*Drafted with my agent from an interview.*

[^2]: A teammate helped me move it from a standalone app to behind Cloudflare Access.
[^3]: Implementation constraints get their own section, so they can't change the recommendation without my seeing it.
[^4]: One backend engineer wanted a status filter on "My tasks," so they opened a pull request and added it.
