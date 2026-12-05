export type PwOpts = { length: number; upper: boolean; lower: boolean; digits: boolean; symbols: boolean; noAmbiguous: boolean };
const SETS = { upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", lower: "abcdefghijklmnopqrstuvwxyz", digits: "0123456789", symbols: "!@#$%^&*()-_=+[]{};:,.?/~" };
const AMB = /[Il1O0o|]/g;
// Uniform random integer in [0, n) using rejection sampling, so there is no modulo bias.
export function secureInt(n: number): number {
  const lim = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= lim); return b[0] % n;
}
export function pools(o: PwOpts): string[] {
  return (["upper", "lower", "digits", "symbols"] as const).filter((k) => o[k]).map((k) => (o.noAmbiguous ? SETS[k].replace(AMB, "") : SETS[k]));
}
export function generatePassword(o: PwOpts, rnd: (n: number) => number = secureInt): string {
  const p = pools(o); if (!p.length) throw new Error("Choose at least one character type.");
  if (o.length < p.length) throw new Error(`Length must be at least ${p.length} to include every chosen type.`);
  const all = p.join(""), out = p.map((s) => s[rnd(s.length)]); // one of each chosen type, then fill
  while (out.length < o.length) out.push(all[rnd(all.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join("");
}
export const entropyBits = (o: PwOpts) => o.length * Math.log2(Math.max(2, pools(o).join("").length));
export const strength = (bits: number) => (bits < 40 ? "Weak" : bits < 60 ? "Fair" : bits < 80 ? "Good" : "Strong");
