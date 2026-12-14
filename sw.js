// Bewaart de app op de telefoon, zodat hij ook zonder bereik opent.
const VERSIE = 'boekenkast-v6';
const BESTANDEN = ['./', 'index.html', 'barcode-ponyfill.js', 'zxing_reader.wasm', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // data en boekinfo altijd live
  // eerst internet (nieuwste versie), anders de bewaarde kopie
  e.respondWith(fetch(e.request).then(r => {
    const kopie = r.clone(); caches.open(VERSIE).then(c => c.put(e.request, kopie)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
