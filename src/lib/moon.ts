// Tonight's moon: the phase (0 = new, .5 = full) and the path of its lit side, for an SVG circle of radius r centred at
// (c, c). Pure, so pages bake a moon at build time (JS off still shows one) and the browser redraws it for tonight.
const SYN = 29.530588853, REF = Date.UTC(2000, 0, 6, 18, 14);
export const phaseAt = (t: number) => (((t - REF) / 864e5) % SYN + SYN) % SYN / SYN;
export const phaseNow = () => phaseAt(Date.now());
export function moonPath(p: number, r: number, c: number) {
  const w = p < .5, k = Math.cos(2 * Math.PI * p), rx = Math.max(Math.abs(k) * r, .001);
  return `M ${c} ${c - r} A ${r} ${r} 0 0 ${w ? 1 : 0} ${c} ${c + r} A ${+rx.toFixed(3)} ${r} 0 0 ${k > 0 ? (w ? 0 : 1) : (w ? 1 : 0)} ${c} ${c - r} Z`;
}
/** Which of the eight named phases p is in (0 new … 4 full … 7 waning crescent). */
export const phaseIndex = (p: number) => Math.floor(p * 8 + .5) % 8;
