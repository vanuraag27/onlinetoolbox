import Link from "next/link";
import { faqFor, GUIDES, privacyNote, relatedIds } from "@/lib/guides";
import { LONG } from "@/lib/longGuides";
import { ARTICLES } from "@/lib/articles";
import { categories, Tool, tools } from "@/lib/toolsConfig";
import ExternalLinks from "./ExternalLinks";
import { TOOL_LINKS } from "@/lib/externalLinks";

// Written help under every tool: what it does, how to use it, common questions, privacy and related tools.
export default function ToolGuide({ tool }: { tool: Tool }) {
  const g = GUIDES[tool.id]; if (!g) return null;
  const [about, steps] = g, more = LONG[tool.id] ?? [], cat = categories.find((c) => c.slug === tool.category)!, rel = relatedIds(tool.id, tools).map((id) => tools.find((t) => t.id === id)!);
  return (
    <article className="mx-auto max-w-6xl px-4 pb-6">
      <div className="max-w-3xl leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3">
        <h2>About {tool.name}</h2>
        <p>{about}</p>
        <p className="!mt-2 text-sm text-zinc-600 dark:text-zinc-400"><strong>Price:</strong> free, no account needed. <strong>Runs in:</strong> your web browser (JavaScript required). <strong>Part of:</strong> {tools.length} free tools in {categories.length} categories.</p>
        <h2>How to use it</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-6">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        {more.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
            {s.bullets && <ul className="mt-3 list-disc space-y-1 pl-6">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
          </section>
        ))}
        <h2>Questions and answers</h2>
        {faqFor(tool.id).map(([q, a]) => <div key={q} className="mt-4"><h3 className="font-semibold">{q}</h3><p className="!mt-1">{a}</p></div>)}
        <h2>Privacy</h2>
        <p>{privacyNote(tool.id)} Read the full <Link href="/privacy/" className="underline">Privacy Policy</Link>.</p>
        <ExternalLinks links={TOOL_LINKS[tool.id]} />
        {ARTICLES.some((a) => a.tools.includes(tool.id)) && <><h2>Related guides</h2><ul className="mt-3 list-disc space-y-1 pl-6">{ARTICLES.filter((a) => a.tools.includes(tool.id)).map((a) => <li key={a.slug}><Link href={`/guides/${a.slug}/`} className="underline">{a.title}</Link></li>)}</ul></>}
        <h2>Related tools</h2>
        <ul className="mt-3 flex flex-wrap gap-2">{rel.map((t) => <li key={t.id}><Link href={`/tools/${t.category}/${t.slug}/`} className="btn">{t.name}</Link></li>)}</ul>
        <p>Browse all <Link href={`/tools/${cat.slug}/`} className="underline">{cat.name}</Link>.</p>
      </div>
    </article>
  );
}
