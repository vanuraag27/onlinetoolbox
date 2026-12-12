// Tells search engines that support IndexNow (Bing, Yandex, Seznam, Naver and others) about every page in the sitemap.
// Runs after each deploy from .github/workflows/deploy.yml. It never fails the deploy: a problem only prints a warning.
// Test without sending anything:  DRY_RUN=1 SITEMAP_FILE=out/sitemap.xml node scripts/indexnow.mjs
import { readFileSync, readdirSync } from "node:fs";

const SITE = "https://onlinetoolbox.in";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const dry = !!process.env.DRY_RUN;

// The key is the name of the one .txt file in public/ whose content is exactly its own name.
const key = readdirSync("public").map((f) => f.replace(/\.txt$/, "")).find((n) => /^[a-f0-9]{32}$/.test(n) && readFileSync(`public/${n}.txt`, "utf8").trim() === n);
if (!key) { console.warn("IndexNow: no key file found in public/. Skipping."); process.exit(0); }
const keyLocation = `${SITE}/${key}.txt`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  if (!dry) {
    // GitHub Pages can take a minute to publish; wait until the key file is really online.
    let live = false;
    for (let i = 0; i < 12 && !live; i++) {
      try { const r = await fetch(keyLocation, { cache: "no-store" }); live = r.ok && (await r.text()).trim() === key; } catch { /* retry */ }
      if (!live) await sleep(15000);
    }
    if (!live) { console.warn(`IndexNow: ${keyLocation} is not online yet. Skipping this run.`); process.exit(0); }
  }
  const xml = process.env.SITEMAP_FILE ? readFileSync(process.env.SITEMAP_FILE, "utf8") : await (await fetch(`${SITE}/sitemap.xml`, { cache: "no-store" })).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => u.startsWith(SITE));
  console.log(`IndexNow: ${urls.length} URLs found, key ${key.slice(0, 6)}…`);
  if (dry || urls.length === 0) { console.log(dry ? "Dry run: nothing sent." : "Nothing to send."); process.exit(0); }
  for (let i = 0; i < urls.length; i += 10000) {
    const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation, urlList: urls.slice(i, i + 10000) }) });
    console.log(`IndexNow: HTTP ${res.status} ${res.statusText} (200 or 202 means accepted)`);
    if (![200, 202].includes(res.status)) console.warn(`IndexNow warning: ${(await res.text()).slice(0, 300)}`);
  }
} catch (e) { console.warn("IndexNow warning:", e?.message ?? e); }
