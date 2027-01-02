"use client";
import { useState } from "react";
import { Copy } from "lucide-react";
import { useApp } from "../Providers";
import * as c from "@/lib/convert";

const fmt = {
  hex: (v: c.RGB) => c.rgbToHex(v),
  rgb: (v: c.RGB) => `rgb(${v.r}, ${v.g}, ${v.b})`,
  hsl: (v: c.RGB) => { const [h, s, l] = c.rgbToHsl(v); return `hsl(${h}, ${s}%, ${l}%)`; },
};
const parse = { hex: c.parseHex, rgb: c.parseRgb, hsl: c.parseHsl };

export default function ColorConverter() {
  const [rgb, setRgb] = useState<c.RGB>({ r: 79, g: 70, b: 229 });
  const [edit, setEdit] = useState<{ k: string; v: string } | null>(null);
  const { toast } = useApp();
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
      <div>
        <div className="h-32 rounded-xl border border-zinc-300 dark:border-zinc-700" style={{ background: c.rgbToHex(rgb) }} aria-label="Color preview" />
        <label className="mt-3 flex items-center gap-2 text-sm">Pick a color
          <input type="color" value={c.rgbToHex(rgb).toLowerCase()} onChange={(e) => setRgb(c.parseHex(e.target.value)!)} className="h-9 w-14 cursor-pointer" />
        </label>
        <button className="btn mt-3" onClick={() => setRgb({ r: 79, g: 70, b: 229 })}>Load sample</button>
      </div>
      <div className="space-y-3">
        {(["hex", "rgb", "hsl"] as const).map((k) => {
          const val = edit?.k === k ? edit.v : fmt[k](rgb);
          const bad = edit?.k === k && !parse[k](edit.v);
          return (
            <div key={k}>
              <label htmlFor={k} className="text-sm font-medium">{k.toUpperCase()}</label>
              <div className="flex gap-2">
                <input id={k} className="field font-mono" aria-invalid={bad} value={val}
                  onChange={(e) => { setEdit({ k, v: e.target.value }); const p = parse[k](e.target.value); if (p) setRgb(p); }}
                  onBlur={() => setEdit(null)} />
                <button className="btn" onClick={async () => { await navigator.clipboard.writeText(fmt[k](rgb)).catch(() => {}); toast(`${k.toUpperCase()} copied`); }}><Copy className="h-4 w-4" />Copy</button>
              </div>
              {bad && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">Not a valid {k.toUpperCase()} value yet.</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
