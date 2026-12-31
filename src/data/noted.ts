// The strip's real screens with pen notes on them (Sean, 2026-12-29: "instead of redrawing my screens, i want the pen notes just to annotate my screens").
// A picture is a part of a file the site already shows, and what someone going over it on paper would mark: something wrong, missing, repeated or worth asking
// (Sean, the same day: "things that people would actually annotate if it were printed, not just random notes"). Never a label for what's on the screen.
// The mark fits the thought: a ring asks, a line through cuts, numbers count a repeat. The piece has the answer (from).
// The screens are never redrawn, recolored, retyped or rearranged: only cut and sized. src/lib/noted.ts sets a picture, scripts/og.mjs draws it into public/strip/,
// and tests/e2e/strip.mjs compares the screen in it with its file, and checks that the words cover nothing on it.
// Numbers are px of the picture, 504×315 (WIDE) or 328×205 on a phone, which gets a tighter part (PHONE); a mark's are px of the file.
export type Box = [left: number, top: number, width: number, height: number];
export type Point = [left: number, top: number];
type Lang = 'en' | 'ko';
type Say<T> = Record<Lang, T>;
export type Each<T> = T | Say<T>; // the same in both languages, or one for each: the Korean captures say things in other places
/** file: what the piece shows, {en} where the English page has it translated. wide: the file's own width. at: where the part sits. from: the px of the file in its top left corner. scale: file px to one px of the picture. dark: a screen the pen is white on, on a share card. */
export interface Screen { file: Each<string>; wide: number; at: Box; from: Point; scale: number; dark?: true }
/** What the pen does, in the order it does it. The kit's marks (src/annotate): a ring by its outside edge (open: the kit's quicker one, not quite closed), a line from one point to another, or words. */
export type Step = { ring: Each<Box>; open?: true } | { line: [from: Point, to: Point] } | Words;
/** arrow: the side of the words it leaves from, and the point of the picture it goes to. */
export interface Words { say: Each<string[]>; at: Each<Point>; size: Each<number>; arrow?: [from: 'left' | 'right' | 'top' | 'bottom', to: Point] }
/** by: whose screen it is, when it isn't ours. The corner it hangs from, right and top. */
export interface Side { screen: Screen; pen: Step[]; by?: { at: Point; size: number; lines: Say<string[]> } }
/** from: the words of the piece that answer the notes. e2e looks for them there. */
export interface Noted { from: Say<string[]>; alt: Say<string>; wide: Side; phone: Side; card: Side }
export const WIDE = [504, 315] as const, PHONE = [328, 205] as const, CARD = [1200, 374] as const; // CARD: the blue field of a share card. The pen is white on the field and blue on a screen, unless the screen is dark

const JULY = '/writing/palette/studio-jul{en}.webp', BEFORE = '/writing/redesign-skill/calendar-before{en}.webp', LIKED = '/writing/data-model/liked-songs.webp';
const SHEET = { en: '/writing/the-sheet/old-sheet-en.webp', ko: '/writing/the-sheet/old-sheet.jpg' };
const green = { en: ['cut the green'], ko: ['초록은 빼자'] }, blue = { en: ['all blue.', 'which one', 'matters?'], ko: ['다 파란데', '뭐가', '메인이지?'] };
const shipped = { en: ['did this', 'ship?', 'check Jira'], ko: ['이거', '나갔나?', 'Jira 확인'] }, this2 = { en: ['and this?'], ko: ['이건?'] };
const thrice = { en: ['why three times?'], ko: ['왜 세 번이나?'] }, played = { en: ['how many', 'times have', 'I played', 'this?'], ko: ['이 노래', '몇 번이나', '들었지?'] };
const theirs = { en: ['Spotify’s', 'screen, 2021'], ko: ['2021년', '스포티파이 화면'] };

