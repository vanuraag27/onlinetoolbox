/* Online Toolbox service worker: lets the app load offline after a first visit.
   Third-party requests (APIs, CDNs) are never touched or cached. */
const VERSION = "__BUILD_ID__"; // replaced with the commit id by the deploy workflow
const CORE = "toolbox-core-" + VERSION, META = "toolbox-meta";
const scope = self.registration.scope; // always ends with "/"

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    await Promise.allSettled([scope, scope + "manifest.webmanifest", scope + "icons/icon-192.png"].map((u) => c.add(u)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("toolbox-core-") && k !== CORE) await caches.delete(k);
    await self.clients.claim();
    const r = await (await caches.open(META)).match("routes"); if (r) cacheAll(await r.json()); // refresh pages after an update
  })());
});
async function cacheAll(urls) {
  const c = await caches.open(CORE);
  for (let i = 0; i < urls.length; i += 6) await Promise.allSettled(urls.slice(i, i + 6).map(async (u) => { const res = await fetch(u, { cache: "reload" }); if (res.ok) await c.put(u, res); }));
}
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "precache" && Array.isArray(e.data.urls)) e.waitUntil((async () => {
    await (await caches.open(META)).put("routes", new Response(JSON.stringify(e.data.urls)));
    await cacheAll(e.data.urls);
  })());
});
const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
async function networkFirst(req) {
  const c = await caches.open(CORE);
  try { const res = await Promise.race([fetch(req), timeout(4000)]); if (res.ok) c.put(req, res.clone()); return res; }
  catch { return (await c.match(req)) || (await c.match(req.url.split("?")[0])) || (await c.match(scope)) || new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } }); }
}
async function cacheFirst(req) {
  const c = await caches.open(CORE), hit = await c.match(req); if (hit) return hit;
  const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res;
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(CORE), hit = await c.match(req);
  const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || new Response("", { status: 504 });
}
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.mode === "navigate") e.respondWith(networkFirst(req));
  else if (url.pathname.includes("/_next/static/") || /\.(png|svg|ico|woff2?|webmanifest)$/.test(url.pathname)) e.respondWith(cacheFirst(req));
  else e.respondWith(staleWhileRevalidate(req));
});
