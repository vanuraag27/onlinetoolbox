"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Mic, Monitor, Pause, Play, RotateCcw, Square } from "lucide-react";
import { fmtHMS } from "@/lib/util";
import { saveBlob } from "@/lib/image";

const pick = (list: string[]) => (typeof MediaRecorder === "undefined" ? "" : list.find((m) => MediaRecorder.isTypeSupported(m)) ?? "");
const extOf = (t: string) => (t.includes("mp4") ? "mp4" : t.includes("ogg") ? "ogg" : "webm");
const Err = ({ m }: { m: string }) => (m ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{m}</p> : null);
type St = "idle" | "recording" | "paused" | "done";

export function useRecorder(kind: "video" | "audio") {
  const [state, setState] = useState<St>("idle"), [secs, setSecs] = useState(0), [out, setOut] = useState<{ url: string; blob: Blob } | null>(null), [err, setErr] = useState("");
  const rec = useRef<MediaRecorder | null>(null), chunks = useRef<Blob[]>([]), media = useRef<MediaStream[]>([]), ctx = useRef<AudioContext | null>(null), tm = useRef<ReturnType<typeof setInterval> | null>(null), st = useRef<St>("idle");
  const set = (s: St) => { st.current = s; setState(s); };
  const cleanup = useCallback(() => { if (tm.current) clearInterval(tm.current); media.current.forEach((s) => s.getTracks().forEach((t) => t.stop())); media.current = []; ctx.current?.close().catch(() => {}); ctx.current = null; }, []);
  useEffect(() => () => { cleanup(); if (rec.current && rec.current.state !== "inactive") { rec.current.onstop = null; rec.current.stop(); } }, [cleanup]);
  const begin = (stream: MediaStream, extra: MediaStream[]) => {
    media.current = [stream, ...extra]; chunks.current = [];
    const mime = kind === "video" ? pick(["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]) : pick(["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"]);
    const r = new MediaRecorder(stream, mime ? { mimeType: mime, ...(kind === "video" ? { videoBitsPerSecond: 5_000_000 } : {}) } : undefined); rec.current = r;
    r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    r.onstop = () => { const b = new Blob(chunks.current, { type: r.mimeType || mime }); cleanup(); setOut({ url: URL.createObjectURL(b), blob: b }); set("done"); };
    r.start(1000); setSecs(0); set("recording"); tm.current = setInterval(() => st.current === "recording" && setSecs((x) => x + 1), 1000);
    return r;
  };
  const stop = () => { if (rec.current && rec.current.state !== "inactive") rec.current.stop(); };
  const pause = () => { rec.current?.pause(); set("paused"); }, resume = () => { rec.current?.resume(); set("recording"); };
  const again = () => { if (out) URL.revokeObjectURL(out.url); setOut(null); setSecs(0); set("idle"); };
  return { state, secs, out, err, setErr, begin, stop, pause, resume, again, ctx, media };
}
const Controls = ({ r, start, label, icon }: { r: ReturnType<typeof useRecorder>; start: () => void; label: string; icon: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2">
    {r.state === "idle" && <button className="btn btn-primary" onClick={start}>{icon}{label}</button>}
    {(r.state === "recording" || r.state === "paused") && <>
      {r.state === "recording" ? <button className="btn" onClick={r.pause}><Pause className="h-4 w-4" />Pause</button> : <button className="btn" onClick={r.resume}><Play className="h-4 w-4" />Resume</button>}
      <button className="btn btn-primary" onClick={r.stop}><Square className="h-4 w-4" />Stop</button>
      <span role="timer" className="font-mono text-lg tabular-nums">{r.state === "paused" ? "⏸ " : "● "}{fmtHMS(r.secs)}</span></>}
    {r.state === "done" && <button className="btn" onClick={r.again}><RotateCcw className="h-4 w-4" />Record again</button>}
  </div>
);

export function ScreenRecorder() {
  const r = useRecorder("video"), [mic, setMic] = useState(true), [sys, setSys] = useState(true), [note, setNote] = useState(""), [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => setOk(!!navigator.mediaDevices?.getDisplayMedia && typeof MediaRecorder !== "undefined"), []);
  const start = async () => {
    r.setErr(""); setNote("");
    try {
      const d = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: sys }), extra: MediaStream[] = []; let micS: MediaStream | null = null;
      if (mic) { try { micS = await navigator.mediaDevices.getUserMedia({ audio: true }); extra.push(micS); } catch { setNote("The microphone was not available, so only the screen is being recorded."); } }
      const sources = [d.getAudioTracks().length ? d : null, micS].filter(Boolean) as MediaStream[], tracks = [...d.getVideoTracks()];
      if (sources.length === 2) { const c = new AudioContext(); r.ctx.current = c; const dest = c.createMediaStreamDestination(); sources.forEach((s) => c.createMediaStreamSource(s).connect(dest)); tracks.push(...dest.stream.getAudioTracks()); }
      else if (sources.length === 1) tracks.push(...sources[0].getAudioTracks());
      if (sys && !d.getAudioTracks().length) setNote((n) => n || "No system or tab audio was shared. In Chrome, tick “Share audio” in the picker.");
      const rr = r.begin(new MediaStream(tracks), [d, ...extra]); d.getVideoTracks()[0].onended = () => rr.state !== "inactive" && rr.stop();
    } catch (e) { const n = (e as DOMException).name; r.setErr(n === "NotAllowedError" ? "Screen sharing was cancelled or blocked." : "Could not start the recording. Your browser may not support it."); }
  };
  if (ok === false) return <Err m="This browser cannot record the screen. Use Chrome, Edge, Firefox or Safari on a computer. Phones and tablets do not support it." />;
  return (
    <div className="space-y-4">
      {r.state === "idle" && <div className="flex flex-wrap gap-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sys} onChange={(e) => setSys(e.target.checked)} />Record tab or system audio</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={mic} onChange={(e) => setMic(e.target.checked)} />Record microphone</label></div>}
      <Controls r={r} start={start} label="Start recording" icon={<Monitor className="h-4 w-4" />} /><Err m={r.err} />{note && <p className="text-sm text-amber-700 dark:text-amber-300">{note}</p>}
      {r.out && <div className="space-y-3"><video src={r.out.url} controls className="max-h-[60vh] w-full rounded-lg bg-black" />
        <button className="btn btn-primary" onClick={() => saveBlob(r.out!.blob, `screen-recording.${extOf(r.out!.blob.type)}`)}><Download className="h-4 w-4" />Download .{extOf(r.out.blob.type)} ({(r.out.blob.size / 1048576).toFixed(1)} MB)</button></div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Recording happens in your browser and nothing is uploaded. Your browser asks which screen, window or tab to share. System audio is only offered by Chrome and Edge, and not on macOS. Chrome saves WebM files, which play in browsers and VLC but may not seek smoothly in some editors.</p>
    </div>
  );
}

export function AudioRecorder() {
  const r = useRecorder("audio"), cv = useRef<HTMLCanvasElement>(null), raf = useRef(0), [vol, setVol] = useState(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const start = async () => {
    r.setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }), c = new AudioContext(), an = c.createAnalyser(); an.fftSize = 1024; c.createMediaStreamSource(s).connect(an); r.ctx.current = c;
      r.begin(s, []); const d = new Float32Array(an.fftSize);
      const draw = () => {
        an.getFloatTimeDomainData(d); setVol(Math.min(1, Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length) * 4));
        const cvs = cv.current; if (cvs) { const g = cvs.getContext("2d")!; g.clearRect(0, 0, cvs.width, cvs.height); g.lineWidth = 2; g.strokeStyle = "#6366f1"; g.beginPath(); d.forEach((v, i) => { const x = (i / d.length) * cvs.width, y = cvs.height / 2 + v * cvs.height * 0.45; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
        raf.current = requestAnimationFrame(draw);
      }; draw();
    } catch (e) { const n = (e as DOMException).name; r.setErr(n === "NotAllowedError" ? "Microphone access was blocked. Allow the microphone in your browser's site settings and try again." : n === "NotFoundError" ? "No microphone was found." : "Could not start the microphone."); }
  };
  useEffect(() => { if (r.state === "done" || r.state === "idle") { cancelAnimationFrame(raf.current); setVol(0); } }, [r.state]);
  if (typeof window !== "undefined" && typeof MediaRecorder === "undefined") return <Err m="This browser cannot record audio. Try a current version of Chrome, Edge, Firefox or Safari." />;
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Controls r={r} start={start} label="Start recording" icon={<Mic className="h-4 w-4" />} /><Err m={r.err} />
      {(r.state === "recording" || r.state === "paused") && <><canvas ref={cv} width={600} height={120} aria-label="Live waveform" className="h-28 w-full rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        <div className="h-2 rounded bg-zinc-200 dark:bg-zinc-800" role="meter" aria-label="Volume" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(vol * 100)}><div className="h-2 rounded bg-emerald-500" style={{ width: `${vol * 100}%` }} /></div></>}
      {r.out && <div className="space-y-3"><audio src={r.out.url} controls className="w-full" /><button className="btn btn-primary" onClick={() => saveBlob(r.out!.blob, `recording.${extOf(r.out!.blob.type)}`)}><Download className="h-4 w-4" />Download .{extOf(r.out.blob.type)} ({(r.out.blob.size / 1024).toFixed(0)} KB)</button></div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Your recording stays in this browser tab until you download it. If you reload the page it is lost.</p>
    </div>
  );
}
