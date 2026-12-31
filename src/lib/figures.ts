// A figure in a piece of writing, at build time. The Markdown keeps plain <figure><img></figure>; here each picture gets the
// frame every figure on the site has (.figbox) and a link that opens it at full size (the viewer in src/scripts/hand.ts;
// without script the link opens the file). Small pictures stay as they are: full size is what you already see.
// A hand note in the margin comes from attributes on the figure, so the piece's text stays free of layout markup:
//   <figure data-note="typed in by hand, every one" data-target="12.6 21.4 7.6 2.8">
// data-target is what the note points at, in % of the picture: left, top, width, height. Notes are aria-hidden: they repeat
// what the piece or the caption says. The arrow is the kit's (src/annotate).
// data-target-phone is the same for a phone, where the note stands over the picture: something far enough from it for an arrow.
// A figure shows the whole capture at every width, a phone too. data-spot is the part a tap opens on there, big enough to read:
//   <img src="/writing/the-sheet/board.webp" width="2880" height="1395" data-spot="0 0 826 1104">
// in px of the capture: left, top, width, height. Without one a tap opens the left edge.
// data-part beside it is the one exception (Sean, 2026-12-31): the picture's point is too small to see when it's whole, so a phone shows only
// the spot. It's the same file, moved behind its frame (site.css, 9).
// data-small="1200" is for a big capture a phone can show whole: a copy that many px wide, <file>-1200.webp, which the browser takes when it's
// all the figure needs. The viewer still opens the file itself.
// A capture in Korean, on an English page, shows with its words translated, and a line under it brings the original back
// (scripts/translate-shots.mjs writes <file>-en.webp):
//   <img src="/writing/the-sheet/warnings.jpg" data-en …>
// The switch is one per figure, a link to the original file; src/scripts/hand.ts makes it a button for every such figure on the page.
// It's a div, not a p: the language switch finds your place by counting blocks, and the Korean page has no such line (site.ts, BLOCKS).
const MIN = 480; // px: narrower captures don't open
const SIZES = '(max-width:47.99em) calc(100vw - 40px), (max-width:88em) calc(100vw - 96px), 82rem'; // a figure is never wider than this
const EN = / data-en(="")?(?=[\s/>])/; // the Markdown pass writes it as data-en=""
const attr = (tag: string, k: string) => tag.match(new RegExp(` ${k}="([^"]*)"`))?.[1];
const n1 = (x: number) => String(Math.round(x * 10) / 10), n3 = (x: number) => String(+x.toFixed(5));
const nums = (s: string) => s.split(' ').map(Number);
/** The part of a capture a tap opens on, as fractions (x y width height), for the viewer (hand.ts). */
export const spotAttr = (w: number, h: number, [x, y, cw, ch]: number[]) => [x / w, y / h, cw / w, ch / h].map((n) => +n.toFixed(5)).join(' ');

export const expand = (html: string, open: string, swap: { show: string; hide: string; note: string }, notes = { n: 0 }) => html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g, (fig) => {
  const tag = fig.match(/^<figure\b[^>]*>/)![0], note = attr(tag, 'data-note');
  let used = false, zoomed = false, original = '';
  const body = fig.slice(tag.length).replace(/<img\b[^>]*>/g, (img) => {
    const W = +(attr(img, 'width') || 0), H = +(attr(img, 'height') || 0);
    if (W < MIN) { // too small to open, but a Korean one still shows in English first
      if (!EN.test(img)) return img;
      const file = attr(img, 'src')!; original ||= file;
      return img.replace(EN, ` data-other="${file}"`).replace(` src="${file}"`, ` src="${file.replace(/\.\w+$/, '-en.webp')}"`);
    }
    const spot = attr(img, 'data-spot'), part = / data-part/.test(img) ? nums(spot!) : null;
    zoomed = true;
    let before = '', after = '', layer = '';
    if (note && !used) {
      used = true; layer = ' mk-layer';
      const wide = attr(tag, 'data-target') || '0 0 100 100', [l, t, w, h] = nums(wide), id = `note-${++notes.n}`;
      before = `<p class="mnote t-pen" style="--at:${n1(t + h / 2)}%" aria-hidden="true"><span data-pen="arrow-1" data-to="#${id}" data-from="right" data-at="left" data-from-phone="bottom" data-at-phone="frame" data-flip>${note}</span></p>`;
      // site.css swaps the two
      const over = attr(tag, 'data-target-phone'), phone = over ? nums(over).map((n, i) => `;--p${'ltwh'[i]}:${n}%`).join('') : '';
      after = `<span class="target" id="${id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%${phone}" aria-hidden="true"></span>`;
    }
    const file = attr(img, 'src')!, en = EN.test(img), src = en ? file.replace(/\.\w+$/, '-en.webp') : file, small = attr(img, 'data-small'),
      pic = img.replace(/ data-part(="")?/, '').replace(/ data-spot="[^"]*"/, spot ? ` data-spot="${spotAttr(W, H, nums(spot))}"` : '').replace(/ data-small="[^"]*"/, small ? ` srcset="${src.replace(/\.\w+$/, `-${small}.webp`)} ${small}w, ${src} ${W}w" sizes="${SIZES}"` : '').replace(EN, '').replace(file, src);
    if (en) original ||= file;
    return `<div class="figbox${layer}">${before}<a class="zoom"${part ? ` data-part style="--w:${n3(W / part[2])};--x:${n3(part[0] / part[2])};--y:${n3(part[1] / part[2])};--ar:${part[2]}/${part[3]}"` : ''} href="${src}"${en ? ` data-other="${file}"` : ''} aria-haspopup="dialog" data-astro-reload><span class="sr-only">${open}</span>${pic}</a>${after}</div>`;
  }).replace(/(?=<figcaption)/, () => original && `<div class="swap"><span class="sw-note">${swap.note} </span><a class="link" href="${original}" role="button" data-label="${swap.show}" data-astro-reload>${swap.hide}</a></div>\n`);
  if (!zoomed) return tag + body;
  const clean = tag.replace(/ data-(note|target|target-phone)="[^"]*"/g, '');
  return (/ class="/.test(clean) ? clean.replace(/ class="/, ' class="expand ') : clean.replace('<figure', '<figure class="expand"')) + body;
});

