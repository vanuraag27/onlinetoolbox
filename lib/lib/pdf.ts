// Minimal text-to-PDF writer (Helvetica, A4, Latin text). No dependencies.
const W = "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
const WIN: Record<string, number> = { "’": 0x92, "‘": 0x91, "“": 0x93, "”": 0x94, "–": 0x96, "—": 0x97, "•": 0x95, "…": 0x85, "€": 0x80 };
const cw = (c: string) => { const k = c.charCodeAt(0); return k >= 32 && k <= 126 ? W[k - 32] : 556; };
export type PdfOpts = { size: number; margin: number; landscape: boolean };

export function textToPdf(text: string, { size, margin, landscape }: PdfOpts) {
  let replaced = 0;
  const clean = text.replace(/\r/g, "").replace(/\t/g, "    ").replace(/[^\n]/gu, (c) => {
    if (WIN[c]) return String.fromCharCode(WIN[c]);
    const k = c.charCodeAt(0); if ((k >= 32 && k <= 126) || (k >= 160 && k <= 255)) return c;
    replaced++; return "?";
  });
  const [pw, ph] = landscape ? [842, 595] : [595, 842], width = pw - 2 * margin, lead = size * 1.3;
  const measure = (s: string) => ([...s].reduce((a, c) => a + cw(c), 0) * size) / 1000;
  const lines: string[] = [];
  for (const para of clean.split("\n")) {
    if (!para.trim()) { lines.push(""); continue; }
    let cur = "";
    for (const word of para.split(/(?<= )/)) {
      if (measure(cur + word.trimEnd()) <= width) { cur += word; continue; }
      if (cur) lines.push(cur.trimEnd());
      cur = word;
      while (measure(cur.trimEnd()) > width) { let n = cur.length; while (n > 1 && measure(cur.slice(0, n)) > width) n--; lines.push(cur.slice(0, n)); cur = cur.slice(n); }
    }
    lines.push(cur.trimEnd());
  }
  const perPage = Math.max(1, Math.floor((ph - 2 * margin) / lead)), pages: string[][] = [];
  for (let i = 0; i < Math.max(lines.length, 1); i += perPage) pages.push(lines.slice(i, i + perPage));
  const esc = (s: string) => s.replace(/[\\()]/g, "\\$&");
  const objs: string[] = ["<< /Type /Catalog /Pages 2 0 R >>", `<< /Type /Pages /Kids [${pages.map((_, i) => `${4 + 2 * i} 0 R`).join(" ")}] /Count ${pages.length} >>`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"];
  pages.forEach((p, i) => {
    const body = `BT /F1 ${size} Tf ${lead} TL ${margin} ${ph - margin - size} Td ${p.map((l) => `(${esc(l)}) Tj T*`).join(" ")} ET`;
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * i} 0 R >>`, `<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  });
  let out = "%PDF-1.4\n"; const off: number[] = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return { bytes: Uint8Array.from(out, (c) => c.charCodeAt(0)), pages: pages.length, replaced };
}

// ---------- Styled PDF (headings, bold, colors, rules) used by the Resume Builder ----------
const WB = "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584".split(" ").map(Number);
function sanitize(text: string) {
  let replaced = 0;
  const clean = text.replace(/\r/g, "").replace(/\t/g, " ").replace(/[^\n]/gu, (c) => {
    if (WIN[c]) return String.fromCharCode(WIN[c]);
    const k = c.charCodeAt(0); if ((k >= 32 && k <= 126) || (k >= 160 && k <= 255)) return c;
    replaced++; return "?";
  });
  return { clean, replaced };
}
export type Blk = { text?: string; size?: number; bold?: boolean; color?: string; before?: number; indent?: number; rule?: boolean; center?: boolean };
export function richPdf(blocks: Blk[], margin = 48) {
  const pw = 595, ph = 842, width = pw - 2 * margin, pages: string[][] = [[]]; let y = ph - margin, replaced = 0, top = true;
  const hex = (c = "#111827") => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
  const esc = (s: string) => s.replace(/[\\()]/g, "\\$&");
  const next = () => { pages.push([]); y = ph - margin; top = true; };
  for (const b of blocks) {
    const size = b.size ?? 10, lh = size * 1.3;
    if (b.rule) { const g = b.before ?? 4; if (y - g - 4 < margin) next(); y -= g; pages[pages.length - 1].push(`${hex(b.color ?? "#d1d5db")} RG 0.8 w ${margin} ${y.toFixed(1)} m ${pw - margin} ${y.toFixed(1)} l S`); y -= 3; top = false; continue; }
    const { clean, replaced: r } = sanitize(b.text ?? ""); replaced += r;
    const tbl = b.bold ? WB : W, m = (s: string) => ([...s].reduce((a, c) => { const k = c.charCodeAt(0); return a + (k >= 32 && k <= 126 ? tbl[k - 32] : 556); }, 0) * size) / 1000, avail = width - (b.indent ?? 0);
    const lines: string[] = [];
    for (const para of clean.split("\n")) {
      let cur = "";
      for (const word of para.split(/(?<= )/)) {
        if (m((cur + word).trimEnd()) <= avail) { cur += word; continue; }
        if (cur) lines.push(cur.trimEnd());
        cur = word;
        while (m(cur.trimEnd()) > avail) { let n = cur.length; while (n > 1 && m(cur.slice(0, n)) > avail) n--; lines.push(cur.slice(0, n)); cur = cur.slice(n); }
      }
      lines.push(cur.trimEnd());
    }
    if (!top) y -= b.before ?? 0;
    for (const line of lines) {
      if (y - lh < margin) next();
      const x = margin + (b.indent ?? 0) + (b.center ? (avail - m(line)) / 2 : 0);
      pages[pages.length - 1].push(`BT /${b.bold ? "F2" : "F1"} ${size} Tf ${hex(b.color)} rg ${x.toFixed(1)} ${(y - size).toFixed(1)} Td (${esc(line)}) Tj ET`);
      y -= lh; top = false;
    }
  }
  const objs: string[] = ["<< /Type /Catalog /Pages 2 0 R >>", `<< /Type /Pages /Kids [${pages.map((_, i) => `${5 + 2 * i} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"];
  pages.forEach((p, i) => {
    const body = p.join("\n");
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`, `<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  });
  let out = "%PDF-1.4\n"; const off: number[] = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return { bytes: Uint8Array.from(out, (c) => c.charCodeAt(0)), pages: pages.length, replaced };
}
