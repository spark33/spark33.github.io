// A figure in a piece of writing, at build time. The Markdown keeps plain <figure><img></figure>; here each picture gets the
// frame every figure on the site has (.figbox) and a link that opens it at full size (the viewer in src/scripts/hand.ts;
// without script the link opens the file). Small pictures stay as they are: full size is what you already see.
// A hand note in the margin comes from attributes on the figure, so the piece's text stays free of layout markup:
//   <figure data-note="typed in by hand, every one" data-target="12.6 21.4 7.6 2.8">
// data-target is what the note points at, in % of the picture: left, top, width, height. Notes are aria-hidden: they repeat
// what the piece or the caption says. The arrow is the kit's (src/annotate).
// A capture whose labels would be too small to read on a phone gets a phone cut, a part of the same file, named <file>-phone.webp:
//   <img src="/writing/the-sheet/board.webp" width="2880" height="1395" data-phone="0 0 826 1104">
// data-phone is where the cut sits in the capture, in px: left, top, width, height. The viewer still opens the whole capture.
// Above 560px the cut would be drawn past its own size, so the whole capture is back. data-target-phone (on the figure, in % of
// the whole capture like data-target) points the note at something in the cut, far enough from the note for an arrow.
// data-small="1200" is for a big capture a phone can show whole: a copy that many px wide, <file>-1200.webp, which the browser takes when it's
// all the figure needs. The viewer still opens the file itself.
// data-cut is the same thing at every width: the figure shows one part, and the viewer opens the whole of it.
// A capture in Korean, on an English page, shows with its words translated, and a line under it brings the original back
// (scripts/translate-shots.mjs writes <file>-en.webp and <file>-en-phone.webp):
//   <img src="/writing/the-sheet/warnings.jpg" data-en …>
// The switch is one per figure, a link to the original file; src/scripts/hand.ts makes it a button for every such figure on the page.
// It's a div, not a p: the language switch finds your place by counting blocks, and the Korean page has no such line (site.ts, BLOCKS).
const MIN = 480; // px: narrower captures don't open
const SIZES = '(max-width:47.99em) calc(100vw - 40px), (max-width:88em) calc(100vw - 96px), 82rem'; // a figure is never wider than this
const EN = / data-en(="")?(?=[\s/>])/; // the Markdown pass writes it as data-en=""
const attr = (tag: string, k: string) => tag.match(new RegExp(` ${k}="([^"]*)"`))?.[1];
const n1 = (x: number) => String(Math.round(x * 10) / 10);
const nums = (s: string) => s.split(' ').map(Number);
/** Where a phone cut sits in its capture, as fractions (x y width height), for the viewer to grow out of (hand.ts). */
export const cropAttr = (w: number, h: number, [x, y, cw, ch]: number[]) => [x / w, y / h, cw / w, ch / h].map((n) => +n.toFixed(5)).join(' ');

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
    const always = attr(img, 'data-cut'), cut = always || attr(img, 'data-phone'), box = cut && nums(cut);
    zoomed = true;
    let before = '', after = '', layer = '';
    if (note && !used) {
      used = true; layer = ' mk-layer';
      const wide = attr(tag, 'data-target') || '0 0 100 100', [l, t, w, h] = nums(wide), id = `note-${++notes.n}`;
      before = `<p class="mnote t-pen" style="--at:${n1(t + h / 2)}%" aria-hidden="true"><span data-pen="arrow-1" data-to="#${id}" data-from="right" data-at="left" data-from-phone="bottom" data-at-phone="frame" data-flip>${note}</span></p>`;
      // the same spot inside the phone cut (site.css swaps them)
      let phone = '';
      if (box) { const [x, y, cw, ch] = box, [pl, pt, pw, ph] = nums(attr(tag, 'data-target-phone') || wide); phone = `;--pl:${n1((pl * W / 100 - x) / cw * 100)}%;--pt:${n1((pt * H / 100 - y) / ch * 100)}%;--pw:${n1(pw * W / cw)}%;--ph:${n1(ph * H / ch)}%`; }
      after = `<span class="target" id="${id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%${phone}" aria-hidden="true"></span>`;
    }
    const file = attr(img, 'src')!, en = EN.test(img), src = en ? file.replace(/\.\w+$/, '-en.webp') : file, small = attr(img, 'data-small'),
      whole = img.replace(/ data-(phone|cut)="[^"]*"/, '').replace(/ data-small="[^"]*"/, small ? ` srcset="${src.replace(/\.\w+$/, `-${small}.webp`)} ${small}w, ${src} ${W}w" sizes="${SIZES}"` : '').replace(EN, '').replace(file, src);
    if (en) original ||= file;
    const pic = box ? `<picture><source media="${always ? 'all' : '(max-width:35em)'}" srcset="${src.replace(/\.\w+$/, '-phone.webp')}" width="${box[2]}" height="${box[3]}" data-crop="${cropAttr(W, H, box)}">${whole}</picture>` : whole;
    return `<div class="figbox${layer}">${before}<a class="zoom" href="${src}"${en ? ` data-other="${file}"` : ''} aria-haspopup="dialog" data-astro-reload><span class="sr-only">${open}</span>${pic}</a>${after}</div>`;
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
//   <video data-clip src="/writing/palette/screens.mp4" width="1600" height="900" data-phone="0 0 1600 900" data-small aria-label="…"></video>
// The picture is <file>.webp and, on a phone, <file>-phone.webp: data-phone is the part of the frame it shows. data-small says there is a lighter
// <file>-small.mp4 for phones. data-clip="wide" is for one whose words a phone can't show: there it waits for a tap and opens full screen.
// data-clip="wait" never starts by itself: the color essay's in English, whose picture is translated (data-en, <file>-en.webp) and whose film isn't.
// Nothing of the film loads before it plays. With reduced motion, data saver or no script it stays a picture with a play button.
const clip = (all: string, src: string, play: string) => {
  const base = src.replace(/\.mp4$/, ''), pic = base + (/ data-en/.test(all) ? '-en' : ''), W = attr(all, 'width'), H = attr(all, 'height'), [, , w, h] = nums(attr(all, 'data-phone') || `0 0 ${W} ${H}`), small = / data-small/.test(all);
  return `<div class="figbox clip" data-clip="${attr(all, 'data-clip') || ''}"><picture><source media="(max-width:35em)" srcset="${pic}-phone.webp" width="${w}" height="${h}"><img src="${pic}.webp" alt="${attr(all, 'aria-label')}" width="${W}" height="${H}" loading="lazy"></picture>`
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
