// Haelt die App offline verfuegbar. Seiten kommen zuerst aus dem Netz (damit
// Updates sofort ankommen), ohne Netz aus dem Zwischenspeicher. GitHub-API und
// Schriften werden nie zwischengespeichert.
const CACHE = "ioniq6-v5";
const SHELL = ["./", "index.html", "logs.html", "bluelink.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    // no-cache: beim Server nachfragen statt die HTTP-Kopie (GitHub Pages bis 10 min) zu nehmen
    fetch(e.request, { cache: "no-cache" }).then((r) => {
      const copy = r.clone();
      if (r.ok) caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
