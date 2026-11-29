"use client";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft, Star } from "lucide-react";
import { categories, getTool } from "@/lib/toolsConfig";
import { toolComponents } from "./tools";
import { useApp } from "./Providers";

export default function ToolWorkspace({ category, slug }: { category: string; slug: string }) {
  const tool = getTool(category, slug)!;
  const { favorites, toggleFavorite, addRecent } = useApp();
  useEffect(() => { addRecent(tool.id); }, [tool.id, addRecent]);
  const Tool = toolComponents[tool.id];
  const fav = favorites.includes(tool.id);
  const cat = categories.find((c) => c.slug === category)!;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-zinc-600 hover:underline dark:text-zinc-400"><ArrowLeft className="h-4 w-4" />All tools</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{tool.name}</h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">{tool.description}</p>
        </div>
        <button className="btn" aria-pressed={fav} onClick={() => toggleFavorite(tool.id)}>
          <Star className={`h-4 w-4 ${fav ? "fill-amber-400 text-amber-400" : ""}`} />{fav ? "Favorited" : "Add to favorites"}
        </button>
      </div>
      <div className="mt-6">
        {Tool ? <Tool /> : (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
            <p className="font-medium">This tool is not built yet.</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{cat.name} arrive in Phase {cat.phase}.</p>
          </div>
        )}
      </div>
    </div>
  );
}
