"use client";
import { useEffect, useMemo, useState } from "react";
import { Copy, Download, RefreshCw } from "lucide-react";
import GenTool, { GField } from "../GenTool";
import { useApp } from "../Providers";
import { placeholderSvg, svgDataUri } from "@/lib/placeholder";
import { canvasBlob, saveBlob } from "@/lib/image";
import { entropyBits, generatePassword, strength, PwOpts } from "@/lib/password";
import { fakeAddresses, fakePeople, COUNTRIES, LOCALES } from "@/lib/fake";

type V = Record<string, string>;
const int = (s: string, a: number, b: number, l: string) => { const x = Math.floor(Number(s)); if (!Number.isFinite(x) || x < a || x > b) throw new Error(`${l} must be a whole number from ${a} to ${b}.`); return x; };
const csv = (rows: string[][]) => rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n");

const nameFields: GField[] = [
  { key: "n", label: "How many (1 to 100)", def: "10", kind: "number" }, { key: "g", label: "Gender", def: "Any", kind: "select", options: ["Any", "Male", "Female"] },
  { key: "loc", label: "Region", def: "India", kind: "select", options: LOCALES }, { key: "dom", label: "Email domain", def: "example.com", kind: "select", options: ["example.com", "example.org", "example.net"] },
  { key: "f", label: "Format", def: "CSV", kind: "select", options: ["CSV", "JSON", "Names only"] },
];
const nameGen = (v: V, r: () => number) => { const p = fakePeople(int(v.n, 1, 100, "How many"), v.g, v.loc, v.dom, r); return v.f === "JSON" ? JSON.stringify(p, null, 2) : v.f === "Names only" ? p.map((x) => x.name).join("\n") : csv([["name", "gender", "username", "email"], ...p.map((x) => [x.name, x.gender, x.username, x.email])]); };
export const FakeNames = () => <GenTool random fields={nameFields} generate={nameGen} file={(v) => (v.f === "JSON" ? "people.json" : v.f === "CSV" ? "people.csv" : "names.txt")} />;

const addrFields: GField[] = [
  { key: "n", label: "How many (1 to 50)", def: "5", kind: "number" }, { key: "c", label: "Country", def: "India", kind: "select", options: COUNTRIES },
  { key: "f", label: "Format", def: "Text", kind: "select", options: ["Text", "CSV", "JSON"] },
];
const addrGen = (v: V, r: () => number) => { const a = fakeAddresses(int(v.n, 1, 50, "How many"), v.c, r); return v.f === "JSON" ? JSON.stringify(a.map(({ full, ...x }) => x), null, 2) : v.f === "CSV" ? csv([["street", "city", "region", "postcode", "country", "phone"], ...a.map((x) => [x.street, x.city, x.region, x.postcode, x.country, x.phone])]) : a.map((x) => `${x.full}\nPhone: ${x.phone}`).join("\n\n"); };
export const FakeAddresses = () => (<div className="space-y-4"><GenTool random fields={addrFields} generate={addrGen} file={(v) => (v.f === "JSON" ? "addresses.json" : v.f === "CSV" ? "addresses.csv" : "addresses.txt")} />
  <p className="text-sm text-zinc-600 dark:text-zinc-400">These addresses are made up for testing forms and databases. A generated address may happen to match a real one, so never use it to represent a real person or place.</p></div>);

