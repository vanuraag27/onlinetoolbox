export const LANGS: [string, string][] = "af:Afrikaans,sq:Albanian,ar:Arabic,hy:Armenian,az:Azerbaijani,eu:Basque,be:Belarusian,bn:Bengali,bs:Bosnian,bg:Bulgarian,ca:Catalan,zh-CN:Chinese (Simplified),zh-TW:Chinese (Traditional),hr:Croatian,cs:Czech,da:Danish,nl:Dutch,en:English,eo:Esperanto,et:Estonian,fi:Finnish,fr:French,gl:Galician,ka:Georgian,de:German,el:Greek,gu:Gujarati,he:Hebrew,hi:Hindi,hu:Hungarian,is:Icelandic,id:Indonesian,ga:Irish,it:Italian,ja:Japanese,kn:Kannada,kk:Kazakh,ko:Korean,lv:Latvian,lt:Lithuanian,mk:Macedonian,ms:Malay,ml:Malayalam,mt:Maltese,mr:Marathi,ne:Nepali,no:Norwegian,fa:Persian,pl:Polish,pt:Portuguese,pa:Punjabi,ro:Romanian,ru:Russian,sr:Serbian,sk:Slovak,sl:Slovenian,es:Spanish,sw:Swahili,sv:Swedish,ta:Tamil,te:Telugu,th:Thai,tr:Turkish,uk:Ukrainian,ur:Urdu,vi:Vietnamese,cy:Welsh".split(",").map((x) => { const i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1)] as [string, string]; });

// Split text into pieces of at most `max` characters, preferring sentence and then word boundaries.
export function chunkText(text: string, max: number): string[] {
  const pieces = text.split(/(?<=[.!?。！？])\s+|\n+/).map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  const push = (p: string) => { const last = out[out.length - 1]; if (last !== undefined && last.length + 1 + p.length <= max) out[out.length - 1] = last + " " + p; else out.push(p); };
  for (let p of pieces) {
    while (p.length > max) { let cut = p.lastIndexOf(" ", max); if (cut < max / 2) cut = max; push(p.slice(0, cut).trim()); p = p.slice(cut).trim(); }
    if (p) push(p);
  }
  return out;
}
const decode = (s: string) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const LINGVA: Record<string, string> = { "zh-CN": "zh", "zh-TW": "zh_HANT" };

// Tries MyMemory first, then the Lingva public instance. Both are keyless and rate-limited.
export async function translateChunk(q: string, src: string, tgt: string, signal?: AbortSignal): Promise<string> {
  try {
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${src === "auto" ? "Autodetect" : src}|${tgt}`, { signal });
    const d = await r.json(), t: string = d?.responseData?.translatedText ?? "";
    if (Number(d.responseStatus) === 200 && t && !/MYMEMORY WARNING|INVALID/i.test(t)) return decode(t);
  } catch (e) { if (signal?.aborted) throw e; }
  try {
    const m = (c: string) => LINGVA[c] ?? c;
    const r = await fetch(`https://lingva.ml/api/v1/${src === "auto" ? "auto" : m(src)}/${m(tgt)}/${encodeURIComponent(q)}`, { signal });
    const d = await r.json(); if (d?.translation) return d.translation as string;
  } catch (e) { if (signal?.aborted) throw e; }
  throw new Error("Translation failed. The free services may be busy or over their daily limit. Try again later or translate less text.");
}
