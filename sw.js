/* Offline support: network first, cached copy when offline. */
const C = "system-v18";
const CORE = ["./", "index.html", "css/style.css", "css/native.css", "js/native.js", "js/bestiary.js","js/bosses.js","js/trials.js","js/sigils.js","js/creature-art.js","js/artdirection.js","js/paintings.js","js/world.js", "js/engine.js", "js/art.js","js/body.js", "js/app.js", "manifest.json", "icon-180.png", "training/", "training/index.html", "training/icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request)));
});
