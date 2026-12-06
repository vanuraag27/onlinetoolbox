// Writes public/llms.txt from the tool list. Runs automatically before "npm run build".
// If anything goes wrong it keeps the existing file and never stops the build.
import fs from "node:fs";
try {
  const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
  const cfg = read("../lib/toolsConfig.ts"), site = read("../lib/site.ts");
  const SITE_URL = /SITE_URL = "([^"]+)"/.exec(site)?.[1] ?? "https://onlinetoolbox.in", NAME = /SITE_NAME = "([^"]+)"/.exec(site)?.[1] ?? "Online Toolbox";
  const slugify = (s) => s.toLowerCase().replace(/⇄/g, "to").replace(/→/g, "to").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const cats = [...cfg.matchAll(/\{ slug: "([a-z]+)", name: "([^"]+)", phase: \d+ \}/g)].map((m) => ({ slug: m[1], name: m[2] }));
  const block = cfg.slice(cfg.indexOf("const raw"), cfg.indexOf("export const slugify")), tools = []; let cur = "";
  for (const line of block.split("\n")) {
    const c = /^\s{2}([a-z]+): \[\s*$/.exec(line); if (c) { cur = c[1]; continue; }
    const t = /^\s+\[("(?:[^"\\]|\\.)*"), ("(?:[^"\\]|\\.)*")\],?\s*$/.exec(line);
    if (t && cur) tools.push({ category: cur, name: JSON.parse(t[1]), description: JSON.parse(t[2]) });
  }
  if (!cats.length || !tools.length) throw new Error("could not read the tool list");
  const L = [`# ${NAME}`, "", `> Free online tools that run in your browser: ${tools.length} converters, calculators, text, image, developer and media tools. No sign-up is needed, and files and text stay on the user's device.`, "", "## Key pages", `- [Home](${SITE_URL}/): Search and browse every tool`, `- [About](${SITE_URL}/about/): What the site is and its principles`, `- [Contact](${SITE_URL}/contact/): Report a problem or suggest a tool`, `- [Privacy Policy](${SITE_URL}/privacy/): How data is handled`, ""];
  for (const c of cats) { L.push(`## ${c.name}`); tools.filter((t) => t.category === c.slug).forEach((t) => L.push(`- [${t.name}](${SITE_URL}/tools/${c.slug}/${slugify(t.name)}/): ${t.description}`)); L.push(""); }
  fs.writeFileSync(new URL("../public/llms.txt", import.meta.url), L.join("\n"));
  console.log(`llms.txt written with ${tools.length} tools`);
} catch (e) { console.warn("llms.txt was not updated:", e.message); }
