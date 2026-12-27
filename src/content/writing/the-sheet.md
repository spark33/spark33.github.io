---
title: We replaced Jira with a board that updates itself
dek: It’s shaped like the spreadsheet the team really planned in, and I built it through our company agent, where every correction I make becomes a standing rule. The record now comes out of the work, so our meetings are only for the calls a person has to make.
lens: Building
order: 1
stage: essay
updated: 2026-11-30
project: baze
keywords: ["what comes after agile", "AI agent project management", "building internal tools with an AI agent", "double diamond for engineering teams", "replacing Jira with an internal tool", "pave the cowpaths"]
tldr: "Under agile, keeping the board true was a ritual people performed. I built a planning tool in the team’s own shape and words through our company agent, where every correction becomes a standing rule, and wired it to where the work already happens. The board keeps itself, and meetings skip the status and the why and go straight to the decisions."
glance: [["Built", "A planning tool shaped like our spreadsheet, in place of Jira"], ["My part", "Built it with our company agent; run the meetings where we decide"], ["Team", "About ten people, shipping almost every week"]]
figure: ["1½", "weeks to the first version"]
links: [["Baze case study", "/work/baze/"], ["How the agent learned to redesign", "/writing/redesign-skill/"], ["baze.co", "https://baze.co/en/"]]
lead: /writing/the-sheet/timeline.jpg
---

Nobody on our team updates the board anymore. It updates itself from the work, and that changed what our meetings are for.

Waterfall kept the plan in a document someone wrote up front. Agile moved it onto a board and made keeping that board true a team ritual: the standup, the grooming session, the ticket you're supposed to drag to the next column. Most of that ritual exists because the board can't see the work, so somebody has to tell it. I don't have a name for what comes after, and I'm wary of anyone who does. But I've watched one small version of it on the team that builds Baze, about ten people who ship almost every week and who, until this September, planned in a spreadsheet. I built what replaced it in a week and a half.

## The board was a second job

Our plan lived in one Google Sheet. You could see who was doing what, and when, at a glance.

<figure data-note="typed in by hand, every one" data-target="12.6 21.4 7.6 2.8" data-target-phone="28.4 21.4 6.6 2.8" data-bend="-.5" data-seed="121">
<img src="/writing/the-sheet/old-sheet.jpg" data-en alt="The September 2026 tab of the old planning sheet. Weeks run across the top from 9/1 to 9/18, with a row for the week’s key dates and a row for the release stage, such as ‘R21 Dev + QA; R22 Dev’ and ‘R22 deploy’. Below, each person has a colored block of rows, and each task is a merged cell, many with a Jira key like FTC-2055 typed under its title" loading="lazy" width="1310" height="824" data-phone="0 0 515 683">
<figcaption>The old sheet, September 2026: a block of rows per person, the weeks across the top, and each task’s cell stretched over the days it took. The top rows hold the week’s key dates and release stage. Every Jira key was typed in by hand. Names blurred.</figcaption>
</figure>

What the sheet couldn't hold was state. Whether a task was in progress or on staging lived in Jira, and the only link between the two was a ticket key somebody pasted into a cell. In the end neither one knew what had shipped.

Nobody was being lazy. The team planned in one tool and reported in another, and keeping them in sync was a second job on top of the real one. Moving to Linear or Monday would have kept that second job and added a new board to learn. So I built the grid.

<div class="hlist" role="img" aria-label="Linear and Monday, crossed out: they kept the second job. The grid, circled."><span class="t-pen" aria-hidden="true"><span class="mk" data-mark="strike" data-weight="pen" data-seed="111">Linear</span></span><span class="t-pen" aria-hidden="true"><span class="mk" data-mark="strike" data-weight="pen" data-seed="112">Monday</span></span><span class="t-marker chose" aria-hidden="true"><span class="mk" data-mark="circle" data-weight="marker" data-seed="113">the grid</span></span><span class="t-pen why" aria-hidden="true">kept the second job</span></div>

