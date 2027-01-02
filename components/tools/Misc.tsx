"use client";
import CalcTool, { Field, Result } from "../CalcTool";
import { fmt, req } from "@/lib/finance";

type V = Record<string, string>;
const mk = (fields: Field[], compute: (v: V) => Result, file: string) => function Calc() { return <CalcTool fields={fields} compute={compute} file={file} />; };

// ---------- Age ----------
const ymd = (s: string, label: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) throw new Error(`Pick a ${label}.`); return [+m[1], +m[2], +m[3]]; };
const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);
const dim = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function age(dob: string, asOf: string) {
  const [by, bm, bd] = ymd(dob, "date of birth");
  const now = new Date(), [ay, am, ad] = asOf ? ymd(asOf, "date") : [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  if (utc(by, bm, bd) > utc(ay, am, ad)) throw new Error("The date of birth is after the 'age at' date.");
  let y = ay - by, m = am - bm, d = ad - bd;
  if (d < 0) { m--; d += am === 1 ? dim(ay - 1, 12) : dim(ay, am - 1); }
  if (m < 0) { y--; m += 12; }
  const days = Math.round((utc(ay, am, ad) - utc(by, bm, bd)) / 864e5);
  let next = utc(ay, bm, bd); if (next < utc(ay, am, ad)) next = utc(ay + 1, bm, bd);
  const nd = new Date(next);
  return { y, m, d, days, weeks: Math.floor(days / 7), months: y * 12 + m, until: Math.round((next - utc(ay, am, ad)) / 864e5), nextDay: DAY[nd.getUTCDay()], born: DAY[new Date(utc(by, bm, bd)).getUTCDay()] };
}
export const Age = mk([
  { key: "dob", label: "Date of birth", def: "", sample: "1990-05-15", kind: "date" },
  { key: "asof", label: "Age at (leave empty for today)", def: "", kind: "date" },
], (v) => {
  const a = age(v.dob, v.asof);
  return { rows: [["Age", `${a.y} years, ${a.m} months, ${a.d} days`], ["Total months", fmt(a.months, 0)], ["Total weeks", fmt(a.weeks, 0)], ["Total days", fmt(a.days, 0)],
    ["Next birthday", a.until === 0 ? "Today" : `in ${a.until} days (${a.nextDay})`], ["Born on a", a.born]] };
}, "age.txt");

// ---------- Time ----------
const hms = (s: string) => {
  const p = s.trim().split(":"); const n = p.map(Number);
  if (p.length < 2 || p.length > 3 || n.some((x) => !Number.isInteger(x) || x < 0) || (p.length === 3 && n[2] > 59) || n[1] > 59) throw new Error(`"${s.trim()}" is not a time. Use h:mm or h:mm:ss, with minutes and seconds under 60.`);
  return n[0] * 3600 + n[1] * 60 + (n[2] || 0);
};
const show = (sec: number) => {
  const sign = sec < 0 ? "-" : "", a = Math.abs(sec), h = Math.floor(a / 3600), m = Math.floor((a % 3600) / 60), s = a % 60;
  return `${sign}${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
export const TimeCalc = mk([
  { key: "m", label: "Operation", def: "Add durations", kind: "select", options: ["Add durations", "Subtract durations", "Time between two clock times"] },
  { key: "d", label: "Durations as h:mm:ss, separated by commas", def: "1:30:00, 0:45:30, 2:15", showIf: (v) => v.m !== "Time between two clock times" },
  { key: "t1", label: "Start time (24-hour, h:mm)", def: "22:30", showIf: (v) => v.m === "Time between two clock times" },
  { key: "t2", label: "End time (24-hour, h:mm)", def: "06:15", showIf: (v) => v.m === "Time between two clock times" },
], (v) => {
  let sec: number, note = "";
  if (v.m === "Time between two clock times") { const a = hms(v.t1), b = hms(v.t2); sec = b - a; if (sec < 0) { sec += 86400; note = "End time is the next day"; } }
  else {
    const list = v.d.split(",").filter((x) => x.trim()).map(hms); if (!list.length) throw new Error("Enter at least one duration, such as 1:30:00.");
    sec = v.m === "Add durations" ? list.reduce((a, b) => a + b, 0) : list.slice(1).reduce((a, b) => a - b, list[0]);
  }
  const rows: [string, string][] = [["Result (h:mm:ss)", show(sec)], ["Total hours", fmt(sec / 3600, 4)], ["Total minutes", fmt(sec / 60, 2)], ["Total seconds", fmt(sec, 0)]];
  if (Math.abs(sec) >= 86400) rows.push(["In days", `${Math.trunc(sec / 86400)} days, ${show(Math.abs(sec) % 86400)}`]);
  if (note) rows.push(["Note", note]);
  return { rows };
}, "time.txt");

// ---------- Reading time ----------
const mins = (m: number) => { const s = Math.round(m * 60); return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`; };
export const ReadingTime = mk([
  { key: "t", label: "Paste your text", def: "", sample: "Reading time depends on how fast you read. Most adults read between 200 and 250 words per minute. Speaking aloud is slower, at around 130 words per minute. Paste any article to see both estimates.", kind: "area" },
  { key: "w", label: "Your reading speed (words per minute)", def: "225", kind: "range", min: 100, max: 400, step: 5 },
], (v) => {
  const words = v.t.split(/\s+/).filter(Boolean).length; if (!words) throw new Error("Paste some text to see its reading time.");
  const wpm = req(v.w, "reading speed", 1), sentences = (v.t.match(/[^.!?]+[.!?]+|[^.!?\s][^.!?]*$/g) || []).length;
  return { rows: [[`Reading time at ${wpm} wpm`, mins(words / wpm)], ["Reading time range (250 to 200 wpm)", `${mins(words / 250)} to ${mins(words / 200)}`], ["Speaking time (130 wpm)", mins(words / 130)],
    ["Words", fmt(words, 0)], ["Sentences", fmt(sentences, 0)], ["Characters", fmt(v.t.length, 0)]] };
}, "reading-time.txt");

// ---------- Bitwise ----------
const RX: Record<string, RegExp> = { Decimal: /^\d+$/, Binary: /^[01]+$/, Hexadecimal: /^[0-9a-f]+$/i };
const parseBig = (s: string, base: string, label: string) => {
  const t = s.trim().replace(/[\s_]/g, "").replace(base === "Hexadecimal" ? /^0x/i : base === "Binary" ? /^0b/i : /^$/, "");
  if (!RX[base].test(t)) throw new Error(`${label} is not a valid ${base.toLowerCase()} number.`);
  return BigInt((base === "Hexadecimal" ? "0x" : base === "Binary" ? "0b" : "") + t);
};
export const Bitwise = mk([
  { key: "a", label: "Value A", def: "202" }, { key: "b", label: "Value B", def: "108" },
  { key: "base", label: "Input format", def: "Decimal", kind: "select", options: ["Decimal", "Binary", "Hexadecimal"] },
  { key: "op", label: "Operation", def: "AND", kind: "select", options: ["AND", "OR", "XOR"] },
  { key: "w", label: "Bit width", def: "8", kind: "select", options: ["8", "16", "32"] },
], (v) => {
  const w = +v.w, mask = (1n << BigInt(w)) - 1n, a = parseBig(v.a, v.base, "Value A"), b = parseBig(v.b, v.base, "Value B");
  if (a > mask || b > mask) throw new Error(`A value does not fit in ${w} bits. Choose a wider bit width.`);
  const r = v.op === "AND" ? a & b : v.op === "OR" ? a | b : a ^ b;
  const bits = (x: bigint) => x.toString(2).padStart(w, "0").replace(/(.{4})(?=.)/g, "$1 ");
  const sym = v.op === "AND" ? "&" : v.op === "OR" ? "|" : "^";
  return { rows: [[`A ${v.op} B (decimal)`, r.toString()], ["Binary", bits(r)], ["Hexadecimal", "0x" + r.toString(16).toUpperCase().padStart(w / 4, "0")]],
    extra: <pre className="overflow-x-auto rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">{`  A  ${bits(a)}\n${sym} B  ${bits(b)}\n   ${"-".repeat(bits(a).length + 1)}\n  =  ${bits(r)}`}</pre> };
}, "bitwise.txt");
