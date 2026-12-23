// Borne+ V0.3 : garde l'application en mémoire ; les données (bornes, prix, état) viennent toujours d'Internet
const C = "borneplus-v0-3";
const LOCAL = ["index.html", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];
const CDN = ["https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(["./"].concat(LOCAL.map(x => "./" + x), CDN))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const shell = (u.origin === self.location.origin && (u.pathname.endsWith("/") || LOCAL.some(x => u.pathname.endsWith("/" + x)))) || CDN.includes(u.href);
  if (!shell) return; // API, tuiles de carte : toujours en direct
  // réseau d'abord (pour recevoir les nouvelles versions), mémoire si hors ligne
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
