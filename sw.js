/* Meu Bolso: guarda o app no aparelho para abrir sem internet.
   Fica na mesma pasta do app. */
var CACHE = 'meubolso-app';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { 
  /* apaga as copias do app antigo que ficava neste endereco */
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
 });
self.addEventListener('message', function (e) {
  if (e.data) e.waitUntil(caches.open(CACHE).then(function (c) { return c.add(e.data); }));
});
/* Só cuida da abertura da página: tenta a internet e, se falhar, usa a cópia guardada. */
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone();
    if (r.ok) e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request, copy); }));
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function(r){return r||Response.error();}); }));
});
