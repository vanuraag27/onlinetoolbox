import { hslToRgb, parseHex, rgbToHex, rgbToHsl } from "./convert";
type Step = [number, number, number]; // hue shift, saturation shift, lightness shift
export const SCHEMES: Record<string, Step[]> = {
  Monochromatic: [[0, 0, -30], [0, 0, -15], [0, 0, 0], [0, 0, 15], [0, 0, 30]],
  Analogous: [[-60, 0, 0], [-30, 0, 0], [0, 0, 0], [30, 0, 0], [60, 0, 0]],
  Complementary: [[0, 0, 0], [0, -10, 20], [180, 0, 0], [180, -10, 20], [0, -50, 35]],
  Triadic: [[0, 0, 0], [120, 0, 0], [240, 0, 0], [0, 0, 22], [120, 0, 22]],
  "Split-complementary": [[0, 0, 0], [150, 0, 0], [210, 0, 0], [0, 0, 22], [150, 0, 22]],
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export function scheme(baseHex: string, kind: string): string[] {
  const rgb = parseHex(baseHex); if (!rgb) return [];
  const [h, s, l] = rgbToHsl(rgb);
  return SCHEMES[kind].map(([dh, ds, dl]) => rgbToHex(hslToRgb((h + dh + 360) % 360, clamp(s + ds, 8, 100), clamp(l + dl, 10, 92))));
}
export const randomBase = () => rgbToHex(hslToRgb(Math.floor(Math.random() * 360), 55 + Math.floor(Math.random() * 30), 45 + Math.floor(Math.random() * 15)));
export const textOn = (hex: string) => { const c = parseHex(hex)!; return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b > 150 ? "#111827" : "#ffffff"; };
