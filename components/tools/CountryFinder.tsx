"use client";
import { useEffect, useState } from "react";
import { Copy, Download } from "lucide-react";
import { countries, type Country } from "@/lib/countries";
import { useApp } from "../Providers";
import { saveBlob } from "@/lib/image";

export default function CountryFinder() {
  const [q, setQ] = useState(""); const [all, setAll] = useState<Country[]>([]); useEffect(() => setAll(countries()), []); const { toast } = useApp();
  const t = q.trim().toLowerCase().replace(/^\+/, ""), list = t ? all.filter((c) => [c.name, c.a2, c.a3, c.dial, c.cur, c.curName, c.capital].some((x) => x.toLowerCase().includes(t))) : all;
  const copy = async (s: string) => { await navigator.clipboard.writeText(s).catch(() => {}); toast(`${s} copied`); };
  const csv = () => saveBlob(new Blob(["Country,Alpha-2,Alpha-3,Dialing code,Currency,Capital\n" + list.map((c) => [c.name, c.a2, c.a3, "+" + c.dial, c.cur, c.capital].map((x) => `"${x.replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }), "countries.csv");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><input className="field min-w-64 flex-1" aria-label="Search countries" placeholder="Search by country, code, dialing code, currency or capital" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" onClick={() => setQ("India")}>Load sample</button><button className="btn" onClick={() => setQ("")}>Clear</button><button className="btn" disabled={!list.length} onClick={csv}><Download className="h-4 w-4" />CSV</button></div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400" role="status">{list.length} of {all.length} countries and territories</p>
      <div className="max-h-[70vh] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm"><thead className="sticky top-0 bg-zinc-100 dark:bg-zinc-800"><tr>{["Country", "ISO 2", "ISO 3", "Dial code", "Currency", "Capital"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{list.map((c) => <tr key={c.a2} className="border-t border-zinc-200 dark:border-zinc-800">
            <td className="px-3 py-1.5"><span aria-hidden className="mr-2 text-lg">{c.flag}</span>{c.name}</td><td className="px-3 py-1.5 font-mono">{c.a2}</td><td className="px-3 py-1.5 font-mono">{c.a3}</td>
            <td className="px-3 py-1.5"><button className="inline-flex items-center gap-1 font-mono hover:underline" aria-label={`Copy +${c.dial}`} onClick={() => copy("+" + c.dial)}>+{c.dial}<Copy className="h-3 w-3 opacity-50" /></button></td><td className="px-3 py-1.5" title={c.curName}>{c.cur}</td><td className="px-3 py-1.5">{c.capital}</td></tr>)}</tbody></table>
        {!list.length && <p className="p-4 text-zinc-600 dark:text-zinc-400">No match for “{q}”.</p>}
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Dial codes shown as +1-876 are shared-plan (NANP) countries: dial +1 and then the three-digit area code. Reference data only, so check official sources for critical use. Flags may show as letters on Windows.</p>
    </div>
  );
}
