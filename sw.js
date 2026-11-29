self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== 'ct-v2').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.open('ct-v2').then(cache =>
      cache.match(e.request).then(res =>
        res || fetch(e.request).then(r => { cache.put(e.request, r.clone()); return r; })
      )
    ).catch(() => fetch(e.request))
  );
});
