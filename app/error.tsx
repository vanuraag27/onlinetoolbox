"use client";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(`${error?.name} ${error?.message}`)) {
      try { if (!sessionStorage.getItem("tb:reloaded")) { sessionStorage.setItem("tb:reloaded", "1"); location.reload(); } } catch { /* storage blocked */ }
    }
  }, [error]);
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong on this page</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Please try again. If it keeps happening, go back to the home page and open the tool from there.</p>
      <div className="mt-6 flex justify-center gap-2"><button className="btn btn-primary" onClick={() => reset()}>Try again</button><a className="btn" href="/">Home</a></div>
    </div>
  );
}
