"use client";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Copy, Download, Mic, Square } from "lucide-react";
import { useApp } from "../Providers";
import { parseUA, rmsToDb } from "@/lib/util";
import { saveBlob } from "@/lib/image";

type Conn = { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean; type?: string; addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void };
type Batt = { level: number; charging: boolean; chargingTime: number; dischargingTime: number; addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void };
type Nav = Navigator & { connection?: Conn; getBattery?: () => Promise<Batt>; deviceMemory?: number };
type Mem = { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number };
const mb = (n: number) => `${(n / 1048576).toFixed(1)} MB`;
const NA = "Not available in this browser";

export function SystemInfo() {
  const [rows, setRows] = useState<[string, string][]>([]); const { toast } = useApp();
  const collect = useCallback(() => {
    const n = navigator as Nav, ua = parseUA(n.userAgent), s = screen; let gl = "No", renderer = "";
    try { const c = document.createElement("canvas"), g = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null; if (g) { gl = c.getContext("webgl2") ? "Yes (WebGL 2)" : "Yes (WebGL 1)"; const e = g.getExtension("WEBGL_debug_renderer_info"); renderer = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ""; } } catch { /* unsupported */ }
    let tz = "n/a"; try { const o = -new Date().getTimezoneOffset(), a = Math.abs(o); tz = `${Intl.DateTimeFormat().resolvedOptions().timeZone} (UTC${o >= 0 ? "+" : "-"}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")})`; } catch { /* keep n/a */ }
    let ls = "No"; try { localStorage.setItem("th:t", "1"); localStorage.removeItem("th:t"); ls = "Yes"; } catch { /* blocked */ }
    setRows([
      ["Browser", `${ua.browser} ${ua.version}`.trim()], ["Operating system", ua.os === "macOS" ? "macOS (browsers hide the exact version)" : `${ua.os} ${ua.osv}`.trim()], ["Platform", n.platform || "n/a"], ["User agent", n.userAgent],
      ["Screen resolution", `${s.width} × ${s.height}`], ["Available screen", `${s.availWidth} × ${s.availHeight}`], ["Viewport (window)", `${window.innerWidth} × ${window.innerHeight}`], ["Pixel ratio", String(window.devicePixelRatio)], ["Color depth", `${s.colorDepth}-bit`],
      ["Orientation", s.orientation?.type ?? (window.innerWidth > window.innerHeight ? "landscape" : "portrait")], ["Time zone", tz], ["Language", n.language], ["All languages", (n.languages || []).join(", ")],
      ["Cookies enabled", n.cookieEnabled ? "Yes" : "No"], ["Local storage", ls], ["Online", n.onLine ? "Yes" : "No"], ["Touch points", String(n.maxTouchPoints)], ["CPU threads", n.hardwareConcurrency ? String(n.hardwareConcurrency) : "n/a"],
      ["Device memory", n.deviceMemory ? `about ${n.deviceMemory} GB` : "n/a (Chrome and Edge only)"], ["WebGL", gl], ["Graphics (WebGL)", renderer || "n/a"], ["Secure context (HTTPS)", window.isSecureContext ? "Yes" : "No"],
    ]);
  }, []);
  useEffect(() => { collect(); window.addEventListener("resize", collect); return () => window.removeEventListener("resize", collect); }, [collect]);
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><button className="btn" onClick={async () => { await navigator.clipboard.writeText(text).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy all</button>
        <button className="btn" onClick={() => saveBlob(new Blob([JSON.stringify(Object.fromEntries(rows), null, 2)], { type: "application/json" }), "system-info.json")}><Download className="h-4 w-4" />Download JSON</button></div>
      <dl className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-1 gap-1 px-4 py-2 sm:grid-cols-[220px_minmax(0,1fr)]"><dt className="text-zinc-600 dark:text-zinc-400">{k}</dt><dd className="break-all">{v}</dd></div>)}</dl>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Everything here is read from your browser on your device. Nothing is sent anywhere.</p>
    </div>
  );
}

const Spark = ({ data, max, label }: { data: number[]; max: number; label: string }) => (
  <svg viewBox="0 0 120 32" role="img" aria-label={label} className="h-12 w-full"><polyline fill="none" stroke="currentColor" strokeWidth="1.5" className="text-indigo-600 dark:text-indigo-400" points={data.map((v, i) => `${(i / 59) * 120},${32 - Math.min(1, v / max) * 30 - 1}`).join(" ")} /></svg>
);
const Card = ({ title, children }: { title: string; children: ReactNode }) => <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"><h2 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{title}</h2><div className="mt-2">{children}</div></section>;
export function SystemMonitor() {
  const [fps, setFps] = useState<number[]>([]), [mem, setMem] = useState<Mem | null>(null), [memH, setMemH] = useState<number[]>([]), [batt, setBatt] = useState<Batt | null>(null), [, tick] = useState(0), [conn, setConn] = useState<Conn | null>(null), [cores, setCores] = useState(0);
  useEffect(() => {
    const n = navigator as Nav; setCores(n.hardwareConcurrency || 0); setConn(n.connection ?? null);
    let frames = 0, last = performance.now(), raf = 0; const loop = () => { frames++; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    const id = setInterval(() => { const t = performance.now(), f = Math.round((frames * 1000) / (t - last)); frames = 0; last = t; setFps((a) => [...a, f].slice(-60)); const m = (performance as unknown as { memory?: Mem }).memory; if (m) { setMem({ ...m }); setMemH((a) => [...a, m.usedJSHeapSize / 1048576].slice(-60)); } }, 1000);
    let b: Batt | null = null; const up = () => tick((x) => x + 1);
    n.getBattery?.().then((x) => { b = x; setBatt(x); ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"].forEach((e) => x.addEventListener(e, up)); }).catch(() => {});
    const cn = n.connection, cu = () => tick((x) => x + 1); cn?.addEventListener("change", cu);
    return () => { cancelAnimationFrame(raf); clearInterval(id); cn?.removeEventListener("change", cu); ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"].forEach((e) => b?.removeEventListener(e, up)); };
  }, []);
  const f = fps[fps.length - 1], t = (s: number) => (!Number.isFinite(s) ? "n/a" : s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card title="Frames per second"><p className="text-3xl font-bold tabular-nums">{f ?? "…"}</p><Spark data={fps} max={120} label="FPS over the last minute" /></Card>
        <Card title="JavaScript memory (this tab)">{mem ? <><p className="text-3xl font-bold tabular-nums">{mb(mem.usedJSHeapSize)}</p><p className="text-sm text-zinc-600 dark:text-zinc-400">of {mb(mem.totalJSHeapSize)} allocated. Limit {mb(mem.jsHeapSizeLimit)}.</p><Spark data={memH} max={Math.max(1, ...memH) * 1.2} label="Memory over the last minute" /></> : <p>{NA} (Chrome and Edge only).</p>}</Card>
        <Card title="Processor"><p className="text-3xl font-bold">{cores || "n/a"}</p><p className="text-sm text-zinc-600 dark:text-zinc-400">logical CPU threads available to the browser. Live CPU load cannot be read from a web page.</p></Card>
        <Card title="Battery">{batt ? <><p className="text-3xl font-bold tabular-nums">{Math.round(batt.level * 100)}%</p><p className="text-sm text-zinc-600 dark:text-zinc-400">{batt.charging ? `Charging. Full in ${t(batt.chargingTime)}.` : `On battery. About ${t(batt.dischargingTime)} left.`}</p></> : <p>{NA} (Chrome and Edge only).</p>}</Card>
        <Card title="Network">{conn ? <dl className="space-y-1 text-sm">{[["Connection type", conn.effectiveType ?? "n/a"], ["Downlink", conn.downlink != null ? `${conn.downlink} Mbps (estimate)` : "n/a"], ["Round-trip time", conn.rtt != null ? `${conn.rtt} ms` : "n/a"], ["Data saver", conn.saveData ? "On" : "Off"]].map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-zinc-600 dark:text-zinc-400">{k}</dt><dd>{v}</dd></div>)}</dl> : <p>{NA} (Chrome and Edge only).</p>}</Card>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Numbers update every second. A browser only reveals what it exposes to web pages, so some cards depend on which browser you use.</p>
    </div>
  );
}

export function MicTest() {
  const [on, setOn] = useState(false), [err, setErr] = useState(""), [devs, setDevs] = useState<MediaDeviceInfo[]>([]), [dev, setDev] = useState(""), [db, setDb] = useState(-100), [peak, setPeak] = useState(-100), [info, setInfo] = useState("");
  const r = useRef<{ stream?: MediaStream; ctx?: AudioContext; raf?: number; peak: number }>({ peak: -100 }), cv = useRef<HTMLCanvasElement>(null);
  const stop = useCallback(() => { cancelAnimationFrame(r.current.raf ?? 0); r.current.stream?.getTracks().forEach((t) => t.stop()); r.current.ctx?.close().catch(() => {}); r.current = { peak: -100 }; setOn(false); setDb(-100); setPeak(-100); }, []);
  useEffect(() => stop, [stop]);
  const start = async (id?: string) => {
    stop(); setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: id ? { deviceId: { exact: id } } : true }), ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.7;
      ctx.createMediaStreamSource(stream).connect(an); // not connected to the speakers, so there is no echo
      const trk = stream.getAudioTracks()[0]; setInfo(`${trk.label || "Microphone"}, ${ctx.sampleRate / 1000} kHz`); setDev(trk.getSettings().deviceId ?? "");
      setDevs((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput")); r.current = { stream, ctx, peak: -100 }; setOn(true);
      const f = new Uint8Array(an.frequencyBinCount), tdata = new Float32Array(an.fftSize);
      const draw = () => {
        an.getByteFrequencyData(f); an.getFloatTimeDomainData(tdata); const rms = Math.sqrt(tdata.reduce((s, x) => s + x * x, 0) / tdata.length), d = rmsToDb(rms);
        r.current.peak = Math.max(d, r.current.peak - 0.4); setDb(d); setPeak(r.current.peak);
        const c = cv.current; if (c) { const g = c.getContext("2d")!, W = c.width, H = c.height, n = 48; g.clearRect(0, 0, W, H); for (let i = 0; i < n; i++) { const v = f[Math.floor(Math.pow(i / n, 1.7) * 300)] / 255; g.fillStyle = `hsl(${245 - v * 60},80%,${50 + v * 10}%)`; g.fillRect(i * (W / n) + 1, H - v * H, W / n - 2, v * H); } }
        r.current.raf = requestAnimationFrame(draw);
      };
      draw();
    } catch (e) { const n = (e as DOMException).name; setErr(n === "NotAllowedError" ? "Microphone access was blocked. Allow the microphone in your browser's site settings and try again." : n === "NotFoundError" ? "No microphone was found. Plug one in and try again." : "Could not start the microphone. Another app may be using it."); }
  };
  const pct = (v: number) => Math.max(0, Math.min(100, ((v + 60) / 60) * 100)), status = !on ? "" : db < -55 ? "No signal or very quiet. Speak, or check the microphone is not muted." : db < -30 ? "Low. Move closer or raise the input volume." : db < -6 ? "Good level." : "Very loud. It may distort, so lower the input volume.";
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {on ? <button className="btn btn-primary" onClick={stop}><Square className="h-4 w-4" />Stop test</button> : <button className="btn btn-primary" onClick={() => start()}><Mic className="h-4 w-4" />Start microphone test</button>}
        {devs.length > 1 && <select aria-label="Microphone" className="field w-64" value={dev} onChange={(e) => { setDev(e.target.value); start(e.target.value); }}>{devs.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>)}</select>}
      </div>
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{err}</p>}
      {on && <p className="text-sm text-zinc-600 dark:text-zinc-400">Using: {info}</p>}
      <canvas ref={cv} width={600} height={160} aria-label="Sound frequency bars" className="h-40 w-full rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
      <div><div className="relative h-4 rounded bg-zinc-200 dark:bg-zinc-800" role="meter" aria-valuemin={-60} aria-valuemax={0} aria-valuenow={Math.round(Math.max(-60, db))} aria-label="Input level in decibels">
        <div className={`h-4 rounded ${db > -6 ? "bg-red-500" : db > -30 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${pct(db)}%` }} /><div className="absolute top-0 h-4 w-0.5 bg-zinc-900 dark:bg-zinc-100" style={{ left: `${pct(peak)}%` }} /></div>
        <p className="mt-1 flex justify-between text-sm tabular-nums"><span>{on ? `${Math.max(-60, Math.round(db))} dB` : "Level"}</span><span>Peak {on ? `${Math.max(-60, Math.round(peak))} dB` : ""}</span></p></div>
      {status && <p role="status" className="text-sm font-medium">{status}</p>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Nothing is recorded or sent anywhere, and the sound is not played back. Levels are in dBFS: 0 is the loudest the microphone can capture, and normal speech should peak between about −30 and −6 dB.</p>
    </div>
  );
}
