export const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: d }) : "n/a");
export const pct = (n: number, d = 2) => `${fmt(n, d)}%`;
export function req(s: string, label: string, min = -Infinity): number {
  const x = Number(s);
  if (s.trim() === "" || !Number.isFinite(x)) throw new Error(`Enter a number for ${label}.`);
  if (x < min) throw new Error(`${label} must be ${min === 0 ? "zero or more" : `at least ${min}`}.`);
  return x;
}
export function payment(principal: number, annualPct: number, months: number): number {
  const r = annualPct / 1200;
  return r === 0 ? principal / months : (principal * r) / (1 - Math.pow(1 + r, -months));
}
export function schedule(principal: number, annualPct: number, months: number) {
  const r = annualPct / 1200, emi = payment(principal, annualPct, months);
  let bal = principal; const rows: number[][] = [];
  for (let m = 1; m <= months; m++) {
    const interest = bal * r, prin = emi - interest; bal = Math.max(0, bal - prin);
    rows.push([m, emi, prin, interest, bal]);
  }
  return rows;
}
export const cagr = (begin: number, end: number, years: number) => Math.pow(end / begin, 1 / years) - 1;
export function irr(flows: number[]): number {
  const f = (r: number) => flows.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0);
  let lo = -0.99, hi = 10;
  if (f(lo) * f(hi) > 0) throw new Error("IRR needs the cash flows to change sign (an outflow, then inflows).");
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
export function dcf(invest: number, flows: number[], rate: number, g: number) {
  if (rate <= g) throw new Error("Discount rate must be higher than the terminal growth rate.");
  const r = rate / 100, gr = g / 100;
  const pvFlows = flows.reduce((s, c, i) => s + c / Math.pow(1 + r, i + 1), 0);
  const n = flows.length, tv = (flows[n - 1] * (1 + gr)) / (r - gr), pvTv = tv / Math.pow(1 + r, n);
  return { pvFlows, tv, pvTv, intrinsic: pvFlows + pvTv, npv: pvFlows + pvTv - invest };
}
