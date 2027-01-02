"use client";
import { useEffect, useRef, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Copy, Download, Eraser, FileText, Italic, Strikethrough, Underline } from "lucide-react";
import { useApp } from "../Providers";

const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };
const load = (k: string) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const download = (text: string, name: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function TextEditor() {
  const [text, setText] = useState(""), [find, setFind] = useState(""), [rep, setRep] = useState(""), [cs, setCs] = useState(false);
  const { toast } = useApp();
  useEffect(() => setText(load("th:editor")), []);
  const upd = (v: string) => { setText(v); save("th:editor", v); };
  const re = find ? new RegExp(esc(find), cs ? "g" : "gi") : null, count = re ? (text.match(re) || []).length : 0;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => upd("Start typing here. Your text is saved in this browser automatically.")}><FileText className="h-4 w-4" />Load sample</button>
        <button className="btn" onClick={() => upd("")}><Eraser className="h-4 w-4" />Clear</button>
        <button className="btn" disabled={!text} onClick={async () => { await navigator.clipboard.writeText(text).catch(() => {}); toast("Copied to clipboard"); }}><Copy className="h-4 w-4" />Copy</button>
        <button className="btn btn-primary" disabled={!text} onClick={() => download(text, "document.txt")}><Download className="h-4 w-4" />Download .txt</button>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto_auto]">
        <input className="field" aria-label="Find" placeholder="Find" value={find} onChange={(e) => setFind(e.target.value)} />
        <input className="field" aria-label="Replace with" placeholder="Replace with" value={rep} onChange={(e) => setRep(e.target.value)} />
        <button className="btn" disabled={!count} onClick={() => upd(text.replace(re!, () => rep))}>Replace all{count ? ` (${count})` : ""}</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cs} onChange={(e) => setCs(e.target.checked)} />Match case</label>
      </div>
      <textarea aria-label="Document" className="field h-96 font-mono" value={text} onChange={(e) => upd(e.target.value)} />
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{words} words, {text.length} characters. Saved automatically in this browser.{find && ` ${count} match${count === 1 ? "" : "es"} for “${find}”.`}</p>
    </div>
  );
}

const FONTS = ["Arial", "Georgia", "Times New Roman", "Courier New", "Verdana", "Trebuchet MS"], SIZES = [10, 13, 16, 18, 24, 32, 48];
export function WordPad() {
  const ref = useRef<HTMLDivElement>(null); const { toast } = useApp();
  useEffect(() => { if (ref.current) ref.current.innerHTML = load("th:wordpad"); }, []);
  const cmd = (c: string, v?: string) => { ref.current?.focus(); document.execCommand("styleWithCSS", false, "true"); document.execCommand(c, false, v); persist(); };
  const persist = () => save("th:wordpad", ref.current?.innerHTML || "");
  const B = ({ c, icon: I, label }: { c: string; icon: typeof Bold; label: string }) => <button className="btn" aria-label={label} title={label} onMouseDown={(e) => { e.preventDefault(); cmd(c); }}><I className="h-4 w-4" /></button>;
  const text = () => ref.current?.innerText || "";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Formatting">
        <B c="bold" icon={Bold} label="Bold" /><B c="italic" icon={Italic} label="Italic" /><B c="underline" icon={Underline} label="Underline" /><B c="strikeThrough" icon={Strikethrough} label="Strikethrough" />
        <B c="justifyLeft" icon={AlignLeft} label="Align left" /><B c="justifyCenter" icon={AlignCenter} label="Align center" /><B c="justifyRight" icon={AlignRight} label="Align right" />
        <select aria-label="Font" className="field w-40" defaultValue="Arial" onChange={(e) => cmd("fontName", e.target.value)}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select>
        <select aria-label="Font size" className="field w-24" defaultValue="3" onChange={(e) => cmd("fontSize", e.target.value)}>{SIZES.map((s, i) => <option key={s} value={i + 1}>{s}px</option>)}</select>
        <label className="flex items-center gap-1 text-sm">Text<input type="color" defaultValue="#000000" onChange={(e) => cmd("foreColor", e.target.value)} className="h-8 w-10" /></label>
        <label className="flex items-center gap-1 text-sm">Highlight<input type="color" defaultValue="#ffff00" onChange={(e) => cmd("hiliteColor", e.target.value)} className="h-8 w-10" /></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => { if (ref.current) { ref.current.innerHTML = "<b>Welcome to Word Pad.</b> Select text and use the toolbar to change its <i>style</i>, <u>underline</u> or color."; persist(); } }}><FileText className="h-4 w-4" />Load sample</button>
        <button className="btn" onClick={() => { if (ref.current) { ref.current.innerHTML = ""; persist(); } }}><Eraser className="h-4 w-4" />Clear</button>
        <button className="btn" onClick={async () => { await navigator.clipboard.writeText(text()).catch(() => {}); toast("Copied as plain text"); }}><Copy className="h-4 w-4" />Copy text</button>
        <button className="btn btn-primary" onClick={() => download(text(), "wordpad.txt")}><Download className="h-4 w-4" />Download .txt</button>
      </div>
      <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label="Document" onInput={persist}
        className="min-h-96 rounded-lg border border-zinc-300 bg-white p-4 text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-zinc-700" />
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Saved automatically in this browser. The .txt download keeps the words but not the formatting.</p>
    </div>
  );
}
