"use client";
import CalcTool, { Field, Result, Table } from "../CalcTool";
import { cagr, dcf, fmt, irr, payment, pct, req, schedule } from "@/lib/finance";

type V = Record<string, string>;
const mk = (fields: Field[], compute: (v: V) => Result, file: string) => function Calc() { return <CalcTool fields={fields} compute={compute} file={file} />; };

export const Loan = mk([
  { key: "p", label: "Loan amount", def: "250000" }, { key: "r", label: "Annual interest rate (%)", def: "7" },
  { key: "t", label: "Term", def: "20" }, { key: "u", label: "Term unit", def: "years", kind: "select", options: ["years", "months"] },
], (v) => {
  const p = req(v.p, "loan amount", 0), r = req(v.r, "interest rate", 0), t = req(v.t, "term", 1), m = Math.round(v.u === "years" ? t * 12 : t);
  const emi = payment(p, r, m), s = schedule(p, r, m), total = emi * m;
  return { rows: [["Monthly EMI", fmt(emi)], ["Total interest", fmt(total - p)], ["Total payment", fmt(total)], ["Number of payments", String(m)]],
    extra: <Table head={["Month", "Payment", "Principal", "Interest", "Balance"]} rows={s.map((x) => [x[0], fmt(x[1]), fmt(x[2]), fmt(x[3]), fmt(x[4])])} /> };
}, "loan.txt");

export const Mortgage = mk([
  { key: "price", label: "Home price", def: "400000" }, { key: "down", label: "Down payment", def: "80000" },
  { key: "du", label: "Down payment type", def: "amount", kind: "select", options: ["amount", "percent"] },
  { key: "term", label: "Loan term (years)", def: "30" }, { key: "rate", label: "Interest rate (%)", def: "6.5" },
  { key: "tax", label: "Property tax per year", def: "4800" }, { key: "ins", label: "Home insurance per year", def: "1500" },
  { key: "pmi", label: "PMI rate (% of loan per year, applies if down payment is under 20%)", def: "0.5" },
], (v) => {
  const price = req(v.price, "home price", 1), d = req(v.down, "down payment", 0), down = v.du === "percent" ? (price * d) / 100 : d;
  if (down > price) throw new Error("Down payment cannot be more than the home price.");
  const loan = price - down, pi = payment(loan, req(v.rate, "interest rate", 0), req(v.term, "term", 1) * 12);
  const tax = req(v.tax, "property tax", 0) / 12, ins = req(v.ins, "insurance", 0) / 12;
  const pmi = down / price < 0.2 ? (loan * req(v.pmi, "PMI rate", 0)) / 1200 : 0, total = pi + tax + ins + pmi;
  const parts: [string, number, string][] = [["Principal & interest", pi, "#4f46e5"], ["Property tax", tax, "#0ea5e9"], ["Insurance", ins, "#10b981"], ["PMI", pmi, "#f59e0b"]];
  let acc = 0; const stops = parts.map(([, x, c]) => { const a = (acc / total) * 100; acc += x; return `${c} ${a}% ${(acc / total) * 100}%`; }).join(",");
  return { rows: [["Monthly payment (PITI)", fmt(total)], ["Loan amount", fmt(loan)], ...parts.map(([l, x]) => [l, fmt(x)] as [string, string])],
    extra: <div className="flex items-center gap-6"><div role="img" aria-label="Payment breakdown" className="h-36 w-36 rounded-full" style={{ background: `conic-gradient(${stops})`, WebkitMask: "radial-gradient(circle 40px,transparent 98%,#000)", mask: "radial-gradient(circle 40px,transparent 98%,#000)" }} />
      <ul className="space-y-1 text-sm">{parts.filter((p) => p[1] > 0).map(([l, , c]) => <li key={l} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: c }} />{l}</li>)}</ul></div> };
}, "mortgage.txt");

export const Gst = mk([
  { key: "a", label: "Amount", def: "1000" }, { key: "m", label: "Amount is", def: "GST exclusive (add GST)", kind: "select", options: ["GST exclusive (add GST)", "GST inclusive (extract GST)"] },
  { key: "s", label: "GST rate (%). 5, 18 and 40 apply from 22 Sep 2025; 3 is for gold; 12 and 28 are for older invoices", def: "18", kind: "select", options: ["5", "18", "40", "3", "12", "28", "Custom"] },
  { key: "c", label: "Custom rate (%)", def: "", showIf: (v) => v.s === "Custom" },
], (v) => {
  const a = req(v.a, "amount", 0), r = req(v.s === "Custom" ? v.c : v.s, "GST rate", 0), inc = v.m.includes("inclusive");
  const base = inc ? a / (1 + r / 100) : a, gst = inc ? a - base : (a * r) / 100;
  return { rows: [["Total (with GST)", fmt(base + gst)], ["Amount without GST", fmt(base)], ["GST", fmt(gst)], ["CGST", fmt(gst / 2)], ["SGST", fmt(gst / 2)]] };
}, "gst.txt");

