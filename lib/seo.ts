export type Check = { label: string; status: "pass" | "warn" | "fail"; detail: string; weight: number };
const attrs = (tag: string) => { const o: Record<string, string> = {}; for (const m of tag.matchAll(/([\w:-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ""; return o; };
const text = (h: string) => h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();
export function audit(html: string) {
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => attrs(m[0])), meta = (k: string, v: string) => metas.find((a) => (a[k] || "").toLowerCase() === v)?.content?.trim();
  const title = text(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? ""), desc = meta("name", "description") ?? "";
  const heads = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ lvl: +m[1], t: text(m[2]) }));
  const h1 = heads.filter((h) => h.lvl === 1).length, skip = heads.find((h, i) => i > 0 && h.lvl > heads[i - 1].lvl + 1);
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => attrs(m[0])), noAlt = imgs.filter((a) => a.alt === undefined || a.alt.trim() === "").length;
  const canon = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => attrs(m[0])).find((a) => (a.rel || "").toLowerCase().split(/\s+/).includes("canonical"))?.href;
  const og = ["og:title", "og:description", "og:image"].filter((k) => meta("property", k)), words = text(/<body[^>]*>([\s\S]*)/i.exec(html)?.[1] ?? html).split(" ").filter(Boolean).length;
  const robots = (meta("name", "robots") || "").toLowerCase(), lang = /<html\b[^>]*\blang\s*=\s*["']?([\w-]+)/i.exec(html)?.[1];
  const c: Check[] = [
    !title ? { label: "Title tag", status: "fail", detail: "No <title> found.", weight: 15 } : title.length >= 30 && title.length <= 60 ? { label: "Title tag", status: "pass", detail: `${title.length} characters: “${title}”`, weight: 15 } : { label: "Title tag", status: "warn", detail: `${title.length} characters. Aim for 30 to 60.`, weight: 15 },
    !desc ? { label: "Meta description", status: "fail", detail: "No meta description found.", weight: 15 } : desc.length >= 120 && desc.length <= 160 ? { label: "Meta description", status: "pass", detail: `${desc.length} characters.`, weight: 15 } : { label: "Meta description", status: "warn", detail: `${desc.length} characters. Aim for 120 to 160.`, weight: 15 },
    h1 === 1 ? { label: "H1 heading", status: "pass", detail: "Exactly one H1.", weight: 10 } : h1 === 0 ? { label: "H1 heading", status: "fail", detail: "No H1 found.", weight: 10 } : { label: "H1 heading", status: "warn", detail: `${h1} H1 headings. Use one.`, weight: 10 },
    skip ? { label: "Heading order", status: "warn", detail: `A level ${skip.lvl} heading follows a level ${skip.lvl - 1 > 0 ? heads[heads.indexOf(skip) - 1].lvl : 1} heading, skipping levels.`, weight: 5 } : { label: "Heading order", status: "pass", detail: `${heads.length} headings, no skipped levels.`, weight: 5 },
    !imgs.length ? { label: "Image alt text", status: "pass", detail: "No images on the page.", weight: 10 } : noAlt ? { label: "Image alt text", status: "warn", detail: `${noAlt} of ${imgs.length} images have no alt text.`, weight: 10 } : { label: "Image alt text", status: "pass", detail: `All ${imgs.length} images have alt text.`, weight: 10 },
    canon ? { label: "Canonical link", status: "pass", detail: canon, weight: 10 } : { label: "Canonical link", status: "warn", detail: "No canonical link found.", weight: 10 },
    og.length === 3 ? { label: "Open Graph tags", status: "pass", detail: "og:title, og:description and og:image are set.", weight: 10 } : { label: "Open Graph tags", status: og.length ? "warn" : "fail", detail: og.length ? `Found ${og.join(", ")}. Missing the others.` : "No Open Graph tags found.", weight: 10 },
    meta("name", "viewport") ? { label: "Mobile viewport", status: "pass", detail: "Viewport meta tag present.", weight: 10 } : { label: "Mobile viewport", status: "fail", detail: "No viewport meta tag.", weight: 10 },
    lang ? { label: "Page language", status: "pass", detail: `lang="${lang}"`, weight: 5 } : { label: "Page language", status: "warn", detail: "The <html> tag has no lang attribute.", weight: 5 },
    /noindex/.test(robots) ? { label: "Indexing", status: "fail", detail: "The robots meta tag blocks indexing (noindex).", weight: 5 } : { label: "Indexing", status: "pass", detail: "Not blocked by a robots meta tag.", weight: 5 },
    words >= 300 ? { label: "Content length", status: "pass", detail: `${words} words.`, weight: 5 } : { label: "Content length", status: words >= 100 ? "warn" : "fail", detail: `${words} words. Pages with 300 or more words tend to rank better.`, weight: 5 },
  ];
  const score = Math.round(c.reduce((s, x) => s + (x.status === "pass" ? x.weight : x.status === "warn" ? x.weight / 2 : 0), 0));
  return { score, checks: c, headings: heads };
}
