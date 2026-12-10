import Link from "next/link";
// Turns [text](/path/) into a link and leaves everything else as plain text.
export default function RichText({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((p, i) => { const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p); return m ? <Link key={i} href={m[2]} className="underline">{m[1]}</Link> : p; })}</>;
}
