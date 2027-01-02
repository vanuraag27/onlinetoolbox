"use client";
import { useEffect, useRef, useState } from "react";
import { Copy, Download, Eraser, ScanText, Camera } from "lucide-react";
import FileDrop from "../FileDrop";
import { useApp } from "../Providers";
import { saveBlob } from "@/lib/image";

const Err = ({ m }: { m: string }) => (m ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{m}</p> : null);
const OCR_LANGS: [string, string][] = [["eng", "English"], ["hin", "Hindi"], ["ben", "Bengali"], ["tam", "Tamil"], ["tel", "Telugu"], ["mar", "Marathi"], ["guj", "Gujarati"], ["pan", "Punjabi"], ["urd", "Urdu"], ["spa", "Spanish"], ["fra", "French"], ["deu", "German"], ["ita", "Italian"], ["por", "Portuguese"], ["rus", "Russian"], ["jpn", "Japanese"], ["kor", "Korean"], ["chi_sim", "Chinese (Simplified)"], ["chi_tra", "Chinese (Traditional)"], ["ara", "Arabic"]];

export function Ocr() {
  const [file, setFile] = useState<File | null>(null), [src, setSrc] = useState(""), [lang, setLang] = useState("eng"), [text, setText] = useState("");
  const [busy, setBusy] = useState(false), [progress, setProgress] = useState(0), [status, setStatus] = useState(""), [err, setErr] = useState(""); const { toast } = useApp();
  const worker = useRef<{ terminate: () => Promise<unknown> } | null>(null);
  useEffect(() => () => { worker.current?.terminate(); }, []);
  const pick = (f: File[]) => { setSrc((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(f[0]); }); setFile(f[0]); setText(""); setErr(""); };
  const run = async () => {
    if (!file) return; setBusy(true); setErr(""); setProgress(0); setStatus("Starting");
    try {
      const { createWorker } = await import("tesseract.js");
      const w = await createWorker(lang, 1, { logger: (m: { status: string; progress: number }) => { setStatus(m.status); if (typeof m.progress === "number") setProgress(m.progress); } });
      worker.current = w; const { data } = await w.recognize(file); await w.terminate(); worker.current = null;
      setText(data.text.trim()); if (!data.text.trim()) setErr("No text was found. Try a sharper, larger image with dark text on a light background.");
    } catch { setErr("Text recognition failed. Check your internet connection, because the language data downloads the first time, then try again."); }
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      {!file ? <FileDrop onFiles={pick} /> : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <img src={src} alt="Image to read" className="max-h-72 rounded-lg border border-zinc-200 dark:border-zinc-800" />
            <div className="flex flex-wrap items-center gap-2">
              <select aria-label="Language in the image" className="field w-52" value={lang} disabled={busy} onChange={(e) => setLang(e.target.value)}>{OCR_LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
              <button className="btn btn-primary" disabled={busy} onClick={run}><ScanText className="h-4 w-4" />{busy ? "Reading…" : "Extract text"}</button>
              <button className="btn" disabled={busy} onClick={() => { setFile(null); setText(""); }}>Choose another image</button>
            </div>
            {busy && <div><progress className="w-full" value={progress} max={1} /><p className="text-sm text-zinc-600 dark:text-zinc-400">{status} {Math.round(progress * 100)}%</p></div>}
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between"><label htmlFor="ocr" className="text-sm font-medium">Extracted text (you can edit it)</label>
              <div className="flex gap-2"><button className="btn" disabled={!text} onClick={async () => { await navigator.clipboard.writeText(text).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
                <button className="btn" disabled={!text} onClick={() => saveBlob(new Blob([text], { type: "text/plain" }), "extracted-text.txt")}><Download className="h-4 w-4" />Download</button>
                <button className="btn" disabled={!text} onClick={() => setText("")}><Eraser className="h-4 w-4" />Clear</button></div></div>
            <textarea id="ocr" className="field h-72" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
        </div>
      )}
      <Err m={err} />
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Recognition runs in your browser. The first use downloads the language data (a few MB), so you need an internet connection. Accuracy is best on clear, printed text.</p>
    </div>
  );
}

const DEV: Record<string, [number, number]> = { Desktop: [1280, 800], Tablet: [768, 1024], Mobile: [390, 844] };
export function UrlToImage() {
  const [url, setUrl] = useState(""), [full, setFull] = useState(false), [dev, setDev] = useState("Desktop"), [res, setRes] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""); const { toast } = useApp();
  const norm = () => { try { const u = new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : "https://" + url.trim()); return /\./.test(u.hostname) ? u.href : null; } catch { return null; } };
  const loads = (s: string) => new Promise<boolean>((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = s; });
  const go = async () => {
    const u = norm(); if (!u) { setErr("Enter a full web address, such as https://example.com."); return; }
    setBusy(true); setErr(""); setRes(""); const [w, h] = DEV[dev];
    try {
      const q = new URLSearchParams({ url: u, screenshot: "true", meta: "false", fullPage: String(full), "viewport.width": String(w), "viewport.height": String(h) });
      const d = await (await fetch(`https://api.microlink.io/?${q}`)).json(), s = d?.data?.screenshot?.url;
      if (d.status === "success" && s) { setRes(s); setBusy(false); return; }
    } catch {}
    const alt = `https://image.thum.io/get/width/${w}${full ? "/fullpage" : ""}/${u}`;
    if (await loads(alt)) setRes(alt); else setErr("Could not capture that page. The free screenshot services may be busy or over their daily limit, or the site blocks them. Private and localhost pages cannot be captured.");
    setBusy(false);
  };
  const save = async () => { try { saveBlob(await (await fetch(res)).blob(), "screenshot.png"); } catch { window.open(res, "_blank"); toast("Opened in a new tab. Right-click the image to save it."); } };
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="field" aria-label="Web page address" placeholder="https://example.com" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
        <button className="btn" onClick={() => setUrl("https://example.com")}>Load sample</button><button className="btn" onClick={() => { setUrl(""); setRes(""); setErr(""); }}>Clear</button></div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2" role="radiogroup" aria-label="Device size">{Object.keys(DEV).map((d) => <button key={d} role="radio" aria-checked={dev === d} className={`btn ${dev === d ? "btn-primary" : ""}`} onClick={() => setDev(d)}>{d}</button>)}</div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} />Full page (not just the top)</label>
        <button className="btn btn-primary" disabled={busy || !url.trim()} onClick={go}><Camera className="h-4 w-4" />{busy ? "Capturing…" : "Capture"}</button>
      </div>
      <Err m={err} />
      {res && <div className="space-y-2"><img src={res} alt="Page screenshot" className="max-h-[70vh] max-w-full rounded-lg border border-zinc-200 dark:border-zinc-800" /><button className="btn btn-primary" onClick={save}><Download className="h-4 w-4" />Download</button></div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">The address is sent to a free screenshot service (Microlink, then Thum.io), which loads the page and returns the picture. These services limit how many captures you can make per day.</p>
    </div>
  );
}
