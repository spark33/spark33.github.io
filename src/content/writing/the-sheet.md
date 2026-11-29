---
title: We replaced Jira with a board that updates itself
dek: It's shaped like the spreadsheet the team really planned in, and wired to Slack, GitHub and our agent. The record comes out of the work now, and our meetings are only for the calls a person has to make.
lens: Building
order: 1
stage: essay
updated: 2026-11-26
project: baze
keywords: ["what comes after agile", "AI agent project management", "double diamond for engineering teams", "replacing Jira with an internal tool", "pave the cowpaths"]
tldr: "Under agile, keeping the board true was a ritual people performed. Build the tool in the team's own shape and words, wire it to where the work already happens, and the board keeps itself. Then meetings can skip the status and the why, and go straight to the decisions."
glance: [["Built", "A planning tool shaped like our spreadsheet, in place of Jira"], ["My part", "Built the first version; run the meetings where the diamonds close"], ["Team", "About ten people, shipping almost every week"]]
figure: ["1½", "weeks to the first version"]
links: [["Baze case study", "/work/baze/"], ["baze.co", "https://baze.co"]]
---

Nobody on our team updates the board anymore. It updates itself from the work, and that changed what our meetings are for.

Waterfall kept the plan in a document someone wrote up front. Agile moved it onto a board and made keeping that board true a team ritual: the standup, the grooming session, the ticket you're supposed to drag to the next column. Most of that ritual exists because the board can't see the work, so somebody has to tell it. I don't have a name for what comes after, and I'm wary of anyone who does. But I've watched one small version of it on the team that builds Baze, about ten people who ship almost every week and who, until this September, planned in a spreadsheet.

## The board was a second job

Our plan lived in one Google Sheet. You could see who was doing what, and when, at a glance.

