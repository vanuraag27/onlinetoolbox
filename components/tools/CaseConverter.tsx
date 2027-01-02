"use client";
import { useState } from "react";
import TextTool from "../TextTool";

const words = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w.toLowerCase());
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
const modes: Record<string, (s: string) => string> = {
  UPPERCASE: (s) => s.toUpperCase(),
  lowercase: (s) => s.toLowerCase(),
  "Title Case": (s) => s.toLowerCase().replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase()),
  "Sentence case": (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
  camelCase: (s) => words(s).map((w, i) => (i ? cap(w) : w)).join(""),
  PascalCase: (s) => words(s).map(cap).join(""),
  snake_case: (s) => words(s).join("_"),
  "kebab-case": (s) => words(s).join("-"),
  CONSTANT_CASE: (s) => words(s).join("_").toUpperCase(),
  "aLtErNaTiNg cAsE": (s) => [...s].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join(""),
};

export default function CaseConverter() {
  const [mode, setMode] = useState("Title Case");
  return (
    <TextTool
      sample="the quick brown fox. jumps over the lazy dog!"
      transform={(s) => modes[mode](s)}
      downloadName="converted.txt"
      controls={
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Case style">
          {Object.keys(modes).map((m) => (
            <button key={m} role="radio" aria-checked={mode === m} className={`btn ${mode === m ? "btn-primary" : ""}`} onClick={() => setMode(m)}>{m}</button>
          ))}
        </div>
      }
    />
  );
}
