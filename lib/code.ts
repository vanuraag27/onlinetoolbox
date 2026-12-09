// Dependency-free JS / CSS / HTML tokenizers, beautifiers and minifiers.
export type Tok = { t: "id" | "num" | "str" | "tpl" | "re" | "p" | "comment"; s: string; nls: number; line?: boolean };
const KW_BEFORE_RE = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);
const PUNCT = [">>>=", "...", "===", "!==", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??=", "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<", ">>", "**"];
function scanTpl(s: string, i: number): number {
  for (i++; i < s.length; i++) {
    const c = s[i];
    if (c === "\\") i++;
    else if (c === "`") return i + 1;
    else if (c === "$" && s[i + 1] === "{") { let d = 1; for (i += 2; i < s.length && d; i++) { if (s[i] === "{") d++; else if (s[i] === "}") d--; else if (s[i] === "`") i = scanTpl(s, i) - 1; else if (s[i] === '"' || s[i] === "'") { const q = s[i]; for (i++; i < s.length && s[i] !== q; i++) if (s[i] === "\\") i++; } } i--; }
  }
  return s.length;
}
export function jsTokens(s: string): Tok[] {
  const out: Tok[] = []; let i = 0, nls = 0;
  const push = (t: Tok["t"], str: string, line?: boolean) => { out.push({ t, s: str, nls, line }); nls = 0; };
  const sig = () => out.filter((x) => x.t !== "comment").at(-1);
  while (i < s.length) {
    const c = s[i], r = s.slice(i);
    let m: RegExpExecArray | null;
    if ((m = /^\s+/.exec(r))) { nls += (m[0].match(/\n/g) || []).length; i += m[0].length; continue; }
    if (c === "/" && s[i + 1] === "/") { const e = s.indexOf("\n", i); const end = e < 0 ? s.length : e; push("comment", s.slice(i, end), true); i = end; continue; }
    if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2), end = e < 0 ? s.length : e + 2, txt = s.slice(i, end); push("comment", txt, false); nls += 0; i = end; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < s.length && s[j] !== c) { if (s[j] === "\\") j++; j++; } push("str", s.slice(i, j + 1)); i = j + 1; continue; }
    if (c === "`") { const e = scanTpl(s, i); push("tpl", s.slice(i, e)); i = e; continue; }
    if ((m = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)n?/.exec(r)) && (c !== "." || /\d/.test(s[i + 1] || ""))) { push("num", m[0]); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_$#\u0080-\uffff][\w$\u0080-\uffff]*/.exec(r))) { push("id", m[0]); i += m[0].length; continue; }
    if (c === "/") {
      const p = sig(), re = !p || (p.t === "p" && ![")", "]", "}", "++", "--"].includes(p.s)) || (p.t === "id" && KW_BEFORE_RE.has(p.s));
      if (re) { let j = i + 1, cls = false; while (j < s.length && (cls || s[j] !== "/") && s[j] !== "\n") { if (s[j] === "\\") j++; else if (s[j] === "[") cls = true; else if (s[j] === "]") cls = false; j++; } j++; while (/[a-z]/i.test(s[j] || "")) j++; push("re", s.slice(i, j)); i = j; continue; }
    }
    const pu = PUNCT.find((p) => r.startsWith(p)) || c; push("p", pu); i += pu.length;
  }
  return out;
}
const isWord = (c: string) => /[\w$\u0080-\uffff#]/.test(c);
const ENDS = (t: Tok) => ["id", "num", "str", "tpl", "re"].includes(t.t) || [")", "]", "}", "++", "--"].includes(t.s);
const STARTS = (t: Tok) => ["id", "num", "str", "tpl", "re"].includes(t.t) || ["{", "+", "-", "!", "~", "++", "--", "/"].includes(t.s);
// A removed line break is risky when the code may rely on automatic semicolon insertion.
const hazard = (a: Tok, b: Tok) => ENDS(a) && STARTS(b) && !(a.s === "}" && ["else", "catch", "finally"].includes(b.s));

export function jsMinify(src: string): string {
  const toks = jsTokens(src); let out = "", prev: Tok | null = null, nl = false;
  for (const t of toks) {
    if (t.t === "comment") { if (t.nls || t.line) nl = true; continue; }
    const had = nl || t.nls > 0;
    if (prev) {
      const a = prev.s[prev.s.length - 1], b = t.s[0];
      if (had && hazard(prev, t)) out += "\n";
      else if ((isWord(a) && isWord(b)) || ((a === "+" || a === "-") && a === b) || (a === "/" && (b === "/" || b === "*")) || (prev.t === "num" && /^[\d_]+$/.test(prev.s) && t.s === ".")) out += " ";
    }
    out += t.s; prev = t; nl = false;
  }
  return out;
}

export function jsBeautify(src: string, ind = "  "): string {
  const toks = jsTokens(src); let out = "", atStart = true, pend = false, lastWord = false, postfix = false;
  const stack: string[] = [], tern: number[] = [0]; let prev: Tok | null = null;
  const nl = () => { out = out.replace(/[ \t]+$/, ""); if (out && !out.endsWith("\n")) out += "\n"; atStart = true; pend = false; };
  const put = (t: Tok, before = false, tight = false, text = t.s) => {
    if (atStart) { if (t.nls > 1 && out && !out.endsWith("{\n")) out += "\n"; out += ind.repeat(stack.filter((x) => x === "{").length) + text; }
    else { const wordStart = ["id", "num", "str", "tpl", "re"].includes(t.t); out += (!tight && (pend || before || (wordStart && lastWord)) ? " " : "") + text; }
    atStart = false; pend = false; lastWord = ["id", "num", "str", "tpl", "re"].includes(t.t) || [")", "]", "}"].includes(t.s);
  };
  const top = () => stack[stack.length - 1];
  const val = (p: Tok | null) => !!p && (["id", "num", "str", "tpl", "re"].includes(p.t) && !(p.t === "id" && KW_BEFORE_RE.has(p.s)) || [")", "]"].includes(p.s));
  const BIN = new Set(["=", "==", "===", "!=", "!==", "<", ">", "<=", ">=", "*", "/", "%", "**", "&&", "||", "??", "&", "|", "^", "<<", ">>", ">>>", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>=", ">>>=", "**=", "&&=", "||=", "??=", "=>"]);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], nx = toks[i + 1], pf = postfix; postfix = false;
    if (prev && !atStart && t.nls > 0 && t.t !== "comment" && prev.t !== "comment" && hazard(prev, t)) nl();
    if (t.t === "comment") {
      if (t.nls > 0 && !atStart) nl();
      put(t, true); if (t.line) nl(); else pend = true; prev = t; continue;
    }
    const s = t.s;
    if (s === "{") {
      if (nx && nx.s === "}" && nx.t === "p") { put(t, !!prev && !["(", "["].includes(prev.s)); out += "}"; lastWord = true; i++; prev = nx; continue; }
      const inline = !!prev && ["const", "let", "var", "import", "export"].includes(prev.s);
      put(t, !!prev && !["(", "["].includes(prev.s) && !atStart);
      if (inline) { stack.push("<"); pend = true; } else { stack.push("{"); nl(); }
      tern.push(0);
    } else if (s === "}") {
      const was = stack.pop(); tern.pop();
      if (was === "<") { pend = true; put(t); } else { nl(); put(t); const n = nx; if (!n || !(["else", "catch", "finally"].includes(n.s) || [")", ",", ";", ".", "]", ":"].includes(n.s))) nl(); }
    } else if (s === ";") { put(t, false, true); if (top() === "{" || stack.length === 0) nl(); else pend = true; }
    else if (s === ",") { put(t, false, true); if (top() === "{") nl(); else pend = true; }
    else if (s === "(") { const kw = prev && prev.t === "id" && (KW_BEFORE_RE.has(prev.s) || ["if", "for", "while", "switch", "catch", "function", "with"].includes(prev.s)); put(t, !!kw || (!!prev && prev.t === "p" && ![")", "]", "(", "[", ".", "?."].includes(prev.s) && !atStart)); stack.push("("); tern.push(0); }
    else if (s === ")" || s === "]") { stack.pop(); tern.pop(); put(t, false, true); }
    else if (s === "[") { const kw = prev && prev.t === "id" && KW_BEFORE_RE.has(prev.s); put(t, !!kw || (!!prev && prev.t === "p" && ![")", "]", "(", "[", ".", "?."].includes(prev.s) && !atStart)); stack.push("["); tern.push(0); }
    else if (s === "." || s === "?.") put(t, false, true);
    else if (s === "...") { put(t, !!prev && ![ "(", "[", "{"].includes(prev.s) && !atStart); }
    else if (s === "?") { tern[tern.length - 1]++; put(t, true); pend = true; }
    else if (s === ":") { if (tern[tern.length - 1] > 0) { tern[tern.length - 1]--; put(t, true); } else put(t, false, true); pend = true; }
    else if (s === "++" || s === "--") { if (val(prev)) { put(t, false, true); postfix = true; } else put(t); }
    else if (s === "+" || s === "-" || s === "!" || s === "~") { const bin = (s === "+" || s === "-") && (val(prev) || pf); if (bin) { put(t, true); pend = true; } else put(t); }
    else if (BIN.has(s)) { put(t, true); pend = true; }
    else { put(t); if (t.t === "id" && !["this", "super", "null", "true", "false", "undefined"].includes(s) && KW_BEFORE_RE.has(s)) pend = true; }
    prev = t;
  }
  return out.replace(/[ \t]+$/gm, "").trim() + "\n";
}

// ---------------- CSS ----------------
type CS = { k: "open" | "decl" | "close" | "comment"; s: string };
function cssParts(css: string): CS[] {
  const out: CS[] = []; let cur = "", i = 0, paren = 0;
  const flush = (k: CS["k"]) => { const t = cur.trim(); if (t) out.push({ k, s: t }); cur = ""; };
  while (i < css.length) {
    const c = css[i];
    if (c === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2), end = e < 0 ? css.length : e + 2; if (!cur.trim()) out.push({ k: "comment", s: css.slice(i, end) }); i = end; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < css.length && css[j] !== c) { if (css[j] === "\\") j++; j++; } cur += css.slice(i, j + 1); i = j + 1; continue; }
    if (c === "(") paren++; else if (c === ")") paren = Math.max(0, paren - 1);
    if (!paren && c === "{") flush("open");
    else if (!paren && c === "}") { flush("decl"); out.push({ k: "close", s: "}" }); }
    else if (!paren && c === ";") flush("decl");
    else cur += c;
    i++;
  }
  flush("decl"); return out;
}
const STR = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/;
const outside = (s: string, f: (x: string) => string) => s.split(STR).map((p, i) => (i % 2 ? p : f(p))).join("");
const splitTop = (s: string, ch: string) => { const r: string[] = []; let d = 0, cur = ""; for (const p of s.split(STR)) { if (p[0] === '"' || p[0] === "'") { cur += p; continue; } for (const c of p) { if (c === "(") d++; if (c === ")") d--; if (c === ch && !d) { r.push(cur); cur = ""; } else cur += c; } } r.push(cur); return r; };
const colon = (s: string) => { let d = 0, q = ""; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === "\\") i++; else if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(") d++; else if (c === ")") d--; else if (c === ":" && !d) return i; } return -1; };
const OUT2 = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\))/i;
const outside2 = (s: string, f: (x: string) => string) => s.split(OUT2).map((p, i) => (i % 2 ? p : f(p))).join("");
const ws = (s: string) => outside(s, (x) => x.replace(/\s+/g, " "));

