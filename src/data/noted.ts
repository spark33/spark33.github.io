// The strip's real screens with a pen note on them (Sean, 2026-12-29: "instead of redrawing my screens, i want the pen notes just to annotate my screens").
// A picture is one or two parts of files the site already shows, at one scale, and what the pen says about them. The screens are never redrawn,
// recolored, retyped or rearranged: only cut and sized. src/lib/noted.ts sets it, scripts/og.mjs draws it into public/strip/, and tests/e2e/strip.mjs
// compares the screens in it with their files.
// Every note has a sentence in its piece that says the same, and its words stay off what the screen says.
// Numbers are px of the picture: 504×315 (WIDE), or 328×205 on a phone, which gets a tighter part (PHONE).
export type Box = [left: number, top: number, width: number, height: number];
type Say<T> = { en: T; ko: T };
/** file: what the piece shows, {en} where the English page has it translated. wide: the file's own width. at: where the part sits. from: the px of the file in its top left corner. scale: file px to one px of the picture. name: what it's called, and where that starts (left, middle). */
export interface Screen { file: string; wide: number; at: Box; from: [number, number]; scale: number; name?: Say<string>; of?: [number, number] }
/** A mark from the kit (src/annotate) on a spot of a screen, in the file's px. on: which screen. size: the pen's, 1 is the note's. */
export interface Mark { pen: 'circle-2' | 'underline-2' | 'margin-2'; on: number; spot: Box; size?: number }
/** arrow: the side it leaves the words from, the side of the first mark it reaches, and if it bends the other way. aim: or this far off the middle of the mark. */
export interface Note { at: [number, number]; size: number; lines: Say<string[]>; arrow?: [from: string, to: string, flip?: boolean]; aim?: [number, number] }
/** by: whose screen it is, when it isn't ours. The corner it hangs from, right and top. */
export interface Side { screens: Screen[]; marks: Mark[]; note: Note; by?: { at: [number, number]; size: number; lines: Say<string[]> } }
/** from: the words of the piece that say what the note says. e2e looks for them there. */
export interface Noted { from: Say<string[]>; alt: Say<string>; wide: Side; phone: Side; card?: Side }
export const WIDE = [504, 315] as const, PHONE = [328, 205] as const, CARD = [1200, 374] as const; // CARD: the blue field of a share card, where the pen is white

const JULY = '/writing/palette/studio-jul{en}.webp', NOVEMBER = '/writing/palette/studio-nov{en}.webp', NEW: Box = [1208, 131, 105, 39];
const OLD = '/writing/redesign-skill/calendar-before{en}.webp', DRAWN = '/writing/redesign-skill/calendar-after{en}.webp';
const BOARD = '/writing/the-sheet/board.webp', SHIPS: Box = [1190, 327, 204, 33], LIKED = '/writing/data-model/liked-songs.webp', HEART: Box = [727, 600, 32, 30];
const july = { en: 'July', ko: '7월' }, november = { en: 'November', ko: '11월' }, before = { en: 'Before', ko: '이전' }, after = { en: 'After', ko: '이후' };
const black = { en: ['the one', 'black', 'button'], ko: ['검은', '버튼은', '하나뿐'] }, header = { en: ['287px of header,', 'now 104'], ko: ['헤더 287px에서', '104px로'] };
const when = { en: ['what’s', 'going out', 'when'], ko: ['언제', '뭐가', '나가는지'] }, likes = { en: ['User', 'likes', 'Track'], ko: ['사용자가', '곡을', '좋아함'] };
const theirs = { en: ['Spotify’s', 'screen, 2021'], ko: ['스포티파이', '화면, 2021년'] };

