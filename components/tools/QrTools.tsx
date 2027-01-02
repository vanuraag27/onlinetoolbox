"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { Camera, Copy, Download, ExternalLink, Square } from "lucide-react";
import FileDrop from "../FileDrop";
import { useApp } from "../Providers";
import { buildPayload, contrast, QR_FIELDS, QrType } from "@/lib/qr";
import { drawImage, loadImage, saveBlob } from "@/lib/image";

const TYPES = Object.keys(QR_FIELDS) as QrType[];
const defaults = () => Object.fromEntries(TYPES.map((t) => [t, Object.fromEntries(QR_FIELDS[t].map((f) => [f.key, f.def]))])) as Record<QrType, Record<string, string>>;

export function QrGenerator() {
  const [type, setType] = useState<QrType>("URL"), [vals, setVals] = useState(defaults), [fg, setFg] = useState("#111827"), [bg, setBg] = useState("#ffffff"), [ec, setEc] = useState<"L" | "M" | "Q" | "H">("M"), [size, setSize] = useState("1024"), [preview, setPreview] = useState(""), [genErr, setGenErr] = useState("");
  const { payload, error } = useMemo(() => { try { return { payload: buildPayload(type, vals[type]), error: "" }; } catch (e) { return { payload: "", error: (e as Error).message }; } }, [type, vals]);
  const opts = { errorCorrectionLevel: ec, margin: 2, color: { dark: fg, light: bg } };
  useEffect(() => {
    if (!payload) { setPreview(""); return; } let dead = false;
    QRCode.toDataURL(payload, { ...opts, width: 320 }).then((u) => { if (!dead) { setPreview(u); setGenErr(""); } }).catch(() => { if (!dead) { setPreview(""); setGenErr("There is too much data for a QR code. Shorten the text or lower the error correction."); } });
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, fg, bg, ec]);
  const set = (k: string, v: string) => setVals((p) => ({ ...p, [type]: { ...p[type], [k]: v } }));
  const png = async () => { const u = await QRCode.toDataURL(payload, { ...opts, width: Math.min(4000, Math.max(128, +size || 1024)) }); saveBlob(await (await fetch(u)).blob(), "qr-code.png"); };
  const svg = async () => saveBlob(new Blob([await QRCode.toString(payload, { ...opts, type: "svg" })], { type: "image/svg+xml" }), "qr-code.svg");
  const lowContrast = contrast(fg, bg) < 3, inverted = contrast(fg, "#000000") > contrast(bg, "#000000");
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="QR code type">{TYPES.map((t) => <button key={t} role="radio" aria-checked={type === t} className={`btn ${type === t ? "btn-primary" : ""}`} onClick={() => setType(t)}>{t}</button>)}</div>
        {QR_FIELDS[type].map((f) => <div key={f.key}>{f.kind === "check" ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={vals[type][f.key] === "1"} onChange={(e) => set(f.key, e.target.checked ? "1" : "0")} />{f.label}</label> : <>
          <label htmlFor={`q-${f.key}`} className="mb-1 block text-sm font-medium">{f.label}</label>
          {f.kind === "area" ? <textarea id={`q-${f.key}`} className="field h-24" value={vals[type][f.key]} onChange={(e) => set(f.key, e.target.value)} />
            : f.kind === "select" ? <select id={`q-${f.key}`} className="field" value={vals[type][f.key]} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
            : <input id={`q-${f.key}`} className="field" placeholder={f.ph} value={vals[type][f.key]} onChange={(e) => set(f.key, e.target.value)} />}</>}</div>)}
        <div className="flex flex-wrap items-center gap-4"><label className="flex items-center gap-2 text-sm">Code<input type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></label><label className="flex items-center gap-2 text-sm">Background<input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></label></div>
        <div className="grid grid-cols-2 gap-2"><label className="text-sm">Error correction<select className="field mt-1" value={ec} onChange={(e) => setEc(e.target.value as typeof ec)}><option value="L">Low (7%)</option><option value="M">Medium (15%)</option><option value="Q">Quartile (25%)</option><option value="H">High (30%)</option></select></label>
          <label className="text-sm">PNG size (px)<select className="field mt-1" value={size} onChange={(e) => setSize(e.target.value)}>{["512", "1024", "2048", "4000"].map((s) => <option key={s}>{s}</option>)}</select></label></div>
      </div>
      <div className="space-y-3">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}{genErr && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{genErr}</p>}
        {(lowContrast || inverted) && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">{lowContrast ? "The colors are too similar, so many scanners will not read this code." : "A light code on a dark background is not read by some scanners. A dark code on a light background is safest."}</p>}
        {preview && <img src={preview} alt="QR code preview" width={320} height={320} className="rounded-lg border border-zinc-200 dark:border-zinc-800" />}
        <div className="flex flex-wrap gap-2"><button className="btn btn-primary" disabled={!preview} onClick={png}><Download className="h-4 w-4" />PNG</button><button className="btn btn-primary" disabled={!preview} onClick={svg}><Download className="h-4 w-4" />SVG</button></div>
        {payload && <p className="break-all text-sm text-zinc-600 dark:text-zinc-400">Encodes: {payload.length > 200 ? payload.slice(0, 200) + "…" : payload}</p>}
      </div>
    </div>
  );
}

