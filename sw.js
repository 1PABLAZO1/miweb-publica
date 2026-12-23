/* Contraluz · trabajador de servicio: lo abierto se puede volver a leer sin conexión.
   La portada y las páginas, siempre de la red si la hay; los archivos con huella en el nombre, de la caché. */
var C = 'contraluz-v1', MAX = 500;
var FIJO = /\/(sec|css|data|js|img|fonts|icons)\//;
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('contraluz-') === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
function guarda(req, res) {
  if (!res || res.status !== 200 || res.type === 'opaque') return res;
  var copia = res.clone();
  caches.open(C).then(function (c) { return c.put(req, copia).then(function () { return c.keys(); }).then(function (k) { if (k.length > MAX) return Promise.all(k.slice(0, k.length - MAX).map(function (x) { return c.delete(x); })); }); }).catch(function () {});
  return res;
}
function aviso(url) {
  var en = url.pathname.indexOf('/en/') > -1;
  var t = en ? ['You are offline', 'This page was not saved on your device. Open it once with a connection and you will be able to read it offline.', 'Try again'] : ['No tienes conexión', 'Esta página no estaba guardada en tu dispositivo. Ábrela una vez con conexión y podrás leerla sin ella.', 'Volver a intentarlo'];
  return '<div class="nf" style="max-width:640px;margin:40px auto;padding:0 20px;font-family:Georgia,serif"><h1>' + t[0] + '</h1><p>' + t[1] + '</p><p><button type="button" onclick="location.reload()" style="padding:12px 20px;font-size:1rem">' + t[2] + '</button></p></div>';
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.get('range')) return;
  if (FIJO.test(u.pathname)) {
    e.respondWith(caches.match(r, { ignoreVary: true }).then(function (h) {
      return h || fetch(r).then(function (x) { return guarda(r, x); }).catch(function (err) {
        if (/\/sec\//.test(u.pathname)) return new Response(aviso(u), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        throw err;
      });
    }));
    return;
  }
  if (r.mode === 'navigate' || /\/$|\.html$/.test(u.pathname)) {
    e.respondWith(fetch(r).then(function (x) { return guarda(r, x); }).catch(function () {
      return caches.match(r, { ignoreSearch: true, ignoreVary: true }).then(function (h) { return h || new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">' + aviso(u), { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); });
    }));
  }
});
self.addEventListener('message', function (e) {
  var l = e.data && e.data.guardar; if (!l) return;
  e.waitUntil(caches.open(C).then(function (c) { return Promise.all(l.map(function (u) { return c.match(u, { ignoreVary: true }).then(function (h) { return h || fetch(u).then(function (x) { if (x.status === 200) return c.put(u, x); }); }).catch(function () {}); })); }));
});
