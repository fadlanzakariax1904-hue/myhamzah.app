/* Service worker MY HAMZA APP: jaringan dulu, cadangan dari cache saat offline + notifikasi */
const V = 'hz-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.add('/')).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== 'hz-cfg').map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;   /* panggilan ke Apps Script tidak disentuh */
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('/')))
  );
});
/* ---- notifikasi: isi pesan diambil dari Worker saat pesan masuk ---- */
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let d = { title: 'MY HAMZA APP', body: 'Ada kabar baru untuk Anda.', url: '/' };
    try {
      const c = await caches.open('hz-cfg'), r = await c.match('/_push');
      if (r) { const w = await r.text(), l = await fetch(w + '/latest', { cache: 'no-store' }); if (l.ok) d = await l.json(); }
    } catch (_) {}
    return self.registration.showNotification(d.title, { body: d.body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url: d.url || '/' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
