"use client";
import { useEffect } from "react";

// Last-resort screen for errors outside any page (the root layout). It replaces Next.js's generic
// "Application error: a client-side exception has occurred" with a clear message and a way back.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(`${error?.name} ${error?.message}`)) {
      try { if (!sessionStorage.getItem("tb:reloaded")) { sessionStorage.setItem("tb:reloaded", "1"); location.reload(); } } catch { /* storage blocked */ }
    }
  }, [error]);
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "4rem 1rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "1.5rem" }}>Online Toolbox could not load this page</h1>
        <p style={{ color: "#52525b" }}>Please reload the page. If it keeps happening, open the home page and choose the tool from there.</p>
        <p><button onClick={() => reset()} style={{ padding: "0.5rem 1rem", marginRight: 8 }}>Try again</button><a href="/">Home</a></p>
      </body>
    </html>
  );
}
