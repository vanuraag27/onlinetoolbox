"use client";
import { useMemo, useState } from "react";
import { Download, Eraser, FileText, Shuffle, Trash2 } from "lucide-react";
import { cardSvg, Card, emptyCard, sampleCard } from "@/lib/card";
import { canvasBlob, drawImage, loadImage, saveBlob } from "@/lib/image";
import { hslToRgb, rgbToHex } from "@/lib/convert";

const F: [keyof Card, string][] = [["name", "Full name"], ["title", "Job title"], ["company", "Company"], ["email", "Email"], ["phone", "Phone"], ["website", "Website"], ["address", "Address"]];
export default function BusinessCard() {
  const [c, setC] = useState<Card>(sampleCard), [t, setT] = useState("Modern"), [err, setErr] = useState("");
  const svg = useMemo(() => cardSvg(c, t), [c, t]), url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const logo = async (f: File | undefined) => {
    if (!f) return; if (!f.type.startsWith("image/")) { setErr("Please choose an image file."); return; }
    try { setErr(""); const i = await loadImage(f), k = Math.min(1, 400 / Math.max(i.naturalWidth, i.naturalHeight)); setC((p) => ({ ...p, logo: drawImage(i, Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k)).toDataURL("image/png") })); } catch (e) { setErr((e as Error).message); }
  };
  const random = () => { const h = Math.floor(Math.random() * 360); setC((p) => ({ ...p, primary: rgbToHex(hslToRgb(h, 65, 42)), bg: rgbToHex(hslToRgb(h, 60, 96)) })); };
  const png = async () => { try { const i = new Image(); i.src = url; await i.decode(); const cv = document.createElement("canvas"); cv.width = 2100; cv.height = 1200; cv.getContext("2d")!.drawImage(i, 0, 0, 2100, 1200); saveBlob(await canvasBlob(cv, "image/png"), "business-card.png"); } catch { setErr("Could not create the PNG. Try the SVG download instead."); } };
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2"><button className="btn" onClick={() => setC(sampleCard)}><FileText className="h-4 w-4" />Load sample</button><button className="btn" onClick={() => setC(emptyCard)}><Eraser className="h-4 w-4" />Clear</button></div>
        {F.map(([k, l]) => <label key={k} className="block text-sm">{l}<input className="field mt-1" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} /></label>)}
        <div className="flex gap-2" role="radiogroup" aria-label="Template">{["Modern", "Classic", "Bold"].map((x) => <button key={x} role="radio" aria-checked={t === x} className={`btn ${t === x ? "btn-primary" : ""}`} onClick={() => setT(x)}>{x}</button>)}</div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">Main color<input type="color" value={c.primary} onChange={(e) => setC({ ...c, primary: e.target.value })} /></label>
          {t !== "Bold" && <label className="flex items-center gap-2 text-sm">Background<input type="color" value={c.bg} onChange={(e) => setC({ ...c, bg: e.target.value })} /></label>}
          <button className="btn" onClick={random}><Shuffle className="h-4 w-4" />Random colors</button>
        </div>
        <div className="flex items-center gap-2"><label className="btn cursor-pointer">Add logo or photo<input type="file" accept="image/*" hidden onChange={(e) => { logo(e.target.files?.[0]); e.target.value = ""; }} /></label>
          {c.logo && <button className="btn" onClick={() => setC({ ...c, logo: "" })}><Trash2 className="h-4 w-4" />Remove</button>}</div>
        {err && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{err}</p>}
      </div>
      <div className="space-y-3">
        <img src={url} alt="Business card preview" className="w-full max-w-xl rounded-lg shadow-lg ring-1 ring-zinc-200 dark:ring-zinc-700" />
        <div className="flex gap-2"><button className="btn btn-primary" onClick={png}><Download className="h-4 w-4" />PNG</button><button className="btn btn-primary" onClick={() => saveBlob(new Blob([svg], { type: "image/svg+xml" }), "business-card.svg")}><Download className="h-4 w-4" />SVG</button></div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Standard size 3.5 × 2 inches. The PNG is 2100 × 1200 px, which prints sharply at 600 dpi.</p>
      </div>
    </div>
  );
}
