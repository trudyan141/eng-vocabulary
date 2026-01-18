// Version - update this when deploying new code
const CACHE_VERSION = 'v4.0.0';
const CACHE_NAME = `coachmyenglish-${CACHE_VERSION}`;

// Only cache truly static assets (not HTML pages)
const ASSETS_TO_CACHE = [
  '/manifest.json',
  '/icon-192.png',
  '/favicon.png'
];

// Install - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  // Activate immediately without waiting
  self.skipWaiting();
});

// Activate - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => (name.startsWith('coachmyenglish-') || name.startsWith('matgoc-voca-')) && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => {
      // Take control of all clients immediately
      return self.clients.claim();
    })
  );
});

// Fetch - Network first, fallback to cache for static assets only
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // For HTML pages and API routes - always use network (no caching)
  if (event.request.mode === 'navigate' || 
      url.pathname.startsWith('/api/') ||
      event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(fetch(event.request));
    return;
  }
  
  // For static assets - network first, then cache
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Clone and cache successful responses for static assets
        if (response.ok && ASSETS_TO_CACHE.includes(url.pathname)) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache only if network fails
        return caches.match(event.request);
      })
  );
});
