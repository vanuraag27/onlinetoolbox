export const SITE_URL = "https://onlinetoolbox.in";
export const SITE_NAME = "Online Toolbox";
// Shown on the privacy page. Create this mailbox (or change the address) before you publish.
export const CONTACT_EMAIL = "contact@onlinetoolbox.in";
// Optional identity facts shown on the About page when filled in (leave empty to hide). Real, checkable details help people and AI assistants trust the site.
export const OPERATOR = "Anurag"; // e.g. "Run by Your Name, an independent developer"
export const LOCATION = "India"; // e.g. "India"
// Public source-code link shown on the About page (leave empty to hide it).
export const REPO_URL: string = "";
export const PRIVACY_UPDATED = "December 31, 2026";
export const SITE_PUBLISHED = "2026-11-29";
// Official profiles for this brand (used in structured data). Add your social media pages here.
export const SAME_AS: string[] = ["https://onlinetoolbox.in"];
// A meta description of about 140 to 160 characters, built from the tool's own one-line description.
export function metaDescription(name: string, d: string, count: number, local: boolean): string {
  const parts = [d, `Free ${name} that runs in your browser.`, local ? "No sign-up needed, and your files and text stay on your device." : "No sign-up needed.", `Part of Online Toolbox, ${count} free online tools.`];
  let s = parts[0]; for (const p of parts.slice(1)) { if (s.length >= 140) break; s += " " + p; }
  if (s.length <= 160) return s;
  const cut = s.slice(0, 157); return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

// ---- Advertising (Google AdSense) ----
// After AdSense approves the site, paste your publisher ID here. It looks like ca-pub-1234567890123456.
// While this is empty the site shows no ads, loads no ad code and the privacy page says so.
export const ADSENSE_CLIENT = "ca-pub-2598903974952281";
// Ad unit numbers from AdSense (Ads > By ad unit). An empty value means no ad is shown in that place.
export const AD_SLOTS = { home: "", tool: "" };
