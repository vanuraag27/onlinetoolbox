"use client";
import { ReactNode, useState } from "react";
import { Copy, Search } from "lucide-react";
import { Table } from "../CalcTool";
import { useApp } from "../Providers";
import { ageBetween, doh, DnsRec, ipKind, normDomain, parseRdap } from "@/lib/net";

const Err = ({ m }: { m: string }) => (m ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{m}</p> : null);
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">{rows.map(([l, v]) => <div key={l} className="flex justify-between gap-4 py-1.5"><dt className="text-zinc-600 dark:text-zinc-400">{l}</dt><dd className="break-all text-right">{v}</dd></div>)}</dl>;
function Form({ value, set, go, busy, sample, ph, label = "Look up" }: { value: string; set: (s: string) => void; go: () => void; busy: boolean; sample: string; ph: string; label?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <input className="field min-w-64 flex-1" aria-label={ph} placeholder={ph} value={value} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
      <button className="btn btn-primary" disabled={busy || !value.trim()} onClick={go}><Search className="h-4 w-4" />{busy ? "Looking up…" : label}</button>
      <button className="btn" onClick={() => set(sample)}>Load sample</button><button className="btn" onClick={() => set("")}>Clear</button>
    </div>
  );
}
const Note = ({ children }: { children: ReactNode }) => <p className="text-sm text-zinc-600 dark:text-zinc-400">{children}</p>;

