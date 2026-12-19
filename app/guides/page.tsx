import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES, articleBySlug } from "@/lib/articles";
import { tools } from "@/lib/toolsConfig";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { breadcrumbs } from "@/lib/breadcrumbs";
import JsonLd from "@/components/JsonLd";
import RichText from "@/components/RichText";
import ExternalLinks from "@/components/ExternalLinks";
import { ARTICLE_LINKS } from "@/lib/externalLinks";

type P = { params: { slug: string } };
const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));
export function generateMetadata({ params }: P): Metadata {
  const a = articleBySlug(params.slug);
  return a ? { title: a.title, description: a.description, openGraph: { title: `${a.title} | ${SITE_NAME}`, description: a.description, type: "article", siteName: SITE_NAME, publishedTime: a.published } } : {};
}
export default function Article({ params }: P) {
  const a = articleBySlug(params.slug); if (!a) notFound();
  const url = `${SITE_URL}/guides/${a.slug}/`, related = a.tools.map((id) => tools.find((t) => t.id === id)!), others = ARTICLES.filter((x) => x.slug !== a.slug);
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description, datePublished: a.published, dateModified: a.published, inLanguage: "en", mainEntityOfPage: url, image: `${SITE_URL}/opengraph-image.png`, author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` }, publisher: { "@id": `${SITE_URL}/#organization` } };
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3">
      <JsonLd data={schema} /><JsonLd data={breadcrumbs([["Home", `${SITE_URL}/`], ["Guides", `${SITE_URL}/guides/`], [a.title, url]])} />
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-600 dark:text-zinc-400"><Link href="/" className="hover:underline">Home</Link> › <Link href="/guides/" className="hover:underline">Guides</Link></nav>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{a.title}</h1>
      <p className="text-sm text-zinc-500">Published {fmt(a.published)}</p>
      <p><RichText text={a.intro} /></p>
      {a.sections.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.paragraphs?.map((p) => <p key={p}><RichText text={p} /></p>)}
          {s.bullets && <ul className="mt-3 list-disc space-y-1 pl-6">{s.bullets.map((b) => <li key={b}><RichText text={b} /></li>)}</ul>}
        </section>
      ))}
      <ExternalLinks links={ARTICLE_LINKS[a.slug]} />
      <h2>Try these tools</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{related.map((t) => <li key={t.id}><Link href={`/tools/${t.category}/${t.slug}/`} className="btn">{t.name}</Link></li>)}</ul>
      <h2>More guides</h2>
      <ul className="mt-3 list-disc space-y-1 pl-6">{others.map((x) => <li key={x.slug}><Link href={`/guides/${x.slug}/`} className="underline">{x.title}</Link></li>)}</ul>
    </main>
  );
}
