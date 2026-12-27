---
title: Building an AI chief-of-staff that sends one reminder a day
dek: sola reads my mail, my calendar and the expenses I share with my partner. Wiring that up was the easy part. The product is deciding when it gets to interrupt me.
lens: Building
order: 8
stage: essay
updated: 2026-11-26
keywords: ["AI chief of staff", "personal AI agent in Slack", "one message a day", "designing when an AI agent interrupts you"]
specimen: agent
tldr: "Giving an agent my inbox was a config problem. The product was when it may speak: one reminder a day, a receipt for any real work, and every mistake turned into a rule, then a code fix, then a test."
glance: [["Built", "A Slack assistant on Claude Code for my mail, calendar and shared expenses"], ["My part", "Built it myself"], ["Rules", "About fifteen, each from a note I gave it"], ["Checks", "9 replays of past mistakes: 7 pass, 2 partial"], ["Cost", "About 40 cents for the morning message"]]
figure: ["4 → 1", "morning reminders at most, before and after October\u00a013,\u00a02026"]
---

An assistant that reads your mail and calendar always has something to tell you, and most of it is true. The question for anyone building one is when it gets to speak, because a stream of correct pings is one more inbox to clear.

I've been testing that on myself with sola, a Slack bot I built for my own life on Claude Code. It reads my calendar and Gmail, writes email drafts but never sends them, keeps the expense sheet I share with my partner, and remembers things in a git repo of markdown files.[^1] Giving it my inbox was a config problem. The work came after: when it speaks, what it says, and what it may do without asking.

## Reminders merge. Work doesn't.

On October 13 I asked sola to stop messaging me in the morning. It was the second time I'd asked. Every ping was true, and each one was a small decision I hadn't asked to make. So I gave sola one rule: one reminder a day.

At 9:17 every morning sola posts one message. A line only shows up if there's something to put in it. A new kind of reminder becomes a line in this message, never a message of its own.

The first version of that rule broke my mail sorting. When I folded everything into the morning message, the inbox routine went with it, but that routine wasn't a reminder: it archived and labeled my mail. For three days nothing got sorted, and nothing told me, because the thing that would have told me was the thing I'd just silenced.

So the rule got a second half: a routine that does real work keeps its own slot, and its message is a receipt for what it did.

<figure class="mornings">
<ol role="list">
<li><p><b>Before October 13</b> Up to five messages</p><ul role="list" class="was"><li class="does"><time>8:47</time><span>Sorts the mail</span></li><li><time>9:11</time><span>Money tasks</span></li><li><time>9:17</time><span>Tonight</span></li><li><time>9:23</time><span>Key dates</span></li><li><time>9:41</time><span>Overdue</span></li></ul></li>
<li><p><b>From October 13</b> One message</p><ul role="list"><li class="gone"><em>off 3 days</em><time>8:47</time><span><i><del data-pen="strike-1" data-tone="blue">Sorts the mail</del></i></span></li><li class="one"><time>9:17</time><span><i>Money tasks</i> <i>Tonight</i> <i>Key dates</i> <i>Overdue</i></span></li></ul></li>
<li><p><b>From October 16</b> One reminder, one receipt</p><ul role="list"><li class="does own"><time>7:43</time><span>Sorts the mail</span></li><li class="one"><time>9:17</time><span><i>Money tasks</i> <i>Tonight</i> <i>Key dates</i> <i>Overdue</i></span></li></ul></li>
</ol>
<figcaption>Everything that could message me in the morning, in October 2026. Gray reminds me, black does work. The 9:41 ran on Mondays and Thursdays.</figcaption>
</figure>

Now each message has to answer one question: is it asking me to do something, or telling me what it did? Asks get rationed, and receipts stay short.[^2]

## Every mistake becomes a rule, then code, then a test

I don't prompt sola much. I give it notes, the way I'd give notes to someone on my team, and it writes each one down as a rule with the reason attached. A few of them, in my words at the time:

- "make sure your responses to me are a lot shorter and easier to review. I really care what you did, why, and what you recommend I do with it." Now every report has three parts: did, why, you should.
- "Why don't you be the judge of these types of things before you bring them to me?" Now it makes the call itself and brings me the reasoning.

There are about fifteen of these now, in one file. It reads like an onboarding doc for a new hire, and it's most of the product.

[Screenshot: The rules file. A few rules in view, each with its reason and the note it came from.]

Rules ran out on November 16, when sola got my mail wrong three times. All I wrote back was "You keep getting things wrong. Why??"

[Screenshot: The Slack exchange from November 16: the three wrong claims about your mail, and your reply, "You keep getting things wrong. Why??"]

Another rule wouldn't have helped, because it had read the rules. <span data-pen="highlight-1">Its tools let it guess</span>: email search came back without saying whether a message was sent, a draft or received. So the fix went into code.

<figure class="hits">
<div class="mail"><p class="what">A draft I hadn’t sent</p><div><p><b>Before</b> sola told me it was sent.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div></dl></div><div><p><b>After</b> The tool says it wasn’t.</p><dl><div><dt>from</dt><dd>me</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div class="new"><dt>state</dt><dd>draft</dd></div><div class="new"><dt>note</dt><dd>unsent draft: never went out</dd></div></dl></div></div>
<div class="mail"><p class="what">A bounce I’d already fixed</p><div><p><b>Before</b> sola told me to send it again.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div></dl></div><div><p><b>After</b> The tool says I already did.</p><dl><div><dt>from</dt><dd>Mail Delivery Subsystem</dd></div><div><dt>subject</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div><dt>date</dt><dd><span class="bar"><span class="sr-only">taken out</span></span></dd></div><div class="new"><dt>state</dt><dd>received</dd></div><div class="new"><dt>note</dt><dd>a later message was sent <span class="nowrap">(<span class="bar"><span class="sr-only">date taken out</span></span>);</span> this bounce is already handled</dd></div></dl></div></div>
<figcaption>What the mail tools gave sola for the same two emails, before and after November 16, cut to the fields that matter. A gray bar is something I took out.</figcaption>
</figure>

Then every mistake I'd caught became a replay: the same situation, run again on a fresh agent, with a second agent grading it. There are nine so far. In the last run seven passed and two were partial. Both partials failed the same way, with a confident sentence and nothing behind it.[^3] That's the bug I'm still chasing.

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

sola can't make me do the thing. A few appointments I keep meaning to book have been on the list since October 5, and they've been moved four times. Every morning they're in the message, correct and on time, and every morning I scroll past. Better nagging won't fix that, but a smaller task might. Next, when a booking comes up, sola will write a brief for a browser agent that fills in the forms and stops at the pay button.

An agent that can see someone's day will be right far more often than it's welcome. Sort what it knows before it speaks: asks come rarely and together, finished work comes back as a receipt, and an ask that keeps getting ignored is a task to shrink until the agent can carry it.

*Drafted by sola from its own logs and my notes to it; edited by me.*

[^1]: I started it on July 4, 2026, and it has about 490 commits.
[^2]: The morning message costs about 40 cents in model time, and the evening nudge to call my parents costs 29.
[^3]: One made up a quote from an email that doesn't say that.