<figure data-note="releases get their own row" data-target="11.8 12 2.8 2.4" data-target-phone="35.9 12 3.2 2.4" data-bend="-.6" data-seed="122">
<img src="/writing/the-sheet/timeline.jpg" data-en alt="The tool’s timeline for three weeks from November 23. Days run across the top, a release row marks R30 QA, R31 QA and the R31 release on December 7, and one person’s row below holds task cards that stretch across their days, each labeled with its release and ship date, like ‘R32 · out 12/15’" loading="lazy" width="1600" height="730" data-phone="539 0 534 602">
<figcaption>The same grid in the tool, late November 2026. Each person still gets a row and the weeks still run across the top. Releases get a row of their own, and each task is a card across its days. Names, avatars and six task titles blurred.</figcaption>
</figure>

## Pave the path, obliterate the detour

The W3C's [HTML design principles](https://www.w3.org/TR/html-design-principles/#pave-the-cowpaths) include one called "pave the cowpaths": "When a practice is already widespread among authors, consider adopting it rather than forbidding it or inventing something new." Our team's widespread practice was a spreadsheet.

The famous objection is older: "It is time to stop paving the cow paths."[^1] Put software over an old process and you get the old process, faster. He's right, but the grid wasn't what was broken. People planned in it every day. The broken part was the second system next to it.

So I first moved over what already worked, the timeline and the side drawer with a task's details. Then I fixed what hurt: moving work from one release to the next, switching between Jira and the timeline to update release dates, and editing a feature's frontend and backend tasks one by one, because Jira had no subtasks on its timeline.[^2]

<figure>
<video controls data-play="70" muted playsinline preload="metadata" poster="/writing/the-sheet/drag-drawer.jpg" width="1600" height="900" aria-label="Screen recording of the project board: a feature card is dragged from R32 to R33, its side drawer opens, the shared spec is edited, then the FE and BE statuses are changed"><source src="/writing/the-sheet/drag-drawer.mp4" type="video/mp4"></video>
<figcaption>The project board, in Korean, with throwaway test data. A feature moves from R32 to R33 with one drag. Then its side drawer opens, the spec its FE and BE tasks share gets one edit, and each half’s status changes. Names blurred.</figcaption>
</figure>

On top of the grid I only added what the sheet couldn't do: one spec for both halves of a feature, status names taken from our deploy pipeline, and warnings on the cards and in a task's details when the plan doesn't add up.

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

Nobody needed onboarding. The rows and columns were the sheet everyone had looked at every day, and the status and release names were the words we already said in meetings. There's still no "how we use the tool" page.

## Every correction became a rule

I built the tool, and still build it, the way I now do most of my frontend work: through the agent in our team's Slack. My requests rarely start as specs. They start as a screenshot with "this looks off", or a screen that wastes space. A spec written too early locks in my first guess.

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
<figcaption>One loop, from a screenshot to merged code. I make four calls; the agent does the work in between.</figcaption>
</figure>

The agent researches before I form a view, and keeps what's best for the user apart from what's easy to build.[^3] Then it builds a prototype that doubles as the decision document: the current screen measured, a few real references, two or three clickable options on our real design tokens and messy data, and one recommendation. I wrote up how the agent learned that format [in another piece](/writing/redesign-skill/).

<figure class="ba">
<div><p class="ba-l">Before</p><img src="/writing/the-sheet/card-before.jpg" data-en alt="A Baze vibe-coding project card before the redesign: a café app preview on top, then a blurred project name, a gray ‘idle’ status, ‘20 hours ago’ and an ‘app off’ tag stacked in three rows" loading="lazy" width="560" height="490"></div>
<div><p class="ba-l">After, option B</p><img src="/writing/the-sheet/option-b.jpg" data-en alt="The same café project’s card in option B: the ‘idle’ status is a small chip on the preview, and under the blurred project name ‘app off’ and ‘20 hours ago’ share one line. At full size, all six cards on the option’s page, the second with its hover menu open" loading="lazy" width="1194" height="818" data-cut="13 182 390 321"></div>
<figcaption>The prototype step on a Baze feature, November 2026: one vibe-coding project card as it was, and the same card in option B, which the agent recommended out of three. It’s one of the six cards on option B’s page. Test projects on our dev server, with some names and web addresses blurred.</figcaption>
</figure>

Once I choose, the work goes into the tool as tasks, one per screen rather than one per suggestion. Three small fixes to one page are one piece of work and one pull request. At the end of a QA round I hand the agent whole batches of them, with one definition of done that doesn't get renegotiated per PR: the reviews pass, every comment is fixed or answered, CI is green, and anything visual comes with before and after captures from the real app.

