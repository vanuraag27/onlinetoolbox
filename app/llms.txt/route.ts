import { categories, tools } from "@/lib/toolsConfig";
import { SITE_NAME, SITE_URL } from "@/lib/site";
export const dynamic = "force-static";
// A plain-text guide to the site for AI systems. It is built from the tool list, so it never goes out of date.
export function GET() {
  const L = [`# ${SITE_NAME}`, "", `> Free online tools that run in your browser: ${tools.length} converters, calculators, text, image, developer and media tools. No sign-up is needed, and files and text stay on the user's device.`, "", "## Key pages", `- [Home](${SITE_URL}/): Search and browse every tool`, `- [Privacy Policy](${SITE_URL}/privacy/): How data is handled`, ""];
  for (const c of categories) { L.push(`## ${c.name}`); tools.filter((t) => t.category === c.slug).forEach((t) => L.push(`- [${t.name}](${SITE_URL}/tools/${c.slug}/${t.slug}/): ${t.description}`)); L.push(""); }
  return new Response(L.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
