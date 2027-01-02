"use client";
// Shared generator workspace: options on the left, generated text on the right (Copy, Download, optional Generate again).
import { useEffect, useMemo, useState } from "react";
import { Copy, Download, RefreshCw } from "lucide-react";
import { useApp } from "./Providers";
import { mulberry32, Rng } from "@/lib/text";

export type GField = { key: string; label: string; def: string; kind?: "text" | "number" | "select" | "check"; options?: string[]; showIf?: (v: Record<string, string>) => boolean };
type Props = { fields: GField[]; generate: (v: Record<string, string>, rng: Rng) => string; file: string | ((v: Record<string, string>) => string); random?: boolean };

export default function GenTool({ fields, generate, file, random }: Props) {
  const [v, setV] = useState<Record<string, string>>(Object.fromEntries(fields.map((f) => [f.key, f.def])));
  const [seed, setSeed] = useState(1), [mounted, setMounted] = useState(!random);
  const { toast } = useApp();
  useEffect(() => { if (random) { setSeed(Math.floor(Math.random() * 1e9)); setMounted(true); } }, [random]);
  const { out, error } = useMemo(() => {
    if (!mounted) return { out: "", error: "" };
    try { return { out: generate(v, mulberry32(seed)), error: "" }; } catch (e) { return { out: "", error: e instanceof Error ? e.message : "Something went wrong." }; }
  }, [v, seed, mounted, generate]);
  const set = (k: string, x: string) => setV((p) => ({ ...p, [k]: x }));
  const name = typeof file === "string" ? file : file(v);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-3">
        {fields.filter((f) => !f.showIf || f.showIf(v)).map((f) => (
          <div key={f.key}>
            {f.kind === "check" ? (
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v[f.key] === "1"} onChange={(e) => set(f.key, e.target.checked ? "1" : "0")} />{f.label}</label>
            ) : (<>
              <label htmlFor={f.key} className="mb-1 block text-sm font-medium">{f.label}</label>
              {f.kind === "select" ? <select id={f.key} className="field" value={v[f.key]} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                : <input id={f.key} className="field" inputMode={f.kind === "number" ? "numeric" : undefined} value={v[f.key]} onChange={(e) => set(f.key, e.target.value)} />}
            </>)}
          </div>
        ))}
        {random && <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}><RefreshCw className="h-4 w-4" />Generate again</button>}
      </div>
      <div>
        <div className="mb-1 flex justify-end gap-2">
          <button className="btn" disabled={!out} onClick={async () => { await navigator.clipboard.writeText(out).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
          <button className="btn" disabled={!out} onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([out], { type: "text/plain" })); a.download = name; a.click(); URL.revokeObjectURL(a.href); }}><Download className="h-4 w-4" />Download</button>
        </div>
        <textarea aria-label="Generated text" readOnly className="field h-96 font-mono" value={out} />
        {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      </div>
    </div>
  );
}
