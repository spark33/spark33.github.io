// A piece's figures, as a page shows them: every step from the plain Markdown to the frames, the drawings and the colors, in one place.
// The piece itself (LeadSplit.astro) and its story on the home page (Story.astro) both go through here, so a figure is the same on both.
import { expand, lengths, playable, tables } from './figures';
import { models } from './model';
import { tints } from './tint';
import { UI, type Lang } from '../i18n';

export const drawn = (html: string, ui: Lang, lang: Lang) =>
  tints(models(playable(expand(lengths(tables(html)), UI[ui].v2.openFull, UI[ui].v2.swap), UI[ui].v2.play), lang), lang);
/** On a picture as wide as the page there is no margin for a hand note: it sits over the picture, and its arrow comes down on the frame. */
export const noteOver = (fig: string) => fig.replace(/(<span data-pen="[^"]*" data-to="[^"]*" )data-from="right" data-at="left"([^>]*?) data-flip/, '$1data-from="left" data-at="frame"$2');
