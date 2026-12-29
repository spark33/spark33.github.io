import { NOTED, PHONE, WIDE, type Side } from './noted';
// The home's strip: where a picture lands when it travels to its story (src/scripts/strip.ts), and what sola's motion needs to know. The four
// pictures with a pen note are in src/data/noted.ts. A picture that isn't in CUT lands on the whole figure.
//   on: the picture in the story's figure (a selector). at: the picture's left, top, width and height there, in the figure's own px, so the screen in it
//   lands on the same screen. Its margin runs past the figure on the left and the top, and is cut off there.
export type Place = [number, number, number, number];
export type Cut = { on: string; at?: Place; phone?: Place };
export const CUT: Record<string, Cut> = {
  'the-sheet': { on: 'img', at: land(NOTED['the-sheet'].wide, WIDE), phone: land(NOTED['the-sheet'].phone, PHONE) },
  'redesign-skill': { on: 'figure' }, // both screens, not the first one
};
function land({ screens: [{ at: [l, t], from: [x, y], scale: s }] }: Side, [w, h]: readonly [number, number]): Place { return [x - l * s, y - t * s, w * s, h * s]; }

/** Where the time ends and the message starts in sola's picture, as a share of its height. It has more lines in English. */
export const MESSAGE = { en: 265 / 750, ko: 311 / 750 };
