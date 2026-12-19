// Mode hors ligne de l'appli LIDIS Chauffeurs — version 20261219-1002
// L'écran de l'appli est gardé dans le téléphone ; les échanges avec le programme Google ne passent pas par ici.
const CACHE = "lidis-chauffeurs-20261219-1002";
const FICHIERS = ["./", "index.html", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png", "icones/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith("index.html")) {
    // la page : le réseau a 2,5 s pour répondre ; sinon (réseau faible) la page gardée s'affiche tout de suite (plus d'écran blanc),
    // et la nouvelle version, si elle arrive, est rangée pour la prochaine ouverture
    const reseau = fetch(r).then(rep => { if (rep.ok){ const copie = rep.clone(); caches.open(CACHE).then(c => c.put("index.html", copie)); } return rep; });
    const garde = new Promise(ok => setTimeout(ok, 2500)).then(() => caches.match("index.html"));
    e.respondWith(Promise.race([reseau.catch(() => caches.match("index.html")), garde.then(x => x || reseau)])
      .then(x => x || reseau).catch(() => caches.match("index.html")));
    e.waitUntil(reseau.catch(() => {}));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)));
});