// A recording at rest is its poster and one play button, not the browser's control bar over the bottom of the picture. The button is
// a link to the file (like a picture's; without script it just opens), as big as the picture; src/scripts/hand.ts plays the
// video in place and hands over to the browser's own controls. The Markdown keeps plain <video controls>. The video is hidden
// from screen readers until it plays, because the button already says what it shows. (Not .play: that's the whiteboard's.)
// data-play="70" on the video puts the button 70% of the way down, for a poster with words in its middle.
export const playLink = (src: string, name: string, down?: string) =>
  `<a class="vplay" href="${src}"${down ? ` style="--play:${down}%"` : ''} role="button" data-astro-reload><span class="sr-only">${name}</span><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32"/><path d="M25.5 20.5v23L45 32z"/></svg></a>`;
// A clip is a short silent recording that plays once when it comes into view (src/scripts/hand.ts). Until then it's a picture, a frame of its own:
//   <video data-clip src="/writing/palette/screens.mp4" width="1600" height="900" data-small aria-label="…"></video>
// The picture is <file>.webp. data-small says there is a lighter <file>-small.mp4 for phones. data-clip="wide" is for one whose words a phone can't show: there it waits for a tap and opens full screen.
// data-clip="wait" never starts by itself: the color essay's in English, whose picture is translated (data-en, <file>-en.webp) and whose film isn't.
// Nothing of the film loads before it plays. With reduced motion, data saver or no script it stays a picture with a play button.
const clip = (all: string, src: string, play: string) => {
  const base = src.replace(/\.mp4$/, ''), pic = base + (/ data-en/.test(all) ? '-en' : ''), W = attr(all, 'width'), H = attr(all, 'height'), small = / data-small/.test(all);
  return `<div class="figbox clip" data-clip="${attr(all, 'data-clip') || ''}"><img src="${pic}.webp" alt="${attr(all, 'aria-label')}" width="${W}" height="${H}" loading="lazy">`
    + `<video muted playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1" src="${src}"${small ? ` data-small="${base}-small.mp4"` : ''}></video>${playLink(src, play.replace(/: $/, ''), attr(all, 'data-play'))}</div>`;
};
export const playable = (html: string, play: string) => html.replace(/<video\b((?:"[^"]*"|[^">])*)>([\s\S]*?)<\/video>/g, (all, attrs, inner) => {
  if (/ data-clip/.test(attrs)) return clip(all, attr(all, 'src')!, play);
  const src = attr(all, 'src'), bare = attrs.replace(/ controls(="[^"]*")?(?=\s|$)/, ''), rest = bare.replace(/ data-play="[^"]*"/, '');
  return src && bare !== attrs ? `<div class="figbox"><video${rest} aria-hidden="true" tabindex="-1">${inner}</video>${playLink(src, play + (attr(all, 'aria-label') || ''), attr(all, 'data-play'))}</div>` : all;
});

// The CRRUD grid (data-model) is laid out with CSS grid on a phone, and a table whose display changes stops being one for some screen
// readers. So its roles are written out: the Markdown keeps a plain <table>, and every part of it says what it is
const ROLE: Record<string, string> = { table: 'table', thead: 'rowgroup', tbody: 'rowgroup', tr: 'row', td: 'cell' };
export const tables = (html: string) => html.replace(/<table>[\s\S]*?<\/table>/g, (t) => t
  .replace(/<(table|thead|tbody|tr|td)(?=[ >])/g, (m, k) => `${m} role="${ROLE[k]}"`)
  .replace(/<th\b[^>]*>/g, (m) => m.replace('<th', `<th role="${/scope="row"/.test(m) ? 'rowheader' : 'columnheader'}"`).replace(/colspan="(\d+)"/, '$& aria-colspan="$1"')));

/** A page's length in screens: <div class="len" data-n="2.5"> gets a box for each, the last one cut to the half that's left. */
export const lengths = (html: string) => html.replace(/(<div class="len" data-n="([\d.]+)"[^>]*>)(?=<\/div>)/g, (_, open, n) => open + '<i></i>'.repeat(Math.floor(n)) + (n % 1 ? '<i class="half"></i>' : ''));
