/* Service worker MY HAMZA APP: jaringan dulu, cadangan dari cache saat offline */
const V = 'hz-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.add('/')).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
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
