"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, FlipHorizontal, FlipVertical, RotateCw, Undo2 } from "lucide-react";
import FileDrop from "../FileDrop";
import { adjust, baseName, boxBlur, canvasBlob, drawImage, Filters, isPlain, loadImage, NO_FILTERS, saveBlob } from "@/lib/image";

const SLIDERS: [keyof Filters, string, number, number][] = [["brightness", "Brightness", -100, 100], ["contrast", "Contrast", -100, 100], ["saturation", "Saturation", -100, 100], ["grayscale", "Grayscale", 0, 100], ["sepia", "Sepia", 0, 100], ["blur", "Blur", 0, 20]];
const MAX = 2000; // longest side while editing, to keep sliders fast
type Tool = "adjust" | "crop" | "draw" | "text";
const cp = (c: HTMLCanvasElement) => drawImage(c, c.width, c.height);

export default function PhotoEditor() {
  const base = useRef<HTMLCanvasElement | null>(null), orig = useRef<HTMLCanvasElement | null>(null), view = useRef<HTMLCanvasElement>(null), undo = useRef<HTMLCanvasElement[]>([]), last = useRef<{ x: number; y: number } | null>(null);
  const [name, setName] = useState(""), [tick, setTick] = useState(0), [f, setF] = useState<Filters>(NO_FILTERS), [tool, setTool] = useState<Tool>("adjust"), [err, setErr] = useState("");
  const [color, setColor] = useState("#ef4444"), [brush, setBrush] = useState(8), [txt, setTxt] = useState("Hello"), [tsize, setTsize] = useState(64), [tx, setTx] = useState(50), [ty, setTy] = useState(50);
  const [crop, setCrop] = useState({ l: 0, t: 0, r: 0, b: 0 });

  const render = useCallback(() => {
    const b = base.current, v = view.current; if (!b || !v) return;
    v.width = b.width; v.height = b.height; const ctx = v.getContext("2d")!; ctx.drawImage(b, 0, 0);
    if (!isPlain(f)) { const id = ctx.getImageData(0, 0, b.width, b.height); adjust(id.data, f); if (f.blur > 0) boxBlur(id.data, b.width, b.height, Math.round(f.blur)); ctx.putImageData(id, 0, 0); }
    if (tool === "text" && txt) { ctx.font = `bold ${tsize}px Arial`; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, (tx / 100) * b.width, (ty / 100) * b.height); }
  }, [f, tool, txt, tsize, color, tx, ty]);
  useEffect(render, [render, tick]);

  const commit = (c: HTMLCanvasElement) => { if (base.current) { undo.current.push(base.current); if (undo.current.length > 10) undo.current.shift(); } base.current = c; setTick((t) => t + 1); };
  const pick = async (files: File[]) => {
    try { setErr(""); const i = await loadImage(files[0]), k = Math.min(1, MAX / Math.max(i.naturalWidth, i.naturalHeight)), c = drawImage(i, Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k));
      base.current = c; orig.current = cp(c); undo.current = []; setF(NO_FILTERS); setCrop({ l: 0, t: 0, r: 0, b: 0 }); setName(files[0].name); setTick((t) => t + 1);
    } catch (e) { setErr((e as Error).message); }
  };
  const transform = (kind: "rot" | "fh" | "fv") => {
    const b = base.current!, rot = kind === "rot", c = document.createElement("canvas"); c.width = rot ? b.height : b.width; c.height = rot ? b.width : b.height;
    const x = c.getContext("2d")!; if (rot) { x.translate(b.height, 0); x.rotate(Math.PI / 2); } else if (kind === "fh") { x.translate(b.width, 0); x.scale(-1, 1); } else { x.translate(0, b.height); x.scale(1, -1); }
    x.drawImage(b, 0, 0); commit(c);
  };
  const applyCrop = () => {
    const b = base.current!, x = Math.round((crop.l / 100) * b.width), y = Math.round((crop.t / 100) * b.height), w = Math.round(b.width * (1 - (crop.l + crop.r) / 100)), h = Math.round(b.height * (1 - (crop.t + crop.b) / 100));
    if (w < 10 || h < 10) { setErr("The crop area is too small."); return; }
    setErr(""); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d")!.drawImage(b, x, y, w, h, 0, 0, w, h); commit(c); setCrop({ l: 0, t: 0, r: 0, b: 0 });
  };
  const addText = () => { const c = cp(base.current!), x = c.getContext("2d")!; x.font = `bold ${tsize}px Arial`; x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, (tx / 100) * c.width, (ty / 100) * c.height); commit(c); };
  const pt = (e: React.PointerEvent) => { const v = view.current!, r = v.getBoundingClientRect(); return { x: ((e.clientX - r.left) * v.width) / r.width, y: ((e.clientY - r.top) * v.height) / r.height }; };
  const stroke = (a: { x: number; y: number }, b2: { x: number; y: number }) => { const x = base.current!.getContext("2d")!; x.strokeStyle = color; x.lineWidth = brush; x.lineCap = "round"; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b2.x, b2.y); x.stroke(); render(); };
  const down = (e: React.PointerEvent) => { if (tool !== "draw") return; (e.target as Element).setPointerCapture(e.pointerId); undo.current.push(cp(base.current!)); if (undo.current.length > 10) undo.current.shift(); const p = pt(e); last.current = p; stroke(p, p); };
  const move = (e: React.PointerEvent) => { if (tool === "draw" && last.current) { const p = pt(e); stroke(last.current, p); last.current = p; } };
  const exp = async (type: string) => { const v = view.current!, c = drawImage(v, v.width, v.height, type === "image/jpeg" ? "#ffffff" : undefined); saveBlob(await canvasBlob(c, type, 0.92), `${baseName(name)}-edited.${type === "image/png" ? "png" : "jpg"}`); };
  const reset = () => { base.current = cp(orig.current!); undo.current = []; setF(NO_FILTERS); setCrop({ l: 0, t: 0, r: 0, b: 0 }); setTick((t) => t + 1); };

  if (!name) return <div className="space-y-3"><FileDrop onFiles={pick} />{err && <p role="alert" className="text-sm text-red-600">{err}</p>}</div>;
  const tabs: [Tool, string][] = [["adjust", "Filters"], ["crop", "Crop"], ["draw", "Draw"], ["text", "Text"]];
  const rng = (label: string, v: number, set: (n: number) => void, min: number, max: number) => <label className="block text-sm">{label}: {v}<input type="range" className="w-full accent-indigo-600" min={min} max={max} value={v} onChange={(e) => set(+e.target.value)} /></label>;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tool === k} className={`btn ${tool === k ? "btn-primary" : ""}`} onClick={() => setTool(k)}>{l}</button>)}</div>
        {tool === "adjust" && <div className="space-y-2">{SLIDERS.map(([k, l, a, b]) => <div key={k}>{rng(l, f[k], (n) => setF({ ...f, [k]: n }), a, b)}</div>)}<button className="btn" onClick={() => setF(NO_FILTERS)}>Reset filters</button></div>}
        {tool === "crop" && <div className="space-y-2">{(["l", "t", "r", "b"] as const).map((k) => <div key={k}>{rng(`Trim ${{ l: "left", t: "top", r: "right", b: "bottom" }[k]} (%)`, crop[k], (n) => setCrop({ ...crop, [k]: n }), 0, 80)}</div>)}<button className="btn btn-primary" onClick={applyCrop}>Apply crop</button></div>}
        {tool === "draw" && <div className="space-y-2"><label className="flex items-center gap-2 text-sm">Color<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>{rng("Brush size", brush, setBrush, 1, 60)}<p className="text-sm text-zinc-600 dark:text-zinc-400">Draw on the image with your mouse or finger.</p></div>}
        {tool === "text" && <div className="space-y-2"><input className="field" aria-label="Text" value={txt} onChange={(e) => setTxt(e.target.value)} /><label className="flex items-center gap-2 text-sm">Color<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>{rng("Size", tsize, setTsize, 10, 300)}{rng("Left to right (%)", tx, setTx, 0, 100)}{rng("Top to bottom (%)", ty, setTy, 0, 100)}<button className="btn btn-primary" disabled={!txt} onClick={addText}>Add text to image</button></div>}
        <div className="flex flex-wrap gap-2">
          <button className="btn" aria-label="Rotate 90 degrees" onClick={() => transform("rot")}><RotateCw className="h-4 w-4" /></button>
          <button className="btn" aria-label="Flip horizontally" onClick={() => transform("fh")}><FlipHorizontal className="h-4 w-4" /></button>
          <button className="btn" aria-label="Flip vertically" onClick={() => transform("fv")}><FlipVertical className="h-4 w-4" /></button>
          <button className="btn" onClick={() => { const p = undo.current.pop(); if (p) { base.current = p; setTick((t) => t + 1); } }}><Undo2 className="h-4 w-4" />Undo</button>
          <button className="btn" onClick={reset}>Reset all</button>
        </div>
        <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => exp("image/png")}><Download className="h-4 w-4" />PNG</button><button className="btn btn-primary" onClick={() => exp("image/jpeg")}><Download className="h-4 w-4" />JPG</button><button className="btn" onClick={() => { base.current = null; setName(""); }}>New image</button></div>
        {err && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{err}</p>}
        <p className="text-xs text-zinc-500">Large images are reduced to {MAX}px on the longest side for editing.</p>
      </div>
      <div className="sticky top-0 z-10 -mx-4 self-start bg-zinc-50 px-4 py-2 dark:bg-zinc-950 lg:static lg:mx-0 lg:bg-transparent lg:p-0 lg:dark:bg-transparent"><div className="relative inline-block max-w-full">
        <canvas ref={view} aria-label="Image being edited" className={`max-h-[34vh] max-w-full rounded-lg lg:max-h-[70vh] border border-zinc-300 dark:border-zinc-700 ${tool === "draw" ? "cursor-crosshair touch-none" : ""}`} onPointerDown={down} onPointerMove={move} onPointerUp={() => (last.current = null)} onPointerCancel={() => (last.current = null)} />
        {tool === "crop" && <div className="pointer-events-none absolute border-2 border-dashed border-indigo-500" style={{ left: `${crop.l}%`, top: `${crop.t}%`, right: `${crop.r}%`, bottom: `${crop.b}%` }} />}
      </div></div>
    </div>
  );
}
