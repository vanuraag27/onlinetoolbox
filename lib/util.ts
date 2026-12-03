export const fmtHMS = (sec: number) => { const s = Math.max(0, Math.floor(sec)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
export function fmtStopwatch(ms: number, digits = 2) {
  const t = Math.max(0, Math.floor(ms)), h = Math.floor(t / 3600000), m = Math.floor((t % 3600000) / 60000), s = Math.floor((t % 60000) / 1000), f = String(t % 1000).padStart(3, "0").slice(0, digits);
  return `${h ? String(h).padStart(2, "0") + ":" : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${f}`;
}
export const rmsToDb = (rms: number) => (rms > 1e-5 ? 20 * Math.log10(rms) : -100);
export function chime(ctx: AudioContext) {
  const t0 = ctx.currentTime;
  for (let i = 0; i < 6; i++) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + i * 0.35; o.frequency.value = i % 2 ? 660 : 880; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.start(t); o.stop(t + 0.32);
  }
}
export function clink(ctx: AudioContext) {
  [0, 0.07].forEach((d, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d; o.type = "triangle"; o.frequency.value = i ? 3200 : 2400; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.start(t); o.stop(t + 0.26); });
}
export function parseUA(ua: string) {
  const m = (r: RegExp) => r.exec(ua)?.[1] ?? "";
  let browser = "Unknown", version = "";
  if (m(/(Edg|EdgA|EdgiOS)\/([\d.]+)/)) { browser = "Edge"; version = /(?:Edg|EdgA|EdgiOS)\/([\d.]+)/.exec(ua)![1]; }
  else if (/OPR\/|Opera/.test(ua)) { browser = "Opera"; version = m(/OPR\/([\d.]+)/); }
  else if (/SamsungBrowser\//.test(ua)) { browser = "Samsung Internet"; version = m(/SamsungBrowser\/([\d.]+)/); }
  else if (/(Firefox|FxiOS)\//.test(ua)) { browser = "Firefox"; version = /(?:Firefox|FxiOS)\/([\d.]+)/.exec(ua)![1]; }
  else if (/(Chrome|CriOS)\//.test(ua)) { browser = "Chrome"; version = /(?:Chrome|CriOS)\/([\d.]+)/.exec(ua)![1]; }
  else if (/Safari\//.test(ua) && /Version\//.test(ua)) { browser = "Safari"; version = m(/Version\/([\d.]+)/); }
  let os = "Unknown", osv = "";
  if (/Windows NT/.test(ua)) { os = "Windows"; const v = m(/Windows NT ([\d.]+)/); osv = v === "10.0" ? "10 or 11" : v === "6.3" ? "8.1" : v === "6.1" ? "7" : v; }
  else if (/(iPhone|iPad|iPod)/.test(ua)) { os = "iOS"; osv = m(/OS ([\d_]+)/).replace(/_/g, "."); }
  else if (/Android/.test(ua)) { os = "Android"; osv = m(/Android ([\d.]+)/); }
  else if (/Mac OS X/.test(ua)) { os = "macOS"; osv = m(/Mac OS X ([\d_.]+)/).replace(/_/g, "."); }
  else if (/CrOS/.test(ua)) os = "ChromeOS"; else if (/Linux/.test(ua)) os = "Linux";
  return { browser, version, os, osv };
}

export const fmtClock = (sec: number) => { const s = Math.max(0, Math.floor(sec)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${h ? h + ":" + String(m).padStart(2, "0") : m}:${String(s % 60).padStart(2, "0")}`; };
