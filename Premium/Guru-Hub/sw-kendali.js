/* Service worker Pusat Kendali: cache cangkang halaman + penanganan klik notifikasi perangkat. */
const V = 'kendali-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) { const c = res.clone(); caches.open(V).then(function (ch) { ch.put(r, c); }); return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('kendali.html'); }); }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); const t = (e.notification.data && e.notification.data.tujuan) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (const c of cs) { if ('focus' in c) { c.postMessage({ nfTujuan: t }); return c.focus(); } }
    return self.clients.openWindow('kendali.html' + (/^kendali:/.test(t) ? '#' + t.slice(8) : ''));
  }));
});
