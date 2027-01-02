"use client";
import { useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { gaugeRatio, jitter, mbps, median } from "@/lib/misc";

const BASE = "https://speed.cloudflare.com", LIMIT = 8000, WARM = 1000;
type R = { ping?: number; jitter?: number; down?: number; up?: number };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rnd = () => Math.random().toString(36).slice(2);

const r2 = (n: number) => Math.round(n * 100) / 100; // same digits on the server and in every browser
export default function SpeedTest() {
  const [phase, setPhase] = useState<"idle" | "ping" | "down" | "up" | "done">("idle"), [live, setLive] = useState(0), [r, setR] = useState<R>({}), [err, setErr] = useState("");
  const ctl = useRef<AbortController | null>(null), xhrs = useRef<XMLHttpRequest[]>([]);
  const stopAll = () => { ctl.current?.abort(); xhrs.current.forEach((x) => x.abort()); xhrs.current = []; };
  // Measures throughput after a short warm-up so TCP ramp-up does not drag the average down.
  const timed = async (worker: (add: (n: number) => void, stop: () => boolean) => Promise<void>, parallel: number) => {
    let bytes = 0, atWarm = 0, warmed = false; const t0 = performance.now(); let stopped = false; const win: [number, number][] = [];
    const id = setInterval(() => { const t = performance.now(), e = t - t0; if (!warmed && e >= WARM) { warmed = true; atWarm = bytes; } win.push([t, bytes]); while (win.length > 1 && t - win[0][0] > 1000) win.shift(); setLive(mbps(bytes - win[0][1], t - win[0][0])); if (e >= LIMIT) stopped = true; }, 150);
    await Promise.all(Array.from({ length: parallel }, () => worker((n) => (bytes += n), () => stopped))).catch(() => {});
    clearInterval(id); const e = performance.now() - t0; return mbps(bytes - atWarm, e - WARM);
  };
  const run = async () => {
    setErr(""); setR({}); setLive(0); ctl.current = new AbortController(); const sig = ctl.current.signal;
    try {
      setPhase("ping"); const t: number[] = [];
      for (let i = 0; i < 8; i++) { const s = performance.now(); await fetch(`${BASE}/__down?bytes=0&r=${rnd()}`, { cache: "no-store", signal: sig }); t.push(performance.now() - s); await wait(80); }
      const ping = median(t.slice(1)); setR({ ping, jitter: jitter(t.slice(1)) });
      setPhase("down"); setLive(0);
      const down = await timed(async (add, stop) => { while (!stop()) { const res = await fetch(`${BASE}/__down?bytes=25000000&r=${rnd()}`, { cache: "no-store", signal: sig }), rd = res.body!.getReader(); for (;;) { if (stop()) { rd.cancel(); break; } const { done, value } = await rd.read(); if (done) break; add(value.length); } } }, 4);
      if (sig.aborted) throw new DOMException("Aborted", "AbortError"); setR((x) => ({ ...x, down })); setLive(0);
      setPhase("up"); const chunk = new Uint8Array(65536); crypto.getRandomValues(chunk); const blob = new Blob(Array.from({ length: 128 }, () => chunk)); // 8 MB
      const up = await timed((add, stop) => new Promise<void>((resolve) => { const go = () => { if (stop() || sig.aborted) return resolve(); const x = new XMLHttpRequest(); xhrs.current.push(x); let last = 0; x.open("POST", `${BASE}/__up?r=${rnd()}`); x.upload.onprogress = (e) => { add(e.loaded - last); last = e.loaded; }; x.onload = go; x.onerror = () => resolve(); x.onabort = () => resolve(); x.send(blob); }; go(); }), 3);
      xhrs.current = []; if (sig.aborted) throw new DOMException("Aborted", "AbortError"); setR((x) => ({ ...x, up })); setLive(0); setPhase("done");
    } catch (e) { const byUser = sig.aborted; stopAll(); setPhase("idle"); setLive(0); if (!byUser) setErr("The speed test could not reach its test servers. Check your connection, turn off any VPN or ad blocker for this page, and try again."); }
  };
  const ang = -120 + 240 * gaugeRatio(live), tick = (v: number) => { const a = ((-120 + 240 * gaugeRatio(v)) * Math.PI) / 180; return [r2(100 + 78 * Math.sin(a)), r2(105 - 78 * Math.cos(a))]; };
  const arc = (a0: number, a1: number, r: number) => { const p = (a: number) => [r2(100 + r * Math.sin((a * Math.PI) / 180)), r2(105 - r * Math.cos((a * Math.PI) / 180))]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  const label = { idle: "Ready", ping: "Testing latency…", down: "Testing download…", up: "Testing upload…", done: "Finished" }[phase], busy = phase !== "idle" && phase !== "done";
  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <svg viewBox="0 0 200 150" role="img" aria-label={`Speedometer showing ${live.toFixed(0)} megabits per second`} className="mx-auto w-full max-w-sm">
        <path d={arc(-120, 120, 85)} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-zinc-200 dark:stroke-zinc-800" />
        <path d={arc(-120, Math.max(-119, ang), 85)} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-indigo-600 dark:stroke-indigo-400" />
        {[0, 10, 50, 100, 500, 1000].map((v) => { const [x, y] = tick(v); return <text key={v} x={x} y={y} fontSize="7" textAnchor="middle" className="fill-zinc-500">{v}</text>; })}
        <text x="100" y="100" fontSize="30" fontWeight="700" textAnchor="middle" className="fill-current tabular-nums">{live >= 100 ? live.toFixed(0) : live.toFixed(1)}</text><text x="100" y="116" fontSize="9" textAnchor="middle" className="fill-zinc-500">Mbps</text>
      </svg>
      <p role="status" className="font-medium">{label}</p>
      <div className="flex justify-center gap-2">{busy ? <button className="btn" onClick={stopAll}><Square className="h-4 w-4" />Stop</button> : <button className="btn btn-primary" onClick={run}><Play className="h-4 w-4" />{phase === "done" ? "Test again" : "Start test"}</button>}</div>
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{err}</p>}
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Ping", r.ping != null ? `${r.ping.toFixed(0)} ms` : "–"], ["Jitter", r.jitter != null ? `${r.jitter.toFixed(1)} ms` : "–"], ["Download", r.down != null ? `${r.down.toFixed(1)} Mbps` : "–"], ["Upload", r.up != null ? `${r.up.toFixed(1)} Mbps` : "–"]].map(([l, v]) => <div key={l} className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"><dt className="text-sm text-zinc-600 dark:text-zinc-400">{l}</dt><dd className="text-lg font-semibold tabular-nums">{v}</dd></div>)}</dl>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Uses Cloudflare&apos;s public speed-test servers and downloads and uploads data for about 8 seconds each, which can be 100 MB or more on a fast line. Results depend on your device, Wi-Fi and the server distance, so treat them as an estimate. Avoid running it on a metered mobile plan.</p>
    </div>
  );
}
