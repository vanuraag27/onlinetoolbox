export const isIfsc = (s: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s.trim().toUpperCase());
export function httpUrl(input: string): string | null {
  let s = input.trim(); if (!s) return null; if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
  try { const u = new URL(s); return (u.protocol === "http:" || u.protocol === "https:") && /\./.test(u.hostname) ? u.href : null; } catch { return null; }
}
export const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2); return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
export const jitter = (a: number[]) => (a.length < 2 ? 0 : a.slice(1).reduce((s, v, i) => s + Math.abs(v - a[i]), 0) / (a.length - 1));
export const mbps = (bytes: number, ms: number) => (ms > 0 ? (bytes * 8) / ms / 1000 : 0);
export const gaugeRatio = (m: number, max = 1000) => Math.min(1, Math.log10(1 + Math.max(0, m)) / Math.log10(1 + max));
