// Çevrimdışı çalışma için önbellek. İçerik değişince VERSION'ı ve index.html'deki ?v= değerini artırın.
const VERSION = 'kk-v17';
const FILES = ['./', './index.html', './style.css?v=17', './game.js?v=17', './questions.js?v=17', './manifest.json',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => {
  // Bir dosya eksik olsa bile kurulum bozulmasın
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Önce ağ (güncel sorular gelsin); ağ yoksa önbellek. Sadece kendi dosyalarımız.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req).then(hit => hit || caches.match(req, { ignoreSearch: true }))
      .then(hit => hit || Response.error()))
  );
});