export function cssBeautify(css: string, ind = "  "): string {
  const L: string[] = []; let d = 0;
  for (const p of cssParts(css)) {
    const pad = ind.repeat(d);
    if (p.k === "comment") L.push(pad + p.s);
    else if (p.k === "open") { const at = p.s.startsWith("@"), h = splitTop(p.s, ",").map((x) => { const w = ws(x).trim(); return at ? outside(w, (y) => y.replace(/\(\s*([\w-]+)\s*:\s*/g, "($1: ")) : outside(w, (y) => y.replace(/\s*([>~])\s*/g, " $1 ").trim()); }); L.push(pad + h.join(",\n" + pad) + " {"); d++; }
    else if (p.k === "close") { d = Math.max(0, d - 1); L.push(ind.repeat(d) + "}"); if (d === 0) L.push(""); }
    else if (p.s.startsWith("@")) L.push(pad + ws(p.s) + ";");
    else { const i = colon(p.s); L.push(pad + (i < 0 ? ws(p.s) : ws(p.s.slice(0, i)).trim() + ": " + outside2(ws(p.s.slice(i + 1)).trim(), (y) => y.replace(/\s*,\s*/g, ", "))) + ";"); }
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
export function cssMinify(css: string): string {
  let out = "";
  for (const p of cssParts(css)) {
    if (p.k === "comment") continue;
    if (p.k === "open") out += (p.s.startsWith("@") ? outside(ws(p.s), (x) => x.replace(/\s*([,:])\s*/g, "$1")) : outside(ws(p.s), (x) => x.replace(/\s*([,>~])\s*/g, "$1"))) + "{";
    else if (p.k === "close") out = out.replace(/;$/, "") + "}";
    else if (p.s.startsWith("@")) out += ws(p.s) + ";";
    else { const i = colon(p.s); out += (i < 0 ? ws(p.s) : ws(p.s.slice(0, i)).trim() + ":" + outside2(ws(p.s.slice(i + 1)).trim(), (x) => x.replace(/\s*,\s*/g, ","))) + ";"; }
  }
  return out.replace(/;$/, "");
}

// ---------------- HTML ----------------
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const INLINE = new Set(["a", "abbr", "b", "bdi", "bdo", "br", "button", "cite", "code", "data", "del", "dfn", "em", "font", "i", "img", "input", "ins", "kbd", "label", "mark", "q", "s", "samp", "select", "small", "span", "strike", "strong", "sub", "sup", "time", "tt", "u", "var", "wbr", "svg", "textarea"]);
type H = { k: "text" | "open" | "close" | "comment" | "doctype" | "raw"; s: string; name?: string; inner?: string; end?: string };
function htmlTokens(src: string): H[] {
  const out: H[] = []; let i = 0;
  const TAG = /^<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/;
  while (i < src.length) {
    const r = src.slice(i); let m: RegExpExecArray | null;
    if (r.startsWith("<!--")) { const e = r.indexOf("-->"); const n = e < 0 ? r.length : e + 3; out.push({ k: "comment", s: r.slice(0, n) }); i += n; continue; }
    if ((m = /^<![^>]*>/.exec(r)) || (m = /^<\?[\s\S]*?\?>/.exec(r))) { out.push({ k: "doctype", s: m[0] }); i += m[0].length; continue; }
    if ((m = TAG.exec(r))) {
      const name = m[2].toLowerCase();
      if (!m[1] && ["script", "style", "pre", "textarea"].includes(name)) {
        const close = new RegExp("</" + name + "\\s*>", "i").exec(r.slice(m[0].length)), inner = close ? r.slice(m[0].length, m[0].length + close.index) : r.slice(m[0].length), end = close ? close[0] : "";
        out.push({ k: "raw", s: m[0], name, inner, end }); i += m[0].length + inner.length + end.length; continue;
      }
      out.push({ k: m[1] ? "close" : "open", s: m[0], name }); i += m[0].length; continue;
    }
    const e = r.indexOf("<", 1), n = e < 0 ? r.length : e; out.push({ k: "text", s: r.slice(0, n) }); i += n;
  }
  return out;
}
const jsType = (open: string) => { const m = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(open); return !m || /javascript|module|ecmascript/i.test(m[1]); };
const tagClean = (t: string) => outside(t, (x) => x.replace(/\s+/g, " ").replace(/\s*=\s*/g, "=").replace(/\s+(\/?>)/, "$1"));
const isBlockTok = (t: H | undefined) => !t || t.k === "doctype" || t.k === "comment" || t.k === "raw" && t.name !== "textarea" || ((t.k === "open" || t.k === "close") && !INLINE.has(t.name!));

export function htmlBeautify(src: string, ind = "  "): string {
  const toks = htmlTokens(src), L: string[] = []; let cur = "", lvl = 0, curLvl = 0, counter = 0; const stack: { name: string; stamp: number }[] = [];
  const flush = () => { if (cur.trim()) L.push(ind.repeat(curLvl) + cur.trim()); cur = ""; };
  const start = () => { flush(); curLvl = lvl; counter++; };
  for (const t of toks) {
    if (t.k === "text") { const x = t.s.replace(/\s+/g, " "); if (!x.trim()) { if (cur && !cur.endsWith(" ")) cur += " "; continue; } if (!cur) start(); cur += cur.endsWith(" ") ? x.trimStart() : x; }
    else if (t.k === "comment" || t.k === "doctype") { start(); cur = t.s; flush(); }
    else if (t.k === "raw") {
      if (t.name === "script" || t.name === "style") {
        start(); cur = tagClean(t.s); flush(); const body = t.inner!.trim();
        if (body) { const f = t.name === "style" ? cssBeautify(body, ind) : jsType(t.s) ? jsBeautify(body, ind) : body; f.trim().split("\n").forEach((l) => L.push(l.trim() ? ind.repeat(lvl + 1) + l : "")); }
        cur = t.end!.replace(/\s+/g, ""); curLvl = lvl; flush();
      } else { start(); L.push(ind.repeat(lvl) + tagClean(t.s) + t.inner + t.end); cur = ""; }
    }
    else if (t.k === "open") {
      const tag = tagClean(t.s);
      if (INLINE.has(t.name!)) { if (!cur) start(); cur += tag; }
      else if (VOID.has(t.name!) || /\/>$/.test(t.s)) { start(); cur = tag; flush(); }
      else { start(); cur = tag; stack.push({ name: t.name!, stamp: counter }); lvl++; }
    } else {
      const tag = t.s.replace(/\s+/g, "");
      if (INLINE.has(t.name!)) { if (!cur) start(); cur += tag; }
      else { const i = stack.map((x) => x.name).lastIndexOf(t.name!); const e = i >= 0 ? stack.splice(i)[0] : null; lvl = stack.length; if (e && cur && e.stamp === counter) { cur += tag; flush(); } else { start(); cur = tag; flush(); } }
    }
  }
  flush(); return L.join("\n") + "\n";
}
export function htmlMinify(src: string): string {
  const items: { t: H; s: string }[] = [];
  for (const t of htmlTokens(src)) {
    if (t.k === "comment") { if (/^<!--\[if/i.test(t.s)) items.push({ t, s: t.s }); continue; }
    if (t.k === "text") { items.push({ t, s: t.s.replace(/\s+/g, " ") }); continue; }
    if (t.k === "raw") {
      let body = t.inner!; if (t.name === "style") body = cssMinify(body); else if (t.name === "script" && jsType(t.s)) body = jsMinify(body); else if (t.name !== "pre" && t.name !== "textarea") body = body.trim();
      items.push({ t, s: tagClean(t.s) + body + t.end!.replace(/\s+/g, "") }); continue;
    }
    items.push({ t, s: t.k === "doctype" ? t.s.replace(/\s+/g, " ") : t.k === "close" ? t.s.replace(/\s+/g, "") : tagClean(t.s) });
  }
  let out = "";
  items.forEach((it, i) => {
    let s = it.s;
    if (it.t.k === "text") { if (isBlockTok(items[i - 1]?.t)) s = s.trimStart(); if (isBlockTok(items[i + 1]?.t)) s = s.trimEnd(); }
    out += s;
  });
  return out.trim();
}
