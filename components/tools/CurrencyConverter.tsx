"use client";
import { useEffect, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

const URL = "https://open.er-api.com/v6/latest/USD", TTL = 6 * 3600 * 1000;
export default function CurrencyConverter() {
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [updated, setUpdated] = useState(""), [error, setError] = useState("");
  const [amount, setAmount] = useState("100"), [from, setFrom] = useState("USD"), [to, setTo] = useState("INR");

  useEffect(() => {
    (async () => {
      try {
        const cached = JSON.parse(localStorage.getItem("th:fx") || "null");
        if (cached && Date.now() - cached.t < TTL) { setRates(cached.rates); setUpdated(new Date(cached.t).toLocaleString()); return; }
      } catch {}
      try {
        const res = await fetch(URL); const d = await res.json();
        if (d.result !== "success") throw new Error();
        setRates(d.rates); setUpdated(new Date().toLocaleString());
        try { localStorage.setItem("th:fx", JSON.stringify({ t: Date.now(), rates: d.rates })); } catch {}
      } catch { setError("Could not load exchange rates. Check your connection and reload the page."); }
    })();
  }, []);

  const codes = rates ? Object.keys(rates).sort() : [];
  const f = from.toUpperCase(), t = to.toUpperCase(), n = Number(amount);
  const ok = rates && rates[f] && rates[t] && amount.trim() !== "" && !Number.isNaN(n);
  const rate = ok ? rates![t] / rates![f] : 0;
  const code = (v: string, set: (s: string) => void, label: string, id: string) => (
    <><input list="codes" aria-label={label} className="field uppercase" value={v} onChange={(e) => set(e.target.value)} id={id} /></>
  );
  return (
    <div className="max-w-2xl space-y-4">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      <datalist id="codes">{codes.map((c) => <option key={c} value={c} />)}</datalist>
      <input className="field" type="number" aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        {code(from, setFrom, "From currency (type to search)", "from")}
        <button className="btn" aria-label="Swap currencies" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight className="h-4 w-4" /></button>
        {code(to, setTo, "To currency (type to search)", "to")}
      </div>
      <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        {!rates && !error && <p>Loading rates…</p>}
        {rates && !ok && <p>Pick two valid currency codes, such as USD and EUR, and enter an amount.</p>}
        {ok && <><p className="text-xl font-semibold">{(n * rate).toLocaleString(undefined, { maximumFractionDigits: 4 })} {t}</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">1 {f} = {rate.toLocaleString(undefined, { maximumFractionDigits: 6 })} {t}. Rates updated {updated}.</p></>}
      </div>
    </div>
  );
}
