"use client";
import { useEffect, useRef, useState } from "react";
import { Download, Flag, Pause, Play, RotateCcw } from "lucide-react";
import { chime, clink, fmtHMS, fmtStopwatch } from "@/lib/util";
import { saveBlob } from "@/lib/image";

const audio = () => { try { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; const c = new C(); c.resume(); return c; } catch { return null; } };

export function Countdown() {
  const [hms, setHms] = useState(["0", "5", "0"]), [state, setState] = useState<"idle" | "running" | "paused" | "done">("idle"), [left, setLeft] = useState(0), [total, setTotal] = useState(0), [sound, setSound] = useState(true), [err, setErr] = useState("");
  const end = useRef(0), id = useRef<ReturnType<typeof setInterval> | null>(null), ctx = useRef<AudioContext | null>(null), title = useRef("");
  useEffect(() => { title.current = document.title; return () => { if (id.current) clearInterval(id.current); document.title = title.current; ctx.current?.close(); }; }, []);
  useEffect(() => { document.title = state === "running" || state === "paused" ? `${fmtHMS(Math.ceil(left / 1000))} · ${title.current}` : state === "done" ? `Time's up! · ${title.current}` : title.current; }, [left, state]);
  const run = (ms: number) => {
    end.current = Date.now() + ms; if (id.current) clearInterval(id.current);
    id.current = setInterval(() => { const r = end.current - Date.now(); if (r <= 0) { clearInterval(id.current!); setLeft(0); setState("done"); if (sound && ctx.current) chime(ctx.current); } else setLeft(r); }, 200);
    setState("running");
  };
  const start = () => {
    const [h, m, s] = hms.map((x) => Math.floor(Number(x))); if ([h, m, s].some((x) => !Number.isFinite(x) || x < 0)) { setErr("Enter whole numbers, zero or more."); return; }
    const ms = (h * 3600 + m * 60 + s) * 1000; if (ms <= 0) { setErr("Set a time longer than zero."); return; } if (ms > 99 * 3600000) { setErr("The longest time is 99 hours."); return; }
    setErr(""); ctx.current ??= audio(); setTotal(ms); setLeft(ms); run(ms);
  };
  const reset = () => { if (id.current) clearInterval(id.current); setState("idle"); setLeft(0); };
  const preset = (m: number) => { reset(); setHms([String(Math.floor(m / 60)), String(m % 60), "0"]); };
  const show = state === "idle" ? hms.map((x) => String(Math.max(0, Math.floor(Number(x)) || 0)).padStart(2, "0")).join(":") : fmtHMS(Math.ceil(left / 1000));
  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <p role="timer" aria-live="off" className={`font-mono text-4xl font-bold tabular-nums min-[380px]:text-5xl sm:text-7xl ${state === "done" ? "text-red-600 dark:text-red-400" : ""}`}>{show}</p>
      {state !== "idle" && <div className="h-2 rounded bg-zinc-200 dark:bg-zinc-800"><div className="h-2 rounded bg-indigo-600 transition-[width]" style={{ width: `${total ? 100 - (left / total) * 100 : 0}%` }} /></div>}
      {state === "done" && <p role="alert" className="text-xl font-semibold">Time&apos;s up!</p>}
      {state === "idle" && <>
        <div className="flex justify-center gap-2">{["Hours", "Minutes", "Seconds"].map((l, i) => <label key={l} className="text-sm">{l}<input className="field mt-1 w-24 text-center" inputMode="numeric" value={hms[i]} onChange={(e) => setHms(hms.map((x, j) => (j === i ? e.target.value : x)))} /></label>)}</div>
        <div className="flex flex-wrap justify-center gap-2">{[1, 5, 10, 15, 25, 45, 60].map((m) => <button key={m} className="btn" onClick={() => preset(m)}>{m} min</button>)}</div></>}
      {err && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{err}</p>}
      <div className="flex justify-center gap-2">
        {state === "idle" || state === "done" ? <button className="btn btn-primary" onClick={state === "done" ? () => { reset(); } : start}><Play className="h-4 w-4" />{state === "done" ? "Dismiss" : "Start"}</button>
          : state === "running" ? <button className="btn btn-primary" onClick={() => { clearInterval(id.current!); setState("paused"); }}><Pause className="h-4 w-4" />Pause</button>
          : <button className="btn btn-primary" onClick={() => run(left)}><Play className="h-4 w-4" />Resume</button>}
        <button className="btn" disabled={state === "idle"} onClick={reset}><RotateCcw className="h-4 w-4" />Reset</button>
      </div>
      <label className="flex items-center justify-center gap-2 text-sm"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />Play a chime when time is up</label>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">The remaining time also shows in the browser tab title. Keep this tab open: browsers may slow background tabs, so the chime can be delayed.</p>
    </div>
  );
}

