// Pure conversion helpers (no React) so they are easy to test.
const enc = new TextEncoder();
const dec = new TextDecoder("utf-8", { fatal: true });
const RE: Record<number, RegExp> = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i };
const NAME: Record<number, string> = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" };

export const textBytes = (s: string) => [...enc.encode(s)];
export function bytesFromTokens(s: string, radix: number): number[] {
  return s.split(/[\s,\[\]]+/).filter(Boolean).map((t) => {
    const n = RE[radix].test(t) ? parseInt(t, radix) : NaN;
    if (Number.isNaN(n) || n > 255) throw new Error(`"${t}" is not a valid ${NAME[radix]} byte (0 to 255).`);
    return n;
  });
}
export function bytesToText(b: number[]): string {
  try { return dec.decode(Uint8Array.from(b)); } catch { throw new Error("These bytes are not valid UTF-8 text."); }
}
export const textToBinary = (s: string) => textBytes(s).map((b) => b.toString(2).padStart(8, "0")).join(" ");
export const binaryToText = (s: string) => bytesToText(bytesFromTokens(s, 2));
export const textToCodes = (s: string) => textBytes(s).join(" ");
export const codesToText = (s: string) => bytesToText(bytesFromTokens(s, 10));
export const textToArray = (s: string) => (s ? `[${textBytes(s).join(", ")}]` : "");
export const asciiToBinary = (s: string) => bytesFromTokens(s, 10).map((b) => b.toString(2).padStart(8, "0")).join(" ");
export const binaryToAscii = (s: string) => bytesFromTokens(s, 2).join(" ");

// Arbitrary-size base conversion, one value per line.
export function baseConv(input: string, from: 2 | 8 | 10 | 16, to: 2 | 8 | 10 | 16): string {
  const pre = ({ 2: "b", 8: "o", 16: "x" } as Record<number, string>)[from];
  return input.split("\n").map((line) => {
    let s = line.trim().replace(/[\s_]/g, "");
    if (pre) s = s.replace(new RegExp("^0" + pre, "i"), "");
    if (!s) return "";
    if (!RE[from].test(s)) throw new Error(`"${line.trim()}" is not a valid ${NAME[from]} number.`);
    const big = BigInt((pre ? "0" + pre : "") + s);
    return big.toString(to).toUpperCase();
  }).join("\n");
}

export function toRoman(n: number): string {
  const m: [number, string][] = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  return m.reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, "");
}
export function fromRoman(s: string): number {
  if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s) || !s) throw new Error(`"${s}" is not a valid Roman numeral.`);
  const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  return [...s].reduce((t, c, i) => t + (v[c] < (v[s[i + 1]] ?? 0) ? -v[c] : v[c]), 0);
}
export function numberToRomanLines(s: string) {
  return s.split("\n").map((l) => { l = l.trim(); if (!l) return ""; const n = Number(l); if (!/^\d+$/.test(l) || n < 1 || n > 3999) throw new Error(`"${l}" is not a whole number from 1 to 3999.`); return toRoman(n); }).join("\n");
}
export const romanToNumberLines = (s: string) => s.split("\n").map((l) => (l.trim() ? String(fromRoman(l.trim().toUpperCase())) : "")).join("\n");

// Colors
export type RGB = { r: number; g: number; b: number };
export const rgbToHex = ({ r, g, b }: RGB) => "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
export function parseHex(s: string): RGB | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim()); if (!m) return null;
  let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
export function parseRgb(s: string): RGB | null {
  const m = /^(?:rgb\()?\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/i.exec(s.trim()); if (!m) return null;
  const [r, g, b] = [+m[1], +m[2], +m[3]]; return r > 255 || g > 255 || b > 255 ? null : { r, g, b };
}
export function rgbToHsl({ r, g, b }: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(((h * 60) + 360) % 360), Math.round(s * 100), Math.round(l * 100)];
}
export function hslToRgb(h: number, s: number, l: number): RGB {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return { r: f(0), g: f(8), b: f(4) };
}
export function parseHsl(s: string): RGB | null {
  const m = /^(?:hsl\()?\s*(\d{1,3})[\s,]+(\d{1,3})%?[\s,]+(\d{1,3})%?\s*\)?$/i.exec(s.trim()); if (!m) return null;
  const [h, sa, l] = [+m[1], +m[2], +m[3]]; return h > 360 || sa > 100 || l > 100 ? null : hslToRgb(h, sa, l);
}

// Units: factor = how many base units in one of this unit.
export const UNITS: Record<string, { base: string; units: Record<string, number> }> = {
  Length: { base: "m", units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, "nautical mi": 1852 } },
  Area: { base: "m²", units: { "mm²": 1e-6, "cm²": 1e-4, "m²": 1, ha: 1e4, "km²": 1e6, "in²": 0.00064516, "ft²": 0.09290304, "yd²": 0.83612736, acre: 4046.8564224, "mi²": 2589988.110336 } },
  Mass: { base: "kg", units: { mg: 1e-6, g: 0.001, kg: 1, tonne: 1000, oz: 0.028349523125, lb: 0.45359237, stone: 6.35029318 } },
  Speed: { base: "m/s", units: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, knot: 1852 / 3600, "ft/s": 0.3048 } },
  Power: { base: "W", units: { W: 1, kW: 1000, MW: 1e6, "hp (mechanical)": 745.69987158227, "hp (metric)": 735.49875, "BTU/h": 0.29307107 } },
  "Digital storage": { base: "B", units: { bit: 0.125, B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776 } },
};
