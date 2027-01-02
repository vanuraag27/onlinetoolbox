"use client";
import { ReactNode, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, ExternalLink, Link2, Search } from "lucide-react";
import { useApp } from "../Providers";
import { httpUrl, isIfsc } from "@/lib/misc";

const Err = ({ m }: { m: string }) => (m ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{m}</p> : null);
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">{rows.map(([l, v]) => <div key={l} className="flex justify-between gap-4 py-1.5"><dt className="text-zinc-600 dark:text-zinc-400">{l}</dt><dd className="break-words text-right">{v}</dd></div>)}</dl>;

async function shorten(url: string, alias: string): Promise<string> {
  try {
    const q = new URLSearchParams({ format: "json", url }); if (alias) q.set("shorturl", alias);
    const d = await (await fetch(`https://is.gd/create.php?${q}`)).json();
    if (d.shorturl) return d.shorturl as string; if (d.errormessage) throw Object.assign(new Error(d.errormessage), { final: true });
  } catch (e) { if ((e as { final?: boolean }).final) throw e; }
  if (alias) throw new Error("Custom names need the is.gd service, which could not be reached. Remove the custom name to use a backup service.");
  try { const d = await (await fetch("https://cleanuri.com/api/v1/shorten", { method: "POST", body: new URLSearchParams({ url }) })).json(); if (d.result_url) return d.result_url as string; } catch { /* next */ }
  try { const t = (await (await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`)).text()).trim(); if (/^https?:\/\//.test(t)) return t; } catch { /* give up */ }
  throw new Error("Could not shorten that link. The free services may be busy or blocked on your network. Try again later.");
}
type H = { long: string; short: string };
export function UrlShortener() {
  const [url, setUrl] = useState(""), [alias, setAlias] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [res, setRes] = useState<H | null>(null), [qr, setQr] = useState(""), [hist, setHist] = useState<H[]>([]); const { toast } = useApp();
  useEffect(() => { try { setHist(JSON.parse(localStorage.getItem("th:shortlinks") || "[]")); } catch { /* ignore */ } }, []);
  useEffect(() => { if (res) QRCode.toDataURL(res.short, { width: 160, margin: 1 }).then(setQr).catch(() => setQr("")); else setQr(""); }, [res]);
  const go = async () => {
    const u = httpUrl(url); if (!u) { setErr("Enter a full web address, such as https://example.com/page."); return; }
    if (alias && !/^[A-Za-z0-9_]{5,30}$/.test(alias)) { setErr("A custom name uses 5 to 30 letters, numbers or underscores."); return; }
    setBusy(true); setErr(""); setRes(null);
    try { const s = await shorten(u, alias.trim()), item = { long: u, short: s }; setRes(item); const h = [item, ...hist.filter((x) => x.short !== s)].slice(0, 10); setHist(h); try { localStorage.setItem("th:shortlinks", JSON.stringify(h)); } catch { /* ignore */ } }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  const copy = async (s: string) => { await navigator.clipboard.writeText(s).catch(() => {}); toast("Link copied"); };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2"><input className="field min-w-64 flex-1" aria-label="Long web address" placeholder="Paste a long link" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
        <button className="btn btn-primary" disabled={busy || !url.trim()} onClick={go}><Link2 className="h-4 w-4" />{busy ? "Shortening…" : "Shorten"}</button>
        <button className="btn" onClick={() => setUrl("https://example.com/a/very/long/page?utm_source=newsletter&utm_campaign=launch")}>Load sample</button><button className="btn" onClick={() => { setUrl(""); setAlias(""); setRes(null); setErr(""); }}>Clear</button></div>
      <label className="block text-sm">Custom name (optional, is.gd only)<input className="field mt-1 max-w-xs" value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="my_link_2026" /></label>
      <Err m={err} />
      {res && <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">{qr && <img src={qr} alt="QR code for the short link" width={96} height={96} />}
        <div className="min-w-0 flex-1"><a className="break-all text-lg font-semibold text-indigo-700 hover:underline dark:text-indigo-300" href={res.short} target="_blank" rel="noopener noreferrer">{res.short}</a>
          <div className="mt-2 flex gap-2"><button className="btn" onClick={() => copy(res.short)}><Copy className="h-4 w-4" />Copy</button><a className="btn" href={res.short} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Open</a></div></div></div>}
      {hist.length > 0 && <div><div className="flex items-center justify-between"><h2 className="text-sm font-medium">Recent links (saved in this browser)</h2><button className="text-sm underline" onClick={() => { setHist([]); try { localStorage.removeItem("th:shortlinks"); } catch { /* ignore */ } }}>Clear</button></div>
        <ul className="mt-2 space-y-1 text-sm">{hist.map((h) => <li key={h.short} className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-1.5 dark:border-zinc-800"><span className="min-w-0"><span className="font-medium">{h.short}</span><span className="block truncate text-zinc-600 dark:text-zinc-400">{h.long}</span></span><button className="btn" aria-label={`Copy ${h.short}`} onClick={() => copy(h.short)}><Copy className="h-4 w-4" /></button></li>)}</ul></div>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Links are shortened by free public services (is.gd, with CleanURI and TinyURL as backups). Anyone with the short link can open it, and the services may remove links or block some sites, so do not shorten private links.</p>
    </div>
  );
}

type Bank = { BANK: string; IFSC: string; BRANCH: string; ADDRESS: string; CITY: string; DISTRICT: string; STATE: string; CENTRE?: string; CONTACT?: string; MICR?: string; BANKCODE?: string; SWIFT?: string; NEFT: boolean; IMPS: boolean; RTGS: boolean; UPI: boolean };
export function Ifsc() {
  const [code, setCode] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [b, setB] = useState<Bank | null>(null); const { toast } = useApp();
  const go = async () => {
    const c = code.trim().toUpperCase(); if (!isIfsc(c)) { setErr("An IFSC code has 11 characters: 4 letters, a zero, then 6 letters or digits (for example SBIN0000001)."); return; }
    setBusy(true); setErr(""); setB(null);
    try { const r = await fetch(`https://ifsc.razorpay.com/${c}`); if (r.status === 404) throw new Error(`No branch was found for ${c}. Check the code and try again.`); if (!r.ok) throw new Error("The lookup service did not respond. Try again later."); setB(await r.json()); }
    catch (e) { setErr(e instanceof TypeError ? "Could not reach the lookup service. Check your connection and try again." : (e as Error).message); }
    setBusy(false);
  };
  const yes = (v: boolean) => <span className={v ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-500"}>{v ? "Available" : "Not available"}</span>;
  const copy = async (s: string) => { await navigator.clipboard.writeText(s).catch(() => {}); toast("Copied to clipboard"); };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap gap-2"><input className="field min-w-56 flex-1 uppercase" aria-label="IFSC code" placeholder="e.g. SBIN0000001" maxLength={11} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
        <button className="btn btn-primary" disabled={busy || !code.trim()} onClick={go}><Search className="h-4 w-4" />{busy ? "Checking…" : "Check"}</button><button className="btn" onClick={() => setCode("SBIN0000001")}>Load sample</button><button className="btn" onClick={() => { setCode(""); setB(null); setErr(""); }}>Clear</button></div>
      <Err m={err} />
      {b && <><Rows rows={[["Bank", b.BANK], ["Branch", b.BRANCH], ["IFSC", b.IFSC], ["Address", b.ADDRESS], ["City", b.CITY], ["District", b.DISTRICT], ["State", b.STATE], ["MICR", b.MICR || "n/a"], ["Bank code", b.BANKCODE || "n/a"], ["SWIFT", b.SWIFT || "n/a"], ["Contact", b.CONTACT || "n/a"], ["NEFT", yes(b.NEFT)], ["IMPS", yes(b.IMPS)], ["RTGS", yes(b.RTGS)], ["UPI", yes(b.UPI)]]} />
        <div className="flex gap-2"><button className="btn" onClick={() => copy(b.IFSC)}><Copy className="h-4 w-4" />Copy IFSC</button><button className="btn" onClick={() => copy(`${b.BANK}, ${b.BRANCH}\n${b.ADDRESS}\nIFSC: ${b.IFSC}`)}><Copy className="h-4 w-4" />Copy details</button></div></>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Branch details come from Razorpay&apos;s free IFSC API, which is based on the Reserve Bank of India&apos;s lists. Confirm the code with your bank before sending large payments.</p>
    </div>
  );
}
