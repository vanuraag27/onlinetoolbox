// JSON / CSV / XML / plain-text conversions (no dependencies).
export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
function errPos(s: string): { pos: number; msg: string } | null {
  let i = 0; const ws = () => { while (/\s/.test(s[i] || "")) i++; };
  const fail = (): never => { throw { pos: i, msg: i >= s.length ? "Unexpected end of JSON input" : `Unexpected token ${s[i]}` }; };
  const str = () => { i++; while (i < s.length && s[i] !== '"') { if (s[i] === "\\") i++; else if (s[i] === "\n") fail(); i++; } if (i >= s.length) fail(); i++; };
  const val = (): void => {
    ws(); const c = s[i];
    if (c === "{") { i++; ws(); if (s[i] === "}") { i++; return; } for (;;) { ws(); if (s[i] !== '"') fail(); str(); ws(); if (s[i] !== ":") fail(); i++; val(); ws(); if (s[i] === ",") { i++; continue; } if (s[i] === "}") { i++; return; } fail(); } }
    if (c === "[") { i++; ws(); if (s[i] === "]") { i++; return; } for (;;) { val(); ws(); if (s[i] === ",") { i++; continue; } if (s[i] === "]") { i++; return; } fail(); } }
    if (c === '"') return str();
    const m = /^(-?\d+(\.\d+)?([eE][+-]?\d+)?|true|false|null)/.exec(s.slice(i)); if (!m) fail(); i += m![0].length;
  };
  try { val(); ws(); if (i < s.length) fail(); } catch (e) { return e as { pos: number; msg: string }; } return null;
}
export function parseJson(text: string): { ok: true; value: Json } | { ok: false; msg: string; line?: number; col?: number } {
  try { return { ok: true, value: JSON.parse(text) }; } catch (e) {
    const msg = (e as Error).message; let line: number | undefined, col: number | undefined;
    const lc = /line (\d+) column (\d+)/.exec(msg), pos = /position (\d+)/.exec(msg);
    if (lc) { line = +lc[1]; col = +lc[2]; } else if (pos) { const b = text.slice(0, +pos[1]).split("\n"); line = b.length; col = b[b.length - 1].length + 1; }
    if (line === undefined) { const p = errPos(text); if (p) { const b = text.slice(0, p.pos).split("\n"); line = b.length; col = b[b.length - 1].length + 1; return { ok: false, msg: p.msg, line, col }; } }
    return { ok: false, msg: msg.replace(/\s*\(line.*\)$/, ""), line, col };
  }
}
const must = (text: string): Json => { const r = parseJson(text); if (!r.ok) throw new Error(`Invalid JSON${r.line ? ` at line ${r.line}, column ${r.col}` : ""}: ${r.msg}`); return r.value; };
export const prettyJson = (text: string, ind = 2) => (text.trim() ? JSON.stringify(must(text), null, ind) : "");
const isObj = (v: Json): v is { [k: string]: Json } => typeof v === "object" && v !== null && !Array.isArray(v);

