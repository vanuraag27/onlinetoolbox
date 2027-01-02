"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eraser, FileText, Undo2 } from "lucide-react";
import { canvasBlob, saveBlob } from "@/lib/image";

type P = { x: number; y: number }; type S = { color: string; size: number; pts: P[] };
export default function Signature() {
  const [[W, H], setDim] = useState<[number, number]>([900, 300]);
  useEffect(() => { if (window.innerWidth < 640) setDim([600, 400]); }, []);
  const cv = useRef<HTMLCanvasElement>(null), strokes = useRef<S[]>([]), cur = useRef<S | null>(null);
  const [color, setColor] = useState("#111827"), [size, setSize] = useState(3), [count, setCount] = useState(0);
  const draw = useCallback(() => {
    const c = cv.current!, x = c.getContext("2d")!; x.clearRect(0, 0, W, H); x.lineCap = "round"; x.lineJoin = "round";
    for (const s of strokes.current) {
      x.strokeStyle = s.color; x.fillStyle = s.color; x.lineWidth = s.size; const p = s.pts;
      if (p.length === 1) { x.beginPath(); x.arc(p[0].x, p[0].y, s.size / 2, 0, 7); x.fill(); continue; }
      x.beginPath(); x.moveTo(p[0].x, p[0].y);
      for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
      x.lineTo(p[p.length - 1].x, p[p.length - 1].y); x.stroke();
    }
  }, [W, H]);
  useEffect(draw, [draw]);
  const pt = (e: React.PointerEvent): P => { const r = cv.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }; };
  const sync = () => { draw(); setCount(strokes.current.length); };
  const sample = () => { strokes.current = [{ color, size: Math.max(size, 3), pts: Array.from({ length: 60 }, (_, i) => ({ x: 120 + i * 11, y: 160 + Math.sin(i / 4) * 50 * Math.cos(i / 17) })) }]; sync(); };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">Pen color<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm">Thickness {size}px<input type="range" min={1} max={12} value={size} onChange={(e) => setSize(+e.target.value)} className="accent-indigo-600" /></label>
        <button className="btn" onClick={sample}><FileText className="h-4 w-4" />Load sample</button>
        <button className="btn" disabled={!count} onClick={() => { strokes.current.pop(); sync(); }}><Undo2 className="h-4 w-4" />Undo</button>
        <button className="btn" disabled={!count} onClick={() => { strokes.current = []; sync(); }}><Eraser className="h-4 w-4" />Clear</button>
      </div>
      <canvas ref={cv} width={W} height={H} aria-label="Signature area. Draw with a mouse, finger or stylus." className="w-full touch-none cursor-crosshair rounded-lg border border-zinc-300 bg-white dark:border-zinc-700"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); cur.current = { color, size, pts: [pt(e)] }; strokes.current.push(cur.current); sync(); }}
        onPointerMove={(e) => { if (cur.current) { cur.current.pts.push(pt(e)); draw(); } }} onPointerUp={() => { cur.current = null; sync(); }} onPointerCancel={() => { cur.current = null; }} />
      <button className="btn btn-primary" disabled={!count} onClick={async () => saveBlob(await canvasBlob(cv.current!, "image/png"), "signature.png")}><Download className="h-4 w-4" />Download transparent PNG</button>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">The white box is only for drawing. The downloaded PNG has a transparent background.</p>
    </div>
  );
}