export const SalesTax = mk([
  { key: "a", label: "Amount", def: "100" }, { key: "r", label: "Sales tax rate (%)", def: "8.25" },
  { key: "m", label: "Amount is", def: "Before tax (add tax)", kind: "select", options: ["Before tax (add tax)", "After tax (remove tax)"] },
], (v) => {
  const a = req(v.a, "amount", 0), r = req(v.r, "tax rate", 0), after = v.m.startsWith("After");
  const pre = after ? a / (1 + r / 100) : a, tax = after ? a - pre : (a * r) / 100;
  return { rows: [["Final price", fmt(pre + tax)], ["Price before tax", fmt(pre)], ["Tax amount", fmt(tax)]] };
}, "sales-tax.txt");

export const Margin = mk([
  { key: "m", label: "Calculate from", def: "Cost and revenue", kind: "select", options: ["Cost and revenue", "Cost and margin %"] },
  { key: "cost", label: "Cost", def: "60" }, { key: "rev", label: "Revenue", def: "100", showIf: (v) => v.m === "Cost and revenue" },
  { key: "gm", label: "Gross margin (%)", def: "40", showIf: (v) => v.m !== "Cost and revenue" },
], (v) => {
  const cost = req(v.cost, "cost", 0); let rev: number;
  if (v.m === "Cost and revenue") rev = req(v.rev, "revenue", 0); else { const g = req(v.gm, "margin", 0); if (g >= 100) throw new Error("Margin must be under 100%."); rev = cost / (1 - g / 100); }
  const profit = rev - cost;
  return { rows: [["Gross profit", fmt(profit)], ["Gross margin", rev ? pct((profit / rev) * 100) : "n/a"], ["Markup", cost ? pct((profit / cost) * 100) : "n/a"], ["Revenue", fmt(rev)]] };
}, "margin.txt");

export const PayPal = mk([
  { key: "a", label: "Amount", def: "100" },
  { key: "p", label: "Fee preset (check PayPal's current rates)", def: "Domestic: 3.49% + 0.49", kind: "select", options: ["Domestic: 3.49% + 0.49", "International: 4.99% + 0.49", "Custom"] },
  { key: "pc", label: "Custom percentage fee (%)", def: "", showIf: (v) => v.p === "Custom" }, { key: "fx", label: "Custom fixed fee", def: "", showIf: (v) => v.p === "Custom" },
], (v) => {
  const a = req(v.a, "amount", 0);
  const [pc, fx] = v.p === "Custom" ? [req(v.pc, "percentage fee", 0), req(v.fx, "fixed fee", 0)] : v.p.startsWith("Dom") ? [3.49, 0.49] : [4.99, 0.49];
  const ask = (a + fx) / (1 - pc / 100), fee = a * (pc / 100) + fx;
  return { rows: [["Amount to ask for to receive " + fmt(a), fmt(ask)], ["Fee on that request", fmt(ask - a)], ["You receive if " + fmt(a) + " is sent", fmt(a - fee)], ["Fee on " + fmt(a) + " sent", fmt(fee)]] };
}, "paypal.txt");

export const Cagr = mk([
  { key: "b", label: "Beginning value", def: "10000" }, { key: "e", label: "Ending value", def: "25000" }, { key: "y", label: "Number of years", def: "5" },
], (v) => {
  const b = req(v.b, "beginning value", 0.0000001), e = req(v.e, "ending value", 0), y = req(v.y, "years", 0.0000001), g = cagr(b, e, y);
  const rows = Array.from({ length: Math.ceil(y) + 1 }, (_, i) => [i, fmt(b * Math.pow(1 + g, Math.min(i, y))), i ? pct(((Math.pow(1 + g, Math.min(i, y)) / Math.pow(1 + g, i - 1)) - 1) * 100) : "-"]);
  return { rows: [["CAGR", pct(g * 100)], ["Total growth", pct(((e - b) / b) * 100)], ["Absolute gain", fmt(e - b)]], extra: <Table head={["Year", "Value", "Growth"]} rows={rows} /> };
}, "cagr.txt");

