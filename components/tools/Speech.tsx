"use client";
import { useEffect, useRef, useState } from "react";
import { Copy, Download, Eraser, FileText, Mic, Pause, Play, Square } from "lucide-react";
import { useApp } from "../Providers";
import { chunkText } from "@/lib/translate";

const dl = (text: string, name: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };

export function TextToSpeech() {
  const [ok, setOk] = useState<boolean | null>(null), [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [text, setText] = useState(""), [voice, setVoice] = useState(""), [lang, setLang] = useState("All"), [rate, setRate] = useState(1), [pitch, setPitch] = useState(1);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const run = useRef(0);
  useEffect(() => {
    if (!("speechSynthesis" in window)) { setOk(false); return; }
    setOk(true);
    const load = () => { const v = speechSynthesis.getVoices(); setVoices(v); setVoice((cur) => cur || (v.find((x) => x.lang === navigator.language) ?? v.find((x) => x.default) ?? v[0])?.voiceURI || ""); };
    load(); speechSynthesis.onvoiceschanged = load;
    return () => { run.current++; speechSynthesis.cancel(); speechSynthesis.onvoiceschanged = null; };
  }, []);
  const langs = ["All", ...Array.from(new Set(voices.map((v) => v.lang.split(/[-_]/)[0]))).sort()];
  const shown = voices.filter((v) => lang === "All" || v.lang.startsWith(lang));
  const speak = () => {
    const parts = chunkText(text, 180); if (!parts.length) return;
    speechSynthesis.cancel(); const id = ++run.current, v = voices.find((x) => x.voiceURI === voice);
    const next = (i: number) => {
      if (id !== run.current) return; if (i >= parts.length) { setState("idle"); return; }
      const u = new SpeechSynthesisUtterance(parts[i]); if (v) { u.voice = v; u.lang = v.lang; } u.rate = rate; u.pitch = pitch;
      u.onend = () => next(i + 1); u.onerror = () => id === run.current && setState("idle"); speechSynthesis.speak(u);
    };
    setState("playing"); next(0);
  };
  const stop = () => { run.current++; speechSynthesis.cancel(); setState("idle"); };
  if (ok === false) return <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">This browser does not support speech synthesis. Try Chrome, Edge or Safari.</p>;
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><button className="btn" onClick={() => setText("Welcome to the text to speech tool. Choose a voice, set the speed and press play.")}><FileText className="h-4 w-4" />Load sample</button><button className="btn" onClick={() => { stop(); setText(""); }}><Eraser className="h-4 w-4" />Clear</button></div>
      <textarea aria-label="Text to read aloud" className="field h-48" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="text-sm">Language<select className="field mt-1" value={lang} onChange={(e) => setLang(e.target.value)}>{langs.map((l) => <option key={l}>{l}</option>)}</select></label>
        <label className="text-sm">Voice<select className="field mt-1" value={voice} onChange={(e) => setVoice(e.target.value)}>{shown.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}</select></label>
        <label className="text-sm">Speed {rate.toFixed(1)}x<input type="range" className="w-full accent-indigo-600" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} /></label>
        <label className="text-sm">Pitch {pitch.toFixed(1)}<input type="range" className="w-full accent-indigo-600" min={0.5} max={2} step={0.1} value={pitch} onChange={(e) => setPitch(+e.target.value)} /></label>
      </div>
      <div className="flex gap-2">
        {state === "paused" ? <button className="btn btn-primary" onClick={() => { speechSynthesis.resume(); setState("playing"); }}><Play className="h-4 w-4" />Resume</button>
          : <button className="btn btn-primary" disabled={!text.trim()} onClick={speak}><Play className="h-4 w-4" />{state === "playing" ? "Restart" : "Play"}</button>}
        <button className="btn" disabled={state !== "playing"} onClick={() => { speechSynthesis.pause(); setState("paused"); }}><Pause className="h-4 w-4" />Pause</button>
        <button className="btn" disabled={state === "idle"} onClick={stop}><Square className="h-4 w-4" />Stop</button>
      </div>
      {voices.length === 0 && ok && <p className="text-sm text-zinc-600 dark:text-zinc-400">Loading voices. If none appear, your device may have no speech voices installed.</p>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Voices come from your browser and device, so the list differs between devices. Audio download is not available with browser voices.</p>
    </div>
  );
}

