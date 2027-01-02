"use client";
import { useEffect, useRef, useState } from "react";
import { Download, Eraser, FileText, Plus, Trash2 } from "lucide-react";
import { Chart, registerables } from "chart.js";
import { canvasBlob, saveBlob } from "@/lib/image";
Chart.register(...registerables);

const PAL = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7", "#ec4899", "#84cc16"];
type Row = { label: string; value: string; color: string };
const sample = (): Row[] => ["Jan:120", "Feb:150", "Mar:110", "Apr:190", "May:230", "Jun:210"].map((s, i) => ({ label: s.split(":")[0], value: s.split(":")[1], color: PAL[i % PAL.length] }));
const whiteBg = { id: "whiteBg", beforeDraw(c: Chart) { const x = c.ctx; x.save(); x.globalCompositeOperation = "destination-over"; x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height); x.restore(); } };

export default function ChartMaker() {
  const [type, setType] = useState("Line"), [title, setTitle] = useState("Monthly sales"), [ds, setDs] = useState("Sales"), [line, setLine] = useState("#6366f1"), [rows, setRows] = useState<Row[]>(sample());
  const cv = useRef<HTMLCanvasElement>(null), chart = useRef<Chart | null>(null);
  const data = rows.filter((r) => r.label.trim() && r.value.trim() !== "" && Number.isFinite(+r.value));
  const round = type !== "Line", negative = round && data.some((r) => +r.value < 0), ok = data.length > 0 && !negative;
  const key = JSON.stringify(data);
  useEffect(() => {
    chart.current?.destroy(); chart.current = null; if (!cv.current || !ok) return;
    chart.current = new Chart(cv.current, {
      type: type === "Line" ? "line" : type === "Pie" ? "pie" : "doughnut",
      data: { labels: data.map((r) => r.label), datasets: [{ label: ds || "Values", data: data.map((r) => +r.value), borderColor: round ? "#ffffff" : line, backgroundColor: round ? data.map((r) => r.color) : line + "33", fill: !round, tension: 0.3, pointBackgroundColor: line, borderWidth: round ? 2 : 3 }] },
      options: { responsive: true, devicePixelRatio: 2, plugins: { title: { display: !!title, text: title, font: { size: 18 } }, legend: { display: round } } }, plugins: [whiteBg],
    });
    return () => { chart.current?.destroy(); chart.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, title, ds, line, key, ok]);
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex gap-2" role="radiogroup" aria-label="Chart type">{["Line", "Pie", "Doughnut"].map((t) => <button key={t} role="radio" aria-checked={type === t} className={`btn ${type === t ? "btn-primary" : ""}`} onClick={() => setType(t)}>{t}</button>)}</div>
        <input className="field" aria-label="Chart title" placeholder="Chart title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="flex gap-2"><input className="field" aria-label="Series name" placeholder="Series name" value={ds} onChange={(e) => setDs(e.target.value)} />
          {!round && <label className="flex items-center gap-1 text-sm">Color<input type="color" value={line} onChange={(e) => setLine(e.target.value)} className="h-9 w-10" /></label>}</div>
        <div className="space-y-2">{rows.map((r, i) => (
          <div key={i} className="flex gap-2">
            <input className="field" aria-label={`Label ${i + 1}`} placeholder="Label" value={r.label} onChange={(e) => set(i, "label", e.target.value)} />
            <input className="field w-24" aria-label={`Value ${i + 1}`} inputMode="decimal" placeholder="Value" value={r.value} onChange={(e) => set(i, "value", e.target.value)} />
            {round && <input type="color" aria-label={`Color ${i + 1}`} value={r.color} onChange={(e) => set(i, "color", e.target.value)} className="h-10 w-10 shrink-0" />}
            <button className="btn" aria-label={`Remove row ${i + 1}`} onClick={() => setRows((x) => x.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button>
          </div>))}</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={rows.length >= 20} onClick={() => setRows((r) => [...r, { label: "", value: "", color: PAL[r.length % PAL.length] }])}><Plus className="h-4 w-4" />Add row</button>
          <button className="btn" onClick={() => setRows(sample())}><FileText className="h-4 w-4" />Load sample</button>
          <button className="btn" onClick={() => setRows([{ label: "", value: "", color: PAL[0] }])}><Eraser className="h-4 w-4" />Clear</button>
        </div>
      </div>
      <div>
        {negative && <p role="alert" className="mb-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">Pie and doughnut charts need values of zero or more.</p>}
        {!data.length && <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">Add at least one row with a label and a number.</p>}
        <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800"><canvas ref={cv} aria-label={`${type} chart: ${title}`} /></div>
        <button className="btn btn-primary mt-3" disabled={!ok} onClick={async () => cv.current && saveBlob(await canvasBlob(cv.current, "image/png"), "chart.png")}><Download className="h-4 w-4" />Download PNG</button>
      </div>
    </div>
  );
}
