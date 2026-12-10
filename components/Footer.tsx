import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
export default function Footer() {
  return (
    <footer className="mt-12 border-t border-zinc-200 py-6 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
        <p>© {new Date().getFullYear()} {SITE_NAME}. Free tools that run in your browser.</p>
        <nav aria-label="Footer" className="flex gap-4"><Link href="/guides/" className="underline hover:no-underline">Guides</Link><Link href="/about/" className="underline hover:no-underline">About</Link><Link href="/contact/" className="underline hover:no-underline">Contact</Link><Link href="/privacy/" className="underline hover:no-underline">Privacy Policy</Link></nav>
      </div>
    </footer>
  );
}
