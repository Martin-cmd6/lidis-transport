// Mode hors ligne de l'appli LIDIS Chauffeurs — version 20261219-1006
// L'écran de l'appli est gardé dans le téléphone ; les échanges avec le programme Google ne passent pas par ici.
const CACHE = "lidis-chauffeurs-20261219-1006";
const FICHIERS = ["./", "index.html", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png", "icones/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith("index.html")) {
    // la page : celle gardée dans le téléphone s'affiche TOUT DE SUITE (0 seconde d'attente, même sans réseau).
    // Une nouvelle version arrive avec un nouveau sw.js : le téléphone la range et l'appli se met à jour seule.
    e.respondWith(caches.match("index.html").then(x => x || fetch(r).then(rep => {
      if (rep.ok){ const copie = rep.clone(); caches.open(CACHE).then(c => c.put("index.html", copie)); }
      return rep;
    })));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)));
});
