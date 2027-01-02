"use client";
import { useEffect, useRef, useState } from "react";
import { Eraser, Expand, FileText, Minimize, Minus, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { fmtClock } from "@/lib/util";

const THEMES: Record<string, [string, string]> = { "White on black": ["#ffffff", "#000000"], "Yellow on black": ["#fde047", "#000000"], "Green on black": ["#4ade80", "#000000"], "Black on white": ["#111827", "#ffffff"] };
type Opts = { speed: number; size: number; line: number; margin: number; mirror: boolean; guide: boolean; countdown: number; theme: string };
const DEF: Opts = { speed: 4, size: 56, line: 1.5, margin: 10, mirror: false, guide: true, countdown: 3, theme: "White on black" };
const SAMPLE = "Hello and welcome.\n\nThis is a teleprompter. Your script scrolls up the screen at a steady pace, so you can look at the camera and read naturally.\n\nUse the speed buttons to match your speaking pace, and tap the screen to pause and resume.\n\nThank you for watching.";
const KS = "th:tp-script", KO = "th:tp-opts", clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
type Lock = { release: () => Promise<void> };

export default function Teleprompter() {
  const [script, setScript] = useState(""), [o, setO] = useState<Opts>(DEF), [ready, setReady] = useState(false), [playing, setPlaying] = useState(false), [present, setPresent] = useState(false), [count, setCount] = useState(0), [dur, setDur] = useState(0), [h, setH] = useState(400);
  const sc = useRef<HTMLDivElement>(null), pos = useRef(0), raf = useRef(0), lock = useRef<Lock | null>(null);
  useEffect(() => { try { setScript(localStorage.getItem(KS) ?? ""); const s = localStorage.getItem(KO); if (s) setO({ ...DEF, ...JSON.parse(s) }); } catch { /* storage blocked */ } setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KS, script); localStorage.setItem(KO, JSON.stringify(o)); } catch { /* ignore */ } }, [script, o, ready]);
  useEffect(() => { const el = sc.current; if (!el) return; const f = () => setH(el.clientHeight); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, [present]);
  useEffect(() => { const el = sc.current; if (el) setDur(Math.max(0, el.scrollHeight - el.clientHeight) / (o.speed * 8)); }, [script, o, h, present]);

  useEffect(() => { // scroll loop: the position is kept as a decimal because browsers round scrollTop
    if (!playing) return; const el = sc.current!; let last = performance.now(); if (Math.abs(el.scrollTop - pos.current) > 2) pos.current = el.scrollTop;
    const step = (t: number) => { pos.current += o.speed * 8 * ((t - last) / 1000); last = t; const max = el.scrollHeight - el.clientHeight; if (pos.current >= max) { el.scrollTop = max; setPlaying(false); return; } el.scrollTop = pos.current; raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step); return () => cancelAnimationFrame(raf.current);
  }, [playing, o.speed]);
  useEffect(() => { if (count <= 0) return; const id = setTimeout(() => { if (count === 1) { setCount(0); setPlaying(true); } else setCount(count - 1); }, 1000); return () => clearTimeout(id); }, [count]);
  useEffect(() => { // keep the screen awake while reading
    if (!playing && !present && count === 0) return; let dead = false; const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<Lock> } }).wakeLock;
    const get = () => wl?.request("screen").then((l) => { if (dead) l.release(); else lock.current = l; }).catch(() => {}); get();
    const vis = () => { if (document.visibilityState === "visible") get(); }; document.addEventListener("visibilitychange", vis);
    return () => { dead = true; document.removeEventListener("visibilitychange", vis); lock.current?.release().catch(() => {}); lock.current = null; };
  }, [playing, present, count]);
  useEffect(() => { if (!present) return; const b = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = b; }; }, [present]);

  const reset = () => { setPlaying(false); setCount(0); pos.current = 0; if (sc.current) sc.current.scrollTop = 0; };
  const toggle = () => {
    if (playing) { setPlaying(false); return; } if (count > 0) { setCount(0); return; } if (!script.trim()) return;
    const el = sc.current!; if (el.scrollTop >= el.scrollHeight - el.clientHeight - 2) { el.scrollTop = 0; pos.current = 0; } else pos.current = el.scrollTop;
    o.countdown > 0 ? setCount(o.countdown) : setPlaying(true);
  };
  const exit = () => { setPresent(false); setPlaying(false); setCount(0); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  const enter = () => { setPresent(true); document.documentElement.requestFullscreen?.().catch(() => {}); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); } else if (e.key === "ArrowUp") { e.preventDefault(); set({ speed: clamp(o.speed + 1, 1, 20) }); } else if (e.key === "ArrowDown") { e.preventDefault(); set({ speed: clamp(o.speed - 1, 1, 20) }); }
      else if (e.key === "Home") reset(); else if (e.key === "Escape" && present) exit();
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  const set = (p: Partial<Opts>) => setO((x) => ({ ...x, ...p }));
  const [fg, bg] = THEMES[o.theme] ?? THEMES["White on black"];
  const rng = (label: string, v: number, min: number, max: number, step: number, on: (n: number) => void, unit = "") => <label className="block text-sm">{label}: {v}{unit}<input type="range" className="w-full accent-indigo-600" min={min} max={max} step={step} value={v} onChange={(e) => on(+e.target.value)} /></label>;
  const bar = (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${present ? "bg-zinc-900/90 p-3" : ""}`} onClick={(e) => e.stopPropagation()}>
      <button className="btn btn-primary" disabled={!script.trim()} onClick={toggle}>{playing || count > 0 ? <><Pause className="h-4 w-4" />Pause</> : <><Play className="h-4 w-4" />Play</>}</button>
      <button className="btn" aria-label="Back to the top" onClick={reset}><RotateCcw className="h-4 w-4" /></button>
      <span className="flex items-center gap-1"><button className="btn" aria-label="Slower" onClick={() => set({ speed: clamp(o.speed - 1, 1, 20) })}><Minus className="h-4 w-4" /></button><span className="w-16 text-center text-sm tabular-nums" aria-live="polite">Speed {o.speed}</span><button className="btn" aria-label="Faster" onClick={() => set({ speed: clamp(o.speed + 1, 1, 20) })}><Plus className="h-4 w-4" /></button></span>
      <span className="flex items-center gap-1"><button className="btn" aria-label="Smaller text" onClick={() => set({ size: clamp(o.size - 4, 24, 140) })}>A−</button><button className="btn" aria-label="Larger text" onClick={() => set({ size: clamp(o.size + 4, 24, 140) })}>A+</button></span>
      {present ? <button className="btn" onClick={exit}><Minimize className="h-4 w-4" />Exit</button> : <button className="btn btn-primary" disabled={!script.trim()} onClick={enter}><Expand className="h-4 w-4" />Present full screen</button>}
    </div>
  );
  return (
    <div className={present ? "fixed inset-0 z-[60] flex flex-col" : "space-y-4"} style={present ? { background: bg } : undefined}>
      {!present && <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="mb-1 flex items-center justify-between"><label htmlFor="tp" className="text-sm font-medium">Your script</label>
            <div className="flex gap-2"><button className="btn" onClick={() => setScript(SAMPLE)}><FileText className="h-4 w-4" />Load sample</button><button className="btn" onClick={() => { setScript(""); reset(); }}><Eraser className="h-4 w-4" />Clear</button></div></div>
          <textarea id="tp" className="field h-56" value={script} onChange={(e) => setScript(e.target.value)} placeholder="Type or paste what you want to read" />
        </div>
        <div className="space-y-3">
          {rng("Speed", o.speed, 1, 20, 1, (n) => set({ speed: n }))}{rng("Text size", o.size, 24, 140, 2, (n) => set({ size: n }), " px")}{rng("Line spacing", o.line, 1.1, 2.2, 0.1, (n) => set({ line: n }))}{rng("Side margins", o.margin, 0, 30, 1, (n) => set({ margin: n }), "%")}
          <div className="grid grid-cols-2 gap-2"><label className="text-sm">Colors<select className="field mt-1" value={o.theme} onChange={(e) => set({ theme: e.target.value })}>{Object.keys(THEMES).map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="text-sm">Countdown<select className="field mt-1" value={o.countdown} onChange={(e) => set({ countdown: +e.target.value })}><option value={0}>Off</option><option value={3}>3 seconds</option><option value={5}>5 seconds</option><option value={10}>10 seconds</option></select></label></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.mirror} onChange={(e) => set({ mirror: e.target.checked })} />Mirror text (for a teleprompter glass)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.guide} onChange={(e) => set({ guide: e.target.checked })} />Show the reading line</label>
        </div>
      </div>}
      {!present && bar}
      {!present && script.trim() && <p className="text-sm text-zinc-600 dark:text-zinc-400">About {fmtClock(dur)} at this speed. Keys: Space plays or pauses, Up and Down change the speed, Home goes back to the top.</p>}
      <div className={`relative ${present ? "min-h-0 flex-1" : "overflow-hidden rounded-xl border border-zinc-300 dark:border-zinc-700"}`} style={{ background: bg, height: present ? undefined : "55vh" }} onClick={() => present && toggle()}>
        <div ref={sc} aria-label="Teleprompter text" className="h-full overflow-y-auto" style={{ scrollbarWidth: "none", transform: o.mirror ? "scaleX(-1)" : undefined }}>
          <div style={{ padding: `${h * 0.35}px ${o.margin}% ${h * 0.65}px`, fontSize: o.size, lineHeight: o.line, color: fg, whiteSpace: "pre-wrap", textAlign: "center", fontWeight: 600, fontFamily: "system-ui, sans-serif", overflowWrap: "anywhere" }}>{script || "Your script appears here."}</div>
        </div>
        {o.guide && <div aria-hidden className="pointer-events-none absolute inset-x-0" style={{ top: "35%", borderTop: `2px solid ${fg}`, opacity: 0.45 }} />}
        {count > 0 && <div role="status" aria-live="assertive" className="absolute inset-0 flex items-center justify-center text-9xl font-bold" style={{ color: fg, background: `${bg}cc` }}>{count}</div>}
      </div>
      {present && <div className="relative z-10">{bar}</div>}
    </div>
  );
}
