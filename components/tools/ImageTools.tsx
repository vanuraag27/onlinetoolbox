"use client";
import { useEffect, useState } from "react";
import { Copy, Download } from "lucide-react";
import FileDrop from "../FileDrop";
import { useApp } from "../Providers";
import { baseName, canvasBlob, drawImage, EXT, fmtBytes, loadImage, saveBlob, TYPES, youtubeId } from "@/lib/image";

const Err = ({ m }: { m: string }) => (m ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{m}</p> : null);
const Note = ({ m }: { m: string }) => (m ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">{m}</p> : null);
const Seg = ({ value, set, options, label }: { value: string; set: (s: string) => void; options: string[]; label: string }) => (
  <div className="flex gap-2" role="radiogroup" aria-label={label}>{options.map((o) => <button key={o} role="radio" aria-checked={value === o} className={`btn ${value === o ? "btn-primary" : ""}`} onClick={() => set(o)}>{o}</button>)}</div>
);
// Encode a canvas. JPEG gets a white background because it has no transparency.
async function encode(img: HTMLImageElement, w: number, h: number, fmt: string, q: number) {
  const type = TYPES[fmt], blob = await canvasBlob(drawImage(img, w, h, fmt === "JPEG" ? "#ffffff" : undefined), type, q);
  return { blob, note: blob.type !== type ? `Your browser cannot create ${fmt} files, so it saved a ${blob.type.replace("image/", "").toUpperCase()} instead.` : "" };
}

type Enc = Awaited<ReturnType<typeof encode>>;
// Finds the best quality that fits under the target. If even a very low quality is too big, it makes the picture smaller and tries again.
async function fitTarget(img: HTMLImageElement, fmt: string, bytes: number): Promise<Enc & { q: number; w: number; h: number; ok: boolean }> {
  let w = img.naturalWidth, h = img.naturalHeight, last: Enc | null = null;
  for (let round = 0; round < 10; round++) {
    let lo = 0.05, hi = 0.95, best: (Enc & { q: number }) | null = null;
    for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2, r = await encode(img, w, h, fmt, mid); last = r; if (r.blob.size <= bytes) { best = { ...r, q: mid }; lo = mid; } else hi = mid; }
    if (best) return { ...best, w, h, ok: true };
    w = Math.round(w * 0.8); h = Math.round(h * 0.8); if (Math.min(w, h) < 40) break;
  }
  return { ...(last as Enc), q: 0.05, w, h, ok: false };
}

export function Compressor() {
  const [file, setFile] = useState<File | null>(null), [img, setImg] = useState<HTMLImageElement | null>(null), [q, setQ] = useState(75), [fmt, setFmt] = useState("JPEG"), [target, setTarget] = useState(""), [info, setInfo] = useState(""), [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ blob: Blob; url: string; note: string } | null>(null), [err, setErr] = useState(""), [origUrl, setOrigUrl] = useState("");
  const pick = async (f: File[]) => { try { setErr(""); const i = await loadImage(f[0]); setFile(f[0]); setImg(i); setOrigUrl(i.src); } catch (e) { setErr((e as Error).message); } };
  useEffect(() => {
    if (!img) return; let dead = false;
    const kb = Math.round(Number(target)), goal = fmt !== "PNG" && kb >= 5 && kb <= 5000;
    const t = setTimeout(async () => {
      try {
        setBusy(true); setErr("");
        let r: Enc, msg = "";
        if (goal) { const f = await fitTarget(img, fmt, kb * 1000); r = f; const resized = f.w !== img.naturalWidth; msg = f.ok ? `Reached ${fmtBytes(f.blob.size)} at ${Math.round(f.q * 100)}% quality${resized ? `, and made the picture smaller: ${f.w} × ${f.h} px instead of ${img.naturalWidth} × ${img.naturalHeight} px` : ""}.` : `The target of ${kb} KB could not be reached, so this is the smallest result: ${fmtBytes(f.blob.size)}. Try a larger target.`; }
        else r = await encode(img, img.naturalWidth, img.naturalHeight, fmt, q / 100);
        if (!dead) { setInfo(msg); setRes((p) => { if (p) URL.revokeObjectURL(p.url); return { ...r, url: URL.createObjectURL(r.blob) }; }); }
      } catch (e) { if (!dead) setErr((e as Error).message); }
      if (!dead) setBusy(false);
    }, 150);
    return () => { dead = true; clearTimeout(t); };
  }, [img, q, fmt, target]);
  if (!file) return <div className="space-y-3"><FileDrop onFiles={pick} /><Err m={err} /></div>;
  const saved = res ? Math.round((1 - res.blob.size / file.size) * 100) : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Seg label="Output format" value={fmt} set={setFmt} options={["JPEG", "WebP", "PNG"]} />
        <label className="flex items-center gap-2 text-sm">Quality {q}%<input type="range" min={1} max={100} value={q} disabled={fmt === "PNG" || !!target.trim()} onChange={(e) => setQ(+e.target.value)} className="accent-indigo-600" /></label>
        <button className="btn" onClick={() => { setFile(null); setImg(null); setRes(null); }}>Choose another image</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm">Or make it smaller than<input className="field w-24" inputMode="numeric" placeholder="KB" aria-label="Target size in KB" value={target} onChange={(e) => setTarget(e.target.value.replace(/\D/g, ""))} disabled={fmt === "PNG"} />KB</label>
        {[20, 50, 100, 200].map((k) => <button key={k} className="btn" disabled={fmt === "PNG"} onClick={() => setTarget(String(k))}>{k} KB</button>)}
        {target && <button className="btn" onClick={() => setTarget("")}>Clear target</button>}
        {busy && <span role="status" className="text-sm text-zinc-600 dark:text-zinc-400">Working…</span>}
      </div>
      {info && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{info}</p>}
      {fmt === "PNG" && <Note m="PNG is lossless, so the quality slider has no effect. Use JPEG or WebP for smaller files." />}
      <Err m={err} />{res && <Note m={res.note} />}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <figure><img src={origUrl} alt="Original" className="max-h-72 rounded-lg border border-zinc-200 dark:border-zinc-800" /><figcaption className="mt-1 text-sm">Original: {fmtBytes(file.size)}</figcaption></figure>
        {res && <figure><img src={res.url} alt="Compressed" className="max-h-72 rounded-lg border border-zinc-200 dark:border-zinc-800" /><figcaption className="mt-1 text-sm">Compressed: {fmtBytes(res.blob.size)} ({saved >= 0 ? `${saved}% smaller` : `${-saved}% larger, try a lower quality`})</figcaption></figure>}
      </div>
      {res && <button className="btn btn-primary" onClick={() => saveBlob(res.blob, `${baseName(file.name)}-compressed.${EXT[res.blob.type] || "png"}`)}><Download className="h-4 w-4" />Download</button>}
    </div>
  );
}

