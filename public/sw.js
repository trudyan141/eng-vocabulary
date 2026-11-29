// Version - update this when deploying new code
const CACHE_VERSION = 'pami-v7-20261130';
const CACHE_NAME = `coachmyenglish-${CACHE_VERSION}`;

// Allow client pull-to-refresh / manual reload to purge stale caches and activate updated SW
self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data.type === 'CLEAR_PWA_CACHE') {
    event.waitUntil(
      caches.keys().then((cacheNames) => Promise.all(cacheNames.map((name) => caches.delete(name))))
    );
  }
});

// Core static shell assets
const ASSETS_TO_CACHE = [
  '/manifest.json',
  '/icon-192.png',
  '/favicon.svg',
  '/brand-mark.svg',
  '/offline.html',
  '/brand/pami-avatar.webp'
];

// Install - cache core static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => (name.startsWith('coachmyenglish-') || name.startsWith('coachmyeng-')) && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch - Cache-First for immutable Next chunks, Stale-While-Revalidate for static images/shell
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // For HTML pages and API routes - always use network (never cache user data or HTML)
  if (event.request.mode === 'navigate' ||
      url.pathname.startsWith('/api/') ||
      event.request.headers.get('accept')?.includes('text/html')) {
    if (event.request.mode === 'navigate') {
      event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')));
    }
    return;
  }

  // Immutable content-hashed Next.js static chunks -> Cache-First in production only (never trap localhost dev HMR)
  const isLocalDev = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.pathname.startsWith('/_next/static/') && !isLocalDev) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.ok) {
          void cache.put(event.request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Static images, icons, manifest -> Stale-While-Revalidate
  const isStaticMedia =
    ASSETS_TO_CACHE.includes(url.pathname) ||
    url.pathname.startsWith('/brand/') ||
    url.pathname.startsWith('/images/');

  if (isStaticMedia) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        const networkPromise = fetch(event.request)
          .then((response) => {
            if (response.ok) {
              void cache.put(event.request, response.clone());
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
  }
});
