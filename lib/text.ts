export type Rng = () => number;
export const mulberry32 = (a: number): Rng => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T,>(a: T[], r: Rng) => a[Math.floor(r() * a.length)];
const shuffle = <T,>(a: T[], r: Rng) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const W = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
export const wordsOf = (s: string) => s.match(W) || [];
export function stats(s: string) {
  const w = wordsOf(s), sentences = (s.match(/[^.!?]+[.!?]+/g) || []).length || (s.trim() ? 1 : 0);
  return { words: w.length, chars: s.length, noSpace: s.replace(/\s/g, "").length, sentences, paragraphs: s.split(/\n\s*\n/).filter((x) => x.trim()).length, avg: w.length ? w.join("").length / w.length : 0 };
}
export function dupFreq(s: string): [string, number][] {
  const m = new Map<string, number>(); wordsOf(s).forEach((w) => m.set(w.toLowerCase(), (m.get(w.toLowerCase()) || 0) + 1));
  return [...m].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
export const removeConsecutiveDup = (s: string) => s.replace(/(?<![\p{L}\p{N}])([\p{L}\p{N}'’-]+)(?:\s+\1(?![\p{L}\p{N}]))+/giu, "$1");

export const reverseText = (s: string, mode: string) =>
  mode === "Whole text" ? [...s].reverse().join("") : mode === "Each word" ? s.replace(/\S+/g, (w) => [...w].reverse().join(""))
  : s.split("\n").map((l) => l.split(/\s+/).filter(Boolean).reverse().join(" ")).join("\n");

export function sortLines(s: string, mode: string, cs: boolean, rng: Rng) {
  const L = s.split("\n"), cmp = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: cs ? "variant" : "base" });
  if (mode === "Random") return shuffle(L, rng).join("\n");
  const n = (x: string) => { const v = parseFloat(x); return Number.isNaN(v) ? Infinity : v; };
  return [...L].sort(mode === "A to Z" ? cmp : mode === "Z to A" ? (a, b) => cmp(b, a) : mode === "Shortest first" ? (a, b) => a.length - b.length
    : mode === "Longest first" ? (a, b) => b.length - a.length : (a, b) => (n(a) === n(b) ? 0 : n(a) - n(b))).join("\n");
}
export function filterLines(s: string, p: string, regex: boolean, keep: boolean, cs: boolean) {
  if (!p) return s;
  let re: RegExp | null = null;
  if (regex) { try { re = new RegExp(p, cs ? "" : "i"); } catch { throw new Error("That regular expression is not valid."); } }
  const hit = (l: string) => (re ? re.test(l) : cs ? l.includes(p) : l.toLowerCase().includes(p.toLowerCase()));
  return s.split("\n").filter((l) => hit(l) === keep).join("\n");
}
export function breakLines(s: string, repl: string, keepParas: boolean) {
  const j = (t: string) => t.trim().replace(/\s*\r?\n\s*/g, repl);
  return keepParas ? s.split(/\n\s*\n/).map(j).join("\n\n") : j(s);
}
export const slugify = (s: string, sep: string) => s.split("\n").map((l) => l.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, sep).replace(new RegExp(`^${sep}+|${sep}+$`, "g"), "")).join("\n");

const LW = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur".split(" ");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export function lorem(kind: string, n: number, classic: boolean, html: boolean, r: Rng) {
  const sentence = () => cap(Array.from({ length: 8 + Math.floor(r() * 8) }, () => pick(LW, r)).join(" ")) + ".";
  const para = () => Array.from({ length: 4 + Math.floor(r() * 3) }, sentence).join(" ");
  const CL = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
  if (kind === "Words") { const w = Array.from({ length: n }, () => pick(LW, r)); if (classic) w.splice(0, Math.min(n, 5), ...LW.slice(0, 5)); const t = w.join(" "); return html ? `<p>${t}</p>` : t; }
  if (kind === "Sentences") { const a = Array.from({ length: n }, sentence); if (classic) a[0] = CL; const t = a.join(" "); return html ? `<p>${t}</p>` : t; }
  const a = Array.from({ length: n }, para); if (classic) a[0] = CL + " " + a[0].split(". ").slice(1).join(". ");
  return html ? a.map((p) => `<p>${p}</p>`).join("\n") : a.join("\n\n");
}
const NOUNS = "river lantern garden window engine compass harbor pencil meadow mirror bridge candle forest ticket planet violin saddle anchor pillow thunder market button island ladder cloud orchard whistle blanket canyon puzzle".split(" ");
const VERBS = "wander gather borrow polish whisper climb measure balance deliver sketch carry follow imagine repair arrive settle launch weave notice trade".split(" ");
const ADJS = "quiet bright narrow ancient clever gentle rapid hollow fragile golden distant steady curious rough silent sturdy vivid plain bitter eager".split(" ");
export function randomWords(kind: string, n: number, sep: string, r: Rng) {
  const bank = kind === "Nouns" ? NOUNS : kind === "Verbs" ? VERBS : kind === "Adjectives" ? ADJS : [...NOUNS, ...VERBS, ...ADJS];
  return shuffle(bank, r).concat(shuffle(bank, r)).slice(0, n).join(sep === "New line" ? "\n" : sep === "Comma" ? ", " : " ");
}

