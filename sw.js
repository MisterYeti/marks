/**
 * Service worker — offline support with atomic versions.
 *
 * - install: precaches every asset straight from the network (`cache: 'reload'`
 *   bypasses the HTTP cache, so a version is never mixed with stale files).
 * - fetch: cache-first from the current version only; nothing is updated
 *   file by file at runtime. A new deploy = a new VERSION = a new sw.js.
 *
 * Bump VERSION on every deploy. tests/sw.test.mjs checks ASSETS is complete.
 */
const VERSION = 'marks-v7';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/sw-register.js',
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
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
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
      return cached ?? fetch(request);
    }),
  );
});
