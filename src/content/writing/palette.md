---
title: "Rebranding FactChat as Baze: colors in one place, hierarchy screen by screen"
dek: FactChat, our AI app for universities, is now called Baze. The colors changed in one place, but the screens needed more than new colors.
lens: Design
order: 2
stage: essay
updated: 2026-12-28
project: baze
keywords: ["design system rebrand", "design system migration", "semantic color tokens", "color as hierarchy"]
tldr: "We moved the app onto our design system and swapped its theme to check that nothing had been missed. That let the rebrand change the colors in one place. The screens needed more than a new color, so we’re still redoing those one at a time."
glance: [["Built", "Dark mode as semantic color roles, on our own design system"], ["My part", "The first design system in 2024, a new palette in 2025, then the design system side of the rebrand and its rollout in the app"], ["Team", "Teammates on the library; our designer and brand team on Baze"], ["Result", "The color swap took a few pull requests. We’re still moving the screens over one at a time"]]
links: [["Baze case study", "/work/baze/"], ["baze.co", "https://baze.co/en/"]]
lead: /writing/palette/baze-co-en.webp
---

To check that all of FactChat, the AI app we've since renamed Baze, had moved onto our design system, we swapped its theme. Anything that kept its old color wasn't using the system yet.

At the end of August 2026 we tried Baze's colors on the whole app, and on September 11 they went live. The colors changed in one place. The screens are taking longer, and we're still fixing those one at a time.

## From mint to blue

The codebase that became Baze started as a console for building chatbots, and it inherited the colors of the console Mindlogic had run since 2023: a mint, `#45EC88`, on a dark slate. Mindlogic's own site used the same mint.

<figure>
<img src="/writing/palette/mindlogic-2023.webp" alt="mindlogic.ai in November 2023: white and mint type on a dark navy page that reads ‘Tell us your chatbot needs!’" loading="lazy" width="2880" height="1280" data-small="1200">
<figcaption>The headline of mindlogic.ai in November 2023, from the Wayback Machine.</figcaption>
</figure>

In mid-2024 I built the first version of our design system, based on what I learned working on LeafyGreen, MongoDB's design system. Then other teammates helped out. The blue we used in it became FactChat's color when we started building the chat product in January 2025.

In August 2025 we pulled FactChat's components out into their own library, logician-ui, so other Mindlogic products could use them.[^1] In December I made a new palette, Golden Ratio, with Claude: five hues, including a violet secondary, and a 16-step cool slate, with every pair passing WCAG AA.[^2]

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
<figcaption>factchat.bot, April 2026, from the Wayback Machine. The logo, the main buttons and the frames around the models are all blue.</figcaption>
</figure>

## One layer for every color

Dark mode came in June 2026. It went in as a semantic layer: every color in the library became a role, like a background, a foreground or a border, with a light value and a dark value.[^3]

Swapping the theme tests that layer: change the values behind the roles, and anything that isn't using a role stays as it was.

<figure class="tint">
<figcaption>The same test, on this page. Pick a color and see whether everything follows, from the links to the footer. In ink, only the underline still says what’s a link.</figcaption>
</figure>

## Without blue, the screens lost their hierarchy

In July Mindlogic decided on a new consumer brand for FactChat, Baze. It came with a logo and four colors, and no rules yet for how they'd work on a product screen. At the end of August we tried it on the whole app.

Pages built on the old blues and violets lost their structure. We had been using blue to show people where to look first, and now it was gone.

By September 1 we had tried coral where the blue had been, and dropped it. A main color needs a whole range, from pale backgrounds to dark buttons, and the dark end of coral was almost our error red. A mock in black looked like grayscale. My note in the team channel on September 1 was “<span lang="ko">돌고 돌아 다시 파란색을 primary로,</span>” roughly, "after all that, back to blue for primary."

<figure class="skins">
<ol role="list">
<li style="--p:#1751D0;--q:#9117D0;--on:#FFFFFF;--g:#FFFFFF" class="g"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>Learn more</span><u>Start</u><u class="del">Delete</u></div><p><b>FactChat</b> The app as it was.</p></li>
<li style="--p:#C40019;--q:#C40019;--on:#FFFFFF;--g:#FFFFFF"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>Learn more</span><u>Start</u><u class="del">Delete</u></div><p><b>Coral</b> Start could be Delete.</p></li>
<li style="--p:#1D1D1D;--q:#1D1D1D;--on:#FFFFFF;--g:#FFFFFF"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>Learn more</span><u>Start</u><u class="del">Delete</u></div><p><b>Black</b> Nothing stands out.</p></li>
<li style="--p:#006A80;--q:#007963;--on:#FFFFFF;--g:#FFFFFF" class="g"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>Learn more</span><u>Start</u><u class="del">Delete</u></div><p><b>Azure and mint</b> The old layout still works.</p></li>
<li style="--p:#252525;--q:#252525;--on:#F5EDE0;--g:#F5EDE0" class="re"><div class="scr" aria-hidden="true"><i class="ban"></i><i class="ln"></i><i class="ln s"></i><span>Learn more</span><u>Start</u><u class="del">Delete</u></div><p><b>Ink and coral</b> Size and space do the work, and coral marks one thing.</p></li>
</ol>
<figcaption>One small screen in each set of colors we tried, in order. Delete is the same red every time. These are drawings, not captures.</figcaption>
</figure>

What got us through was the brand's other two colors, an azure and a mint. They worked in the same places the blue and violet had, so the old layouts held up while we rebuilt what was underneath. That's the version that went live in September.