export function Stopwatch() {
  const [running, setRunning] = useState(false), [base, setBase] = useState(0), [now, setNow] = useState(0), [laps, setLaps] = useState<number[]>([]);
  const t0 = useRef(0), raf = useRef(0);
  const elapsed = running ? base + (now - t0.current) : base;
  useEffect(() => { if (!running) return; const f = () => { setNow(performance.now()); raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f); return () => cancelAnimationFrame(raf.current); }, [running]);
  const toggle = () => { if (running) { setBase(base + performance.now() - t0.current); setRunning(false); } else { t0.current = performance.now(); setNow(t0.current); setRunning(true); } };
  const lap = () => setLaps((l) => [...l, base + performance.now() - t0.current]);
  const reset = () => { setRunning(false); setBase(0); setLaps([]); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.target !== document.body) return; if (e.code === "Space") { e.preventDefault(); toggle(); } else if (e.key === "l" && running) lap(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  const rows = laps.map((s, i) => ({ n: i + 1, lap: s - (laps[i - 1] ?? 0), split: s })), times = rows.map((r) => r.lap), best = Math.min(...times), worst = Math.max(...times);
  const csv = () => saveBlob(new Blob(["Lap,Lap time,Split time\n" + rows.map((r) => `${r.n},${fmtStopwatch(r.lap, 3)},${fmtStopwatch(r.split, 3)}`).join("\n")], { type: "text/csv" }), "laps.csv");
  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <p role="timer" aria-live="off" className="font-mono text-4xl font-bold tabular-nums min-[380px]:text-5xl sm:text-7xl">{fmtStopwatch(elapsed)}</p>
      <div className="flex justify-center gap-2">
        <button className="btn btn-primary" onClick={toggle}>{running ? <><Pause className="h-4 w-4" />Stop</> : <><Play className="h-4 w-4" />{base ? "Resume" : "Start"}</>}</button>
        <button className="btn" disabled={!running} onClick={lap}><Flag className="h-4 w-4" />Lap</button>
        <button className="btn" disabled={!running && !base} onClick={reset}><RotateCcw className="h-4 w-4" />Reset</button>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Keyboard: Space to start or stop, L to record a lap.</p>
      {rows.length > 0 && <div className="text-left">
        <div className="max-h-72 overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800"><table className="w-full text-right text-sm tabular-nums"><thead className="sticky top-0 bg-zinc-100 dark:bg-zinc-800"><tr>{["Lap", "Lap time", "Split time"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{[...rows].reverse().map((r) => <tr key={r.n} className="border-t border-zinc-200 dark:border-zinc-800"><td className="px-3 py-1.5">{r.n}</td><td className={`px-3 py-1.5 ${rows.length > 1 && r.lap === best ? "font-semibold text-emerald-600 dark:text-emerald-400" : rows.length > 1 && r.lap === worst ? "font-semibold text-red-600 dark:text-red-400" : ""}`}>{fmtStopwatch(r.lap, 3)}</td><td className="px-3 py-1.5">{fmtStopwatch(r.split, 3)}</td></tr>)}</tbody></table></div>
        <button className="btn mt-3" onClick={csv}><Download className="h-4 w-4" />Download CSV</button>
      </div>}
    </div>
  );
}

export function TossCoin() {
  const [rot, setRot] = useState(0), [busy, setBusy] = useState(false), [res, setRes] = useState<"Heads" | "Tails" | null>(null), [hist, setHist] = useState<("H" | "T")[]>([]), [sound, setSound] = useState(true);
  const ctx = useRef<AudioContext | null>(null);
  const flip = () => {
    if (busy) return; const b = new Uint8Array(1); crypto.getRandomValues(b); const heads = (b[0] & 1) === 0;
    setBusy(true); setRes(null); setRot((r) => r + 1800 + ((((heads ? 0 : 180) - (r % 360)) % 360) + 360) % 360);
    if (sound) { ctx.current ??= audio(); if (ctx.current) clink(ctx.current); }
    setTimeout(() => { setRes(heads ? "Heads" : "Tails"); setHist((h) => [...h, heads ? "H" : "T"]); setBusy(false); }, 1250);
  };
  const H = hist.filter((x) => x === "H").length, T = hist.length - H;
  let cur = 0, longest = 0, run = 0; hist.forEach((x, i) => { run = i && x === hist[i - 1] ? run + 1 : 1; longest = Math.max(longest, run); }); cur = hist.length ? run : 0;
  const face = (bg: string, t: string, back = false): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: "50%", background: bg, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: back ? "rotateY(180deg)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 800, color: "#7c5a00", border: "6px solid #c99a1c", boxShadow: "inset 0 0 18px rgba(0,0,0,.25)" });
  return (
    <div className="mx-auto max-w-xl space-y-6 text-center">
      <div className="mx-auto h-40 w-40" style={{ perspective: 800 }} aria-hidden>
        <div style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", transform: `rotateY(${rot}deg)`, transition: "transform 1.2s cubic-bezier(.2,.7,.3,1)" }}>
          <div style={face("radial-gradient(circle at 35% 30%, #ffe08a, #e0b13a 70%)", "H")}>H</div><div style={face("radial-gradient(circle at 35% 30%, #ffe08a, #e0b13a 70%)", "T", true)}>T</div>
        </div>
      </div>
      <p role="status" aria-live="polite" className="min-h-9 text-3xl font-bold">{busy ? "Flipping…" : res ?? "Tap to flip"}</p>
      <div className="flex justify-center gap-2"><button className="btn btn-primary" disabled={busy} onClick={flip}>Flip the coin</button><button className="btn" disabled={busy || !hist.length} onClick={() => { setHist([]); setRes(null); }}><RotateCcw className="h-4 w-4" />Reset stats</button></div>
      <label className="flex items-center justify-center gap-2 text-sm"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />Sound effect</label>
      {hist.length > 0 && <div className="space-y-3">
        <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">{[["Heads", `${H} (${Math.round((H / hist.length) * 100)}%)`], ["Tails", `${T} (${Math.round((T / hist.length) * 100)}%)`], ["Current streak", `${cur} ${hist[hist.length - 1] === "H" ? "heads" : "tails"}`], ["Longest streak", String(longest)]].map(([l, v]) => <div key={l} className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"><dt className="text-zinc-600 dark:text-zinc-400">{l}</dt><dd className="text-lg font-semibold">{v}</dd></div>)}</dl>
        <p className="flex flex-wrap justify-center gap-1" aria-label="Recent flips">{hist.slice(-30).map((x, i) => <span key={i} className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${x === "H" ? "bg-amber-300 text-amber-900" : "bg-zinc-300 text-zinc-800"}`}>{x}</span>)}</p>
      </div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Each flip uses your browser&apos;s secure random generator, so heads and tails are equally likely every time.</p>
    </div>
  );
}
