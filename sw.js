/**
 * Service worker — offline support.
 * Strategy: stale-while-revalidate (instant start from cache, refreshed in the
 * background, so a new deploy shows up on the next launch).
 * Bump VERSION whenever the ASSETS list changes.
 */
const VERSION = 'marks-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.js',
  './js/core/grading.js',
  './js/core/moods.js',
  './js/core/settings.js',
  './js/core/store.js',
  './js/ui/confetti.js',
  './js/ui/hero-view.js',
  './js/ui/history-view.js',
  './js/ui/inputs-view.js',
  './js/ui/install-hint.js',
  './js/ui/motion.js',
  './js/ui/settings-view.js',
  './js/ui/stickers.js',
  './js/ui/theme.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      const network = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => cached);
      event.waitUntil(network.then(() => undefined));
      return cached ?? network;
    }),
  );
});
