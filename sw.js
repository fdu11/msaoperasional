/* MSA Operasional — service worker
   Menyimpan tampilan pembuka (logo, ikon, halaman bingkai) supaya aplikasi langsung terbuka
   dan bisa menampilkan pesan "tidak ada koneksi". Data aplikasi tidak pernah disimpan di sini:
   semua permintaan ke Google Apps Script tetap langsung ke server. */
var NAMA_CACHE = 'msa-bingkai-v4';
var ISI = ['./', 'index.html', 'manifest.webmanifest', 'logo.png', 'favicon.png',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NAMA_CACHE).then(function (c) { return c.addAll(ISI); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (daftar) {
    return Promise.all(daftar.filter(function (k) { return k !== NAMA_CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           /* Apps Script & Google: tidak disentuh */

  if (req.mode === 'navigate') {                              /* halaman: utamakan versi terbaru */
    e.respondWith(fetch(req).then(function (res) {
      var salin = res.clone();
      caches.open(NAMA_CACHE).then(function (c) { c.put('index.html', salin); });
      return res;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (ada) { return ada || fetch(req); }));
});
