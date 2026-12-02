"use client";
import { useMemo, useState } from "react";
import { ArrowLeftRight, Copy } from "lucide-react";
import { useApp } from "../Providers";
import { UNITS } from "@/lib/convert";

export default function UnitsConverter() {
  const [cat, setCat] = useState("Length");
  const names = Object.keys(UNITS[cat].units);
  const [from, setFrom] = useState("m"), [to, setTo] = useState("ft");
  const [val, setVal] = useState("1"), [digits, setDigits] = useState(8);
  const { toast } = useApp();
  const u = UNITS[cat].units;
  const out = useMemo(() => {
    const n = Number(val);
    if (val.trim() === "" || Number.isNaN(n)) return "";
    return String(Number(((n * u[from]) / u[to]).toPrecision(digits)));
  }, [val, from, to, digits, u]);
  const pick = (c: string) => { const n = Object.keys(UNITS[c].units); setCat(c); setFrom(n[0]); setTo(n[1]); };
  const sel = (v: string, set: (s: string) => void, label: string) => (
    <select aria-label={label} className="field" value={v} onChange={(e) => set(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select>
  );
  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2">{Object.keys(UNITS).map((c) => <button key={c} className={`btn ${c === cat ? "btn-primary" : ""}`} onClick={() => pick(c)}>{c}</button>)}</div>
      <input className="field" type="number" aria-label="Value" value={val} onChange={(e) => setVal(e.target.value)} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        {sel(from, setFrom, "From unit")}
        <button className="btn" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight className="h-4 w-4" /></button>
        {sel(to, setTo, "To unit")}
      </div>
      <label className="flex items-center gap-2 text-sm">Significant digits
        <select className="field w-24" value={digits} onChange={(e) => setDigits(+e.target.value)}>{[4, 6, 8, 12].map((d) => <option key={d}>{d}</option>)}</select>
      </label>
      <div className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <p className="break-all text-xl font-semibold">{out ? `${out} ${to}` : "Enter a number"}</p>
        <button className="btn" disabled={!out} onClick={async () => { await navigator.clipboard.writeText(out).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
      </div>
    </div>
  );
}
