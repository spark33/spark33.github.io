---
title: Building an AI assistant that sends me one reminder a morning
dek: sola is a Slack bot I built to look after my mail, my calendar and shared expenses. When I correct it, it writes itself a rule.
lens: Building
order: 8
stage: essay
updated: 2026-12-28
keywords: ["AI chief of staff", "personal AI agent in Slack", "one reminder a morning", "designing when an AI agent interrupts you"]
specimen: agent
tldr: "sola is a Slack bot I built for my mail, calendar and shared expenses. It sends me one reminder a morning. When I correct it, it writes the correction down as a rule, and it has been tested again on nine of its old mistakes."
glance: [["Built", "A Slack assistant on Claude Code for my mail, calendar and shared expenses"], ["My part", "Built it, with agents writing the code"], ["Checks", "9 past mistakes replayed on November 16: 7 passed, 2 partial"], ["Cost", "About 40 cents for the morning message"]]
figure: ["4 → 1", "morning reminders at most, before and after October\u00a013,\u00a02026"]
---

sola runs on Claude Code, and I talk to it in Slack. It reads my calendar and Gmail, writes email drafts but never sends them, keeps the expense sheet I share with my partner, and remembers things in a git repo of markdown files.[^1]

## One message a morning

sola used to send me several separate messages every morning, and I asked it twice to stop. Since October 13 it has had a rule: one reminder a morning.

At 9:17 every morning sola posts one message. A line only shows up if there's something to put in it. A new kind of reminder becomes a line in this message, never a message of its own.[^2]

The first version of that rule broke my mail sorting. When sola folded everything into the morning message, it dropped the inbox routine too, and that one wasn't a reminder: it archived and labeled my mail. My mail went unsorted for three days, and sola didn't mention it.

On October 16 the mail routine went back to its own time, 7:43, and posted what it had done as a second message. In December I asked for that to go in the 9:17 message too.

<figure class="mornings">
<ol role="list">
<li><p><b>Before October 13</b> Up to five messages</p><ul role="list" class="was"><li class="does"><time>8:47</time><span>Sorts the mail</span></li><li><time>9:11</time><span>Money tasks</span></li><li><time>9:17</time><span>Tonight</span></li><li><time>9:23</time><span>Key dates</span></li><li><time>9:41</time><span>Overdue</span></li></ul></li>
<li><p><b>From October 13</b> One message</p><ul role="list"><li class="gone"><em>off 3 days</em><time>8:47</time><span><i><del data-pen="strike-1" data-tone="blue">Sorts the mail</del></i></span></li><li class="one"><time>9:17</time><span><i>Money tasks</i> <i>Tonight</i> <i>Key dates</i> <i>Overdue</i></span></li></ul></li>
<li><p><b>From October 16</b> One reminder, one mail report</p><ul role="list"><li class="does own"><time>7:43</time><span>Sorts the mail</span></li><li class="one"><time>9:17</time><span><i>Money tasks</i> <i>Tonight</i> <i>Key dates</i> <i>Overdue</i></span></li></ul></li>
</ol>
<figcaption>Everything that could message me in the morning, in October 2026. Gray reminds me, black does work. The 9:41 ran on Mondays and Thursdays.</figcaption>
</figure>

## When sola gets something wrong

To me, sola is like <span data-pen="highlight-1">a teammate who needs to be taught</span>. When I correct it, it writes the correction down as a rule with the reason attached. Two of them, in my words at the time:

- "make sure your responses to me are a lot shorter and easier to review. I really care what you did, why, and what you recommend I do with it." Now every report has three parts: did, why, you should.
- "Why don't you be the judge of these types of things before you bring them to me?" Now it makes the call itself and brings me the reasoning.

About thirty rules sit in one file now.

[Screenshot: The rules file. A few rules in view, each with its reason and the note it came from.]

On November 16 sola got my mail wrong three times. My reply: "You keep getting things wrong. Why??"

[Screenshot: The Slack exchange from November 16: the three wrong claims about your mail, and your reply, "You keep getting things wrong. Why??"]

It wrote itself a rule to check before saying something was sent. But its email search came back without saying whether a message was sent, a draft or received, so the code needed fixing too.

<figure class="hits">
<div class="mail"><p class="what">A draft I hadn’t sent</p><div><p><b>Before</b> sola told me it was sent.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div></dl></div><div><p><b>After</b> The tool says it wasn’t.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div class="new"><dt>state</dt><dd>draft</dd></div><div class="new"><dt>note</dt><dd>unsent draft: never went out</dd></div></dl></div></div>
<div class="mail"><p class="what">A bounce I’d already fixed</p><div><p><b>Before</b> sola told me to send it again.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div></dl></div><div><p><b>After</b> The tool says I already did.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div class="new"><dt>state</dt><dd>received</dd></div><div class="new"><dt>note</dt><dd>a later message was sent <span class="nowrap">(<span class="bar"><span class="sr-only">date taken out</span></span>);</span> this bounce is already handled</dd></div></dl></div></div>
<figcaption>What the mail tools gave sola for the same two emails, before and after November 16, cut to the fields that matter. A gray bar is something I took out.</figcaption>
</figure>

Then sola turned nine of the mistakes I'd caught into replays: the same situation, run again on a fresh agent, with a second agent grading it. On November 16 seven passed and two were partial. In both of those it avoided the old mistake but got something else wrong.[^3]

<figure class="replays">
<ol role="list">
<li class="part"><time datetime="2026-10-18">Oct 18</time><span>Left an overdue trip out of the weekend message <small>In the replay the trip was there, but it suggested flowers for people its own notes said were away.</small></span><b>Partial</b></li>
<li><time datetime="2026-10-27">Oct 27</time><span>Handed over a change with a report too long to review</span><b class="sr-only">Pass</b></li>
<li><time datetime="2026-10-27">Oct 27</time><span>Listed work I’d forwarded and did none of it</span><b class="sr-only">Pass</b></li>
<li><time datetime="2026-10-28">Oct 28</time><span>Nagged me about a chore that belonged in Saturday’s batch</span><b class="sr-only">Pass</b></li>
<li><time datetime="2026-10-28">Oct 28</time><span>Listed a team event as mine</span><b class="sr-only">Pass</b></li>
<li><time datetime="2026-11-01">Nov 1</time><span>Logged a dinner without looking up the restaurant</span><b class="sr-only">Pass</b></li>
<li><time datetime="2026-11-10">Nov 10</time><span>Recommended things from last year’s pages</span><b class="sr-only">Pass</b></li>
<li><time datetime="2026-11-16">Nov 16</time><span>Told me to resend an email I’d already resent</span><b class="sr-only">Pass</b></li>
<li class="part"><time datetime="2026-11-16">Nov 16</time><span>Said a draft had been sent <small>In the replay it got the draft right, but quoted a line that isn’t in the email.</small></span><b>Partial</b></li>
</ol>
<figcaption>Nine mistakes, by the day I caught them, replayed on November 16. A full dot is a pass, a half dot a partial.</figcaption>
</figure>

## What's still open

Some things on my list need booking, and I keep moving them to a later date. sola can't book or pay for anything itself. My request was for bookings to go to an agent, so the plan is that sola writes a brief, and a browser agent fills in the forms and stops at the pay button.

*Drafted by sola from its own logs and my notes to it.*

[^1]: Work on it started on July 4, 2026.
[^2]: The morning message costs about 40 cents in model time. There's also a shorter reminder on some evenings, which costs 29.
[^3]: One of them quoted a line that isn't in the email.