export function Resizer() {
  const [img, setImg] = useState<HTMLImageElement | null>(null), [name, setName] = useState(""), [w, setW] = useState(""), [h, setH] = useState(""), [lock, setLock] = useState(true);
  const [scale, setScale] = useState(100), [fmt, setFmt] = useState("PNG"), [err, setErr] = useState(""), [note, setNote] = useState("");
  const pick = async (f: File[]) => { try { setErr(""); const i = await loadImage(f[0]); setImg(i); setName(f[0].name); setW(String(i.naturalWidth)); setH(String(i.naturalHeight)); setScale(100); } catch (e) { setErr((e as Error).message); } };
  if (!img) return <div className="space-y-3"><FileDrop onFiles={pick} /><Err m={err} /></div>;
  const ow = img.naturalWidth, oh = img.naturalHeight, ratio = ow / oh;
  const setWidth = (v: string) => { setW(v); if (lock && +v > 0) setH(String(Math.round(+v / ratio))); };
  const setHeight = (v: string) => { setH(v); if (lock && +v > 0) setW(String(Math.round(+v * ratio))); };
  const setPct = (p: number) => { setScale(p); setW(String(Math.round((ow * p) / 100))); setH(String(Math.round((oh * p) / 100))); };
  const nw = Math.round(+w), nh = Math.round(+h), valid = nw >= 1 && nh >= 1 && nw <= 10000 && nh <= 10000 && nw * nh <= 50e6;
  const go = async () => { try { setErr(""); const r = await encode(img, nw, nh, fmt, 0.92); setNote(r.note); saveBlob(r.blob, `${baseName(name)}-${nw}x${nh}.${EXT[r.blob.type] || "png"}`); } catch (e) { setErr((e as Error).message); } };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 max-w-xl gap-3 sm:grid-cols-2">
        <label className="text-sm">Width (px)<input className="field mt-1" inputMode="numeric" value={w} onChange={(e) => setWidth(e.target.value)} /></label>
        <label className="text-sm">Height (px)<input className="field mt-1" inputMode="numeric" value={h} onChange={(e) => setHeight(e.target.value)} /></label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />Keep aspect ratio</label>
      <label className="block max-w-xl text-sm">Scale {scale}%<input type="range" min={25} max={400} step={5} value={scale} onChange={(e) => setPct(+e.target.value)} className="w-full accent-indigo-600" /></label>
      <Seg label="Output format" value={fmt} set={setFmt} options={["PNG", "JPEG", "WebP"]} />
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Original: {ow} × {oh} px. New size: {valid ? `${nw} × ${nh} px` : "enter a size from 1 to 10,000 px per side"}. Enlarging makes the picture bigger but cannot add detail.</p>
      <Err m={err} /><Note m={note} />
      <div className="flex gap-2"><button className="btn btn-primary" disabled={!valid} onClick={go}><Download className="h-4 w-4" />Resize and download</button><button className="btn" onClick={() => setImg(null)}>Choose another image</button></div>
      <img src={img.src} alt="Preview" className="max-h-64 rounded-lg border border-zinc-200 dark:border-zinc-800" />
    </div>
  );
}

