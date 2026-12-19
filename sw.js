// VERSION and FILES are filled in by the deploy workflow (.github/workflows/pages.yml).
// Left as placeholders (local development), the worker just passes requests through.
const VERSION = '__VERSION__';
const FILES = '__FILES__';
const BUILT = !VERSION.startsWith('__');

self.addEventListener('install', e => {
  if (!BUILT) return self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache first, so every game starts instantly and works in airplane mode.
self.addEventListener('fetch', e => {
  if (!BUILT || e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))
  );
});
