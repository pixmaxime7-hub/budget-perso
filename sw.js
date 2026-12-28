/* Service worker : l'app fonctionne hors connexion.
   Les fichiers de l'app sont servis depuis le cache, et mis à jour en arrière-plan quand le réseau est là.
   Les appels à Alpha Vantage et au serveur bancaire ne sont jamais mis en cache. */
const CACHE = "budget-perso-v10";
const FILES = [
  "./", "index.html", "app.js", "retour.html", "retour.js", "confidentialite.html", "conditions.html", "pages.css", "manifest.webmanifest",
  "vendor/pdf.min.js", "vendor/pdf.worker.min.js",
  "fonts/bricolage-grotesque-latin-500-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2", "fonts/bricolage-grotesque-latin-800-normal.woff2",
  "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2",
  "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/nuit-180.png"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      // L'app elle-même : le réseau d'abord, pour recevoir les mises à jour dès l'ouverture
      const core = e.request.mode === "navigate" || /\.(js|html|css)$/.test(url.pathname) && !url.pathname.includes("/vendor/");
      const network = (e.request.mode === "navigate" ? fetch(e.request.url, { cache: "no-cache" }) : fetch(e.request, core ? { cache: "no-cache" } : undefined)).then(res => { if (res && res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => null);
      if (core) { const fresh = await Promise.race([network, new Promise(ok => setTimeout(() => ok(null), 3000))]); if (fresh) return fresh; }
      return cached || (await network) || new Response("Hors connexion", { status: 503 });
    })
  );
});
