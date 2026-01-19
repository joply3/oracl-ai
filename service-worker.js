// Service Worker for ORACL Trencher App
const CACHE_NAME = 'oracl-v1';
const urlsToCache = [
  '/index.html',
  '/app/app.js',
  '/app/kol-backend.js',
  '/app/reset-and-enhance.js',
  '/app/init-fresh.js',
  '/app/password-protect.js',
  '/app/styles-optimized.css',
  '/app/slime.png',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Install service worker and cache files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

// Serve cached content when offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});

// Clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
