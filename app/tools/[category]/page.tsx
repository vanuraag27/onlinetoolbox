import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, tools } from "@/lib/toolsConfig";
import { CATEGORY_INFO } from "@/lib/categoryInfo";
import { breadcrumbs } from "@/lib/breadcrumbs";
import { SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { CATEGORY_TITLES } from "@/lib/seoOverrides";

type P = { params: { category: string } };
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));
export function generateMetadata({ params }: P): Metadata {
  const i = CATEGORY_INFO[params.category], c = categories.find((x) => x.slug === params.category);
  const title = CATEGORY_TITLES[params.category] ?? c?.name ?? "";
  return i && c ? { title, description: i.description, openGraph: { title: `${title} | Online Toolbox`, description: i.description, type: "website", siteName: "Online Toolbox" } } : {};
}
export default function CategoryPage({ params }: P) {
  const info = CATEGORY_INFO[params.category], cat = categories.find((c) => c.slug === params.category);
  if (!info || !cat) notFound();
  const list = tools.filter((t) => t.category === cat.slug);
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd data={breadcrumbs([["Home", `${SITE_URL}/`], [cat.name, `${SITE_URL}/tools/${cat.slug}/`]])} />
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-600 dark:text-zinc-400"><Link href="/" className="hover:underline">Home</Link> › <span aria-current="page">{cat.name}</span></nav>
      <div className="max-w-3xl leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{info.heading}</h1>
        {info.intro.map((p) => <p key={p}>{p}</p>)}
        <h2>What you can do here</h2>
        <ul>{info.uses.map((u) => <li key={u}>{u}</li>)}</ul>
      </div>
      <h2 className="mt-8 text-xl font-semibold">All {list.length} tools in {cat.name}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <li key={t.id}><Link href={`/tools/${t.category}/${t.slug}/`} className="block h-full rounded-xl border border-zinc-200 bg-white p-4 hover:border-indigo-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500">
            <h3 className="font-medium">{t.name}</h3><p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t.description}</p></Link></li>
        ))}
      </ul>
      <h2 className="mt-10 text-xl font-semibold">Other categories</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{categories.filter((c) => c.slug !== cat.slug).map((c) => <li key={c.slug}><Link href={`/tools/${c.slug}/`} className="btn">{c.name}</Link></li>)}</ul>
    </main>
  );
}
