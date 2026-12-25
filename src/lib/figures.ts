// A figure in a piece of writing, at build time. The Markdown keeps plain <figure><img></figure>; here each picture gets the
// frame every figure on the site has (.figbox) and a link that opens it at full size (the viewer in src/scripts/hand.ts;
// without script the link opens the file). Small pictures stay as they are: full size is what you already see.
// A hand note in the margin comes from attributes on the figure, so the piece's text stays free of layout markup:
//   <figure data-note="typed in by hand, every one" data-target="12.6 21.4 7.6 2.8" data-bend="-.5" data-seed="121">
// data-target is what the note points at, in % of the picture: left, top, width, height. Notes are aria-hidden: they repeat
// what the piece or the caption says.
const MIN = 480; // px: narrower captures don't open
const attr = (tag: string, k: string) => tag.match(new RegExp(` ${k}="([^"]*)"`))?.[1];
const n1 = (x: number) => String(Math.round(x * 10) / 10);

export const expand = (html: string, open: string) => html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g, (fig) => {
  const tag = fig.match(/^<figure\b[^>]*>/)![0], note = attr(tag, 'data-note');
  let used = false, zoomed = false;
  const body = fig.slice(tag.length).replace(/<img\b[^>]*>/g, (img) => {
    if (+(attr(img, 'width') || 0) < MIN) return img;
    zoomed = true;
    let before = '', after = '', layer = '';
    if (note && !used) {
      used = true; layer = ' mk-layer';
      const [l, t, w, h] = (attr(tag, 'data-target') || '0 0 100 100').split(' ').map(Number), seed = attr(tag, 'data-seed') || '1', id = 'note-' + seed;
      before = `<p class="mnote t-pen" style="--at:${n1(t + h / 2)}%" aria-hidden="true"><span data-arrow-to="#${id}" data-from="right" data-at="left" data-bend="${attr(tag, 'data-bend') || '-.5'}" data-from-phone="bottom" data-at-phone="top" data-seed="${seed}">${note}</span></p>`;
      after = `<span class="target" id="${id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%" aria-hidden="true"></span>`;
    }
    return `<div class="figbox${layer}">${before}<a class="zoom" href="${attr(img, 'src')}" aria-haspopup="dialog" data-astro-reload><span class="sr-only">${open}</span>${img}</a>${after}</div>`;
  });
  if (!zoomed) return fig;
  const clean = tag.replace(/ data-(note|target|bend|seed)="[^"]*"/g, '');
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
  return src && rest !== attrs ? `<div class="figbox"><video${rest} aria-hidden="true">${inner}</video>${playLink(src, play + (attr(all, 'aria-label') || ''))}</div>` : all;
});
