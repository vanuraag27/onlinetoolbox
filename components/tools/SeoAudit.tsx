"use client";
import { useState } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Search } from "lucide-react";
import { audit } from "@/lib/seo";
import { normDomain } from "@/lib/net";

const SAMPLE = `<!doctype html><html lang="en"><head><title>Home</title><meta name="viewport" content="width=device-width"></head><body><h1>Welcome</h1><h1>Our shop</h1><h3>Products</h3><img src="a.png"><p>We sell handmade candles and gifts.</p></body></html>`;
const ICON = { pass: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Pass" />, warn: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" aria-label="Warning" />, fail: <XCircle className="h-5 w-5 shrink-0 text-red-600" aria-label="Fail" /> };
export default function SeoAudit() {
  const [mode, setMode] = useState("Paste HTML"), [html, setHtml] = useState(""), [url, setUrl] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [res, setRes] = useState<ReturnType<typeof audit> | null>(null);
  const run = async () => {
    setErr(""); setRes(null);
    if (mode === "Paste HTML") { if (!html.trim()) { setErr("Paste the page's HTML source first."); return; } setRes(audit(html)); return; }
    let u = url.trim(); if (!normDomain(u, false)) { setErr("Enter a full web address, such as https://example.com."); return; } if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    setBusy(true);
    try { const r = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`); if (!r.ok) throw new Error(); const t = await r.text(); if (!t.trim()) throw new Error(); setRes(audit(t)); }
    catch { setErr("Could not fetch that page. The free proxy may be busy or the site may block it. Use “Paste HTML” instead: open the page, view its source, copy it and paste it here."); }
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      <div className="flex gap-2" role="radiogroup" aria-label="Input">{["Paste HTML", "Fetch URL"].map((m) => <button key={m} role="radio" aria-checked={mode === m} className={`btn ${mode === m ? "btn-primary" : ""}`} onClick={() => setMode(m)}>{m}</button>)}</div>
      {mode === "Paste HTML" ? <textarea aria-label="Page HTML" className="field h-56 font-mono" spellCheck={false} placeholder="Paste the page's HTML source" value={html} onChange={(e) => setHtml(e.target.value)} />
        : <input className="field" aria-label="Page address" placeholder="https://example.com" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} />}
      <div className="flex gap-2"><button className="btn btn-primary" disabled={busy} onClick={run}><Search className="h-4 w-4" />{busy ? "Fetching…" : "Run audit"}</button>
        <button className="btn" onClick={() => { setMode("Paste HTML"); setHtml(SAMPLE); }}>Load sample</button><button className="btn" onClick={() => { setHtml(""); setUrl(""); setRes(null); setErr(""); }}>Clear</button></div>
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{err}</p>}
      {res && <div className="space-y-3">
        <p className="text-3xl font-bold">{res.score}<span className="text-lg font-normal text-zinc-500"> / 100</span></p>
        <ul className="space-y-2">{res.checks.map((c) => <li key={c.label} className="flex gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">{ICON[c.status]}<div><p className="font-medium">{c.label}</p><p className="text-sm text-zinc-600 dark:text-zinc-400">{c.detail}</p></div></li>)}</ul>
      </div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">“Paste HTML” runs entirely in your browser. “Fetch URL” sends the address to a free public proxy (AllOrigins) to get around browser limits. The audit checks on-page basics only, not speed, links or rankings.</p>
    </div>
  );
}