// Fancy fonts
const sty = (u: number, l: number, d: number | null, ex: Record<string, number> = {}) => (s: string) => [...s].map((c) => {
  if (ex[c]) return String.fromCodePoint(ex[c]);
  if (/[A-Z]/.test(c)) return String.fromCodePoint(u + c.charCodeAt(0) - 65);
  if (/[a-z]/.test(c)) return String.fromCodePoint(l + c.charCodeAt(0) - 97);
  if (d !== null && /[0-9]/.test(c)) return String.fromCodePoint(d + +c);
  return c; }).join("");
const FLIP: Record<string, string> = { a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ", s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z", "?": "¿", "!": "¡", ".": "˙", ",": "'", "'": ",", "(": ")", ")": "(", "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ", "6": "9", "7": "ㄥ", "8": "8", "9": "6", "0": "0" };
export const FANCY: [string, (s: string) => string][] = [
  ["Bold", sty(0x1d400, 0x1d41a, 0x1d7ce)], ["Italic", sty(0x1d434, 0x1d44e, null, { h: 0x210e })], ["Bold italic", sty(0x1d468, 0x1d482, null)],
  ["Script", sty(0x1d49c, 0x1d4b6, null, { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134 })],
  ["Fraktur", sty(0x1d504, 0x1d51e, null, { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 })],
  ["Double-struck", sty(0x1d538, 0x1d552, 0x1d7d8, { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 })],
  ["Monospace", sty(0x1d670, 0x1d68a, 0x1d7f6)],
  ["Bubbles", (s) => [...s].map((c) => /[A-Z]/.test(c) ? String.fromCodePoint(0x24b6 + c.charCodeAt(0) - 65) : /[a-z]/.test(c) ? String.fromCodePoint(0x24d0 + c.charCodeAt(0) - 97) : c === "0" ? "⓪" : /[1-9]/.test(c) ? String.fromCodePoint(0x2460 + +c - 1) : c).join("")],
  ["Upside-down", (s) => [...s.toLowerCase()].map((c) => FLIP[c] ?? c).reverse().join("")],
];

// Block-pixel ASCII art: 3x5 font, each glyph = 5 octal digits (rows), bits: 4=left 2=middle 1=right.
const G: Record<string, string> = { A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", J: "11152", K: "55655", L: "44447", M: "57755", N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247", "0": "75557", "1": "26227", "2": "61247", "3": "61216", "4": "55711", "5": "74616", "6": "34757", "7": "71222", "8": "75757", "9": "75716", " ": "00000", "!": "22202", "?": "61202", ".": "00002", "-": "00700" };
export function asciiArt(s: string, fill: string, scale: number) {
  return s.split("\n").map((line) => {
    const rows = ["", "", "", "", ""];
    for (const ch of line.toUpperCase()) {
      const g = G[ch]; if (!g) throw new Error(`"${ch}" is not supported. Use letters, numbers, space, ! ? . and -.`);
      for (let r = 0; r < 5; r++) { const bits = +g[r]; let t = ""; for (const b of [4, 2, 1]) t += (bits & b ? fill : " ").repeat(scale); rows[r] += t + " ".repeat(scale); }
    }
    return rows.map((x) => x.replace(/\s+$/, "")).join("\n");
  }).join("\n\n");
}

// Legal documents
export type Sec = [string, string];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function renderDoc(title: string, secs: Sec[], format: string) {
  const note = "This document is a general template and not legal advice. Have a qualified lawyer review it before you publish it.";
  if (format === "HTML") return `<h1>${esc(title)}</h1>\n` + [...secs, ["", note] as Sec].map(([h, p]) => (h ? `<h2>${esc(h)}</h2>\n` : "") + `<p>${esc(p)}</p>`).join("\n");
  if (format === "Markdown") return `# ${title}\n\n` + [...secs, ["", note] as Sec].map(([h, p]) => (h ? `## ${h}\n\n` : "") + p).join("\n\n");
  return `${title.toUpperCase()}\n\n` + [...secs, ["", note] as Sec].map(([h, p]) => (h ? `${h}\n` : "") + p).join("\n\n");
}
