// Macht die App offline nutzbar. Zeigt sofort die gespeicherte Version
// und holt Updates im Hintergrund (sichtbar beim nächsten Öffnen).
const CACHE = "mtg-quest-tafel-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // nur eigene alte Caches löschen, andere Spiele auf derselben Seite bleiben unberührt
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("mtg-quest-tafel-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const fresh = caches.open(CACHE).then(c => fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) return c.put(e.request, r.clone()).then(() => r);
    return r;
  }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fresh));
});
