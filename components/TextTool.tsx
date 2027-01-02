"use client";
// Shared two-panel workspace for text-in / text-out tools: Load Sample, Clear, Copy (toast), Download.
import { ReactNode, useMemo, useState } from "react";
import { Copy, Download, Eraser, FileText } from "lucide-react";
import { useApp } from "./Providers";

type Props = { sample: string; transform: (input: string) => string; controls?: ReactNode; inputLabel?: string; outputLabel?: string; downloadName?: string; stats?: (input: string, output: string) => ReactNode };

export default function TextTool({ sample, transform, controls, inputLabel = "Input", outputLabel = "Output", downloadName = "output.txt", stats }: Props) {
  const [input, setInput] = useState("");
  const { toast } = useApp();
  const { output, error } = useMemo(() => {
    try { return { output: transform(input), error: "" }; } catch (e) { return { output: "", error: e instanceof Error ? e.message : "Something went wrong." }; }
  }, [input, transform]);

  const copy = async () => { try { await navigator.clipboard.writeText(output); toast("Copied to clipboard"); } catch { toast("Copy failed. Select the text and copy it manually."); } };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([output], { type: "text/plain" }));
    a.download = downloadName; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      {controls}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="in" className="text-sm font-medium">{inputLabel}</label>
            <div className="flex gap-2">
              <button className="btn" onClick={() => setInput(sample)}><FileText className="h-4 w-4" />Load sample</button>
              <button className="btn" onClick={() => setInput("")}><Eraser className="h-4 w-4" />Clear</button>
            </div>
          </div>
          <textarea id="in" className="field h-64 font-mono" value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="out" className="text-sm font-medium">{outputLabel}</label>
            <div className="flex gap-2">
              <button className="btn" onClick={copy} disabled={!output}><Copy className="h-4 w-4" />Copy</button>
              <button className="btn" onClick={download} disabled={!output}><Download className="h-4 w-4" />Download</button>
            </div>
          </div>
          <textarea id="out" readOnly className="field h-64 font-mono" value={output} />
          {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
        </div>
      </div>
      {stats && output && <p className="text-sm text-zinc-600 dark:text-zinc-400">{stats(input, output)}</p>}
    </div>
  );
}
