"use client";
import { useEffect, useMemo, useState } from "react";
import { Download, Eraser, FileText, Plus, Trash2 } from "lucide-react";
import { richPdf } from "@/lib/pdf";
import { Edu, emptyResume, Exp, R, resumeBlocks, sampleResume } from "@/lib/resume";
import { saveBlob } from "@/lib/image";

const KEY = "th:resume";
export default function ResumeBuilder() {
  const [r, setR] = useState<R>(emptyResume), [ready, setReady] = useState(false);
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) setR({ ...emptyResume, ...JSON.parse(s) }); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} }, [r, ready]);
  const blocks = useMemo(() => resumeBlocks(r), [r]), pdf = useMemo(() => richPdf(blocks), [blocks]);
  const f = (k: keyof R) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setR({ ...r, [k]: e.target.value });
  const upE = (i: number, k: keyof Exp, v: string) => setR({ ...r, exp: r.exp.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const upD = (i: number, k: keyof Edu, v: string) => setR({ ...r, edu: r.edu.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const inp = (l: string, k: keyof R) => <label className="block text-sm">{l}<input className="field mt-1" value={r[k] as string} onChange={f(k)} /></label>;
  const small = (v: string, on: (s: string) => void, p: string) => <input className="field" aria-label={p} placeholder={p} value={v} onChange={(e) => on(e.target.value)} />;
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2"><button className="btn" onClick={() => setR(sampleResume)}><FileText className="h-4 w-4" />Load sample</button><button className="btn" onClick={() => setR(emptyResume)}><Eraser className="h-4 w-4" />Clear</button>
          <label className="flex items-center gap-2 text-sm">Accent color<input type="color" value={r.color} onChange={f("color")} className="h-9 w-10" /></label></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{inp("Full name", "name")}{inp("Job title", "title")}{inp("Email", "email")}{inp("Phone", "phone")}{inp("Location", "location")}{inp("Website or LinkedIn", "link")}</div>
        <label className="block text-sm">Summary<textarea className="field mt-1 h-24" value={r.summary} onChange={f("summary")} /></label>
        <fieldset className="space-y-3"><legend className="font-medium">Experience</legend>
          {r.exp.map((e, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{small(e.role, (v) => upE(i, "role", v), "Job title")}{small(e.company, (v) => upE(i, "company", v), "Company")}</div>
              {small(e.dates, (v) => upE(i, "dates", v), "Dates, e.g. 2022 – Present")}
              <textarea className="field h-24" aria-label="Achievements, one per line" placeholder="Achievements, one per line" value={e.bullets} onChange={(ev) => upE(i, "bullets", ev.target.value)} />
              <button className="btn" onClick={() => setR({ ...r, exp: r.exp.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" />Remove</button>
            </div>))}
          <button className="btn" onClick={() => setR({ ...r, exp: [...r.exp, { role: "", company: "", dates: "", bullets: "" }] })}><Plus className="h-4 w-4" />Add experience</button></fieldset>
        <fieldset className="space-y-3"><legend className="font-medium">Education</legend>
          {r.edu.map((e, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{small(e.degree, (v) => upD(i, "degree", v), "Degree")}{small(e.school, (v) => upD(i, "school", v), "School")}</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{small(e.dates, (v) => upD(i, "dates", v), "Dates")}{small(e.details, (v) => upD(i, "details", v), "Details (optional)")}</div>
              <button className="btn" onClick={() => setR({ ...r, edu: r.edu.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" />Remove</button>
            </div>))}
          <button className="btn" onClick={() => setR({ ...r, edu: [...r.edu, { degree: "", school: "", dates: "", details: "" }] })}><Plus className="h-4 w-4" />Add education</button></fieldset>
        <label className="block text-sm">Skills (separate with commas)<textarea className="field mt-1 h-16" value={r.skills} onChange={f("skills")} /></label>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" disabled={!blocks.length} onClick={() => saveBlob(new Blob([pdf.bytes as BlobPart], { type: "application/pdf" }), `${(r.name.trim() || "resume").replace(/\s+/g, "-")}-resume.pdf`)}><Download className="h-4 w-4" />Download PDF</button>
          <span className="text-sm text-zinc-600 dark:text-zinc-400">{blocks.length ? `${pdf.pages} page${pdf.pages > 1 ? "s" : ""}. Draft saved in this browser.` : "Fill in your details to see the preview."}</span>
        </div>
        {pdf.replaced > 0 && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">{pdf.replaced} character{pdf.replaced > 1 ? "s" : ""} outside the Latin set (such as Hindi or emoji) will show as “?” in the PDF.</p>}
        <div aria-label="Resume preview" className="max-w-[595px] rounded-lg bg-white p-5 text-zinc-900 sm:p-12 shadow-lg ring-1 ring-zinc-200 dark:ring-zinc-700" style={{ minHeight: 400 }}>
          {blocks.map((b, i) => b.rule ? <hr key={i} style={{ borderColor: b.color ?? "#d1d5db", marginTop: b.before ?? 4 }} /> :
            <p key={i} style={{ fontSize: (b.size ?? 10) * 1.1, fontWeight: b.bold ? 700 : 400, color: b.color ?? "#111827", marginTop: b.before ?? 0, paddingLeft: b.indent ?? 0, textAlign: b.center ? "center" : "left", lineHeight: 1.3, whiteSpace: "pre-wrap" }}>{b.text}</p>)}
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Plain, single-column layout that applicant tracking systems read well. It has no photo, which is the usual advice for ATS-friendly resumes.</p>
      </div>
    </div>
  );
}