When all of that is true and I say "merge", it merges. A two-line follow-up on a reviewed PR takes a fast path. And "fixed" means shown: the agent reproduces a bug on production before it touches the code. Each of those habits began as a single correction, and now applies to every task after it.

<figure class="rules">
<ol>
<li><time>Oct 16</time><q>triage all pr comments and get it ready to merge by your standards</q><span>A fixed definition of done for every PR</span></li>
<li><time>Oct 21</time><q>No need to go through a whole new round … for such a small change</q><span>A fast path for small follow-ups</span></li>
<li><time>Oct 28</time><q>I already told you you can merge PRs like this</q><span>“Merge” means merge, once the checks pass</span></li>
<li><time>Nov 10</time><q>Remember this for future redesign work</q><span>The prototype format above</span></li>
<li><time>Nov 10</time><q>You always have caching issues</q><span>Every before-and-after page carries the commit hash and capture time</span></li>
</ol>
<figcaption>Things I typed to the agent this autumn, trimmed, and the rule each one became.</figcaption>
</figure>

The first version needed a lot more to feel intuitive, like hotkeys and notifications. Because it was built through the company agent, the whole team could keep building it the same way: once I agreed a feature was needed, anyone could add it or change it.[^4]

## The record falls out of the work

None of the integrations needed a rulebook about what to write where, because the tool uses the words the work already produces. A pull request on a branch named after the task moves the task through the statuses above. Ask the agent in a Slack thread and it turns the thread into tasks, split into FE and BE, with its reasoning on each and the thread as the source. Every weekday evening it reads the day's team channels and meeting notes, applies what's clearly settled (a decision, a release that moved, a merged PR) and asks the owner about anything that needs judgment.

<figure>
<img src="/writing/the-sheet/merged-task.jpg" data-en alt="The detail panel of a task in R28 titled ‘Mail-bounce page improvements’. Its spec opens by saying three improvements were bundled into one task and why, then begins the first section, on hiding old bounce rows for people who have since signed up" loading="lazy" width="1274" height="547">
<figcaption>A teammate suggested three fixes to the mail-bounce page in Slack. I replied “do it. R28”, and the agent made three tasks, each split into FE and BE. I asked for one, since it was one screen’s work. This is the merged task, with the three fixes as sections of its spec.</figcaption>
</figure>

The agent reads the same screen, in the same words, as everyone else, so there was very little to explain to it. An agent is one more user, and it needs the same short distance between the tool's words and the team's words that people do. If your data model needs a long prompt to explain it to the agent, it'll need a training doc for the humans too.

Anyone in the company, sales included, can open the releases page or ask the agent what goes out when. The answer is current, because nobody had to type it in.

## Meet only where the diamonds close

Once the board kept itself, the way we build features changed with it. We run each feature as a [double diamond](https://www.designcouncil.org.uk/resources/the-double-diamond/), the Design Council's model of opening up to explore and closing down to decide, done twice: once on the problem, once on the solution. Between people, the work moves the way Dan Mall and Brad Frost describe in [the hot potato process](https://danmall.com/learn/process-craft/the-hot-potato-process/): small, frequent passes back and forth instead of one big handoff.

In the opening halves, each engineer works on their own with the AI. By the time a feature reaches its first meeting, the Slack discussion and the business reasons behind it are already on the task, because the agent put them there, and the engineer has had a day to think about how to solve it. So we only meet where the diamonds close. I proposed these meetings and I run them.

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

The project itself was never that important. What I'd bring anywhere is the habit behind it: find where the team's process chokes (for us, a board that couldn't see the work), build the fix together with the team, agent included, and make every miss a rule so it only happens once. I still haven't written the "how we use the tool" page.

*Drafted with my agent from my own draft and an interview; edited by me.*

[^1]: Michael Hammer, "Reengineering Work: Don't Automate, Obliterate," *Harvard Business Review*, 1990.
[^2]: A teammate helped me move it from a standalone app to behind Cloudflare Access.
[^3]: Implementation constraints get their own section, so they can't change the recommendation without my seeing it.
[^4]: One backend engineer wanted a status filter on "My tasks," so they opened a pull request and added it.
