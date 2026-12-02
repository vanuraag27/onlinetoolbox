// Safe expression evaluator (no eval): + - * / ^ % ( ), functions and constants.
export function evaluate(src: string, deg = true): number {
  const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/\s+/g, "");
  let i = 0;
  const bad = () => new Error("Check the expression: it is incomplete or has a symbol that is not supported.");
  const toRad = (x: number) => (deg ? (x * Math.PI) / 180 : x), fromRad = (x: number) => (deg ? (x * 180) / Math.PI : x);
  const fns: Record<string, (x: number) => number> = {
    sin: (x) => Math.sin(toRad(x)), cos: (x) => Math.cos(toRad(x)), tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)), acos: (x) => fromRad(Math.acos(x)), atan: (x) => fromRad(Math.atan(x)),
    sqrt: Math.sqrt, ln: Math.log, log: Math.log10, abs: Math.abs, exp: Math.exp,
  };
  function expr(): number { let v = term(); while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + term() : v - term(); return v; }
  function term(): number {
    let v = unary();
    while (s[i] === "*" || s[i] === "/") { const op = s[i++], r = unary(); if (op === "/" && r === 0) throw new Error("Cannot divide by zero."); v = op === "*" ? v * r : v / r; }
    return v;
  }
  function unary(): number { if (s[i] === "-") { i++; return -unary(); } if (s[i] === "+") { i++; return unary(); } return power(); }
  function power(): number { const b = postfix(); if (s[i] === "^") { i++; return Math.pow(b, unary()); } return b; }
  function postfix(): number { let v = primary(); while (s[i] === "%") { i++; v /= 100; } return v; }
  function primary(): number {
    if (s[i] === "(") { i++; const v = expr(); if (s[i++] !== ")") throw bad(); return v; }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
    if (num) { i += num[0].length; return Number(num[0]); }
    const rest = s.slice(i).toLowerCase(), name = [...Object.keys(fns), "pi", "e"].sort((a, b) => b.length - a.length).find((n) => rest.startsWith(n));
    if (!name) throw bad();
    i += name.length;
    if (name === "pi") return Math.PI; if (name === "e") return Math.E;
    if (!fns[name]) throw bad();
    if (s[i] === "(") { i++; const a = expr(); if (s[i++] !== ")") throw bad(); return fns[name](a); }
    if (s[i] === "-") { i++; return fns[name](-postfix()); } // brackets are optional: √3, sin30, √√16
    return fns[name](postfix());
  }
  if (!s) throw bad();
  const out = expr(); if (i < s.length) throw bad();
  if (!Number.isFinite(out)) throw new Error("The result is not a real number.");
  return Number(out.toPrecision(12));
}
