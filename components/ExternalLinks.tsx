import type { ExtLink } from "@/lib/externalLinks";

// "Further reading" block: links to official or original sources. They open in a new tab and send no referrer details.
export default function ExternalLinks({ links }: { links?: ExtLink[] }) {
  if (!links || links.length === 0) return null;
  return (
    <>
      <h2>Further reading and official sources</h2>
      <ul className="mt-3 list-disc space-y-2 pl-6">
        {links.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="underline">{l.label}</a>
            <span className="text-zinc-600 dark:text-zinc-400"> — {l.note}</span>
          </li>
        ))}
      </ul>
      <p className="!mt-2 text-xs text-zinc-500">These links open other websites in a new tab. Online Toolbox is not affiliated with them, and their content can change.</p>
    </>
  );
}