[Screenshot: The planning Google Sheet for one release. A row per person, a column per week, each task a merged cell across the weeks it took, and the two top rows with the week's key dates and the release stage. Blur names if needed.]

What the sheet couldn't hold was state. Whether a task was in progress or on staging lived in Jira, and the only link between the two was a ticket key somebody pasted into a cell. In the end neither one knew what had shipped.

[Diagram: One feature in three places: the frontend engineer's row and the backend engineer's row in the sheet, and its Jira ticket. The only link is a ticket key pasted into a cell. Mark where it broke: one half slips and the other doesn't know, and moving the feature to the next release means editing both tools.]

Nobody was being lazy. The team planned in one tool and reported in another, and keeping them in sync was a second job on top of the real one. Moving to Linear or Monday would have kept that second job and added a new board to learn. So I built the grid.

[Screenshot: The tool's timeline for the same weeks as the sheet above. Same rows and columns; each block is now a task with an owner, a status and a release.]

## Pave the path, obliterate the detour

The W3C's [HTML design principles](https://www.w3.org/TR/html-design-principles/#pave-the-cowpaths) include one called "pave the cowpaths": "When a practice is already widespread among authors, consider adopting it rather than forbidding it or inventing something new." Our team's widespread practice was a spreadsheet.

The famous objection is older: "It is time to stop paving the cow paths."[^1] Put software over an old process and you get the old process, faster. He's right, but the grid wasn't what was broken. People planned in it every day. The broken part was the second system next to it.

I moved over the parts of the sheet and Jira that already worked, then fixed the parts that hurt. The first version took me a week and a half.[^2]

[Video: Screen recording, about 30 seconds. Drag a task from one release to the next, open the side drawer on a task, then edit the FE and BE halves of one feature together.]

On top of the grid I only added what the sheet couldn't do: one spec for both halves of a feature, status names taken from our deploy pipeline, and a release view that warns when the plan doesn't add up.

[Screenshot: One feature's spec. Requirements and decisions in one place, the FE and BE parts side by side, each with its own owner, dates and status.]

<figure class="flow">
<ol>
<li>기획 중<small>planning</small></li>
<li>개발 준비 완료<small>ready</small></li>
<li class="gh">진행 중<small>PR opened</small></li>
<li class="gh">dev 머지<small>merged to dev</small></li>
<li>staging 머지<small>on staging</small></li>
<li class="gh">완료<small>on main</small></li>
</ol>
<p class="loop">Plus “dev QA fix 중” and “staging QA fix 중” for work that bounced back from QA.</p>
<figcaption>The statuses are the deploy pipeline. GitHub moves a task through the outlined ones by itself.</figcaption>
</figure>

[Screenshot: The release view. Every feature's BE and FE listed together, with the warnings showing: backend finishing after frontend, a date past the release, work scheduled on someone's day off.]

Nobody needed onboarding. The rows and columns were the sheet everyone had looked at every day, and the status and release names were the words we already said in meetings. There was no training session, and there's still no "how we use the tool" page.

## The record falls out of the work

None of the integrations needed a rulebook about what to write where, because the tool uses the words the work already produces.

[Video: Screen recording. A PR opens on a feat/TASK-KEY branch and the task moves to 진행 중. It merges to dev and the task moves to dev 머지. It reaches main and the task moves to 완료, with the PR link on the task.]

[Screenshot: A Slack thread where someone asks the company agent to turn the thread into tasks, and the agent's reply listing the tasks it made with their FE and BE parts.]

Every weekday evening the agent reads the day's team channels and meeting notes, applies what's clearly settled (a decision, a release that moved, a merged PR) and asks the owner about anything that needs judgment.

The agent reads the same screen, in the same words, as everyone else, so there was very little to explain to it. I think this carries over to any team: an agent is one more user, and it needs the same short distance between the tool's words and the team's words that people do. If your data model needs a long prompt to explain it to the agent, it'll need a training doc for the humans too.

The same wiring is how the rough first version kept growing. Once I agreed a feature was needed, anyone on the team could add it or change it, with the agent's help.[^3]

Anyone in the company can open the releases page or ask the agent, and the answer is current, because nobody had to type it in.

## Meet only where the diamonds close

Once the board kept itself, the way we build features changed with it. We run each feature as a [double diamond](https://www.designcouncil.org.uk/our-resources/the-double-diamond/), the Design Council's model of opening up to explore and closing down to decide, done twice: once on the problem, once on the solution. Between people, the work moves the way Dan Mall and Brad Frost describe in [the hot potato process](https://danmall.com/posts/hot-potato-process): small, frequent passes back and forth instead of one big handoff.

In the opening halves, each engineer works on their own with the AI. By the time a feature reaches its first meeting, the Slack discussion and the business reasons behind it are already in the task, because the agent put them there. The engineer has had a day with the problem to think about how it should be solved.

[Screenshot: A task as it arrives at its first meeting, with the Slack discussion and the business reasons already on it, added by the agent.]

So we only meet where the diamonds close. I proposed these meetings and I run them.

Our feature meetings used to open with the business context and why we needed the feature at all. Now everyone walks in on the same page, so we go straight to the ERD and the wireframes or prototype and ask whether what we've architected solves the business problem.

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
<figcaption>AI works with each engineer where the diamonds open. People meet where they close.</figcaption>
</figure>

This is a team of about ten that planned in a spreadsheet. A big org with compliance requirements has a different problem.

The project itself was never that important. What I'd bring anywhere is the habit behind it: find where the team's process chokes (for us, a board that couldn't see the work) and build the fix together with the team, agent included. I still haven't written the "how we use the tool" page.

*Drafted with my agent from my own draft and an interview; edited by me.*

[^1]: Michael Hammer, "Reengineering Work: Don't Automate, Obliterate," *Harvard Business Review*, 1990.
[^2]: A teammate helped me move it from a standalone app to behind Cloudflare Access.
[^3]: One backend engineer wanted a status filter on "My tasks," so they opened a pull request and added it.
