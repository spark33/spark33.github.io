// The home's strip: which part of a story's figure each picture is. scripts/og.mjs draws the picture from it, and src/scripts/strip.ts lands
// the picture on the same spot when it travels to its story. A piece that isn't here has a picture of its own, and it lands on the whole figure.
//   on: the picture in the story's figure (a selector). at: left, top, width and height, in the figure's own px; always 8 to 5.
export type Cut = { on: string; at: [number, number, number, number] };
export const CUT: Record<string, Cut> = {
  'the-sheet': { on: 'img', at: [0, 0, 1680, 1050] },
  'redesign-skill': { on: 'img[src*="calendar-after"]', at: [223, 0, 960, 600] },
  'data-model': { on: 'svg.m-wide', at: [196, 128, 460, 287.5] },
};
