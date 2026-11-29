"use client";
import Link from "next/link";
import { Moon, Sun, Wrench } from "lucide-react";
import { useApp } from "./Providers";
export default function Header() {
  const { dark, toggleTheme } = useApp();
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold"><Wrench className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />Online Toolbox</Link>
        <button className="btn" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{dark ? "Light" : "Dark"}
        </button>
      </div>
    </header>
  );
}