type Out = { id: number; from: string; blob: Blob; url: string; name: string; note: string; orig: number };
export function FormatConverter() {
  const [files, setFiles] = useState<File[]>([]), [fmt, setFmt] = useState("PNG"), [q, setQ] = useState(90), [out, setOut] = useState<Out[]>([]), [err, setErr] = useState("");
  useEffect(() => {
    if (!files.length) return; let dead = false;
    (async () => {
      const res: Out[] = [], bad: string[] = [];
      for (const [i, f] of files.entries()) {
        try { const img = await loadImage(f), r = await encode(img, img.naturalWidth, img.naturalHeight, fmt, q / 100); res.push({ id: i, from: f.name, blob: r.blob, url: URL.createObjectURL(r.blob), name: `${baseName(f.name)}.${EXT[r.blob.type] || "png"}`, note: r.note, orig: f.size }); }
        catch (e) { bad.push((e as Error).message); }
      }
      if (dead) { res.forEach((r) => URL.revokeObjectURL(r.url)); return; }
      setErr(bad.join(" ")); setOut((p) => { p.forEach((r) => URL.revokeObjectURL(r.url)); return res; });
    })();
    return () => { dead = true; };
  }, [files, fmt, q]);
  return (
    <div className="space-y-4">
      <FileDrop multiple onFiles={setFiles} />
      <div className="flex flex-wrap items-center gap-4">
        <Seg label="Convert to" value={fmt} set={setFmt} options={["PNG", "JPEG", "WebP"]} />
        {fmt !== "PNG" && <label className="flex items-center gap-2 text-sm">Quality {q}%<input type="range" min={10} max={100} value={q} onChange={(e) => setQ(+e.target.value)} className="accent-indigo-600" /></label>}
      </div>
      <Err m={err} />
      {out.length > 0 && <>
        <ul className="space-y-2">{out.map((o) => (
          <li key={o.id} className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <img src={o.url} alt="" className="h-14 w-14 rounded object-cover" />
            <div className="min-w-0 flex-1 text-sm"><p className="truncate font-medium">{o.from} → {o.name}</p><p className="text-zinc-600 dark:text-zinc-400">{fmtBytes(o.orig)} → {fmtBytes(o.blob.size)}</p>{o.note && <p className="text-amber-700 dark:text-amber-300">{o.note}</p>}</div>
            <button className="btn" onClick={() => saveBlob(o.blob, o.name)}><Download className="h-4 w-4" />Download</button>
          </li>))}</ul>
        {out.length > 1 && <button className="btn btn-primary" onClick={() => out.forEach((o, i) => setTimeout(() => saveBlob(o.blob, o.name), i * 300))}><Download className="h-4 w-4" />Download all</button>}
      </>}
    </div>
  );
}

const SIZES: [string, string, string][] = [["maxresdefault", "MaxRes", "1280 × 720"], ["sddefault", "SD", "640 × 480"], ["hqdefault", "HQ", "480 × 360"], ["mqdefault", "MQ", "320 × 180"]];
export function YouTubeThumbs() {
  const [url, setUrl] = useState(""), [missing, setMissing] = useState<string[]>([]); const { toast } = useApp();
  const id = youtubeId(url), src = (k: string) => `https://img.youtube.com/vi/${id}/${k}.jpg`;
  useEffect(() => setMissing([]), [id]);
  const save = async (k: string) => { try { const b = await (await fetch(src(k))).blob(); saveBlob(b, `${id}-${k}.jpg`); } catch { window.open(src(k), "_blank"); toast("Opened in a new tab. Right-click the image to save it."); } };
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="field" aria-label="YouTube link" placeholder="Paste a YouTube link (watch, youtu.be or shorts)" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="btn" onClick={() => setUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")}>Load sample</button><button className="btn" onClick={() => setUrl("")}>Clear</button></div>
      {url.trim() && !id && <Err m="That does not look like a YouTube video link. Paste the full address of a video." />}
      {id && <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{SIZES.filter(([k]) => !missing.includes(k)).map(([k, n, px]) => (
        <figure key={k} className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <img src={src(k)} alt={`${n} thumbnail`} className="w-full rounded" onError={() => setMissing((m) => [...m, k])} />
          <figcaption className="mt-2 flex items-center justify-between gap-2 text-sm"><span>{n} ({px})</span>
            <span className="flex gap-2"><button className="btn" aria-label={`Copy ${n} link`} onClick={async () => { await navigator.clipboard.writeText(src(k)).catch(() => {}); toast("Link copied"); }}><Copy className="h-4 w-4" /></button>
              <button className="btn" onClick={() => save(k)}><Download className="h-4 w-4" />Download</button></span></figcaption>
        </figure>))}</div>}
      {id && missing.includes("maxresdefault") && <p className="text-sm text-zinc-600 dark:text-zinc-400">This video has no MaxRes thumbnail, so only the smaller sizes are shown.</p>}
    </div>
  );
}
