"use client";
import { useEffect, useState } from "react";
import { tools } from "@/lib/toolsConfig";

const KEY = "th:precached", WEEKS2 = 14 * 864e5;
export default function PwaRegister() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine); const up = () => setOnline(true), down = () => setOnline(false);
    window.addEventListener("online", up); window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).then(async () => {
      // After the first visit, quietly save every tool page so the whole app works offline.
      const reg = await navigator.serviceWorker.ready, c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      if (c?.saveData || /2g/.test(c?.effectiveType ?? "")) return;
      let last = 0; try { last = Number(localStorage.getItem(KEY)) || 0; } catch { /* storage blocked */ }
      if (Date.now() - last < WEEKS2) return;
      setTimeout(() => { reg.active?.postMessage({ type: "precache", urls: [`${base}/`, ...tools.map((t) => `${base}/tools/${t.category}/${t.slug}/`)] }); try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ } }, 5000);
    }).catch(() => { /* offline support is optional */ });
  }, []);
  return online ? null : <div role="status" className="fixed inset-x-0 top-0 z-50 bg-amber-500 px-4 py-1.5 text-center text-sm font-medium text-amber-950">You are offline. Tools that need the internet will not work, but the rest still do.</div>;
}
