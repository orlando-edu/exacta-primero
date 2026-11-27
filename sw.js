const CACHE_NAME = 'exactas-pack1-v6'; // Subimos versión para limpiar la caché anterior

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './matematicas/index.html',
  './matematicas/preguntas.json',
  './fisica/index.html',
  './fisica/preguntas.json',
  './quimica/index.html',
  './quimica/preguntas.json',
  'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css',
  'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js',
  'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Permitir caché para archivos propios Y para el CDN de KaTeX
  const esMismoOrigen = event.request.url.startsWith(self.location.origin);
  const esKatex = event.request.url.startsWith('https://cdn.jsdelivr.net');

  if (!esMismoOrigen && !esKatex) return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      });
    })
  );
});


