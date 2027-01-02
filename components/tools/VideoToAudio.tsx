"use client";
import { useEffect, useRef, useState } from "react";
import { Download, FileAudio } from "lucide-react";
import { encodeWav } from "@/lib/wav";
import { baseName, fmtBytes, saveBlob } from "@/lib/image";
import { fmtHMS } from "@/lib/util";

export default function VideoToAudio() {
  const [file, setFile] = useState<File | null>(null), [mono, setMono] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [over, setOver] = useState(false);
  const [res, setRes] = useState<{ url: string; blob: Blob; secs: number; rate: number; ch: number } | null>(null), ref = useRef<HTMLInputElement>(null), buf = useRef<AudioBuffer | null>(null);
  useEffect(() => () => { if (res) URL.revokeObjectURL(res.url); }, [res]);
  const build = (b: AudioBuffer, m: boolean) => { const chans = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)), blob = new Blob([encodeWav(chans, b.sampleRate, m) as BlobPart], { type: "audio/wav" }); setRes({ url: URL.createObjectURL(blob), blob, secs: b.duration, rate: b.sampleRate, ch: m ? 1 : Math.min(2, b.numberOfChannels) }); };
  const pick = async (f: File | undefined) => {
    if (!f) return; setErr(""); setRes(null); buf.current = null;
    if (!/^(video|audio)\//.test(f.type) && !/\.(mp4|m4v|mov|webm|mkv|mp3|m4a|wav|ogg)$/i.test(f.name)) { setErr("Please choose a video or audio file, such as MP4, WebM or MOV."); return; }
    const max = (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 100 : 300) * 1048576;
    if (f.size > max) { setErr(`That file is ${fmtBytes(f.size)}. Decoding needs several times a file's size in memory, so the limit on this device is ${max / 1048576} MB.`); return; }
    setFile(f); setBusy(true);
    try { const ctx = new AudioContext(), b = await ctx.decodeAudioData(await f.arrayBuffer()); ctx.close(); buf.current = b; build(b, mono); }
    catch { setErr("This browser could not read the audio in that file. It may have no audio track or use an unsupported format. MP4, WebM and MOV usually work."); }
    setBusy(false);
  };
  const toggleMono = (m: boolean) => { setMono(m); if (buf.current) build(buf.current, m); };
  return (
    <div className="space-y-4">
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
        className={`rounded-xl border-2 border-dashed p-8 text-center ${over ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950" : "border-zinc-300 dark:border-zinc-700"}`}>
        <FileAudio className="mx-auto h-8 w-8 text-zinc-400" aria-hidden /><p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Drag and drop a video here. The file stays on your device.</p>
        <button className="btn btn-primary mt-3" onClick={() => ref.current?.click()}>Choose a video</button>
        <input ref={ref} type="file" accept="video/*,audio/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mono} onChange={(e) => toggleMono(e.target.checked)} />Mono (half the file size)</label>
      {busy && <p role="status">Extracting audio from {file?.name}…</p>}
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{err}</p>}
      {res && file && <div className="space-y-3"><audio src={res.url} controls className="w-full" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{fmtHMS(res.secs)} long, {res.rate / 1000} kHz, {res.ch === 1 ? "mono" : "stereo"}, {fmtBytes(res.blob.size)}.</p>
        <button className="btn btn-primary" onClick={() => saveBlob(res.blob, `${baseName(file.name)}.wav`)}><Download className="h-4 w-4" />Download .wav</button></div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">The output is uncompressed WAV, which is large (about 10 MB per minute in stereo) but lossless. Conversion happens in your browser, so no upload is needed. MP3 output is not included.</p>
    </div>
  );
}
