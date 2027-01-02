"use client";
// Shared calculator workspace: inputs on the left, results on the right, with Load sample, Clear, Copy and Download.
import { ReactNode, useMemo, useState } from "react";
import { Copy, Download, Eraser, FileText } from "lucide-react";
import { useApp } from "./Providers";

export type Field = { key: string; label: string; def: string; kind?: "number" | "select" | "range" | "text" | "area" | "date"; sample?: string; options?: string[]; min?: number; max?: number; step?: number; showIf?: (v: Record<string, string>) => boolean };
export type Result = { rows: [string, string][]; extra?: ReactNode };

export function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="max-h-80 overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full text-right text-sm">
        <thead className="sticky top-0 bg-zinc-100 dark:bg-zinc-800"><tr>{head.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-zinc-200 dark:border-zinc-800">{r.map((c, j) => <td key={j} className="px-3 py-1.5">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function CalcTool({ fields, compute, file }: { fields: Field[]; compute: (v: Record<string, string>) => Result; file: string }) {
  const defaults = Object.fromEntries(fields.map((f) => [f.key, f.def]));
  const samples = Object.fromEntries(fields.map((f) => [f.key, f.sample ?? f.def]));
  const [v, setV] = useState<Record<string, string>>(defaults);
  const { toast } = useApp();
  const { res, error } = useMemo(() => {
    try { return { res: compute(v), error: "" }; } catch (e) { return { res: null, error: e instanceof Error ? e.message : "Something went wrong." }; }
  }, [v, compute]);
  const text = res ? res.rows.map(([l, x]) => `${l}: ${x}`).join("\n") : "";
  const set = (k: string, x: string) => setV((p) => ({ ...p, [k]: x }));
  const clear = () => setV(Object.fromEntries(fields.map((f) => [f.key, f.kind === "select" ? f.def : ""])));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex gap-2">
          <button className="btn" onClick={() => setV(samples)}><FileText className="h-4 w-4" />Load sample</button>
          <button className="btn" onClick={clear}><Eraser className="h-4 w-4" />Clear</button>
        </div>
        {fields.filter((f) => !f.showIf || f.showIf(v)).map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="mb-1 block text-sm font-medium">{f.label}{f.kind === "range" && <span className="ml-2 font-normal text-zinc-500">{v[f.key]}</span>}</label>
            {f.kind === "select" ? (
              <select id={f.key} className="field" value={v[f.key]} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
            ) : f.kind === "range" ? (
              <input id={f.key} type="range" className="w-full accent-indigo-600" min={f.min} max={f.max} step={f.step} value={v[f.key] || f.def} onChange={(e) => set(f.key, e.target.value)} />
            ) : f.kind === "area" ? (
              <textarea id={f.key} className="field h-40" value={v[f.key]} onChange={(e) => set(f.key, e.target.value)} />
            ) : (
              <input id={f.key} className="field" type={f.kind === "date" ? "date" : "text"} inputMode={f.kind === "text" || f.kind === "date" ? undefined : "decimal"} value={v[f.key]} onChange={(e) => set(f.key, e.target.value)} />
            )}
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
        {res && (<>
          <dl className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            {res.rows.map(([l, x], i) => <div key={l} className={`flex justify-between gap-4 py-1.5 ${i === 0 ? "text-lg font-semibold" : ""}`}><dt className="text-zinc-600 dark:text-zinc-400">{l}</dt><dd className="text-right">{x}</dd></div>)}
          </dl>
          <div className="flex gap-2">
            <button className="btn" onClick={async () => { await navigator.clipboard.writeText(text).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy results</button>
            <button className="btn" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" })); a.download = file; a.click(); URL.revokeObjectURL(a.href); }}><Download className="h-4 w-4" />Download</button>
          </div>
          {res.extra}
        </>)}
      </div>
    </div>
  );
}
