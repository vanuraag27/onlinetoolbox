"use client";
import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
export default function UnixTimestamp() {
  const [now, setNow] = useState<number | null>(null);
  const [ts, setTs] = useState("1700000000");
  const [dt, setDt] = useState("2026-01-01T00:00:00");
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);

  const n = Number(ts), valid = ts.trim() !== "" && Number.isFinite(n);
  const ms = Math.abs(n) >= 1e11 ? n : n * 1000; // 12+ digits (100 billion or more) is treated as milliseconds
  const d = new Date(ms), dOk = valid && !Number.isNaN(d.getTime());
  const picked = new Date(dt), pOk = !Number.isNaN(picked.getTime());
  const row = (l: string, v: string) => <div className="flex justify-between gap-4 py-1"><dt className="text-zinc-600 dark:text-zinc-400">{l}</dt><dd className="min-w-0 break-all font-mono">{v}</dd></div>;
  return (
    <div className="grid max-w-3xl gap-6">
      <section className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="font-medium">Current Unix time</h2>
        <p className="mt-1 font-mono text-3xl">{now ? Math.floor(now / 1000) : "…"}</p>
        <p className="font-mono text-sm text-zinc-600 dark:text-zinc-400">{now ?? ""} ms</p>
      </section>
      <section>
        <h2 className="font-medium">Timestamp to date</h2>
        <div className="mt-2 flex flex-wrap gap-2"><input className="field min-w-0 font-mono" aria-label="Unix timestamp" value={ts} onChange={(e) => setTs(e.target.value)} />
          <button className="btn" onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}>Now</button></div>
        {dOk ? <dl className="mt-2">{row("Treated as", Math.abs(n) >= 1e11 ? "milliseconds" : "seconds")}{row("UTC", d.toISOString())}{row("Local", d.toLocaleString())}</dl>
          : <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">Enter a whole number, such as 1700000000.</p>}
      </section>
      <section>
        <h2 className="font-medium">Date to timestamp</h2>
        <div className="mt-2 flex flex-wrap gap-2"><input type="datetime-local" step="1" className="field min-w-0" aria-label="Date and time (local)" value={dt} onChange={(e) => setDt(e.target.value)} />
          <button className="btn" onClick={() => setDt(localInput(new Date()))}>Now</button></div>
        {pOk ? <dl className="mt-2">{row("Seconds", String(Math.floor(picked.getTime() / 1000)))}{row("Milliseconds", String(picked.getTime()))}{row("UTC", picked.toISOString())}</dl>
          : <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">Pick a valid date and time.</p>}
      </section>
    </div>
  );
}