const SR_LANGS: [string, string][] = [["en-US", "English (US)"], ["en-GB", "English (UK)"], ["en-IN", "English (India)"], ["hi-IN", "Hindi"], ["bn-IN", "Bengali"], ["ta-IN", "Tamil"], ["te-IN", "Telugu"], ["mr-IN", "Marathi"], ["gu-IN", "Gujarati"], ["es-ES", "Spanish"], ["fr-FR", "French"], ["de-DE", "German"], ["it-IT", "Italian"], ["pt-BR", "Portuguese (Brazil)"], ["ru-RU", "Russian"], ["ja-JP", "Japanese"], ["ko-KR", "Korean"], ["zh-CN", "Chinese (Mandarin)"], ["ar-SA", "Arabic"]];
const ERR: Record<string, string> = { "not-allowed": "Microphone access was blocked. Allow the microphone in your browser's site settings and try again.", "service-not-allowed": "Speech recognition is blocked in this browser.", "audio-capture": "No microphone was found.", network: "Speech recognition needs an internet connection.", "language-not-supported": "This language is not supported by your browser." };

export function SpeechToText() {
  const [ok, setOk] = useState<boolean | null>(null), [lang, setLang] = useState("en-US"), [text, setText] = useState(""), [interim, setInterim] = useState(""), [on, setOn] = useState(false), [error, setError] = useState("");
  const rec = useRef<any>(null), want = useRef(false); const { toast } = useApp();
  useEffect(() => { setOk(!!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)); return () => { want.current = false; rec.current?.abort(); }; }, []);
  const start = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; setError(""); want.current = true;
    const r = new SR(); r.lang = lang; r.continuous = true; r.interimResults = true;
    r.onresult = (e: any) => { let fin = "", tmp = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else tmp += t; } if (fin) setText((p) => (p && !/\s$/.test(p) ? p + " " : p) + fin.trim()); setInterim(tmp); };
    r.onerror = (e: any) => { if (e.error === "no-speech" || e.error === "aborted") return; want.current = false; setError(ERR[e.error] ?? `Speech recognition stopped (${e.error}).`); };
    r.onend = () => { setInterim(""); if (want.current) { try { r.start(); return; } catch {} } setOn(false); };
    rec.current = r; try { r.start(); setOn(true); } catch { setError("Could not start the microphone."); want.current = false; }
  };
  const stop = () => { want.current = false; rec.current?.stop(); setOn(false); };
  if (ok === false) return <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">This browser does not support speech recognition. Try Chrome, Edge or Safari.</p>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Speaking language" className="field w-56" value={lang} disabled={on} onChange={(e) => setLang(e.target.value)}>{SR_LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
        {on ? <button className="btn btn-primary" onClick={stop}><Square className="h-4 w-4" />Stop listening</button> : <button className="btn btn-primary" onClick={start}><Mic className="h-4 w-4" />Start listening</button>}
        {on && <span className="text-sm text-red-600 dark:text-red-400" role="status">Listening…</span>}
      </div>
      <textarea aria-label="Transcript" className="field h-64" value={text} onChange={(e) => setText(e.target.value)} placeholder="Your words appear here as you speak" />
      {interim && <p className="text-sm italic text-zinc-500">{interim}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={!text} onClick={async () => { await navigator.clipboard.writeText(text).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
        <button className="btn" disabled={!text} onClick={() => dl(text, "transcript.txt")}><Download className="h-4 w-4" />Download .txt</button>
        <button className="btn" onClick={() => { setText(""); setInterim(""); }}><Eraser className="h-4 w-4" />Clear</button>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Your browser sends the audio to its speech service (Google for Chrome) to produce the text. Accuracy depends on the browser and language.</p>
    </div>
  );
}