export const NOTED: Record<string, Noted> = {
  palette: {
    from: { en: ['New is the one black button'], ko: ['검은 버튼은 새 챗봇 하나뿐이다'] },
    alt: { en: 'The same corner of Studio in July and in November. The New button was blue; now it’s black, circled in pen with the note: the one black button.', ko: '7월과 11월 스튜디오 화면의 같은 자리. 파란색이던 새 챗봇 버튼이 검은색이 됐고, 펜으로 동그라미를 치고 이렇게 적었다: 검은 버튼은 하나뿐.' },
    wide: { screens: [{ file: JULY, wide: 1333, at: [0, 14, 350, 138], from: [825.5, 76], scale: 1.45, name: july, of: [364, 24] }, { file: NOVEMBER, wide: 1333, at: [0, 166, 350, 149], from: [825.5, 112], scale: 1.45, name: november, of: [364, 176] }],
      marks: [{ pen: 'circle-2', on: 1, spot: NEW, size: 1.05 }], note: { at: [394, 217], size: 26, lines: black, arrow: ['top', 'right', true] } },
    phone: { screens: [{ file: JULY, wide: 1333, at: [0, 10, 222, 72], from: [956, 82], scale: 1.7, name: july, of: [232, 17] }, { file: NOVEMBER, wide: 1333, at: [0, 92, 222, 113], from: [956, 116], scale: 1.7, name: november, of: [232, 99] }],
      marks: [{ pen: 'circle-2', on: 1, spot: NEW, size: 1.2 }], note: { at: [250, 136], size: 18.5, lines: black, arrow: ['top', 'right', true] } },
  },
  'the-sheet': {
    from: { en: ['what was going out when'], ko: ['언제 뭐가 나가는지'] },
    alt: { en: 'The planning board. On a task card a pen underlines “R12 · 11/27 ships”, with the note: what’s going out when.', ko: '계획 보드. 작업 카드의 “R12 · 11/27 ships” 아래에 펜으로 밑줄을 긋고 이렇게 적었다: 언제 뭐가 나가는지.' },
    wide: { screens: [{ file: BOARD, wide: 2880, at: [150, 46, 354, 269], from: [1156, 25], scale: 2 }], marks: [{ pen: 'underline-2', on: 0, spot: SHIPS }], note: { at: [18, 78], size: 26, lines: when, arrow: ['bottom', 'left'] } },
    phone: { screens: [{ file: BOARD, wide: 2880, at: [106, 0, 222, 205], from: [1156, 53], scale: 2 }], marks: [{ pen: 'underline-2', on: 0, spot: SHIPS }], note: { at: [10, 38], size: 17, lines: when, arrow: ['bottom', 'left'] } },
  },
  'redesign-skill': {
    from: { en: ['287px of header', '104px at most'], ko: ['헤더 287px', '104px 이하'] },
    alt: { en: 'The training calendar before and after, side by side. Before, a title and a month picker fill the top; after, the first week is already there. Pen brackets mark both heights, with the note: 287px of header, now 104.', ko: '교육 캘린더의 이전과 이후를 나란히 놓았다. 이전에는 제목과 월 선택이 위를 다 차지했고, 이후에는 첫 주가 바로 보인다. 펜으로 두 높이를 표시하고 이렇게 적었다: 헤더 287px에서 104px로.' },
    wide: { screens: [{ file: OLD, wide: 1440, at: [36, 32, 223, 283], from: [246, 0], scale: 1.39, name: before, of: [36, 19] }, { file: DRAWN, wide: 1440, at: [296, 32, 208, 207], from: [223, 0], scale: 1.39, name: after, of: [296, 19] }],
      marks: [{ pen: 'margin-2', on: 0, spot: [246, 0, 1, 287] }, { pen: 'margin-2', on: 1, spot: [223, 0, 1, 104] }], note: { at: [296, 251], size: 24, lines: header } },
    phone: { screens: [{ file: OLD, wide: 1440, at: [22, 20, 138, 185], from: [246, 0], scale: 2.25, name: before, of: [22, 12] }, { file: DRAWN, wide: 1440, at: [188, 20, 140, 128], from: [223, 0], scale: 2.25, name: after, of: [188, 12] }],
      marks: [{ pen: 'margin-2', on: 0, spot: [246, 0, 1, 287] }, { pen: 'margin-2', on: 1, spot: [223, 0, 1, 104] }], note: { at: [188, 155], size: 16, lines: header } },
  },
  'data-model': {
    from: { en: ['User likes Track'], ko: ['사용자가 곡을 좋아함'] },
    alt: { en: 'Spotify’s Liked Songs in 2021. A pen circles the green heart beside a song, with the note: User likes Track.', ko: '2021년 스포티파이의 좋아요 표시한 곡 화면. 곡 옆의 초록색 하트에 펜으로 동그라미를 치고 이렇게 적었다: 사용자가 곡을 좋아함.' },
    wide: { screens: [{ file: LIKED, wide: 952, at: [20, 28, 359, 287], from: [78, 62], scale: 2.27 }], marks: [{ pen: 'circle-2', on: 0, spot: HEART }], note: { at: [398, 186], size: 26, lines: likes, arrow: ['left', 'right'], aim: [14, -15] }, by: { at: [14, 28], size: 12, lines: theirs } },
    phone: { screens: [{ file: LIKED, wide: 952, at: [8, 16, 236, 189], from: [78, 62], scale: 3.45 }], marks: [{ pen: 'circle-2', on: 0, spot: HEART }], note: { at: [256, 126], size: 17, lines: likes, arrow: ['left', 'right'], aim: [10, -11] }, by: { at: [10, 16], size: 10, lines: theirs } },
    card: { screens: [{ file: LIKED, wide: 952, at: [64, 40, 815, 334], from: [78, 380], scale: 1 }], marks: [{ pen: 'circle-2', on: 0, spot: HEART }], note: { at: [936, 150], size: 56, lines: likes, arrow: ['left', 'right'], aim: [32, -34] }, by: { at: [64, 40], size: 24, lines: theirs } },
  },
};