<figure class="ba wide">
<div><p class="ba-l">Blue and violet, July</p><img src="/writing/palette/personalize-blue.webp" alt="The Personalize page in blue: a banner that runs from navy to violet, with a glowing blue ball, and two cards under it" loading="lazy" width="1280" height="784"></div>
<div><p class="ba-l">Azure and mint, September</p><img src="/writing/palette/personalize-azure.webp" alt="The same page: the banner now runs from dark teal to green, and the layout is the same" loading="lazy" width="1280" height="784"></div>
<figcaption>Personalize, a page about what the AI remembers, in the builds of July and September 2026. The screens are in Korean, with made-up data.</figcaption>
</figure>

## Each color got one job

The October brand guide settled on warm cream and black, with two corals and a muted blue. It dropped the gradients, the azure and the mint.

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

The first preview we built on it was too stark, almost black and white, with no way to make one button read as the main action. So each color got one job. Ink is for main actions. Coral is for the one that matters most, no more than once on a screen. Blue is only for links and data.

A white send arrow on coral is below the 3:1 that WCAG asks of icons. The guide still says white, so that one's an open question.

<figure class="sends" style="--c:#FF8680">
<div class="send" style="--a:#FFFFFF"><p aria-hidden="true"><i></i><i></i></p><b>2.34:1</b> White arrow, below 3:1</div>
<div class="send" style="--a:#252525"><p aria-hidden="true"><i></i><i></i></p><b>6.55:1</b> Ink arrow, above 3:1</div>
<figcaption>An arrow in white and in ink on Baze’s coral, large and at 24px. Drawn to compare, not a screenshot.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-co-en.webp" alt="baze.co in December 2026: a cream page with the headline ‘80+ AI models, one basecamp’, a chat input, and black diamond shapes" loading="lazy" width="2880" height="1800" data-small="1200">
<figcaption>baze.co, December 2026. Cream and ink, with coral behind a single word.</figcaption>
</figure>

## Moving the app over, screen by screen

We've been at it since late September. We flattened pills, empty states and gradient cards. Thirty-three collage illustrations now fill the places gradients and colored cards used to: the login banner, the plan cards, the credit-purchase coin.

<figure>
<video data-clip="wait" data-en src="/writing/palette/screens.mp4" width="1600" height="900" data-phone="0 0 960 540" data-small aria-label="The app’s Store in July, white and blue with a centered title, turns into the Store in November, cream with a black and white collage of a mountain. Then nine pages of the app turn from blue to ink and cream one after another"></video>
<figcaption>The Store in July and in November 2026, then nine of the app’s pages changing over. The still is translated; the film is in Korean. The school, the people and the numbers are made up. Illustrations by our designer.</figcaption>
</figure>

<figure class="ba wide">
<div><p class="ba-l">Blue, July</p><img src="/writing/palette/studio-jul.webp" data-en alt="A page of eight chatbots in July: four cards to a row, each with a pale green gradient across its top and a wide blue Chat button, and a blue New button above them" loading="lazy" width="1333" height="770" data-phone="11 156 500 480"></div>
<div><p class="ba-l">Ink and cream, November</p><img src="/writing/palette/studio-nov.webp" data-en alt="The same chatbots in November on a cream page: two cards to a row, white with a thin outline and a small outlined Chat button, and one black New button above them" loading="lazy" width="1333" height="770" data-phone="316 185 500 480"></div>
<figcaption>Your chatbots in Studio, July and November 2026. The green gradients and the blue buttons are gone, and New is the one black button. The school, the chatbots and the dates are made up.</figcaption>
</figure>

<figure class="two">
<div><p class="ba-l">Before</p><img src="/writing/palette/modal-before.jpg" data-en alt="The top of the credit-purchase dialog before: a pile of colorful AI model logos on tiles" loading="lazy" width="368" height="264"></div>
<div><p class="ba-l">After</p><img src="/writing/palette/modal-after.jpg" data-en alt="The same dialog after: a light bulb, a coral diamond and a sage circle collaged on a cream grid" loading="lazy" width="368" height="264"></div>
<figcaption>The credit-purchase dialog, October 2026: logo tiles out, a collage in. The light bulb has since given way to coins.</figcaption>
</figure>

<figure>
<img src="/writing/palette/baze-login.jpg" data-en alt="The Baze login page: a plain form on the left and, on the right, a collage of a woman working on a laptop between mountains, with a blue diamond and a pointing hand" loading="lazy" width="1440" height="760" data-small="1200">
<figcaption>app.baze.co, October 2026. The teal link and checkbox are the azure from September. By December the links had moved to the brand guide’s #48607A.</figcaption>
</figure>

A few pages needed more than new colors. Personalize, for one, is [part of Studio](/work/redesign-skill/) now, where people make their chatbots.

Emphasis now has to come from size, weight and spacing.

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

One person can't check every screen. So I had the rules written down, and an agent went through the app looking for places that broke them. Some of the rules turned out to be wrong, so I changed those. Most of the rest was fixed the next morning. The next major version of logician-ui, in alpha now, builds those rules in.[^4]

*Written with my agent from an interview.*

[^1]: Moving FactChat onto it took its component folders from 78 to 18 and deleted 12,892 lines.
[^2]: A teammate built it into the library along with a Chakra UI v3 migration and wrote a migration guide good enough that another engineer moved a second product onto it in four days.
[^3]: We checked it by pixel-diffing all 353 Storybook stories in both modes before FactChat shipped it.
[^4]: A CI test checks color contrast in four modes.
