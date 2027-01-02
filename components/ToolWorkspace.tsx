"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Share2, Star } from "lucide-react";
import { categories, getTool } from "@/lib/toolsConfig";
import { toolComponents } from "./tools";
import { useApp } from "./Providers";
import ToolBoundary from "./ToolBoundary";

export default function ToolWorkspace({ category, slug }: { category: string; slug: string }) {
  const tool = getTool(category, slug)!;
  const { favorites, toggleFavorite, addRecent, toast } = useApp();
  useEffect(() => { addRecent(tool.id); }, [tool.id, addRecent]);
  const Tool = toolComponents[tool.id];
  const fav = favorites.includes(tool.id);
  const cat = categories.find((c) => c.slug === category)!;

  const share = async () => {
    const url = window.location.href.split("#")[0];
    try { if (navigator.share) { await navigator.share({ title: `${tool.name} | Online Toolbox`, text: tool.description, url }); return; } await navigator.clipboard.writeText(url); toast("Link copied. Send it to a friend."); }
    catch (e) { if ((e as DOMException).name !== "AbortError") toast("Could not share. Copy the address from your browser."); }
  };
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-600 dark:text-zinc-400"><Link href="/" className="hover:underline">Home</Link> › <Link href={`/tools/${category}/`} className="hover:underline">{cat.name}</Link> › <span aria-current="page">{tool.name}</span></nav>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{tool.name}</h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">{tool.description}</p>
        </div>
        <div className="flex gap-2">
        <button className="btn" onClick={share}><Share2 className="h-4 w-4" />Share</button>
        <button className="btn" aria-pressed={fav} onClick={() => toggleFavorite(tool.id)}>
          <Star className={`h-4 w-4 ${fav ? "fill-amber-400 text-amber-400" : ""}`} />{fav ? "Favorited" : "Add to favorites"}
        </button>
        </div>
      </div>
      <div className="mt-6">
        {Tool ? <ToolBoundary name={tool.name}><Tool /></ToolBoundary> : (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
            <p className="font-medium">This tool is not built yet.</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{cat.name} arrive in Phase {cat.phase}.</p>
          </div>
        )}
      </div>
    </main>
  );
}
