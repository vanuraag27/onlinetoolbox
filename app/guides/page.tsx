import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES } from "@/lib/articles";

export const metadata: Metadata = { title: "Guides", description: "Practical guides on internet speed, IP and domain lookups, image formats, QR codes, CSV to JSON, passwords, GST, EMI and more, written to go with the free tools on Online Toolbox." };
const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function Guides() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-bold tracking-tight">Guides</h1>
      <p className="mt-3">Short, practical articles that go with the tools: how the numbers work, which option to choose and how to avoid common mistakes.</p>
      <ul className="mt-6 space-y-4">
        {ARTICLES.map((a) => (
          <li key={a.slug} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold"><Link href={`/guides/${a.slug}/`} className="hover:underline">{a.title}</Link></h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{a.description}</p>
            <p className="mt-2 text-xs text-zinc-500">Published {fmt(a.published)}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
