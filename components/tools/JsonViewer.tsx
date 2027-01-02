"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Eraser, FileText, FolderOpen } from "lucide-react";
import { Json, parseJson } from "@/lib/data";
import { useApp } from "../Providers";

const SAMPLE = '{"name":"Asha","active":true,"score":9.5,"address":{"city":"Patna","geo":{"lat":25.6,"lng":85.1}},"tags":["dev","design"],"users":[{"id":1,"name":"X"},{"id":2,"name":"Y","note":null}]}';
const isC = (v: Json): v is Json[] | { [k: string]: Json } => typeof v === "object" && v !== null;
const kids = (v: Json): [string, Json][] => (Array.isArray(v) ? v.map((x, i) => [String(i), x] as [string, Json]) : isC(v) ? Object.entries(v) : []);
const has = (k: string, v: Json, t: string): boolean => k.toLowerCase().includes(t) || (isC(v) ? kids(v).some(([a, b]) => has(a, b, t)) : String(v).toLowerCase().includes(t));
const seg = (parent: string, k: string, arr: boolean) => (arr ? `${parent}[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `${parent}.${k}` : `${parent}["${k}"]`);
const Mark = ({ s, t }: { s: string; t: string }) => { const i = t ? s.toLowerCase().indexOf(t) : -1; return i < 0 ? <>{s}</> : <>{s.slice(0, i)}<mark className="rounded bg-yellow-200 text-inherit dark:bg-yellow-700">{s.slice(i, i + t.length)}</mark>{s.slice(i + t.length)}</>; };

function Node({ k, v, path, depth, t, epoch, all, onCopy }: { k: string; v: Json; path: string; depth: number; t: string; epoch: number; all: boolean; onCopy: (p: string) => void }) {
  const [open, setOpen] = useState(depth < 2), [limit, setLimit] = useState(200);
  useEffect(() => { if (epoch) setOpen(all); }, [epoch, all]);
  const c = isC(v), arr = Array.isArray(v), shown = open || !!t, list = c ? kids(v).filter(([a, b]) => !t || has(a, b, t)) : [];
  const label = <button className="font-medium text-indigo-700 hover:underline dark:text-indigo-300" title={`Copy path ${path}`} onClick={() => onCopy(path)}><Mark s={k} t={t} /></button>;
  if (!c) {
    const cls = typeof v === "string" ? "text-emerald-700 dark:text-emerald-400" : typeof v === "number" ? "text-sky-700 dark:text-sky-400" : typeof v === "boolean" ? "text-purple-700 dark:text-purple-400" : "text-zinc-500";
    return <li className="py-0.5 pl-5">{label}: <span className={cls}><Mark s={typeof v === "string" ? JSON.stringify(v) : String(v)} t={t} /></span></li>;
  }
  return (
    <li className="py-0.5">
      <div className="flex items-center gap-1">
        <button aria-label={shown ? "Collapse" : "Expand"} aria-expanded={shown} onClick={() => setOpen(!open)} className="-m-2 p-2 text-zinc-500">{shown ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</button>
        {label}<span className="text-zinc-500">{arr ? `[${kids(v).length}]` : `{${kids(v).length}}`}</span>
      </div>
      {shown && <ul className="ml-2 border-l border-zinc-200 pl-3 dark:border-zinc-800">
        {list.slice(0, limit).map(([a, b]) => <Node key={a} k={a} v={b} path={seg(path, a, arr)} depth={depth + 1} t={t} epoch={epoch} all={all} onCopy={onCopy} />)}
        {list.length > limit && <li><button className="btn" onClick={() => setLimit(limit + 200)}>Show {Math.min(200, list.length - limit)} more</button></li>}
      </ul>}
    </li>
  );
}

export default function JsonViewer() {
  const [text, setText] = useState(""), [q, setQ] = useState(""), [mode, setMode] = useState({ n: 0, all: true }); const { toast } = useApp(); const fileRef = useRef<HTMLInputElement>(null);
  const openFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast("That file is over 10 MB. Try a smaller file."); return; }
    try { setText(await f.text()); toast(`Opened ${f.name}`); } catch { toast("Could not read that file."); }
  };
  const res = useMemo(() => (text.trim() ? parseJson(text) : null), [text]), t = q.trim().toLowerCase();
  const copy = async (p: string) => { await navigator.clipboard.writeText(p).catch(() => {}); toast(`Copied ${p}`); };
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div>
        <div className="mb-1 flex items-center justify-between"><label htmlFor="jv" className="text-sm font-medium">JSON</label>
          <div className="flex flex-wrap gap-2"><input ref={fileRef} type="file" accept=".json,.geojson,.txt,application/json,text/plain" className="hidden" aria-label="Choose a JSON file" onChange={(e) => { openFile(e.target.files?.[0]); e.target.value = ""; }} /><button className="btn" onClick={() => fileRef.current?.click()}><FolderOpen className="h-4 w-4" />Open file</button><button className="btn" onClick={() => setText(SAMPLE)}><FileText className="h-4 w-4" />Load sample</button><button className="btn" onClick={() => setText("")}><Eraser className="h-4 w-4" />Clear</button></div></div>
        <textarea id="jv" className="field h-96 font-mono" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
        {res && !res.ok && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">Invalid JSON{res.line ? ` at line ${res.line}, column ${res.col}` : ""}: {res.msg}</p>}
        {res?.ok && <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">Valid JSON.</p>}
      </div>
      <div>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <input className="field w-48" aria-label="Search keys and values" placeholder="Search keys and values" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" onClick={() => setMode({ n: mode.n + 1, all: true })}>Expand all</button><button className="btn" onClick={() => setMode({ n: mode.n + 1, all: false })}>Collapse all</button>
        </div>
        <div className="h-96 overflow-auto rounded-lg border border-zinc-200 bg-white p-3 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-900">
          {res?.ok ? <ul><Node k="$" v={res.value} path="$" depth={0} t={t} epoch={mode.n} all={mode.all} onCopy={copy} /></ul> : <p className="text-zinc-500">{res ? "Fix the error to see the tree." : "The tree appears here."}</p>}
        </div>
        <p className="mt-1 text-xs text-zinc-500">Click a key to copy its path, such as $.users[0].name.</p>
      </div>
    </div>
  );
}