// ---- JSON <-> readable text ----
const SCALAR_RISK = /^(true|false|null|-?\d+(\.\d+)?([eE][+-]?\d+)?)$/;
const sc = (v: Json): string => {
  if (v === null) return "null"; if (typeof v !== "string") return Array.isArray(v) ? "[]" : isObj(v) ? "{}" : String(v);
  return v === "" || SCALAR_RISK.test(v) || v !== v.trim() || /[\n"#]|: |^[-\[{]/.test(v) || v.endsWith(":") ? JSON.stringify(v) : v;
};
const key = (k: string) => (k === "" || /: |^-|^"|:$|\n/.test(k) ? JSON.stringify(k) : k);
const simple = (v: Json) => typeof v !== "object" || v === null || (Array.isArray(v) ? v.length === 0 : Object.keys(v).length === 0);
function lines(v: Json, pad: string): string[] {
  const o: string[] = [];
  if (Array.isArray(v)) v.forEach((x) => {
    if (simple(x)) o.push(`${pad}- ${sc(x)}`);
    else if (Array.isArray(x)) { o.push(`${pad}-`, ...lines(x, pad + "  ")); }
    else { const l = lines(x, pad + "  "); l[0] = pad + "- " + l[0].slice(pad.length + 2); o.push(...l); }
  });
  else if (isObj(v)) Object.entries(v).forEach(([k, x]) => { if (simple(x)) o.push(`${pad}${key(k)}: ${sc(x)}`); else o.push(`${pad}${key(k)}:`, ...lines(x, pad + "  ")); });
  return o;
}
export const jsonToText = (text: string) => { if (!text.trim()) return ""; const v = must(text); return simple(v) ? sc(v) : lines(v, "").join("\n"); };

type L = { n: number; ind: number; s: string };
const scalar = (t: string): Json => {
  t = t.trim(); if (t === "[]") return []; if (t === "{}") return {}; if (t === "null") return null; if (t === "true") return true; if (t === "false") return false;
  if (t.startsWith('"')) { try { return JSON.parse(t); } catch { return t; } }
  return /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(t) ? Number(t) : t;
};
function splitKey(s: string, n: number): [string, string] {
  if (s.startsWith('"')) { for (let i = 1; i < s.length; i++) { if (s[i] === "\\") i++; else if (s[i] === '"') { const r = s.slice(i + 1); if (r.startsWith(":")) return [JSON.parse(s.slice(0, i + 1)), r.slice(1).trim()]; break; } } }
  const m = /^(.*?)(?::\s+(.*)|:)$/.exec(s); if (!m) throw new Error(`Line ${n}: expected "key: value".`);
  return [m[1].trim(), (m[2] ?? "").trim()];
}
function block(ls: L[], i: number, ind: number): [Json, number] {
  if (ls[i].ind !== ind) throw new Error(`Line ${ls[i].n}: unexpected indentation.`);
  if (/^-(\s|$)/.test(ls[i].s)) {
    const arr: Json[] = [];
    while (i < ls.length && ls[i].ind === ind && /^-(\s|$)/.test(ls[i].s)) {
      const rest = ls[i].s.slice(1).trim();
      if (!rest) { i++; if (i < ls.length && ls[i].ind > ind) { const [v, j] = block(ls, i, ls[i].ind); arr.push(v); i = j; } else arr.push(null); }
      else if (rest.startsWith('"') ? !/^"(?:\\.|[^"\\])*"$/.test(rest) : /^[^"\s][^]*?:(\s|$)/.test(rest) && rest !== "[]" && rest !== "{}") { ls[i] = { n: ls[i].n, ind: ind + 2, s: rest }; const [v, j] = block(ls, i, ind + 2); arr.push(v); i = j; }
      else { arr.push(scalar(rest)); i++; }
    }
    return [arr, i];
  }
  const obj: { [k: string]: Json } = {};
  while (i < ls.length && ls[i].ind === ind && !/^-(\s|$)/.test(ls[i].s)) {
    const [k, rest] = splitKey(ls[i].s, ls[i].n);
    if (rest) { obj[k] = scalar(rest); i++; }
    else { i++; if (i < ls.length && ls[i].ind > ind) { const [v, j] = block(ls, i, ls[i].ind); obj[k] = v; i = j; } else obj[k] = null; }
  }
  return [obj, i];
}
export function textToJson(text: string): string {
  const ls: L[] = text.split("\n").map((raw, i) => ({ n: i + 1, ind: raw.length - raw.trimStart().length, s: raw.trim() })).filter((l) => l.s && !l.s.startsWith("#"));
  if (!ls.length) return "";
  if (ls.length === 1 && !/^-(\s|$)/.test(ls[0].s) && !/^("(?:\\.|[^"\\])*"|[^"\s][^]*?):(\s|$)/.test(ls[0].s)) return JSON.stringify(scalar(ls[0].s), null, 2);
  const [v, j] = block(ls, 0, ls[0].ind); if (j < ls.length) throw new Error(`Line ${ls[j].n}: unexpected indentation.`);
  return JSON.stringify(v, null, 2);
}