export function QrDecoder() {
  const [res, setRes] = useState(""), [err, setErr] = useState(""), [cam, setCam] = useState(false); const { toast } = useApp();
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), raf = useRef(0);
  const stopCam = () => { cancelAnimationFrame(raf.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false); };
  useEffect(() => stopCam, []);
  const scan = (d: ImageData) => jsQR(d.data, d.width, d.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
  const fromFile = async (f: File[]) => {
    setErr(""); setRes(""); stopCam();
    try { const img = await loadImage(f[0]), k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = drawImage(img, Math.round(img.naturalWidth * k), Math.round(img.naturalHeight * k), "#ffffff"), found = scan(c.getContext("2d")!.getImageData(0, 0, c.width, c.height)); found ? setRes(found) : setErr("No QR code was found in that image. Use a sharp, well-lit picture where the whole code is visible."); }
    catch (e) { setErr((e as Error).message); }
  };
  const startCam = async () => {
    setErr(""); setRes("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } }); stream.current = s; setCam(true);
      const v = video.current!; v.srcObject = s; await v.play(); const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!; let last = 0;
      const loop = (t: number) => {
        if (t - last > 100 && v.videoWidth) { last = t; const k = Math.min(1, 640 / v.videoWidth); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); g.drawImage(v, 0, 0, c.width, c.height); const f = scan(g.getImageData(0, 0, c.width, c.height)); if (f) { setRes(f); stopCam(); return; } }
        raf.current = requestAnimationFrame(loop);
      }; raf.current = requestAnimationFrame(loop);
    } catch (e) { stopCam(); setErr((e as DOMException).name === "NotAllowedError" ? "Camera access was blocked. Allow the camera in your browser's site settings, or upload an image instead." : "Could not start the camera. Upload an image instead."); }
  };
  const isLink = /^https?:\/\//i.test(res);
  return (
    <div className="space-y-4">
      <FileDrop onFiles={fromFile} />
      <div className="flex gap-2">{cam ? <button className="btn" onClick={stopCam}><Square className="h-4 w-4" />Stop camera</button> : <button className="btn btn-primary" onClick={startCam}><Camera className="h-4 w-4" />Scan with camera</button>}</div>
      <video ref={video} muted playsInline aria-label="Camera view" className={`max-h-80 rounded-lg bg-black ${cam ? "" : "hidden"}`} />
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{err}</p>}
      {res && <div className="space-y-3"><label htmlFor="qres" className="text-sm font-medium">Decoded content</label><textarea id="qres" readOnly className="field h-28" value={res} />
        <div className="flex flex-wrap gap-2"><button className="btn" onClick={async () => { await navigator.clipboard.writeText(res).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
          {isLink && <a className="btn btn-primary" href={res} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Open link</a>}</div>
        {isLink && <p className="text-sm text-amber-700 dark:text-amber-300">Check the address before you open it. QR codes can lead to fake or harmful sites.</p>}</div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Decoding happens in your browser. Images and camera frames are not uploaded.</p>
    </div>
  );
}
