import Link from "next/link";
// Turns [text](/path/) into a link and leaves everything else as plain text.
export default function RichText({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((p, i) => { const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p); return m ? (/^https?:\/\//.test(m[2]) ? <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer" className="underline">{m[1]}</a> : <Link key={i} href={m[2]} className="underline">{m[1]}</Link>) : p; })}</>;
}
