"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Star, Clock } from "lucide-react";
import { categories, tools, fuzzyScore, Tool } from "@/lib/toolsConfig";
import { useApp } from "./Providers";
import AdSlot from "./AdSlot";
import { AD_SLOTS } from "@/lib/site";
import { ARTICLES } from "@/lib/articles";

const href = (t: Tool) => `/tools/${t.category}/${t.slug}`;

function Card({ t }: { t: Tool }) {
  const { favorites } = useApp();
  const cat = categories.find((c) => c.slug === t.category)!;
  return (
    <Link href={href(t)} className="rounded-xl border border-zinc-200 bg-white p-4 hover:border-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium">{t.name}</h3>
        {favorites.includes(t.id) && <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" aria-label="Favorite" />}
      </div>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t.description}</p>
      <p className="mt-3 text-xs text-zinc-500">{cat.name}</p>
    </Link>
  );
}

const POPULAR: [string, string][] = [
  ["media:teleprompter", "Teleprompter"], ["calculators:equity-calculator", "Equity Calculator"], ["calculators:time-calculator", "Time Calculator"], ["text:break-line-removal", "Remove Line Breaks"],
  ["dev:json-viewer", "JSON Viewer"], ["text:text-to-speech", "Text to Speech"], ["media:speedtest-checker", "Internet Speed Test"], ["calculators:gst-calculator", "GST Calculator"], ["image:image-resizer-enlarger", "Image Resizer"], ["media:qr-code-decoder", "QR Code Decoder"],
];
export default function Home() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const { recents } = useApp();

  const results = useMemo(() => {
    const pool = tools.filter((t) => cat === "all" || t.category === cat);
    if (!q.trim()) return pool;
    return pool.map((t) => ({ t, s: Math.max(fuzzyScore(q, t.name), fuzzyScore(q, t.description) - 20) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).map((x) => x.t);
  }, [q, cat]);
  const recentTools = recents.map((id) => tools.find((t) => t.id === id)).filter(Boolean) as Tool[];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{tools.length} free tools that run in your browser</h1>
      <p className="mt-2 max-w-xl text-zinc-600 dark:text-zinc-400">Convert, calculate, edit and test. Most tools keep your files and text on your device.</p>
      <p className="mt-1 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">{tools.length} tools in {categories.length} categories. Free to use, with no account or sign-up. {ARTICLES.length} step-by-step guides.</p>
      <div className="relative mt-6 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-zinc-400" />
        <input className="field pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, e.g. “json csv” or “qr”" aria-label="Search tools" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist">
        {[{ slug: "all", name: "All" }, ...categories].map((c) => (
          <button key={c.slug} role="tab" aria-selected={cat === c.slug} onClick={() => setCat(c.slug)}
            className={`btn ${cat === c.slug ? "btn-primary" : ""}`}>{c.name}</button>
        ))}
      </div>
      {recentTools.length > 0 && !q && (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400"><Clock className="h-4 w-4" />Recently used</h2>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {recentTools.map((t) => <Link key={t.id} href={href(t)} className="btn whitespace-nowrap">{t.name}</Link>)}
          </div>
        </section>
      )}
      {!q.trim() && cat === "all" && (
        <section className="mt-6">
          <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">Popular tools</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {POPULAR.map(([id, label]) => { const t = tools.find((x) => x.id === id); return t ? <li key={id}><Link href={`/tools/${t.category}/${t.slug}/`} className="btn">{label}</Link></li> : null; })}
          </ul>
        </section>
      )}
      <h2 className="mt-8 text-sm font-semibold text-zinc-600 dark:text-zinc-400">{q.trim() ? `Search results (${results.length})` : cat === "all" ? "All tools" : categories.find((c) => c.slug === cat)?.name}</h2>
      <section className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((t) => <Card key={t.id} t={t} />)}
      </section>
      {results.length === 0 && <p className="mt-8 text-zinc-600 dark:text-zinc-400">No tools match “{q}”. Try a shorter word or pick “All”.</p>}
      <section className="mt-12">
        <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">Browse by category</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => <li key={c.slug}><Link href={`/tools/${c.slug}/`} className="btn">{c.name} ({tools.filter((t) => t.category === c.slug).length})</Link></li>)}
        </ul>
      </section>
      <section className="mt-12">
        <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">Popular guides</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {ARTICLES.map((a) => <li key={a.slug}><Link href={`/guides/${a.slug}/`} className="block rounded-lg border border-zinc-200 bg-white p-3 text-sm hover:border-indigo-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500">{a.title}</Link></li>)}
        </ul>
        <p className="mt-3 text-sm"><Link href="/guides/" className="underline">See all guides</Link></p>
      </section>
      <AdSlot slot={AD_SLOTS.home} />
    </main>
  );
}
