const CACHE_NAME = 'vigyanlab-v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './robots.txt',
  './sitemap.xml',
  './manifest.webmanifest',
  './css/styles.css',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './js/app.js',
  './js/config.js',
  './js/i18n.js',
  './js/audio.js',
  './js/store.js',
  './js/router.js',
  './js/mascot.js',
  './js/components/ui.js',
  './js/components/simLayout.js',
  './js/components/printables.js',
  './js/pages/auth.js',
  './js/pages/studentDashboard.js',
  './js/pages/class10.js',
  './js/pages/comingSoon.js',
  './js/pages/teacher.js',
  './js/pages/resources.js',
  './js/sims/index.js',
  './js/sims/canvasUtils.js',
  './js/sims/spherical-mirrors.js',
  './js/sims/glass-slab-refraction.js',
  './js/sims/lens-lab.js',
  './js/sims/human-eye-defects.js',
  './js/sims/prism-dispersion.js',
  './js/sims/ohms-law.js',
  './js/sims/wire-resistance.js',
  './js/sims/series-parallel-circuits.js',
  './js/sims/heating-effect-power.js',
  './js/sims/magnetic-field-current.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch(() => Promise.resolve());
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached || caches.match('./index.html'));

      return cached || networkFetch;
    })
  );
});