export const Dividend = mk([
  { key: "price", label: "Share price", def: "50" }, { key: "sh", label: "Number of shares", def: "200" },
  { key: "dps", label: "Annual dividend per share (leave empty to use yield)", def: "2" }, { key: "yl", label: "Dividend yield (%) (used if dividend per share is empty)", def: "4" },
  { key: "pg", label: "Share price growth per year (%)", def: "5" }, { key: "dg", label: "Dividend growth per year (%)", def: "5" },
  { key: "yrs", label: "Holding years", def: "10" }, { key: "drip", label: "Reinvest dividends (DRIP)", def: "Yes", kind: "select", options: ["Yes", "No"] },
], (v) => {
  let price = req(v.price, "share price", 0.0000001), sh = req(v.sh, "shares", 0);
  let dps = v.dps.trim() ? req(v.dps, "dividend per share", 0) : (price * req(v.yl, "yield", 0)) / 100;
  const pg = req(v.pg, "price growth") / 100, dg = req(v.dg, "dividend growth") / 100, yrs = Math.round(req(v.yrs, "years", 1)), drip = v.drip === "Yes";
  const first = sh * dps, rows: (string | number)[][] = []; let totalDiv = 0;
  for (let y = 1; y <= yrs; y++) {
    const income = sh * dps; totalDiv += income; price *= 1 + pg;
    if (drip) sh += income / price;
    rows.push([y, fmt(sh, 3), fmt(income), fmt(sh * price)]); dps *= 1 + dg;
  }
  return { rows: [["Annual income (year 1)", fmt(first)], ["Total dividends over " + yrs + " years", fmt(totalDiv)], ["Final portfolio value", fmt(sh * price)], ["Final shares", fmt(sh, 3)]],
    extra: <Table head={["Year", "Shares", "Dividend income", "Portfolio value"]} rows={rows} /> };
}, "dividend.txt");

export const Equity = mk([
  { key: "pre", label: "Pre-money valuation", def: "4000000" }, { key: "inv", label: "Investment amount", def: "1000000" },
  { key: "pool", label: "New option pool (% of post-money)", def: "10" }, { key: "own", label: "Your current ownership (%)", def: "100" },
], (v) => {
  const pre = req(v.pre, "pre-money", 0), inv = req(v.inv, "investment", 0), pool = req(v.pool, "option pool", 0), own = req(v.own, "ownership", 0), post = pre + inv;
  const investor = (inv / post) * 100;
  if (investor + pool > 100) throw new Error("Investor share plus option pool cannot exceed 100%.");
  const existing = 100 - investor - pool, you = (own / 100) * existing;
  return { rows: [["Post-money valuation", fmt(post)], ["Investor ownership", pct(investor)], ["Option pool", pct(pool)], ["Existing holders after round", pct(existing)], ["Your ownership after round", pct(you)], ["Your dilution", pct(own - you)]] };
}, "equity.txt");

export const Dcf = mk([
  { key: "i", label: "Initial investment", def: "1000" }, { key: "r", label: "Discount rate / WACC (%)", def: "10" }, { key: "g", label: "Terminal growth rate (%)", def: "2" },
  { key: "f", label: "Projected free cash flows, one per year, separated by commas", def: "200, 250, 300, 350, 400", kind: "text" },
], (v) => {
  const flows = v.f.split(/[\s,]+/).filter(Boolean).map(Number);
  if (!flows.length || flows.some((x) => !Number.isFinite(x))) throw new Error("Enter cash flows as numbers separated by commas, such as 200, 250, 300.");
  const inv = req(v.i, "initial investment", 0), r = req(v.r, "discount rate"), g = req(v.g, "terminal growth"), d = dcf(inv, flows, r, g);
  let irrText = "n/a"; try { irrText = pct(irr([-inv, ...flows]) * 100); } catch { irrText = "n/a (needs an outflow, then inflows)"; }
  return { rows: [["NPV (including terminal value)", fmt(d.npv)], ["Intrinsic value", fmt(d.intrinsic)], ["PV of projected cash flows", fmt(d.pvFlows)], ["PV of terminal value", fmt(d.pvTv)], ["Terminal value", fmt(d.tv)], ["IRR (projected flows only)", irrText]] };
}, "dcf.txt");

export const AdSense = mk([
  { key: "pv", label: "Pageviews per day", def: "5000", kind: "range", min: 0, max: 100000, step: 100 },
  { key: "ctr", label: "CTR (%)", def: "2", kind: "range", min: 0, max: 20, step: 0.1 },
  { key: "cpc", label: "CPC ($)", def: "0.5", kind: "range", min: 0, max: 10, step: 0.05 },
], (v) => {
  const day = req(v.pv, "pageviews") * (req(v.ctr, "CTR") / 100) * req(v.cpc, "CPC");
  return { rows: [["Daily earnings", fmt(day)], ["Monthly earnings (30 days)", fmt(day * 30)], ["Yearly earnings", fmt(day * 365)], ["Clicks per day", fmt(req(v.pv, "pageviews") * (req(v.ctr, "CTR") / 100), 1)]] };
}, "adsense.txt");
