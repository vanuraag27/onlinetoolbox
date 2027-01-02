"use client";
import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT } from "@/lib/site";

declare global { interface Window { adsbygoogle?: unknown[] } }
// One responsive ad unit. It renders nothing until the publisher ID and this unit's number are set in lib/site.ts.
export default function AdSlot({ slot }: { slot: string }) {
  const done = useRef(false), on = !!ADSENSE_CLIENT && !!slot;
  useEffect(() => {
    if (!on || done.current) return; done.current = true;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* a blocked ad must never break the page */ }
  }, [on]);
  if (!on) return null;
  return (
    <aside aria-label="Advertisement" className="mx-auto my-10 max-w-3xl px-4">
      <p className="mb-1 text-center text-xs text-zinc-500">Advertisement</p>
      <div style={{ minHeight: 100 }}><ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" /></div>
    </aside>
  );
}
