const CACHE_NAME = 'bilan-pse-cache-v4';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './logo_bilan_pse.png',
  './schema_adulte_avant.png',
  './schema_adulte_arriere.png',
  './schema_enfant_avant.png',
  './schema_enfant_arriere.png',
  './schema_nourrisson_avant.png',
  './schema_nourrisson_arriere.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        LOCAL_ASSETS.map((asset) =>
          cache.add(asset).catch((err) => {
            console.warn('Ressource non mise en cache à l\'installation :', asset, err);
          })
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            (networkResponse.type === 'basic' || networkResponse.type === 'cors')
          ) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('', { status: 503, statusText: 'Hors ligne' });
        });
    })
  );
});
