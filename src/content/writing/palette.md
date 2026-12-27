---
title: "Rebranding FactChat as Baze: colors in one place, hierarchy screen by screen"
dek: Two years of FactChat’s design system, from a mint console to Baze’s ink and coral, and the theming feature no customer ever used.
lens: Design
order: 2
stage: essay
updated: 2026-11-26
project: baze
keywords: ["design system rebrand", "per-tenant theming", "semantic color tokens", "color as hierarchy"]
tldr: "Hardening FactChat for dark mode and per-customer colors looked like overkill once we decided customers wouldn’t get the colors. That work let us swap the whole brand for Baze in one place. The hierarchy didn’t swap, because color had been doing its job."
glance: [["Built", "Dark mode as semantic color roles, then per-customer theming on top"], ["My part", "The first system in 2024, almost single-handed; shipped theming; switched the app to Baze"], ["Team", "Teammates on the library; our designer and brand team on Baze"], ["Result", "The rebrand took a few pull requests, not a rewrite. The hierarchy is still being fixed"]]
figure: ["2 days", "from trying Baze’s colors to making them the app’s default"]
links: [["Baze case study", "/work/baze/"], ["baze.co", "https://baze.co/en/"]]
lead: /writing/palette/baze-co-en.webp
---

How much should a design system build for a feature that might never ship? FactChat is a good test, because no customer ever used ours and it still paid for itself. In June we built a way for each university on FactChat to recolor the product in its own school color. When I shipped it in September, we decided customers wouldn't get custom colors after all.

By then it had already done its real job. The week before, we'd used it to swap the entire product's brand. What it couldn't swap was the hierarchy.

## By 2026, blue did almost all the work

The codebase that became Baze started as a console for building chatbots, and it inherited the colors of the console Mindlogic had run since 2023: a mint, `#45EC88`, on a dark slate. Mindlogic's own site used the same mint.

<figure>
<img src="/writing/palette/mindlogic-2023.webp" alt="mindlogic.ai in November 2023: white and mint type on a dark navy page that reads ‘Tell us your chatbot needs!’" loading="lazy" width="2880" height="1280" data-small="1200">
<figcaption>The headline of mindlogic.ai in November 2023, from the Wayback Machine.</figcaption>
</figure>

The mint didn't last. In mid-2024 I reorganized the console's components the way MongoDB's LeafyGreen is organized, a system I'd worked on. I built that first version almost single-handedly. Other teammates helped out after that. Its blue became FactChat's color when the chat product arrived in January 2025.

