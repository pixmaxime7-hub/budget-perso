/* Service worker : l'app fonctionne hors connexion.
   Les fichiers de l'app sont servis depuis le cache, et mis à jour en arrière-plan quand le réseau est là.
   Les appels à Alpha Vantage et au serveur bancaire ne sont jamais mis en cache. */
const CACHE = "budget-perso-v2";
const FILES = [
  "./", "index.html", "app.js", "retour.html", "retour.js", "confidentialite.html", "conditions.html", "pages.css", "manifest.webmanifest",
  "vendor/pdf.min.js", "vendor/pdf.worker.min.js",
  "fonts/unbounded-latin-400-normal.woff2", "fonts/unbounded-latin-500-normal.woff2",
  "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2",
  "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const network = fetch(e.request).then(res => { if (res && res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => null);
      return cached || (await network) || new Response("Hors connexion", { status: 503 });
    })
  );
});
