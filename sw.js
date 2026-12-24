// VERSION and FILES are filled in by the deploy workflow (.github/workflows/pages.yml).
// Left as placeholders (local development), the worker just passes requests through.
const VERSION = '__VERSION__';
const FILES = '__FILES__';
const BUILT = !VERSION.startsWith('__');

self.addEventListener('install', e => {
  if (!BUILT) return self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION), rest = [];
    // The voice recordings are big and named after their content: keep the copy we already have.
    for (const f of FILES) {
      const old = /voice-[0-9a-f]+\.bin$/.test(f) && await caches.match(f);
      if (old) await cache.put(f, old); else rest.push(f);
    }
    await cache.addAll(rest);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages: network first (so a reload always shows the newest version when online),
// falling back to the cache after 3 seconds or when offline.
// Everything else (scripts, images, three.js): cache first, so games start instantly.
self.addEventListener('fetch', e => {
  if (!BUILT || e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3000);
        const res = await fetch(e.request, { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) (await caches.open(VERSION)).put(e.request, res.clone());
        return res;
      } catch (err) {
        return (await caches.match(e.request, { ignoreSearch: true })) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))
  );
});

self.addEventListener('message', e => {
  if (e.data === 'version' && e.source) e.source.postMessage({ version: VERSION });
});
