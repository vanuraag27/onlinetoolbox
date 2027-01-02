"use client";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, RotateCw } from "lucide-react";

const PRESETS: Record<string, [number, number]> = { Desktop: [1440, 900], Tablet: [768, 1024], Mobile: [375, 812] };
export default function ResponsiveTester() {
  const [input, setInput] = useState(""), [url, setUrl] = useState(""), [dev, setDev] = useState("Mobile"), [cw, setCw] = useState("1024"), [ch, setCh] = useState("768"), [land, setLand] = useState(false), [scale, setScale] = useState(1), [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const base: [number, number] = dev === "Custom" ? [Math.min(5000, Math.max(200, +cw || 1024)), Math.min(5000, Math.max(200, +ch || 768))] : PRESETS[dev];
  const [w, h] = land ? [base[1], base[0]] : base;
  useEffect(() => { const el = box.current; if (!el) return; const f = () => setScale(Math.min(1, (el.clientWidth - 2) / w)); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, [w]);
  const go = () => { let u = input.trim(); if (!u) return; if (!/^https?:\/\//i.test(u)) u = "https://" + u; try { new URL(u); setUrl(u); setErr(u.startsWith("http:") ? "This is an http address. Browsers usually block it inside an https page. Use the https version if the site has one." : ""); } catch { setErr("Enter a full web address, such as https://example.com."); } };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className="field min-w-64 flex-1" aria-label="Website address" placeholder="https://example.com" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
        <button className="btn btn-primary" disabled={!input.trim()} onClick={go}>Load</button><button className="btn" onClick={() => setInput("https://example.com")}>Load sample</button><button className="btn" onClick={() => { setInput(""); setUrl(""); setErr(""); }}>Clear</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Device">{[...Object.keys(PRESETS), "Custom"].map((d) => <button key={d} role="radio" aria-checked={dev === d} className={`btn ${dev === d ? "btn-primary" : ""}`} onClick={() => setDev(d)}>{d}{d !== "Custom" ? ` ${PRESETS[d][0]}×${PRESETS[d][1]}` : ""}</button>)}</div>
        {dev === "Custom" && <><input className="field w-24" aria-label="Width in pixels" inputMode="numeric" value={cw} onChange={(e) => setCw(e.target.value)} />×<input className="field w-24" aria-label="Height in pixels" inputMode="numeric" value={ch} onChange={(e) => setCh(e.target.value)} /></>}
        <button className="btn" aria-pressed={land} onClick={() => setLand(!land)}><RotateCw className="h-4 w-4" />Rotate</button>
        {url && <a className="btn" href={url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Open in new tab</a>}
      </div>
      {err && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">{err}</p>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Showing {w} × {h} px at {Math.round(scale * 100)}% zoom.</p>
      <div ref={box} className="overflow-hidden rounded-lg border border-zinc-300 bg-white dark:border-zinc-700" style={{ height: url ? h * scale + 2 : 160 }}>
        {url ? <iframe key={url} title="Website preview" src={url} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left", border: 0 }} /> : <p className="p-4 text-sm text-zinc-500">Enter a web address and press Load.</p>}
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Many sites (Google, YouTube, most banks and big brands) forbid being shown inside another page, so the preview stays blank or shows an error. That is the site's choice and this tool cannot detect it. Use “Open in new tab” and your browser's device mode (F12) for those sites.</p>
    </div>
  );
}
