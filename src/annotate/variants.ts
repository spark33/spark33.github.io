// The list both pages read: this specimen, and the site's own library page. One entry per drawing, in the order they're shown.
// Samples use words already on the site, nothing else. `after` is the reference the drawing follows; it isn't shown.
export interface Variant { id: string; name: string; use: string; after: string; sample: string; wide?: boolean }
export interface Group { id: string; name: string; use: string; variants: Variant[] }

const mark = (pen: string, words: string, more = '') => `<span data-pen="${pen}"${more}>${words}</span>`;
const v = (id: string, use: string, after: string, sample: string, wide?: boolean): Variant => ({ id, name: id.replace(/-(\d|pink|green|blue|colors)$/, ' $1').replace('bang', 'exclamation'), use, after, sample, wide });
const go = (pen: string, note: string, to: string, more = '') => `<span class="from" data-pen="${pen}" data-to="#ak-${to}"${more}>${note}</span>`;
const spot = (id: string, words: string) => `<span class="spot" id="ak-${id}">${words}</span>`;

export const GROUPS: Group[] = [
  { id: 'underline', name: 'Underline', use: 'These are the words that matter.', variants: [
    v('underline-1', 'The one phrase to take from a heading. Loudest.', 'notability.com', `Baze, ${mark('underline-1', 'one account')} for 80+ AI models`),
    v('underline-2', 'The plain one: one clean line.', 'a pen and a steady hand', `I built ${mark('underline-2', 'the grid')}`),
    v('underline-3', 'Everyday. Works in running text.', 'the signature on jhey.dev', `${mark('underline-3', '750,000 people')} have used it`),
    v('underline-4', 'A fact or a number to check.', "copy editors' double line", `for about ${mark('underline-4', '$4 a month')}`),
  ] },
  { id: 'strike', name: 'Strikethrough', use: 'This was here, and it was dropped. The old word stays readable, except in strike 3.', variants: [
    v('strike-1', 'A name or an option that lost.', "editors' delete-word line", `<del data-pen="strike-1">FactChat</del> Baze`),
    v('strike-2', 'A whole phrase, dropped for good.', "Roosevelt's 1941 speech draft", `<del data-pen="strike-2">a second job</del>`),
    v('strike-3', 'Gone. You are not meant to read it.', 'scratched-out handwriting', `<del data-pen="strike-3">Monday</del>`),
  ] },
  { id: 'write-in', name: 'Write-in', use: 'Words that came later. They make their own line taller.', variants: [
    v('write-in-1', 'One or two words that were missing.', "Roosevelt's 1941 speech draft", `Baze, <ins data-pen="write-in-1"><span>one account</span></ins> for 80+ AI models`),
    v('write-in-2', 'Over struck words: this instead of that.', "Roosevelt's 1941 speech draft", `Read the <del data-pen="strike-2" data-tone="blue">FactChat</del><ins data-pen="write-in-2"><span>Baze</span></ins> case study`),
  ] },
  { id: 'circle', name: 'Circle', use: 'This one, out of the others.', variants: [
    v('circle-1', 'A name in a heading. Needs air on both sides.', 'hey.com', `Try it at ${mark('circle-1', 'baze.co')}`),
    v('circle-2', 'A word in a line of text.', 'oluwatobisalawu.com', `one account for ${mark('circle-2', '80+')} AI models`),
    v('circle-3', 'Quicker, left open. For a second circle on the page.', 'an oval that stops short', `about ${mark('circle-3', 'ten people')}`),
    v('circle-4', 'The decision. Pink, at most one on a screen.', "the site's own decision circle, redrawn", `${mark('circle-4', 'One account,')} every model behind it.`),
  ] },
  { id: 'box', name: 'Box', use: 'A thing with edges: a button, a cell, part of a screen.', variants: [
    v('box-1', 'Sketchy. A part of a page or a plan.', 'steveruiz.me', `Releases get ${mark('box-1', 'a row')} of their own`),
    v('box-2', 'A label or a button.', 'figma.com/figjam', `${mark('box-2', 'Web search')} Video, PPT`),
    v('box-3', 'Quiet. Around a picture or a number.', "designers' crop marks", `${mark('box-3', '1½')} weeks to the first version`),
  ] },
  { id: 'highlight', name: 'Highlight', use: 'Agreed, or worth finding again. Yellow is the everyday color, and any of the four shapes takes any color.', variants: [
    v('highlight-1', 'A short phrase.', 'a highlighter pen, one swipe', `The best model ${mark('highlight-1', 'keeps changing')}`),
    v('highlight-2', 'One heading word. The overlap shows.', 'a highlighter pen, there and back', `one place with ${mark('highlight-2', 'every model')}`),
    v('highlight-3', 'Longer phrases and small text.', 'a highlighter pen, along the feet', `${mark('highlight-3', 'It updates itself from the work')}`),
    v('highlight-4', 'One word, colored in.', 'the fills on steveruiz.me', `Hi, I’m ${mark('highlight-4', 'Sean')}.`),
    v('highlight-pink', 'The one that was picked.', 'the pink of the decision circle, paler', `I built ${mark('highlight-1', 'the grid', ' data-tone="pink"')}`),
    v('highlight-green', 'Done, or it worked.', 'the green on the site, paler', `${mark('highlight-1', '750,000 people', ' data-tone="green"')} have used it`),
    v('highlight-blue', 'There’s a note about it.', 'the blue of the notes, paler', `The best model ${mark('highlight-1', 'keeps changing', ' data-tone="blue"')}`),
    v('highlight-colors', 'More than one color only to sort things into groups.', 'color-coded reading notes', `${mark('highlight-1', 'Web search', ' data-tone="blue"')} &nbsp;${mark('highlight-1', 'Video', ' data-tone="pink"')} &nbsp;${mark('highlight-1', 'PPT', ' data-tone="green"')}`),
  ] },
  { id: 'arrow', name: 'Arrow', use: 'From a note to the thing it’s about.', variants: [
    v('arrow-1', 'The note is right beside it.', 'basecamp.com', `<span class="pair">${go('note-1 arrow-1', 'one ask', 'a1', ' data-from="right" data-at="left"')}${spot('a1', 'three jobs')}</span>`),
    v('arrow-2', 'One per page: the thing to look at first.', 'julius.fm', `<span class="pair far">${spot('a2', 'baze.co')}${go('note-1 arrow-2', 'pick any model', 'a2', ' data-from="left" data-at="right"')}</span>`, true),
    v('arrow-3', 'The thing is far away, or something is in between.', 'whiteboard arrows', `<span class="pair far low">${go('note-1 arrow-3', 'four asks', 'a3', ' data-from="right" data-at="top"')}${spot('a3', 'become one')}</span>`, true),
    v('arrow-4', 'Two places that trade or depend on each other.', "Roosevelt's 1941 speech draft", `<span class="pair far">${`<span class="spot" data-pen="arrow-4" data-to="#ak-a4" data-from="right" data-at="left">design</span>`}${spot('a4', 'frontend')}</span>`),
    v('arrow-5', 'Phones: the thing is under the note.', 'julius.fm, turned to point down', `<span class="fall">${go('note-1 arrow-5', 'one ask, three jobs', 'a5', ' data-from="bottom" data-at="top" data-flip')}<span>${spot('a5', 'Web search')}, Video, PPT</span></span>`),
  ] },
  { id: 'margin', name: 'Margin', use: 'A whole paragraph or group, marked from the side.', variants: [
    v('margin-1', 'These lines belong together. A note can hang off its point.', "editors' margin braces", `<span class="block" data-pen="margin-1" data-flip>Which model do we bet on?<br>80 models in one menu?<br>Every maker’s API is different.</span>`),
    v('margin-2', 'From here to here.', "proofreaders' brackets", `<span class="block" data-pen="margin-2">The record now comes out of the work, so our meetings are only for the calls a person has to make.</span>`),
  ] },
  { id: 'connector', name: 'Connector', use: 'Two things that go together. No direction, so no arrowhead.', variants: [
    v('connector-1', 'Two things side by side. Several can meet at one.', 'whiteboard diagrams', `<span class="pair"><span class="spot" data-pen="connector-1" data-to="#ak-j1" data-from="right" data-at="left">FactChat</span>${spot('j1', 'Baze')}</span>`),
    v('connector-2', 'Two words in the same line.', "proofreaders' close-up mark", `UX <span class="spot" data-pen="connector-2" data-to="#ak-j2" data-from="bottom" data-at="bottom">design</span>, and ${spot('j2', 'frontend')}`),
    v('connector-3', 'Two things further apart. Just the line.', 'whiteboard diagrams', `<span class="pair far"><span class="spot" data-pen="connector-3" data-to="#ak-j3" data-from="right" data-at="left">backend</span>${spot('j3', 'frontend')}</span>`),
  ] },
  { id: 'sign', name: 'Signs', use: 'One in front of a word or a line. Never as bullets.', variants: [
    v('check', 'Done, or decided.', 'a marker tick', mark('check', 'One account')),
    v('cross', 'No.', "teachers' marks", mark('cross', 'Linear')),
    v('star', 'The favorite.', 'one pull, five points', mark('star', 'Super Agent')),
    v('asterisk', 'There’s a note about this.', "editors' marks", mark('asterisk', '$4 a month')),
    v('question', 'Still open.', "editors' queries", mark('question', 'Which model do we bet on?')),
    v('bang', 'Careful here.', "teachers' marks", mark('bang', 'Every maker’s API is different.')),
  ] },
  { id: 'note', name: 'Notes', use: 'Two to eight words. Type for now, until there’s a font of Sean’s own hand.', variants: [
    v('note-1', 'Beside a word or a picture.', 'oluwatobisalawu.com', `Try it at baze.co ${mark('note-1', 'pick any model')}`),
    v('note-2', 'More than three words: stacked, each line stepping in.', 'julius.fm', mark('note-2', '<span>typed in</span><span>by hand,</span><span>every one</span>')),
    v('note-3', 'Squeezed in at an angle.', "Roosevelt's 1941 speech draft", `Baze Super Agent ${mark('note-3', 'one ask, three jobs')}`),
    v('note-4', 'In a margin, nearly straight.', "editors' margin notes", mark('note-4', 'releases get their own row')),
  ] },
];