export function Placeholder() {
  const [w, setW] = useState("600"), [h, setH] = useState("400"), [bg, setBg] = useState("#e5e7eb"), [fg, setFg] = useState("#374151"), [label, setLabel] = useState(""); const { toast } = useApp();
  const W = Math.round(+w), H = Math.round(+h), ok = W >= 1 && H >= 1 && W <= 4000 && H <= 4000;
  const svg = useMemo(() => (ok ? placeholderSvg(W, H, bg, fg, label) : ""), [ok, W, H, bg, fg, label]), uri = svg ? svgDataUri(svg) : "";
  const copy = async (s: string, m: string) => { await navigator.clipboard.writeText(s).catch(() => {}); toast(m); };
  const png = async () => { const i = new Image(); i.src = uri; await i.decode(); const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d")!.drawImage(i, 0, 0); saveBlob(await canvasBlob(c, "image/png"), `placeholder-${W}x${H}.png`); };
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2"><label className="text-sm">Width (px)<input className="field mt-1" inputMode="numeric" value={w} onChange={(e) => setW(e.target.value)} /></label><label className="text-sm">Height (px)<input className="field mt-1" inputMode="numeric" value={h} onChange={(e) => setH(e.target.value)} /></label></div>
        <label className="block text-sm">Label (default: size)<input className="field mt-1" value={label} onChange={(e) => setLabel(e.target.value)} /></label>
        <div className="flex gap-4"><label className="flex items-center gap-2 text-sm">Background<input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></label><label className="flex items-center gap-2 text-sm">Text<input type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></label></div>
        <div className="flex flex-wrap gap-2">{[[300, 250], [728, 90], [1280, 720], [150, 150]].map(([a, b]) => <button key={a + "x" + b} className="btn" onClick={() => { setW(String(a)); setH(String(b)); }}>{a}×{b}</button>)}</div>
        {!ok && <p role="alert" className="text-sm text-red-600 dark:text-red-400">Width and height must each be from 1 to 4000.</p>}
      </div>
      <div className="space-y-3">
        {ok && <div className="overflow-auto rounded-lg border border-zinc-200 p-2 dark:border-zinc-800"><img src={uri} alt={`Placeholder ${W} by ${H}`} style={{ maxWidth: "100%", height: "auto" }} /></div>}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={!ok} onClick={() => saveBlob(new Blob([svg], { type: "image/svg+xml" }), `placeholder-${W}x${H}.svg`)}><Download className="h-4 w-4" />SVG</button>
          <button className="btn btn-primary" disabled={!ok} onClick={png}><Download className="h-4 w-4" />PNG</button>
          <button className="btn" disabled={!ok} onClick={() => copy(uri, "Data URI copied")}><Copy className="h-4 w-4" />Copy data URI</button>
          <button className="btn" disabled={!ok} onClick={() => copy(`<img src="${uri}" width="${W}" height="${H}" alt="">`, "HTML copied")}><Copy className="h-4 w-4" />Copy &lt;img&gt; tag</button>
        </div>
      </div>
    </div>
  );
}

export function Password() {
  const [o, setO] = useState<PwOpts>({ length: 16, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false }), [pw, setPw] = useState(""), [err, setErr] = useState(""); const { toast } = useApp();
  const make = (x: PwOpts = o) => { try { setPw(generatePassword(x)); setErr(""); } catch (e) { setPw(""); setErr((e as Error).message); } };
  useEffect(() => make(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p: Partial<PwOpts>) => { const x = { ...o, ...p }; setO(x); make(x); };
  const bits = err ? 0 : entropyBits(o), s = strength(bits), pct = Math.min(100, (bits / 100) * 100), col = bits < 40 ? "bg-red-500" : bits < 60 ? "bg-amber-500" : bits < 80 ? "bg-lime-500" : "bg-emerald-500";
  const chk = (k: keyof PwOpts, l: string) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o[k] as boolean} onChange={(e) => set({ [k]: e.target.checked })} />{l}</label>;
  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex gap-2"><output aria-live="polite" className="field min-h-12 flex-1 break-all font-mono text-lg">{pw}</output>
        <button className="btn" disabled={!pw} aria-label="Copy password" onClick={async () => { await navigator.clipboard.writeText(pw).catch(() => {}); toast("Password copied"); }}><Copy className="h-4 w-4" />Copy</button>
        <button className="btn btn-primary" aria-label="Generate a new password" onClick={() => make()}><RefreshCw className="h-4 w-4" />New</button></div>
      <div><div className="h-2 rounded bg-zinc-200 dark:bg-zinc-800"><div className={`h-2 rounded ${col}`} style={{ width: `${pct}%` }} /></div><p className="mt-1 text-sm">{err ? "" : `${s} (about ${Math.round(bits)} bits of entropy)`}</p></div>
      <label className="block text-sm">Length: {o.length}<input type="range" min={6} max={128} value={o.length} onChange={(e) => set({ length: +e.target.value })} className="w-full accent-indigo-600" /></label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{chk("upper", "Uppercase (A–Z)")}{chk("lower", "Lowercase (a–z)")}{chk("digits", "Numbers (0–9)")}{chk("symbols", "Symbols (!@#$…)")}{chk("noAmbiguous", "Avoid look-alike characters (I l 1 O 0 o |)")}</div>
      {err && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{err}</p>}
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Passwords are made in your browser with its secure random generator and are never sent anywhere. Use a different password for every account, and a password manager to store them.</p>
    </div>
  );
}
