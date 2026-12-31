"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Moon, Sun, Wrench } from "lucide-react";
import { categories } from "@/lib/toolsConfig";
import { useApp } from "./Providers";

// Main menu: the six tool categories plus the guides and the about page.
const NAV = [...categories.map((c) => ({ href: `/tools/${c.slug}/`, label: c.name })), { href: "/guides/", label: "Guides" }, { href: "/about/", label: "About" }];

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export default function Header() {
  const { dark, toggleTheme } = useApp(), [install, setInstall] = useState<InstallEvent | null>(null), path = usePathname() || "";
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); }, done = () => setInstall(null);
    window.addEventListener("beforeinstallprompt", h); window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", h); window.removeEventListener("appinstalled", done); };
  }, []);
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold"><Wrench className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />Online Toolbox</Link>
        <div className="flex gap-2">
          {install && <button className="btn" onClick={async () => { await install.prompt(); await install.userChoice; setInstall(null); }}><Download className="h-4 w-4" />Install app</button>}
          <button className="btn" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{dark ? "Light" : "Dark"}
          </button>
        </div>
      </div>
      <nav aria-label="Main menu" className="border-t border-zinc-200 dark:border-zinc-800">
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-1.5 text-sm">
          {NAV.map((n) => { const on = path.startsWith(n.href); return (
            <li key={n.href} className="shrink-0"><Link href={n.href} aria-current={on ? "page" : undefined} className={`block rounded-md px-2.5 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 ${on ? "font-semibold text-indigo-700 dark:text-indigo-300" : "text-zinc-700 dark:text-zinc-300"}`}>{n.label}</Link></li>
          ); })}
        </ul>
      </nav>
    </header>
  );
}
