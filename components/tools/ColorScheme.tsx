"use client";
import { useEffect, useState } from "react";
import { Copy, Download, Lock, RefreshCw, Unlock } from "lucide-react";
import { useApp } from "../Providers";
import { parseHex } from "@/lib/convert";
import { randomBase, scheme, SCHEMES, textOn } from "@/lib/scheme";
import { saveBlob } from "@/lib/image";

export default function ColorScheme() {
  const [base, setBase] = useState("#4F46E5"), [kind, setKind] = useState("Analogous"), [draft, setDraft] = useState("#4F46E5");
  const [colors, setColors] = useState(() => scheme("#4F46E5", "Analogous")), [locked, setLocked] = useState([false, false, false, false, false]); const { toast } = useApp();
  useEffect(() => { const n = scheme(base, kind); setColors((c) => c.map((x, i) => (locked[i] ? x : n[i]))); }, [base, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const shuffle = () => { const b = randomBase(); setBase(b); setDraft(b); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code === "Space" && !(e.target as HTMLElement).closest("input,textarea,select,button")) { e.preventDefault(); shuffle(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const copy = async (s: string, m: string) => { await navigator.clipboard.writeText(s).catch(() => {}); toast(m); };
  const css = `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c};`).join("\n")}\n}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input type="color" aria-label="Base color" value={base.toLowerCase()} onChange={(e) => { const v = e.target.value.toUpperCase(); setBase(v); setDraft(v); }} className="h-10 w-14 cursor-pointer" />
        <input className="field w-32 font-mono" aria-label="Base color HEX" value={draft} onChange={(e) => { setDraft(e.target.value); if (parseHex(e.target.value)) setBase("#" + e.target.value.replace("#", "").padEnd(6, "").toUpperCase().replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3")); }} />
        <select aria-label="Scheme type" className="field w-52" value={kind} onChange={(e) => setKind(e.target.value)}>{Object.keys(SCHEMES).map((k) => <option key={k}>{k}</option>)}</select>
        <button className="btn btn-primary" onClick={shuffle}><RefreshCw className="h-4 w-4" />Randomize</button>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">or press the spacebar</span>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-5">{colors.map((c, i) => (
        <li key={i} className="flex h-40 flex-col justify-between rounded-xl p-3" style={{ background: c, color: textOn(c) }}>
          <div className="flex justify-between">
            <button className="-m-2 p-2" aria-label={locked[i] ? "Unlock color" : "Lock color"} aria-pressed={locked[i]} onClick={() => setLocked(locked.map((l, j) => (j === i ? !l : l)))}>{locked[i] ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}</button>
            <button className="-m-2 p-2" aria-label={`Copy ${c}`} onClick={() => copy(c, `${c} copied`)}><Copy className="h-4 w-4" /></button>
          </div>
          <span className="font-mono text-sm font-semibold">{c}</span>
        </li>))}</ul>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => copy(colors.join(", "), "HEX list copied")}><Copy className="h-4 w-4" />Copy HEX list</button>
        <button className="btn" onClick={() => copy(css, "CSS copied")}><Copy className="h-4 w-4" />Copy CSS variables</button>
        <button className="btn" onClick={() => saveBlob(new Blob([css], { type: "text/css" }), "palette.css")}><Download className="h-4 w-4" />Download .css</button>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Locked colors stay when you change the base color, scheme or randomize.</p>
    </div>
  );
}
