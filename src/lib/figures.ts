// A figure in a piece of writing, at build time. The Markdown keeps plain <figure><img></figure>; here each picture gets the
// frame every figure on the site has (.figbox) and a link that opens it at full size (the viewer in src/scripts/hand.ts;
// without script the link opens the file). Small pictures stay as they are: full size is what you already see.
// A hand note in the margin comes from attributes on the figure, so the piece's text stays free of layout markup:
//   <figure data-note="typed in by hand, every one" data-target="12.6 21.4 7.6 2.8" data-bend="-.5" data-seed="121">
// data-target is what the note points at, in % of the picture: left, top, width, height. Notes are aria-hidden: they repeat
// what the piece or the caption says.
// A capture whose labels would be too small to read on a phone gets a phone cut, a part of the same file, named <file>-phone.webp:
//   <img src="/writing/the-sheet/timeline.jpg" width="1600" height="730" data-phone="539 0 534 602">
// data-phone is where the cut sits in the capture, in px: left, top, width, height. The viewer still opens the whole capture.
// Above 560px the cut would be drawn past its own size, so the whole capture is back. data-target-phone (on the figure, in % of
// the whole capture like data-target) points the note at something in the cut, far enough from the note for an arrow.
// A capture in Korean, on an English page, gets a line under it that swaps in the same capture with its words translated
// (scripts/translate-shots.mjs writes <file>-en.webp and <file>-en-phone.webp):
//   <img src="/writing/the-sheet/timeline.jpg" data-en …>
// The original shows first. The switch is a link to the translated file; src/scripts/hand.ts makes it a button for every such figure on the page.
// It's a div, not a p: the language switch finds your place by counting blocks, and the Korean page has no such line (site.ts, BLOCKS).
const MIN = 480; // px: narrower captures don't open
const EN = / data-en(="")?(?=[\s/>])/; // the Markdown pass writes it as data-en=""
const attr = (tag: string, k: string) => tag.match(new RegExp(` ${k}="([^"]*)"`))?.[1];
const n1 = (x: number) => String(Math.round(x * 10) / 10);
const nums = (s: string) => s.split(' ').map(Number);
/** Where a phone cut sits in its capture, as fractions (x y width height), for the viewer to grow out of (hand.ts). */
export const cropAttr = (w: number, h: number, [x, y, cw, ch]: number[]) => [x / w, y / h, cw / w, ch / h].map((n) => +n.toFixed(5)).join(' ');

export const expand = (html: string, open: string, swap: { show: string; hide: string; note: string }) => html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g, (fig) => {
  const tag = fig.match(/^<figure\b[^>]*>/)![0], note = attr(tag, 'data-note');
  let used = false, zoomed = false;
  const body = fig.slice(tag.length).replace(/<img\b[^>]*>/g, (img) => {
    const W = +(attr(img, 'width') || 0), H = +(attr(img, 'height') || 0);
    if (W < MIN) return img;
    const cut = attr(img, 'data-phone'), box = cut && nums(cut);
    zoomed = true;
    let before = '', after = '', layer = '';
    if (note && !used) {
      used = true; layer = ' mk-layer';
      const wide = attr(tag, 'data-target') || '0 0 100 100', [l, t, w, h] = nums(wide), seed = attr(tag, 'data-seed') || '1', id = 'note-' + seed;
      before = `<p class="mnote t-pen" style="--at:${n1(t + h / 2)}%" aria-hidden="true"><span data-arrow-to="#${id}" data-from="right" data-at="left" data-bend="${attr(tag, 'data-bend') || '-.5'}" data-from-phone="bottom" data-at-phone="top" data-seed="${seed}">${note}</span></p>`;
      // the same spot inside the phone cut (v2-bridge.css swaps them)
      let phone = '';
      if (box) { const [x, y, cw, ch] = box, [pl, pt, pw, ph] = nums(attr(tag, 'data-target-phone') || wide); phone = `;--pl:${n1((pl * W / 100 - x) / cw * 100)}%;--pt:${n1((pt * H / 100 - y) / ch * 100)}%;--pw:${n1(pw * W / cw)}%;--ph:${n1(ph * H / ch)}%`; }
      after = `<span class="target" id="${id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%${phone}" aria-hidden="true"></span>`;
    }
    const src = attr(img, 'src')!, whole = img.replace(/ data-phone="[^"]*"/, '').replace(EN, ''), en = EN.test(img);
    const pic = box ? `<picture><source media="(max-width:560px)" srcset="${src.replace(/\.\w+$/, '-phone.webp')}" width="${box[2]}" height="${box[3]}" data-crop="${cropAttr(W, H, box)}">${whole}</picture>` : whole;
    return `<div class="figbox${layer}">${before}<a class="zoom" href="${src}" aria-haspopup="dialog" data-astro-reload><span class="sr-only">${open}</span>${pic}</a>${after}</div>${en ? `<div class="swap"><span class="sw-note" hidden>${swap.note} </span><a class="link" href="${src.replace(/\.\w+$/, '-en.webp')}" role="button" data-hide="${swap.hide}" data-astro-reload>${swap.show}</a></div>` : ''}`;
  });
  if (!zoomed) return fig;
  const clean = tag.replace(/ data-(note|target|target-phone|bend|seed)="[^"]*"/g, '');
  return (/ class="/.test(clean) ? clean.replace(/ class="/, ' class="expand ') : clean.replace('<figure', '<figure class="expand"')) + body;
});

// A recording at rest is its poster and one play button, not the browser's control bar over the bottom of the picture. The button is
// a link to the file (like a picture's; without script it just opens), as big as the picture; src/scripts/hand.ts plays the
// video in place and hands over to the browser's own controls. The Markdown keeps plain <video controls>. The video is hidden
// from screen readers until it plays, because the button already says what it shows. (Not .play: that's the whiteboard's.)
export const playLink = (src: string, name: string) =>
  `<a class="vplay" href="${src}" role="button" data-astro-reload><span class="sr-only">${name}</span><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32"/><path d="M25.5 20.5v23L45 32z"/></svg></a>`;
export const playable = (html: string, play: string) => html.replace(/<video\b((?:"[^"]*"|[^">])*)>([\s\S]*?)<\/video>/g, (all, attrs, inner) => {
  const src = attr(all, 'src'), rest = attrs.replace(/ controls(="[^"]*")?(?=\s|$)/, '');
  return src && rest !== attrs ? `<div class="figbox"><video${rest} aria-hidden="true" tabindex="-1">${inner}</video>${playLink(src, play + (attr(all, 'aria-label') || ''))}</div>` : all;
});
