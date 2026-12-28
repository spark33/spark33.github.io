// The home's strip, its pictures and what moves in them. CUT: which part of a story's figure each picture is. scripts/og.mjs draws the picture from it, and src/scripts/strip.ts lands
// the picture on the same spot when it travels to its story. A piece that isn't here has a picture of its own, and it lands on the whole figure.
//   on: the picture in the story's figure (a selector). at: left, top, width and height, in the figure's own px; always 8 to 5.
export type Cut = { on: string; at: [number, number, number, number] };
export const CUT: Record<string, Cut> = {
  'the-sheet': { on: 'img', at: [824, 380, 1624, 1015] },
  'redesign-skill': { on: 'img[src*="calendar-after"]', at: [223, 0, 960, 600] },
  'data-model': { on: 'svg.m-wide', at: [196, 128, 460, 287.5] },
};

// What a picture's motion (src/scripts/strip-play.ts) needs to know about it.
/** The two boxes for one new task on the planning board, in the figure's own px: left, top, width, height. Under each of them the same day's
 *  second lane is empty, `below` px further down: that's what the board looks like before the task is on it. */
export const TASKS: { at: [number, number, number, number]; below: number }[] = [{ at: [1820, 574, 314, 102], below: 116 }, { at: [1656, 1174, 314, 102], below: 112 }];
/** Where the time ends and the message starts in sola's picture, as a share of its height. It has more lines in English. */
export const MESSAGE = { en: 265 / 750, ko: 311 / 750 };
