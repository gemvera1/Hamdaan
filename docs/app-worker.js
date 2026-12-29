/* Live-first by design. Authentication, progress and lesson requests are never
   cached by this worker; preserving current content and account separation is
   more important than pretending the entire curriculum works offline. */
const BASE = new URL(self.registration.scope);
const OFFLINE = new URL('app-offline.html', BASE).href;
const PREFIX = 'hamdaan-install-offline-';
const CACHE = PREFIX + 'v1';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(new Request(OFFLINE, {cache:'reload'}))));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  event.respondWith(fetch(request).catch(async () => {
    const cached = await caches.match(OFFLINE, {cacheName:CACHE});
    return cached || new Response('Hamdaan is offline. Please reconnect and reload.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
