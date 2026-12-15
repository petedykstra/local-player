// Local Player service worker: keeps the app shell available offline.
// Scope is /player, so it never touches the rest of the site.
const CACHE = 'local-player-v2';
const SHELL = ['/player-icons/icon-192.png', '/player-icons/icon-512.png', '/player-icons/apple-touch-icon.png', '/player.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL).catch(() => {});
    // the page itself: store whichever URL serves it on this host
    for (const u of [self.registration.scope, '/player.html']) {
      try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok && (r.headers.get('content-type') || '').includes('text/html')) { await c.put('/player', r); break; } } catch {}
    }
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // API calls etc. go straight to the network
  if (req.mode === 'navigate') {
    // network first so updates show up at once; cached copy when offline
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r.ok) { const c = await caches.open(CACHE); c.put('/player', r.clone()); }
        return r;
      } catch { return (await caches.match('/player')) || Response.error(); }
    })());
    return;
  }
  if (url.pathname.startsWith('/player-icons/') || url.pathname === '/player.webmanifest') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put(req, r.clone())); return r; })));
  }
});