// ---- CSV ----
export function parseCsv(text: string, d: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cur = "", q = false, i = 0, any = false;
  while (i < text.length) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"' && cur === "") { q = true; any = true; }
    else if (c === d) { row.push(cur); cur = ""; any = true; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; if (any || cur !== "" || row.length) { row.push(cur); rows.push(row); } row = []; cur = ""; any = false; }
    else { cur += c; any = true; }
    i++;
  }
  if (q) throw new Error("A quoted value is missing its closing quote.");
  if (any || cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
export const DELIMS: Record<string, string> = { Comma: ",", Semicolon: ";", Tab: "\t", Pipe: "|" };
export function csvToJson(text: string, delim: string, header: boolean, convert: boolean): string {
  const rows = parseCsv(text, delim); if (!rows.length) return "";
  const cv = (s: string): Json => { if (!convert) return s; const t = s.trim(); if (t === "true") return true; if (t === "false") return false; if (t === "null") return null; return t !== "" && /^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : s; };
  if (!header) return JSON.stringify(rows.map((r) => r.map(cv)), null, 2);
  const [h0, ...body] = rows, h = h0.map((x, i) => x.trim() || `column${i + 1}`);
  return JSON.stringify(body.map((r) => Object.fromEntries(h.map((k, i) => [k, cv(r[i] ?? "")]))), null, 2);
}
function flat(v: Json, prefix: string, out: Record<string, string>) {
  if (isObj(v) && Object.keys(v).length) Object.entries(v).forEach(([k, x]) => flat(x, prefix ? `${prefix}.${k}` : k, out));
  else out[prefix || "value"] = v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
}
export function jsonToCsv(text: string, delim: string): string {
  const v = must(text), items = Array.isArray(v) ? v : [v]; if (!items.length) return "";
  const rows = items.map((x) => { const o: Record<string, string> = {}; flat(x, "", o); return o; }), cols: string[] = [];
  rows.forEach((r) => Object.keys(r).forEach((k) => cols.includes(k) || cols.push(k)));
  const q = (s: string) => (s.includes(delim) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [cols.map(q).join(delim), ...rows.map((r) => cols.map((c) => q(r[c] ?? "")).join(delim))].join("\n");
}

// ---- XML ----
export type XNode = { name: string; attrs: Record<string, string>; kids: (XNode | string)[] };
const ENT: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const dec = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m));
const encx = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const enca = (s: string) => encx(s).replace(/"/g, "&quot;");
export function parseXml(src: string): XNode {
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|[^<]+/gy;
  const stack: XNode[] = [], root: XNode = { name: "#root", attrs: {}, kids: [] }; stack.push(root); let m: RegExpExecArray | null, last = 0;
  const line = (p: number) => src.slice(0, p).split("\n").length;
  while (last < src.length) {
    re.lastIndex = last; m = re.exec(src);
    if (!m) throw new Error(`Malformed XML near line ${line(last)}.`);
    last = re.lastIndex; const top = stack[stack.length - 1];
    if (m[1] !== undefined) top.kids.push(m[1]);
    else if (m[2]) { if (top.name !== m[2]) throw new Error(`Line ${line(m.index)}: </${m[2]}> does not match <${top.name}>.`); stack.pop(); }
    else if (m[3]) {
      const n: XNode = { name: m[3], attrs: {}, kids: [] }; for (const a of m[4].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) n.attrs[a[1]] = dec(a[2] ?? a[3]);
      top.kids.push(n); if (!m[5]) stack.push(n);
    } else if (!m[0].startsWith("<")) { const t = m[0]; if (t.trim()) top.kids.push(dec(t).trim()); }
  }
  if (stack.length > 1) throw new Error(`<${stack[stack.length - 1].name}> is never closed.`);
  const el = root.kids.filter((k): k is XNode => typeof k !== "string"); if (el.length !== 1) throw new Error("An XML document needs exactly one root element.");
  return el[0];
}
const num = (s: string): Json => s;
function nodeToJson(n: XNode): Json {
  const o: { [k: string]: Json } = {}; Object.entries(n.attrs).forEach(([k, v]) => (o["@" + k] = v));
  const text = n.kids.filter((k): k is string => typeof k === "string").join(" ");
  n.kids.forEach((k) => { if (typeof k === "string") return; const v = nodeToJson(k), cur = o[k.name]; if (cur === undefined) o[k.name] = v; else if (Array.isArray(cur) && (n.kids as XNode[]).filter((x) => typeof x !== "string" && x.name === k.name).length > 1) cur.push(v); else o[k.name] = [cur, v]; });
  if (!Object.keys(o).length) return num(text);
  if (text) o["#text"] = text; return o;
}
export const xmlToJson = (text: string) => { if (!text.trim()) return ""; const r = parseXml(text); return JSON.stringify({ [r.name]: nodeToJson(r) }, null, 2); };
const nm = (k: string) => { const c = k.replace(/[^\w:.-]/g, "_"); return /^[A-Za-z_]/.test(c) ? c : "_" + c; };
function toXml(name: string, v: Json, pad: string): string {
  if (Array.isArray(v)) return v.map((x) => toXml(name, x, pad)).join("\n");
  if (v === null) return `${pad}<${nm(name)}/>`;
  if (!isObj(v)) return `${pad}<${nm(name)}>${encx(String(v))}</${nm(name)}>`;
  const attrs = Object.entries(v).filter(([k]) => k.startsWith("@")).map(([k, x]) => ` ${nm(k.slice(1))}="${enca(String(x))}"`).join("");
  const kids = Object.entries(v).filter(([k]) => !k.startsWith("@") && k !== "#text"), t = v["#text"];
  if (!kids.length) return t === undefined ? `${pad}<${nm(name)}${attrs}/>` : `${pad}<${nm(name)}${attrs}>${encx(String(t))}</${nm(name)}>`;
  return `${pad}<${nm(name)}${attrs}>\n${t !== undefined ? `${pad}  ${encx(String(t))}\n` : ""}${kids.map(([k, x]) => toXml(k, x, pad + "  ")).join("\n")}\n${pad}</${nm(name)}>`;
}
export function jsonToXml(text: string): string {
  if (!text.trim()) return ""; const v = must(text), hasRoot = isObj(v) && Object.keys(v).length === 1 && !Object.keys(v)[0].startsWith("@") && !Array.isArray(Object.values(v)[0]);
  return `<?xml version="1.0" encoding="UTF-8"?>\n` + (hasRoot ? toXml(Object.keys(v as object)[0], Object.values(v as object)[0] as Json, "") : toXml("root", v, ""));
}
export function opmlToJson(text: string): string {
  if (!text.trim()) return ""; const r = parseXml(text); if (r.name.toLowerCase() !== "opml") throw new Error("This is not an OPML file. The root element should be <opml>.");
  const out = (n: XNode): { [k: string]: Json } => { const o: { [k: string]: Json } = { ...n.attrs }; const kids = n.kids.filter((k): k is XNode => typeof k !== "string" && k.name === "outline"); if (kids.length) o.outlines = kids.map(out); return o; };
  const head = r.kids.find((k): k is XNode => typeof k !== "string" && k.name === "head"), body = r.kids.find((k): k is XNode => typeof k !== "string" && k.name === "body");
  const h: { [k: string]: Json } = {}; head?.kids.forEach((k) => { if (typeof k !== "string") h[k.name] = k.kids.filter((x) => typeof x === "string").join(" "); });
  return JSON.stringify({ version: r.attrs.version ?? null, head: h, outlines: (body?.kids ?? []).filter((k): k is XNode => typeof k !== "string" && k.name === "outline").map(out) }, null, 2);
}
