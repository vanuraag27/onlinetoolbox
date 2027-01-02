"use client";
import { useState } from "react";
import { Copy } from "lucide-react";
import TextTool from "../TextTool";
import CalcTool, { Table } from "../CalcTool";
import { useApp } from "../Providers";
import { mulberry32 } from "@/lib/text";
import * as t from "@/lib/text";
import { fmt } from "@/lib/finance";

const Seg = ({ value, set, options, label }: { value: string; set: (s: string) => void; options: string[]; label: string }) => (
  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>{options.map((o) => <button key={o} role="radio" aria-checked={value === o} className={`btn ${value === o ? "btn-primary" : ""}`} onClick={() => set(o)}>{o}</button>)}</div>
);
const Check = ({ label, on, set }: { label: string; on: boolean; set: (b: boolean) => void }) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{label}</label>;
const SAMPLE = "The quick brown fox jumps over the lazy dog.\nPack my box with five dozen liquor jugs.\nHow vexingly quick daft zebras jump!";

export function Counter() {
  const Tool = () => (
    <CalcTool file="counts.txt" fields={[{ key: "t", label: "Your text", def: "", sample: SAMPLE, kind: "area" }]}
      compute={(v) => { const s = t.stats(v.t); return { rows: [["Words", fmt(s.words, 0)], ["Characters (with spaces)", fmt(s.chars, 0)], ["Characters (no spaces)", fmt(s.noSpace, 0)], ["Sentences", fmt(s.sentences, 0)], ["Paragraphs", fmt(s.paragraphs, 0)], ["Average word length", fmt(s.avg, 1)]] }; }} />
  );
  return <Tool />;
}

export function Duplicates() {
  const [s, setS] = useState(""); const { toast } = useApp();
  const freq = t.dupFreq(s);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => setS("This is is a test test of the the duplicate word checker. The checker finds words that repeat in the text, and the text keeps going.")}>Load sample</button>
        <button className="btn" onClick={() => setS("")}>Clear</button>
        <button className="btn btn-primary" onClick={() => setS(t.removeConsecutiveDup(s))}>Remove consecutive duplicates</button>
        <button className="btn" disabled={!s} onClick={async () => { await navigator.clipboard.writeText(s).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy text</button>
      </div>
      <textarea aria-label="Your text" className="field h-48" value={s} onChange={(e) => setS(e.target.value)} />
      {s && (freq.length ? <><p className="text-sm">{freq.length} repeated word{freq.length > 1 ? "s" : ""} found (not case-sensitive).</p><Table head={["Word", "Times used"]} rows={freq} /></> : <p className="text-sm text-zinc-600 dark:text-zinc-400">No repeated words found.</p>)}
    </div>
  );
}

export function Reverse() {
  const [m, setM] = useState("Whole text");
  return <TextTool sample={SAMPLE} transform={(s) => t.reverseText(s, m)} downloadName="reversed.txt" controls={<Seg label="Mode" value={m} set={setM} options={["Whole text", "Each word", "Word order"]} />} />;
}

export function SortLines() {
  const [m, setM] = useState("A to Z"), [cs, setCs] = useState(false), [seed, setSeed] = useState(1);
  return <TextTool sample={"banana\nApple\ncherry\n10\n2\ndate"} transform={(s) => t.sortLines(s, m, cs, mulberry32(seed))} downloadName="sorted.txt"
    controls={<div className="space-y-2"><Seg label="Sort order" value={m} set={setM} options={["A to Z", "Z to A", "Shortest first", "Longest first", "Numeric", "Random"]} />
      <div className="flex items-center gap-4"><Check label="Case-sensitive" on={cs} set={setCs} />{m === "Random" && <button className="btn" onClick={() => setSeed((x) => x + 1)}>Shuffle again</button>}</div></div>} />;
}

export function RemoveLines() {
  const [p, setP] = useState("fox"), [rx, setRx] = useState(false), [keep, setKeep] = useState("Remove matching lines"), [cs, setCs] = useState(false);
  return <TextTool sample={SAMPLE} transform={(s) => t.filterLines(s, p, rx, keep.startsWith("Keep"), cs)} downloadName="filtered.txt"
    controls={<div className="space-y-2"><input className="field" aria-label="Text or pattern to match" value={p} onChange={(e) => setP(e.target.value)} placeholder="Word or pattern to match" />
      <Seg label="Action" value={keep} set={setKeep} options={["Remove matching lines", "Keep only matching lines"]} />
      <div className="flex gap-4"><Check label="Regular expression" on={rx} set={setRx} /><Check label="Case-sensitive" on={cs} set={setCs} /></div></div>} />;
}

export function BreakLines() {
  const [r, setR] = useState("Space"), [custom, setCustom] = useState(" | "), [keep, setKeep] = useState(false);
  const repl = r === "Space" ? " " : r === "Comma" ? ", " : custom;
  return <TextTool sample={"Line one\nLine two\nLine three\n\nNew paragraph\nsecond line"} transform={(s) => t.breakLines(s, repl, keep)} downloadName="joined.txt"
    controls={<div className="space-y-2"><Seg label="Replace line breaks with" value={r} set={setR} options={["Space", "Comma", "Custom"]} />
      {r === "Custom" && <input className="field" aria-label="Custom separator" value={custom} onChange={(e) => setCustom(e.target.value)} />}
      <Check label="Keep paragraph breaks" on={keep} set={setKeep} /></div>} />;
}

export function Slug() {
  const [sep, setSep] = useState("-");
  return <TextTool sample={"Café Menu: 10 Best Dishes!\nHello, World"} inputLabel="Titles (one per line)" outputLabel="Slugs" transform={(s) => t.slugify(s, sep)} downloadName="slugs.txt"
    controls={<Seg label="Separator" value={sep} set={setSep} options={["-", "_"]} />} />;
}

export function AsciiArt() {
  const [fill, setFill] = useState("█"), [scale, setScale] = useState("1");
  return <TextTool sample="HELLO 2026" inputLabel="Text (letters, numbers, space, ! ? . -)" outputLabel="Block art" transform={(s) => t.asciiArt(s, fill, +scale)} downloadName="ascii-art.txt"
    controls={<div className="space-y-2"><Seg label="Fill character" value={fill} set={setFill} options={["█", "#", "@", "*"]} /><Seg label="Width" value={scale} set={setScale} options={["1", "2"]} /></div>} />;
}

export function Fancy() {
  const [s, setS] = useState(""); const { toast } = useApp();
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><button className="btn" onClick={() => setS("Hello World 2026")}>Load sample</button><button className="btn" onClick={() => setS("")}>Clear</button></div>
      <textarea aria-label="Your text" className="field h-24" value={s} onChange={(e) => setS(e.target.value)} placeholder="Type your text" />
      {s && <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">{t.FANCY.map(([n, f]) => (
        <li key={n} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <div className="min-w-0"><p className="text-xs text-zinc-500">{n}</p><p className="break-words text-lg">{f(s)}</p></div>
          <button className="btn shrink-0" aria-label={`Copy ${n}`} onClick={async () => { await navigator.clipboard.writeText(f(s)).catch(() => {}); toast(`${n} copied`); }}><Copy className="h-4 w-4" /></button>
        </li>))}</ul>}
    </div>
  );
}
