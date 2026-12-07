export type Card = { name: string; title: string; company: string; email: string; phone: string; website: string; address: string; primary: string; bg: string; logo: string };
export const emptyCard: Card = { name: "", title: "", company: "", email: "", phone: "", website: "", address: "", primary: "#4f46e5", bg: "#ffffff", logo: "" };
export const sampleCard: Card = { name: "Asha Verma", title: "Frontend Developer", company: "Brightside Tech", email: "asha@brightside.example", phone: "+91 98765 43210", website: "brightside.example", address: "Patna, Bihar, India", primary: "#4f46e5", bg: "#ffffff", logo: "" };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function cardSvg(c: Card, t: string): string {
  const bold = t === "Bold", cls = t === "Classic", dark = bold ? "#ffffff" : "#111827", soft = bold ? "rgba(255,255,255,0.85)" : "#4b5563", acc = bold ? "#ffffff" : c.primary;
  const x = cls ? 525 : 90, anchor = cls ? "middle" : "start", fam = cls ? "Georgia, serif" : "Arial, Helvetica, sans-serif";
  const contact = [c.email, c.phone, c.website, c.address].map((s) => s.trim()).filter(Boolean);
  const T = (y: number, size: number, fill: string, text: string, weight = "normal") => `<text x="${x}" y="${y}" font-family="${fam}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(text)}</text>`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="600" viewBox="0 0 1050 600"><rect width="1050" height="600" fill="${bold ? c.primary : c.bg}"/>`;
  if (t === "Modern") s += `<rect width="36" height="600" fill="${c.primary}"/>`;
  if (bold) s += `<rect y="560" width="1050" height="40" fill="#000000" fill-opacity="0.2"/>`;
  if (c.logo) s += cls ? `<image href="${c.logo}" x="450" y="36" width="150" height="110" preserveAspectRatio="xMidYMid meet"/>` : `<image href="${c.logo}" x="790" y="60" width="190" height="150" preserveAspectRatio="xMaxYMid meet"/>`;
  s += T(cls ? 245 : 200, 56, dark, c.name.trim() || "Your Name", "bold");
  if (c.title.trim()) s += T(cls ? 295 : 250, 30, acc, c.title.trim());
  if (c.company.trim()) s += T(cls ? 335 : 295, 26, soft, c.company.trim());
  s += cls ? `<rect x="455" y="360" width="140" height="3" fill="${c.primary}"/>` : `<rect x="90" y="330" width="120" height="3" fill="${acc}"/>`;
  contact.forEach((l, i) => { const y = (cls ? 410 : 385) + i * 36; s += (cls ? "" : `<circle cx="${x + 6}" cy="${y - 8}" r="5" fill="${acc}"/>`) + (cls ? T(y, 24, soft, l) : `<text x="${x + 26}" y="${y}" font-family="${fam}" font-size="24" fill="${soft}">${esc(l)}</text>`); });
  return s + "</svg>";
}
