"use client";
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { useLocalStorage } from "@/lib/useLocalStorage";

type Ctx = {
  dark: boolean; toggleTheme: () => void;
  favorites: string[]; toggleFavorite: (id: string) => void;
  recents: string[]; addRecent: (id: string) => void;
  toast: (msg: string) => void;
};
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error("Missing Providers"); return c; };

export default function Providers({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<"light" | "dark">("th:theme", "light");
  const [favorites, setFavorites] = useLocalStorage<string[]>("th:favorites", []);
  const [recents, setRecents] = useLocalStorage<string[]>("th:recents", []);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { document.documentElement.classList.toggle("dark", theme === "dark"); }, [theme]);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 1800); return () => clearTimeout(t); }, [msg]);

  const toggleFavorite = useCallback((id: string) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])), [setFavorites]);
  const addRecent = useCallback((id: string) => setRecents((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8)), [setRecents]);

  return (
    <AppCtx.Provider value={{ dark: theme === "dark", toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")), favorites, toggleFavorite, recents, addRecent, toast: setMsg }}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
        {msg && <div className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900">{msg}</div>}
      </div>
    </AppCtx.Provider>
  );
}
