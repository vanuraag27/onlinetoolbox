"use client";
import { useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Copy, Download, Eraser, FileText, Languages } from "lucide-react";
import { useApp } from "../Providers";
import { chunkText, LANGS, translateChunk } from "@/lib/translate";
import { textToPdf } from "@/lib/pdf";

const dl = (blob: Blob, name: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); };

export function Translator() {
  const [src, setSrc] = useState("auto"), [tgt, setTgt] = useState("hi"), [text, setText] = useState(""), [out, setOut] = useState("");
  const [busy, setBusy] = useState(false), [progress, setProgress] = useState(""), [error, setError] = useState("");
  const ctl = useRef<AbortController | null>(null); const { toast } = useApp();
  const MAX = 5000;
  const run = async () => {
    if (!text.trim()) { setError("Type or paste some text to translate."); return; }
    if (src === tgt) { setError("Choose two different languages."); return; }
    setBusy(true); setError(""); setOut(""); ctl.current = new AbortController();
    try {
      const lines = text.split("\n"), result: string[] = [], total = lines.filter((l) => l.trim()).length; let done = 0;
      for (const line of lines) {
        if (!line.trim()) { result.push(""); continue; }
        const parts: string[] = [];
        for (const c of chunkText(line, 450)) parts.push(await translateChunk(c, src, tgt, ctl.current.signal));
        result.push(parts.join(" ")); setProgress(`Translated ${++done} of ${total} lines`); setOut(result.join("\n"));
      }
    } catch (e) { if (!ctl.current?.signal.aborted) setError(e instanceof Error ? e.message : "Translation failed."); }
    setBusy(false); setProgress("");
  };
  const sel = (v: string, set: (s: string) => void, label: string, auto?: boolean) => (
    <select aria-label={label} className="field" value={v} onChange={(e) => set(e.target.value)}>{auto && <option value="auto">Detect language</option>}{LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
  );
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        {sel(src, setSrc, "Translate from", true)}
        <button className="btn" aria-label="Swap languages" disabled={src === "auto"} onClick={() => { setSrc(tgt); setTgt(src); setText(out || text); setOut(""); }}><ArrowLeftRight className="h-4 w-4" /></button>
        {sel(tgt, setTgt, "Translate to")}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between"><label htmlFor="src" className="text-sm font-medium">Text ({text.length}/{MAX})</label>
            <div className="flex gap-2"><button className="btn" onClick={() => setText("Good morning! How are you today?\nI would like a cup of tea, please.")}><FileText className="h-4 w-4" />Load sample</button><button className="btn" onClick={() => { setText(""); setOut(""); setError(""); }}><Eraser className="h-4 w-4" />Clear</button></div></div>
          <textarea id="src" className="field h-56" maxLength={MAX} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between"><label htmlFor="tr" className="text-sm font-medium">Translation</label>
            <div className="flex gap-2"><button className="btn" disabled={!out} onClick={async () => { await navigator.clipboard.writeText(out).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
              <button className="btn" disabled={!out} onClick={() => dl(new Blob([out], { type: "text/plain" }), "translation.txt")}><Download className="h-4 w-4" />Download</button></div></div>
          <textarea id="tr" readOnly className="field h-56" value={out} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="btn btn-primary" disabled={busy} onClick={run}><Languages className="h-4 w-4" />{busy ? "Translating…" : "Translate"}</button>
        {busy && <button className="btn" onClick={() => ctl.current?.abort()}>Stop</button>}
        <span className="text-sm text-zinc-600 dark:text-zinc-400">{progress}</span>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Free translation services, no account needed. Your text is sent to them to be translated, and they limit how much you can translate per day.</p>
    </div>
  );
}

export function TextToPdf() {
  const [text, setText] = useState(""), [size, setSize] = useState("12"), [margin, setMargin] = useState("54"), [land, setLand] = useState(false);
  const pdf = useMemo(() => textToPdf(text, { size: +size, margin: +margin, landscape: land }), [text, size, margin, land]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" onClick={() => setText("Meeting notes\n\n1. Review the project plan.\n2. Agree the budget – “final” numbers by Friday.\n3. Share the summary with the team.\n\nThanks for reading!")}><FileText className="h-4 w-4" />Load sample</button>
        <button className="btn" onClick={() => setText("")}><Eraser className="h-4 w-4" />Clear</button>
        <label className="flex items-center gap-2 text-sm">Font size<select className="field w-24" value={size} onChange={(e) => setSize(e.target.value)}>{[10, 12, 14, 16, 18].map((s) => <option key={s} value={s}>{s} pt</option>)}</select></label>
        <label className="flex items-center gap-2 text-sm">Margins<select className="field w-32" value={margin} onChange={(e) => setMargin(e.target.value)}><option value="36">Narrow</option><option value="54">Normal</option><option value="72">Wide</option></select></label>
        <label className="flex items-center gap-2 text-sm">Orientation<select className="field w-32" value={land ? "l" : "p"} onChange={(e) => setLand(e.target.value === "l")}><option value="p">Portrait</option><option value="l">Landscape</option></select></label>
      </div>
      <textarea aria-label="Text to convert" className="field h-72" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text" />
      {pdf.replaced > 0 && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">{pdf.replaced} character{pdf.replaced > 1 ? "s" : ""} outside the standard Latin set (such as Hindi, Chinese or emoji) will show as “?”. PDFs here support Latin-script text only.</p>}
      <div className="flex items-center gap-3">
        <button className="btn btn-primary" disabled={!text.trim()} onClick={() => dl(new Blob([pdf.bytes as BlobPart], { type: "application/pdf" }), "document.pdf")}><Download className="h-4 w-4" />Download PDF</button>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">{text.trim() ? `${pdf.pages} page${pdf.pages > 1 ? "s" : ""}, created on your device` : "Enter text to create a PDF"}</span>
      </div>
    </div>
  );
}
