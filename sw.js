// Service Worker untuk PWA ArTama
const CACHE_NAME = 'artama-cache-v2';
const APP_SHELL = [
    './',
    './index.html',
    './style.css',
    './manifest.json',
    './logo.png',
    './favicon.png',
    './icon-192.jpg',
    './icon-512.jpg',
    './js/config.js',
    './js/utils.js',
    './js/security.js',
    './js/storage.js',
    './js/views.js',
    './js/finance.js',
    './js/wedding.js',
    './js/reports.js',
    './js/dashboard.js',
    './js/auth.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => clients.claim())
    );
});

// Strategi Network-First: selalu ambil versi terbaru dari internet,
// dan simpan cache same-origin GET agar tetap terbuka saat offline.
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;

    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
                }
                return res;
            })
            .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
});
