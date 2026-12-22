// Guarda solo la envoltura (ícono y pantalla de carga). Los datos siempre se piden por internet.
var CACHE = 'combustible-escritorio-v1';
var ARCHIVOS = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('combustible-escritorio-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copia = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request, copia); })); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
