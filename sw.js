// Service worker: tiene in memoria la pagina e le voci già ascoltate, così l'app funziona anche senza internet.
// Le voci non cambiano mai (il nome del file è l'impronta del testo): si prendono prima dalla memoria.
// La pagina invece si prende prima da internet (per avere sempre l'ultima versione) e dalla memoria solo se manca la rete.
const VOCI = "eng20-voci-v1", PAGINE = "eng20-pagine-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/voci/")){
    e.respondWith(caches.open(VOCI).then(async c => {
      const hit = await c.match(url.href);
      if (hit) return hit;
      const r = await fetch(url.href);
      if (r.ok) c.put(url.href, r.clone());
      return r;
    }));
    return;
  }
  e.respondWith(fetch(req).then(r => {
    if (r.ok && r.status === 200){ const copy = r.clone(); caches.open(PAGINE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match("./"))));
});
