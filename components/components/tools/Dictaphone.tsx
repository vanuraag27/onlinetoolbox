"use client";
import { useEffect, useRef, useState } from "react";
import { Bookmark, Download, Mic, Pause, Pencil, Play, Square, Trash2 } from "lucide-react";
import { useRecorder } from "./Recorders";
import { deleteRec, listRecs, Mark, Rec, saveRec } from "@/lib/idb";
import { baseName, fmtBytes, saveBlob } from "@/lib/image";
import { fmtClock } from "@/lib/util";

const EXT = (m: string) => (m.includes("mp4") ? "mp4" : m.includes("ogg") ? "ogg" : "webm");
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function Item({ rec, onSave, onDelete }: { rec: Rec; onSave: (r: Rec) => void; onDelete: (r: Rec) => void }) {
  const [url, setUrl] = useState(""), [rate, setRate] = useState(1), [edit, setEdit] = useState(false), [name, setName] = useState(rec.name), audio = useRef<HTMLAudioElement>(null);
  useEffect(() => { const u = URL.createObjectURL(rec.blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [rec.blob]);
  useEffect(() => { if (audio.current) audio.current.playbackRate = rate; }, [rate, url]);
  const fix = () => { const a = audio.current; if (a && a.duration === Infinity) { a.currentTime = 1e101; a.ontimeupdate = () => { a.ontimeupdate = null; a.currentTime = 0; }; } }; // lets browsers seek in recordings that lack a length
  const seek = (t: number) => { const a = audio.current; if (a) { a.currentTime = t; a.play().catch(() => {}); } };
  const addMark = () => { const a = audio.current; if (a) onSave({ ...rec, marks: [...rec.marks, { t: a.currentTime, label: `Bookmark ${rec.marks.length + 1}` }].sort((x, y) => x.t - y.t) }); };
  const commit = () => { setEdit(false); const n = name.trim() || rec.name; setName(n); if (n !== rec.name) onSave({ ...rec, name: n }); };
  return (
    <li className="space-y-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {edit ? <input autoFocus className="field max-w-sm" aria-label="Recording name" value={name} onChange={(e) => setName(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} />
          : <h3 className="font-medium">{rec.name}</h3>}
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{fmtClock(rec.duration)} · {fmtBytes(rec.blob.size)}</p>
      </div>
      {url && <audio ref={audio} src={url} controls preload="metadata" className="w-full" onLoadedMetadata={fix} />}
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1 text-sm">Speed<select className="field w-24" value={rate} onChange={(e) => setRate(+e.target.value)}>{SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}</select></label>
        <button className="btn" onClick={addMark}><Bookmark className="h-4 w-4" />Bookmark here</button>
        <button className="btn" onClick={() => setEdit(true)}><Pencil className="h-4 w-4" />Rename</button>
        <button className="btn" onClick={() => saveBlob(rec.blob, `${baseName(rec.name).replace(/[\\/:*?"<>|]+/g, "-")}.${EXT(rec.mime)}`)}><Download className="h-4 w-4" />Download</button>
        <button className="btn" onClick={() => window.confirm(`Delete “${rec.name}”? This cannot be undone.`) && onDelete(rec)}><Trash2 className="h-4 w-4" />Delete</button>
      </div>
      {rec.marks.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Bookmarks">{rec.marks.map((m, i) => <li key={i}><button className="btn" onClick={() => seek(m.t)}>{fmtClock(m.t)} · {m.label}</button></li>)}</ul>}
    </li>
  );
}

export default function Dictaphone() {
  const r = useRecorder("audio"), [recs, setRecs] = useState<Rec[]>([]), [loaded, setLoaded] = useState(false), [stored, setStored] = useState(true), [marks, setMarks] = useState<Mark[]>([]), [vol, setVol] = useState(0), [usage, setUsage] = useState("");
  const saved = useRef(""), raf = useRef(0);
  const refresh = () => { navigator.storage?.estimate?.().then((e) => e.usage != null && e.quota ? setUsage(`${fmtBytes(e.usage)} used of ${fmtBytes(e.quota)} available to this site`) : null).catch(() => {}); };
  useEffect(() => { listRecs().then((a) => setRecs(a.sort((x, y) => y.created - x.created))).catch(() => setStored(false)).finally(() => { setLoaded(true); refresh(); }); return () => cancelAnimationFrame(raf.current); }, []);
  useEffect(() => { if (r.state === "idle" || r.state === "done") { cancelAnimationFrame(raf.current); setVol(0); } }, [r.state]);
  useEffect(() => { // when a recording ends, keep it in the list and in the browser's storage
    if (r.state !== "done" || !r.out || saved.current === r.out.url) return; saved.current = r.out.url;
    const rec: Rec = { id: crypto.randomUUID(), name: `Recording ${new Date().toLocaleString()}`, blob: r.out.blob, mime: r.out.blob.type, duration: r.secs, created: Date.now(), marks };
    setRecs((x) => [rec, ...x]); setMarks([]);
    saveRec(rec).then(() => { navigator.storage?.persist?.(); refresh(); }).catch(() => setStored(false)); r.again();
  }, [r.state, r.out]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = async () => {
    r.setErr(""); setMarks([]);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }), c = new AudioContext(), an = c.createAnalyser(); an.fftSize = 1024; c.createMediaStreamSource(s).connect(an); r.ctx.current = c; r.begin(s, []);
      const d = new Float32Array(an.fftSize), loop = () => { an.getFloatTimeDomainData(d); setVol(Math.min(1, Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length) * 4)); raf.current = requestAnimationFrame(loop); }; loop();
    } catch (e) { const n = (e as DOMException).name; r.setErr(n === "NotAllowedError" ? "Microphone access was blocked. Allow the microphone in your browser's site settings and try again." : n === "NotFoundError" ? "No microphone was found." : "Could not start the microphone."); }
  };
  const update = (rec: Rec) => { setRecs((x) => x.map((y) => (y.id === rec.id ? rec : y))); saveRec(rec).catch(() => setStored(false)); };
  const remove = (rec: Rec) => { setRecs((x) => x.filter((y) => y.id !== rec.id)); deleteRec(rec.id).then(refresh).catch(() => {}); };
  if (typeof window !== "undefined" && typeof MediaRecorder === "undefined") return <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">This browser cannot record audio. Try a current version of Chrome, Edge, Firefox or Safari.</p>;
  const live = r.state === "recording" || r.state === "paused";
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          {!live ? <button className="btn btn-primary" onClick={start}><Mic className="h-4 w-4" />Start recording</button> : <>
            {r.state === "recording" ? <button className="btn" onClick={r.pause}><Pause className="h-4 w-4" />Pause</button> : <button className="btn" onClick={r.resume}><Play className="h-4 w-4" />Resume</button>}
            <button className="btn btn-primary" onClick={r.stop}><Square className="h-4 w-4" />Stop and save</button>
            <button className="btn" onClick={() => setMarks((m) => [...m, { t: r.secs, label: `Bookmark ${m.length + 1}` }])}><Bookmark className="h-4 w-4" />Bookmark</button>
            <span role="timer" className="font-mono text-lg tabular-nums">{r.state === "paused" ? "⏸ " : "● "}{fmtClock(r.secs)}</span></>}
        </div>
        {live && <div className="h-2 rounded bg-zinc-200 dark:bg-zinc-800" role="meter" aria-label="Volume" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(vol * 100)}><div className="h-2 rounded bg-emerald-500" style={{ width: `${vol * 100}%` }} /></div>}
        {live && marks.length > 0 && <p className="text-sm text-zinc-600 dark:text-zinc-400">Bookmarks: {marks.map((m) => fmtClock(m.t)).join(", ")}</p>}
        {r.err && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{r.err}</p>}
      </div>
      {!stored && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">This browser is not letting the site save recordings (private browsing can cause this). They stay in this list until you close or reload the page, so download anything you want to keep.</p>}
      <section aria-label="Saved recordings">
        <h2 className="text-lg font-semibold">Your recordings</h2>
        {!loaded ? <p className="mt-2 text-zinc-600 dark:text-zinc-400">Loading…</p> : recs.length === 0 ? <p className="mt-2 text-zinc-600 dark:text-zinc-400">Nothing yet. Press Start recording, and your memos will be kept here on this device.</p>
          : <ul className="mt-3 space-y-3">{recs.map((x) => <Item key={x.id} rec={x} onSave={update} onDelete={remove} />)}</ul>}
        {usage && <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{usage}.</p>}
      </section>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Recordings are stored in this browser on this device only. They are never uploaded, and clearing the site&apos;s data in your browser settings deletes them, so download any you cannot afford to lose. A bookmark lets you jump straight to a moment, and the speed control plays back slower or faster without changing the pitch.</p>
    </div>
  );
}