export function Nameserver() {
  const [q, setQ] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [res, setRes] = useState<{ d: string; ns: DnsRec[]; zone: string; nx: boolean } | null>(null); const { toast } = useApp();
  const go = async () => {
    const d = normDomain(q); if (!d) { setErr("Enter a domain name, such as example.com."); return; }
    setBusy(true); setErr(""); setRes(null);
    try { const r = await doh(d, "NS"); setRes({ d, ns: r.answers, zone: r.zone, nx: r.status === 3 }); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      <Form value={q} set={setQ} go={go} busy={busy} sample="example.com" ph="Domain name, e.g. example.com" /><Err m={err} />
      {res?.nx && <Err m={`${res.d} does not exist (NXDOMAIN).`} />}
      {res && !res.nx && (res.ns.length ? <><Table head={["Nameserver", "TTL (seconds)"]} rows={res.ns.map((r) => [r.data, r.ttl])} />
        <button className="btn" onClick={async () => { await navigator.clipboard.writeText(res.ns.map((r) => r.data).join("\n")).catch(() => {}); toast("Nameservers copied"); }}><Copy className="h-4 w-4" />Copy nameservers</button></>
        : <Note>No NS records found for {res.d}.{res.zone && ` It is part of the zone ${res.zone}. Try that domain instead.`}</Note>)}
      <Note>Queries go over HTTPS to Cloudflare DNS, with Google DNS as a backup. TTL is how long resolvers may cache the answer.</Note>
    </div>
  );
}

type Geo = { ip: string; city?: string; region?: string; country_name?: string; org?: string; timezone?: string; latitude?: number; longitude?: number; version?: string; error?: boolean; reason?: string };
async function geo(ip: string): Promise<Geo> { const r = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`), d = await r.json(); if (d.error) throw new Error(d.reason === "RateLimited" ? "The free location service is rate-limited right now. Try again in a few minutes." : `Location lookup failed: ${d.reason || "unknown error"}.`); return d; }
export function IpLookup() {
  const [q, setQ] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [g, setG] = useState<Geo | null>(null), [dns, setDns] = useState<{ a: DnsRec[]; aaaa: DnsRec[]; d: string } | null>(null);
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(""); setG(null); setDns(null); try { await fn(); } catch (e) { setErr((e as Error).message || "Lookup failed."); } setBusy(false); };
  const mine = () => run(async () => { const ip = (await (await fetch("https://api.ipify.org?format=json")).json()).ip; setG(await geo(ip)); });
  const go = () => run(async () => {
    const k = ipKind(q);
    if (k !== "domain") { setG(await geo(q.trim())); return; }
    const d = normDomain(q); if (!d) throw new Error("Enter an IP address or a domain name.");
    const [a, aaaa] = await Promise.all([doh(d, "A"), doh(d, "AAAA")]); setDns({ a: a.answers, aaaa: aaaa.answers, d });
    if (a.status === 3) throw new Error(`${d} does not exist (NXDOMAIN).`);
    const first = a.answers[0]?.data ?? aaaa.answers[0]?.data; if (first) try { setG(await geo(first)); } catch (e) { setErr((e as Error).message); }
  });
  return (
    <div className="space-y-4">
      <Form value={q} set={setQ} go={go} busy={busy} sample="example.com" ph="IP address or domain name" />
      <button className="btn" disabled={busy} onClick={mine}>Show my public IP</button><Err m={err} />
      {dns && <Rows rows={[["Domain", dns.d], ["IPv4 (A)", dns.a.map((r) => r.data).join(", ") || "none"], ["IPv6 (AAAA)", dns.aaaa.map((r) => r.data).join(", ") || "none"]]} />}
      {g && <Rows rows={[["IP address", g.ip], ["City", g.city || "n/a"], ["Region", g.region || "n/a"], ["Country", g.country_name || "n/a"], ["Network / ISP", g.org || "n/a"], ["Time zone", g.timezone || "n/a"], ["Coordinates", g.latitude != null ? `${g.latitude}, ${g.longitude}` : "n/a"]]} />}
      <Note>Your IP comes from ipify. Locations come from ipapi.co and are approximate, usually the ISP's city rather than a street address. Domains are resolved over HTTPS with Cloudflare DNS.</Note>
    </div>
  );
}

const D = (s?: string) => (s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "n/a");
export function DomainAge() {
  const [q, setQ] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [res, setRes] = useState<{ d: string; r: ReturnType<typeof parseRdap> } | null>(null);
  const go = async () => {
    const d = normDomain(q); if (!d) { setErr("Enter a domain name, such as example.com."); return; }
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch(`https://rdap.org/domain/${d}`);
      if (r.status === 404) throw new Error(`No registration record was found for ${d}. It may be unregistered, a subdomain, or its registry may not offer RDAP. Try the main domain.`);
      if (!r.ok) throw new Error("The registry did not return a record. Try again later.");
      setRes({ d, r: parseRdap(await r.json()) });
    } catch (e) { setErr(e instanceof TypeError ? "Could not reach the registry. Some registries block requests from web pages, so this domain cannot be checked here." : (e as Error).message); }
    setBusy(false);
  };
  const a = res?.r.registered ? ageBetween(new Date(res.r.registered), new Date()) : null, left = res?.r.expires ? Math.ceil((new Date(res.r.expires).getTime() - Date.now()) / 864e5) : null;
  return (
    <div className="space-y-4">
      <Form value={q} set={setQ} go={go} busy={busy} sample="example.com" ph="Domain name, e.g. example.com" label="Check age" /><Err m={err} />
      {res && <Rows rows={[["Domain", res.d], ["Age", a ? `${a.y} years, ${a.m} months, ${a.d} days (${a.days.toLocaleString()} days)` : "n/a"], ["Registered", D(res.r.registered)], ["Last updated", D(res.r.updated)], ["Expires", res.r.expires ? `${D(res.r.expires)}${left !== null ? (left >= 0 ? ` (in ${left} days)` : " (expired)") : ""}` : "n/a"], ["Registrar", res.r.registrar || "n/a"], ["Status", res.r.status.join(", ") || "n/a"], ["Nameservers", res.r.nameservers.join(", ") || "n/a"]]} />}
      <Note>Data comes from public RDAP records through rdap.org. Use the main registrable domain (example.com, not www.example.com). A few registries block browser requests or do not offer RDAP.</Note>
    </div>
  );
}
