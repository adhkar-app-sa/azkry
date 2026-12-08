// Adhkar PWA service worker.
const CACHE = 'adhkar-pwa-v13';
const PRECACHE = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-v2-192.png', './icon-v2-512.png'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRECACHE.map((u) => fetch(new Request(u, { cache: 'reload' })).then((r) => { if (!r.ok) throw new Error(u); return c.put(u, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});
self.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'CACHE_PAGE' && typeof e.data.url === 'string' && new URL(e.data.url, location.href).origin === location.origin) {
        e.waitUntil(
            caches.open(CACHE).then((c) =>
                fetch(e.data.url).then((r) => { if (r.ok) return c.put(e.data.url, r); }).catch(() => {})
            )
        );
    }
});
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;
    let url;
    try { url = new URL(e.request.url); } catch { return; }
    if (url.origin !== location.origin) return;
    if (e.request.mode === 'navigate') {
        e.respondWith(
            fetch(e.request, { cache: 'no-cache' }).then((r) => {
                if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
                return r;
            }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
        );
        return;
    }
    e.respondWith(
        caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
            if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
            return r;
        }).catch(() => caches.match(e.request)))
    );
});
