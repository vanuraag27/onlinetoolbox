"use client";
import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
export default function FileDrop({ multiple = false, onFiles }: { multiple?: boolean; onFiles: (f: File[]) => void }) {
  const ref = useRef<HTMLInputElement>(null); const [over, setOver] = useState(false), [err, setErr] = useState("");
  const take = (list: FileList | null) => {
    const f = [...(list || [])].filter((x) => x.type.startsWith("image/"));
    if (!f.length) { setErr("Please choose an image file (JPG, PNG, WebP or GIF)."); return; }
    setErr(""); onFiles(multiple ? f : f.slice(0, 1));
  };
  return (
    <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={`rounded-xl border-2 border-dashed p-8 text-center ${over ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950" : "border-zinc-300 dark:border-zinc-700"}`}>
      <ImagePlus className="mx-auto h-8 w-8 text-zinc-400" aria-hidden />
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Drag and drop {multiple ? "images" : "an image"} here. Files stay on your device.</p>
      <button className="btn btn-primary mt-3" onClick={() => ref.current?.click()}>Choose {multiple ? "images" : "an image"}</button>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      {err && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{err}</p>}
    </div>
  );
}