[Screenshot: The console after the 2024 reorganization: the 15-step gray, the blue ramp on #1751D0, Pretendard. A Storybook page or a product screen from then.]

In August 2025 we pulled FactChat's components out into their own library, logician-ui, so other Mindlogic products could use them.[^1] In December I made a new palette with Claude, the Golden Ratio palette: five hues, including a violet secondary, and a 16-step cool slate, with every pair passing WCAG AA.[^2] At our April retro, the team said FactChat finally felt consistent.

<figure class="paints">
<ul role="list">
<li style="--c:#45EC88"><b>2023 mint</b> #45EC88</li>
<li style="--c:#343543"><b>Console dark</b> #343543</li>
<li style="--c:#1751D0"><b>FactChat blue</b> #1751D0</li>
<li style="--c:#9117D0"><b>Violet secondary</b> #9117D0</li>
</ul>
<figcaption>From the 2023 console to FactChat in 2025.</figcaption>
</figure>

<figure>
<img src="/writing/palette/factchat-2026.webp" alt="The FactChat homepage in April 2026: a large black FactChat wordmark on white, a blue Contact button, and model logos floating around it" loading="lazy" width="2880" height="1800" data-small="1200">
<figcaption>factchat.bot, April 2026, from the Wayback Machine. Blue does almost all the work.</figcaption>
</figure>

## One layer for every color

Dark mode came in June 2026. It went in as a semantic layer: every color in the library became a role, like a background, a foreground or a border, with a light value and a dark value.[^3]

[Screenshot: One color as a role, in Storybook: a single token (a background, say) with its light value and its dark value, and a component reading it in both modes.]

Per-customer colors came straight after. The pitch, at our June retro, was that a university should be able to look like itself. The version that shipped retints the whole blue scale on the server before the page renders, so every component that uses the primary color changes together and nothing flashes blue first.

<figure class="tint">
<figcaption>This page gets its blue from one place too. Pick a color and all of it follows, from the menu to the footer. In ink, only the underline still says what’s a link.</figcaption>
</figure>

That's a lot of machinery for a feature nobody ended up using. The usual objection is YAGNI, "you aren't gonna need it." Martin Fowler, who wrote the standard explanation of it, draws the line where I would: "Yagni only applies to capabilities built into the software to support a presumptive feature, it does not apply to effort to make the software easier to modify." Customer colors were the capability. Being able to recolor everything from one place without breaking anything was the second kind of effort. Michael Feathers calls that a seam: "a place where you can alter behavior in your program without editing in that place." We needed the seam within two months.

## Without blue, the screens lost their hierarchy

In July Mindlogic decided on a new consumer brand for FactChat, Baze. On August 29 I tried Baze as a tenant skin, using the machinery no customer would get. Two days later I made it the default for the whole app. The palette changed in one place.

Then the screens fell apart. Pages built on the old blue-to-violet ramp lost their structure, because <span data-pen="highlight-1">color had been doing the work of hierarchy</span>. Blue had been how a screen said "look here first," and some of that was mine: the violet secondary came from my Golden Ratio palette. Because the seam made the swap instant, we saw the real cost within days.

[Screenshot: The same app screen before and after the swap at the end of August: the blue-to-violet version beside the Baze skin, where the structure is gone.]

What says "look here first" without blue? We tried coral as the primary color on September 1 and dropped it the same day. It was too close to our error red. My note in the team channel that day was “<span lang="ko">돌고 돌아 다시 파란색을 primary로,</span>” roughly, "after all that, back to blue for primary." A mock with no primary color at all looked like grayscale.

[Screenshot: The September 1 tries side by side: coral as the primary color, and the mock with no primary color at all.]

The October brand guide settled it and went further than we had in September: warm cream and black only, with no teal, mint or gradients on app screens. Coral comes in two steps, and links are a muted blue.

<figure class="paints">
<ul role="list">
<li style="--c:#F5EDE0"><b>Cream</b> #F5EDE0</li>
<li style="--c:#252525"><b>Ink</b> #252525</li>
<li style="--c:#FF8680"><b>Coral</b> #FF8680</li>
<li style="--c:#DA483E"><b>Coral, strong</b> #DA483E</li>
<li style="--c:#48607A"><b>Link</b> #48607A</li>
</ul>
<figcaption>Baze’s colors, from the October brand guide.</figcaption>
</figure>

A white send arrow on coral is below the 3:1 that WCAG asks of icons. The guide says white, and that's still an open question.

<figure class="sends" style="--c:#FF8680">
<div class="send" style="--a:#FFFFFF"><p aria-hidden="true"><i></i><i></i></p><b>2.34:1</b> White arrow, below 3:1</div>
<div class="send" style="--a:#252525"><p aria-hidden="true"><i></i><i></i></p><b>6.55:1</b> Ink arrow, above 3:1</div>
<figcaption>An arrow in white and in ink on Baze’s coral, large and at 24px. Drawn to compare, not a screenshot.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-co-en.webp" alt="baze.co in December 2026: a cream page with the headline ‘80+ AI models, one basecamp’, a chat input, and black diamond shapes" loading="lazy" width="2880" height="1800" data-small="1200">
<figcaption>baze.co, December 2026. Cream and ink, with coral behind a single word.</figcaption>
</figure>

Since late September we've been moving the app over screen by screen. We flattened pills, empty states and gradient cards. Thirty-three collage illustrations now fill the places gradients and colored cards used to: the login banner, the plan cards, the credit-purchase coin. Emphasis has to come from size, weight and spacing instead.

<figure class="two">
<div><p class="ba-l">Before</p><img src="/writing/palette/modal-before.jpg" data-en alt="The top of the credit-purchase dialog before: a pile of colorful AI model logos on tiles" loading="lazy" width="368" height="264"></div>
<div><p class="ba-l">After</p><img src="/writing/palette/modal-after.jpg" data-en alt="The same dialog after: a light bulb, a coral diamond and a sage circle collaged on a cream grid" loading="lazy" width="368" height="264"></div>
<figcaption>The credit-purchase dialog, October 2026: logo tiles out, one collage in.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-login.jpg" data-en alt="The Baze login page: a plain form on the left and, on the right, a collage of a woman working on a laptop between mountains, with a blue diamond and a pointing hand" loading="lazy" width="1440" height="760" data-small="1200">
<figcaption>app.baze.co, October 2026. The collage carries the mood, so the form can stay plain. The teal link and checkbox were September’s tokens. By December the links had moved to the brand guide’s #48607A.</figcaption>
</figure>

The next major version of logician-ui, in alpha now, builds the whole system on Baze's palette: warm black, a sandy brown, coral for actions and twelve system hues.[^4] The first preview was too stark, almost black and white, with no way to make one button read as the main action. So the library got a coral accent button, and blue got a single job: links and data. The theming system has still had exactly one customer. It was us.

## What I'd do earlier

Take the color out and look. Set the primary to gray and open your ten most-used screens. If one loses its hierarchy, color is doing a job that size, weight and spacing should do. A grayscale pass in 2025 would have shown it to us for free, before I gave the system a violet that screens came to depend on.

<figure class="refs drained">
<ul role="list">
<li>
<img src="/writing/palette/factchat-buttons.webp" alt="The blue Contact button beside an outlined Watch video button on the FactChat homepage" loading="lazy" width="476" height="120">
<img src="/writing/palette/factchat-buttons-gray.webp" alt="The same two buttons in gray: Contact is now a mid-gray, paler than the black text of Watch video" loading="lazy" width="476" height="120">
<p><b>FactChat, April 2026</b> In gray, Contact is paler than the words beside it.</p>
</li>
<li>
<img src="/writing/palette/baze-buttons.webp" data-en alt="The bottom of the Baze login form: a teal checkbox and link above a wide black login button" loading="lazy" width="476" height="120">
<img src="/writing/palette/baze-buttons-gray.webp" data-en alt="The same form in gray: the login button hasn’t changed" loading="lazy" width="476" height="120">
<p><b>Baze, October 2026</b> The login button was already black, so it doesn’t change.</p>
</li>
</ul>
<figcaption>Cut from the FactChat homepage and the Baze login page above, in color and then in gray. They’re different kinds of page, so compare each one with itself.</figcaption>
</figure>

And build the seam even when the feature is doubtful. Our single color layer is why the color swap cost a few pull requests instead of a rewrite. A feature built on a guess can go unused. Work that makes the product easier to change gets used by a change you didn't plan, and that change shows you what your old values were holding up.

[Sean: thank-yous. Credit the teammates who helped after your first version (Jaewon and Namkyung, if they're happy to be named; say who did the logician-ui adoption, the Chakra v3 migration and the migration guide), the engineers on the build and release pipeline, and the brand team. Optional fact: since the Claude Sonnet 4 models, Claude Code has probably written all of your design-system commits.]

[^1]: Moving FactChat onto it took its component folders from 78 to 18 and deleted 12,892 lines.
[^2]: A teammate built it into the library along with a Chakra UI v3 migration and wrote a migration guide good enough that another engineer moved a second product onto it in four days.
[^3]: We checked it by pixel-diffing all 353 Storybook stories in both modes before FactChat shipped it.
[^4]: A CI test checks contrast on 72 color pairs in four modes.