export const NOTED: Record<string, Noted> = {
  palette: {
    from: { en: ['using blue to show people where to look first', 'The green gradients and the blue buttons are gone'], ko: ['어디부터 봐야 하는지를 파란색으로 보여 주고 있었는데', '초록 그라데이션과 파란 버튼을 없앴고'] },
    alt: { en: 'Studio in July. A pen circles the New button and every Chat button, with the note: all blue. which one matters? A line goes through the green band on a card, with the note: cut the green.', ko: '7월의 스튜디오 화면. 펜으로 새 챗봇 버튼과 채팅하기 버튼마다 동그라미를 치고 이렇게 적었다: 다 파란데 뭐가 메인이지? 카드 위쪽의 초록 띠에는 줄을 긋고 이렇게 적었다: 초록은 빼자.' },
    wide: { screen: { file: JULY, wide: 1333, at: [0, 8, 300, 307], from: [658, 78], scale: 2.25 }, pen: [
      { ring: [1191, 79, 138, 62] }, { ring: [679, 386, 262, 60] }, { ring: [1006, 389, 266, 55], open: true }, { ring: [683, 691, 262, 58] }, { ring: [1010, 693, 258, 55], open: true }, { line: [[1000, 247], [1344, 172]] },
      { say: { en: blue.en, ko: ['다 파란데', '뭐가 메인이지?'] }, at: { en: [324, 114], ko: [322, 126] }, size: { en: 27, ko: 25 }, arrow: ['left', [280, 158]] }, { say: green, at: [311, 38], size: 22 }] },
    phone: { screen: { file: JULY, wide: 1333, at: [0, 8, 218, 197], from: [668, 78], scale: 3.05 }, pen: [ // both Chat buttons whole, with their rings
      { ring: [1189, 76, 142, 72] }, { ring: [680, 383, 262, 68] }, { ring: [1002, 385, 274, 64], open: true }, { line: [[1000, 247], [1350, 170]] },
      { say: blue, at: [226, 88], size: 17.5 }, { say: { en: ['cut the', 'green'], ko: ['초록은', '빼자'] }, at: [226, 26], size: 16.5 }] },
    card: { screen: { file: JULY, wide: 1333, at: [64, 40, 578, 334], from: [668, 72], scale: 1.15 }, pen: [
      { ring: [1191, 79, 138, 62] }, { ring: [679, 386, 262, 60] }, { ring: [1006, 389, 266, 55], open: true }, { line: [[1006, 248], [1272, 190]] },
      { say: { en: blue.en, ko: ['다 파란데', '뭐가 메인이지?'] }, at: { en: [724, 184], ko: [724, 212] }, size: { en: 52, ko: 50 }, arrow: ['left', [654, 336]] }, { say: green, at: [724, 92], size: { en: 48, ko: 46 }, arrow: ['left', [654, 150]] }] },
  },
  'the-sheet': {
    from: { en: ['tell from either one alone what had shipped'], ko: ['뭐가 나갔는지는 어느 한쪽만 봐서는 알 수 없었다'] },
    alt: { en: 'A week of the old planning sheet. A pen circles the task “Notices by group (FTC-2055)”, with the note: did this ship? check Jira. An arrow to the task under it says: and this?', ko: '예전 계획 시트의 한 주. 펜으로 “그룹별 공지사항 (FTC-2055)” 작업에 동그라미를 치고 이렇게 적었다: 이거 나갔나? Jira 확인. 바로 아래 작업에는 화살표를 긋고 이렇게 적었다: 이건?' },
    wide: { screen: { file: SHEET, wide: 1310, at: [156, 0, 348, 315], from: [515, 0], scale: 1.25 }, pen: [
      { ring: [519, 133, 192, 65] }, { say: shipped, at: [14, 40], size: 24, arrow: ['bottom', [156, 136]] }, { say: this2, at: [346, 177], size: 22, arrow: ['left', [302, 190]] }] },
    phone: { screen: { file: SHEET, wide: 1310, at: [108, 0, 220, 205], from: [515, 0], scale: 1.72 }, pen: [
      { ring: [519, 132, 192, 67] }, { say: shipped, at: [8, 20], size: 18, arrow: ['bottom', [109, 97]] }, { say: this2, at: [243, 128], size: 16, arrow: ['left', [212, 137]] }] },
    card: { screen: { file: SHEET, wide: 1310, at: [670, 40, 466, 334], from: [515, 0], scale: .85 }, pen: [ // that week alone: a preview travels further than the page
      { ring: [519, 133, 192, 65] }, { say: { en: ['did this ship?', 'check Jira'], ko: ['이거 나갔나?', 'Jira 확인'] }, at: [72, 84], size: 60, arrow: ['right', [658, 234]] }, { say: this2, at: { en: [300, 276], ko: [340, 276] }, size: 52, arrow: ['right', [658, 318]] }] },
  },
  'redesign-skill': {
    from: { en: ['a title, a month picker and a legend above the first day'], ko: ['첫 날짜가 나오기 전에 제목과 월 선택, 범례가 있었다'] },
    alt: { en: 'The old training calendar. A pen circles October in the title, in the month picker and in the line over the days, and numbers them 1, 2 and 3, with the note: why three times?', ko: '예전 교육 캘린더. 펜으로 제목과 월 선택, 날짜 바로 위 글에 나온 10월에 동그라미를 치고 1, 2, 3이라고 번호를 매긴 다음 이렇게 적었다: 왜 세 번이나?' },
    wide: { screen: { file: BEFORE, wide: 1440, at: [24, 28, 480, 287], from: [262, 10], scale: 2.06 }, pen: [
      { ring: { en: [274, 83, 214, 62], ko: [266, 82, 144, 63] } }, { say: ['1'], at: { en: [142, 54], ko: [104, 54] }, size: 24 },
      { ring: [1042, 69, 192, 45], open: true }, { say: ['2'], at: [385, 50], size: 24 },
      { ring: { en: [279, 251, 164, 38], ko: [276, 249, 144, 40] } }, { say: ['3'], at: { en: [121, 145], ko: [109, 145] }, size: 24 },
      { say: thrice, at: [174, 84], size: 23.5 }] },
    phone: { screen: { file: BEFORE, wide: 1440, at: [12, 18, 316, 187], from: [262, 10], scale: 3.13 }, pen: [
      { ring: { en: [268, 80, 226, 66], ko: [264, 80, 148, 64] } }, { say: ['1'], at: { en: [91, 30], ko: [66, 34] }, size: 17 },
      { ring: [1040, 64, 194, 55], open: true }, { say: ['2'], at: [248, 32], size: 17 },
      { ring: { en: [274, 246, 172, 49], ko: [272, 244, 152, 52] } }, { say: ['3'], at: { en: [76, 91], ko: [69, 91] }, size: 17 },
      { say: thrice, at: [102, 55], size: 16.5 }] },
    card: { screen: { file: BEFORE, wide: 1440, at: [64, 40, 1072, 334], from: [262, 10], scale: 1.08 }, pen: [
      { ring: { en: [274, 83, 214, 62], ko: [271, 82, 138, 63] } }, { say: ['1'], at: { en: [288, 104], ko: [216, 104] }, size: 46 },
      { ring: [1040, 69, 184, 45], open: true }, { say: ['2'], at: [748, 90], size: 46 },
      { ring: { en: [279, 251, 164, 38], ko: [276, 249, 144, 40] } }, { say: ['3'], at: { en: [246, 254], ko: [224, 254] }, size: 46 },
      { say: thrice, at: [338, 150], size: 47 }] },
  },
  'data-model': {
    from: { en: ['how many times I’ve played it'], ko: ['지금까지 몇 번 들었고'] },
    alt: { en: 'Spotify’s Liked Songs in 2021. A pen circles the first song, with the note: how many times have I played this?', ko: '2021년 스포티파이의 좋아요 표시한 곡 화면. 펜으로 첫 번째 곡에 동그라미를 치고 이렇게 적었다: 이 노래 몇 번이나 들었지?' },
    wide: { screen: { file: LIKED, wide: 952, at: [20, 39, 345, 276], from: [78, 62], scale: 2.36 }, pen: [{ ring: [64, 546, 722, 130] }, { say: played, at: [376, 132], size: 21.5, arrow: ['bottom', [328, 262]] }], by: { at: [14, 28], size: 12, lines: theirs } },
    phone: { screen: { file: LIKED, wide: 952, at: [10, 32, 215, 173], from: [78, 62], scale: 3.76 }, pen: [{ ring: [62, 541, 726, 140] }, { say: played, at: [231, 66], size: 16.5, arrow: ['bottom', [205, 168]] }], by: { at: [10, 16], size: 10, lines: theirs } },
    card: { screen: { file: LIKED, wide: 952, at: [64, 40, 815, 334], from: [78, 380], scale: 1, dark: true }, pen: [{ ring: [62, 546, 726, 132] }, { say: played, at: [910, 124], size: 43, arrow: ['left', [782, 250]] }], by: { at: [64, 40], size: 24, lines: theirs } },
  },
};
