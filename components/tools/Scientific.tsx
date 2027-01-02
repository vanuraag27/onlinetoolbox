"use client";
import { useState } from "react";
import { Delete } from "lucide-react";
import { evaluate } from "@/lib/calc";

const keys = ["sin(", "cos(", "tan(", "ln(", "log(", "√", "π", "e", "^", "%", "(", ")", "7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "ans", "+"];
export default function Scientific() {
  const [expr, setExpr] = useState(""), [deg, setDeg] = useState(true), [error, setError] = useState("");
  const [hist, setHist] = useState<{ e: string; r: string }[]>([]);
  const [ans, setAns] = useState("0");
  const add = (k: string) => { setError(""); setExpr((x) => x + (k === "ans" ? ans : k)); };
  const run = () => {
    if (!expr.trim()) return;
    try { const r = String(evaluate(expr, deg)); setHist((h) => [{ e: expr, r }, ...h].slice(0, 30)); setAns(r); setExpr(r); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not calculate."); }
  };
  return (
    <div className="grid grid-cols-1 max-w-3xl gap-6 md:grid-cols-[minmax(0,1fr)_240px]">
      <div>
        <input className="field text-right font-mono text-xl" aria-label="Expression" placeholder="Type or tap, e.g. 2*(3+4)^2" value={expr}
          onChange={(e) => { setExpr(e.target.value); setError(""); }} onKeyDown={(e) => e.key === "Enter" && run()} />
        <p role="alert" className="mt-1 min-h-5 text-sm text-red-600 dark:text-red-400">{error}</p>
        <div className="mb-2 flex gap-2">
          <button className="btn" aria-pressed={deg} onClick={() => setDeg(true)}>Degrees</button>
          <button className="btn" aria-pressed={!deg} onClick={() => setDeg(false)}>Radians</button>
          <button className="btn" onClick={() => { setExpr(""); setError(""); }}>AC</button>
          <button className="btn" aria-label="Backspace" onClick={() => setExpr((x) => x.slice(0, -1))}><Delete className="h-4 w-4" /></button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {keys.map((k) => <button key={k} className="btn justify-center py-3" onClick={() => add(k)}>{k}</button>)}
          <button className="btn btn-primary col-span-4 justify-center py-3" onClick={run}>=</button>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between"><h2 className="text-sm font-medium">History</h2>{hist.length > 0 && <button className="text-sm underline" onClick={() => setHist([])}>Clear</button>}</div>
        {hist.length === 0 ? <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Your calculations appear here. Tap one to reuse it.</p> :
          <ul className="mt-2 max-h-80 space-y-1 overflow-auto">{hist.map((h, i) => <li key={i}><button className="w-full rounded-lg px-2 py-1 text-right text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800" onClick={() => setExpr(h.e)}><span className="block text-zinc-600 dark:text-zinc-400">{h.e}</span><span className="font-semibold">= {h.r}</span></button></li>)}</ul>}
      </div>
    </div>
  );
}
