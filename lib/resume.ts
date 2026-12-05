import type { Blk } from "./pdf";
export type Exp = { role: string; company: string; dates: string; bullets: string };
export type Edu = { degree: string; school: string; dates: string; details: string };
export type R = { name: string; title: string; email: string; phone: string; location: string; link: string; summary: string; skills: string; color: string; exp: Exp[]; edu: Edu[] };
export const emptyResume: R = { name: "", title: "", email: "", phone: "", location: "", link: "", summary: "", skills: "", color: "#4f46e5", exp: [{ role: "", company: "", dates: "", bullets: "" }], edu: [{ degree: "", school: "", dates: "", details: "" }] };
export const sampleResume: R = {
  name: "Asha Verma", title: "Frontend Developer", email: "asha@example.com", phone: "+91 98765 43210", location: "Patna, India", link: "linkedin.com/in/ashaverma", color: "#4f46e5",
  summary: "Frontend developer with 4 years of experience building fast, accessible web apps with React and TypeScript.",
  skills: "React, TypeScript, Next.js, Tailwind CSS, Accessibility, Testing, Git",
  exp: [{ role: "Frontend Developer", company: "Brightside Tech", dates: "2022 – Present", bullets: "Built a design system used by 6 product teams\nCut page load time by 40% through code splitting\nMentored 3 junior developers" },
    { role: "Web Developer", company: "Pixel Studio", dates: "2020 – 2022", bullets: "Delivered 20+ client websites\nIntroduced automated testing" }],
  edu: [{ degree: "B.Tech in Computer Science", school: "National Institute of Technology", dates: "2016 – 2020", details: "First class with distinction" }],
};
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
export function resumeBlocks(r: R): Blk[] {
  const b: Blk[] = [], c = r.color || "#4f46e5";
  const head = (t: string) => b.push({ text: t.toUpperCase(), size: 11, bold: true, color: c, before: 14 }, { rule: true, before: 2, color: c });
  if (r.name.trim()) b.push({ text: r.name.trim(), size: 24, bold: true });
  if (r.title.trim()) b.push({ text: r.title.trim(), size: 12.5, color: "#4b5563", before: 2 });
  const contact = [r.email, r.phone, r.location, r.link].map((x) => x.trim()).filter(Boolean).join("  |  ");
  if (contact) b.push({ text: contact, size: 9.5, color: "#374151", before: 4 });
  if (r.summary.trim()) { head("Summary"); b.push({ text: r.summary.trim(), size: 10, before: 5 }); }
  const exp = r.exp.filter((e) => e.role.trim() || e.company.trim());
  if (exp.length) { head("Experience"); exp.forEach((e) => { b.push({ text: [e.role.trim(), e.company.trim()].filter(Boolean).join(" – "), size: 10.5, bold: true, before: 8 }); if (e.dates.trim()) b.push({ text: e.dates.trim(), size: 9.5, color: "#6b7280" }); lines(e.bullets).forEach((l) => b.push({ text: "• " + l, size: 10, indent: 10, before: 2 })); }); }
  const edu = r.edu.filter((e) => e.degree.trim() || e.school.trim());
  if (edu.length) { head("Education"); edu.forEach((e) => { b.push({ text: [e.degree.trim(), e.school.trim()].filter(Boolean).join(" – "), size: 10.5, bold: true, before: 8 }); if (e.dates.trim()) b.push({ text: e.dates.trim(), size: 9.5, color: "#6b7280" }); if (e.details.trim()) b.push({ text: e.details.trim(), size: 10, before: 2 }); }); }
  if (r.skills.trim()) { head("Skills"); b.push({ text: r.skills.split(",").map((s) => s.trim()).filter(Boolean).join("  •  "), size: 10, before: 5 }); }
  return b;
}
