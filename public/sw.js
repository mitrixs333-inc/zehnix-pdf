const V = "zehnix-pdf-dev", SHARE = "zehnix-pdf-share";
const PAGES = [/*PAGES*/, "/offline", "/theme.js", "/manifest.webmanifest", "/favicon.svg", "/icons/icon-192.png", "/icons/apple-touch-icon.png"];
const ABS = /\/_astro\/[\w.\-]+\.(?:m?js|css|wasm)/g;
const REL = /["'`]\.\/([\w.\-]+\.(?:m?js|css|wasm))["'`]/g;

const clean = async (res) => res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res;

async function crawl(cache, start, fresh) {
  const seen = new Set(), q = [...start];
  while (q.length) {
    const u = q.pop();
    if (seen.has(u)) continue;
    seen.add(u);
    try {
      let r = !fresh && await cache.match(u);
      if (!r) {
        const n = await fetch(u);
        if (!n.ok) continue;
        r = await clean(n);
        await cache.put(u, r.clone());
      }
      if (!/html|javascript|css/.test(r.headers.get("content-type") || "")) continue;
      const t = await r.clone().text();
      for (const m of t.matchAll(ABS)) q.push(m[0]);
      if (u.startsWith("/_astro/")) for (const m of t.matchAll(REL)) q.push("/_astro/" + m[1]);
    } catch {}
  }
}

self.addEventListener("install", (e) => e.waitUntil(
  caches.open(V).then(async (c) => { await crawl(c, PAGES, true); if (!(await c.match("/"))) throw new Error("offline"); }).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== SHARE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("message", (e) => {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
  if (e.data === "ENSURE") e.waitUntil(caches.open(V).then((c) => crawl(c, PAGES, false)));
});

const put = (r, res) => { if (res.ok) clean(res.clone()).then((x) => caches.open(V).then((k) => k.put(r, x))); return res; };
const net = (r) => new Promise((ok, no) => { const t = setTimeout(no, 2500); fetch(r).then((x) => { clearTimeout(t); ok(x); }, (e) => { clearTimeout(t); no(e); }); });

async function share(req) {
  const fs = (await req.formData()).getAll("files").filter((f) => f instanceof File);
  const c = await caches.open(SHARE);
  for (const k of await c.keys()) await c.delete(k);
  let i = 0;
  for (const f of fs) await c.put("/shared/" + String(i++).padStart(3, "0"), new Response(f, { headers: { "x-name": encodeURIComponent(f.name), "content-type": f.type } }));
  const pdfs = fs.filter((f) => f.type === "application/pdf").length;
  const dest = pdfs > 1 ? "/merge" : pdfs === 1 && fs.length === 1 ? "/studio" : "/images-to-pdf";
  return Response.redirect(new URL(dest + "?shared=1", location.origin).href, 303);
}

self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.method === "POST" && u.pathname === "/share-target") return e.respondWith(share(r));
  if (r.method !== "GET") return;
  if (r.mode === "navigate")
    return e.respondWith(net(r).then((res) => put(r, res)).catch(async () =>
      (await caches.match(r, { ignoreSearch: true })) || (await caches.match(u.pathname.replace(/\/$/, "") || "/")) || caches.match("/offline")));
  if (u.pathname.startsWith("/_astro/"))
    return e.respondWith(caches.match(r).then((h) => h || fetch(r).then((res) => put(r, res))));
  e.respondWith(caches.match(r).then((h) => { const n = fetch(r).then((res) => put(r, res)).catch(() => h); return h || n; }));
});
