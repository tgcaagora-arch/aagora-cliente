const CACHE = 'aagora-0.3.0-beta.3';
const ESSENCIAIS = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ESSENCIAIS)));
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) => Promise.all(
      chaves.filter((chave) => chave !== CACHE).map((chave) => caches.delete(chave))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return;
  evento.respondWith(
    caches.match(evento.request).then((emCache) => emCache || fetch(evento.request).then((resposta) => {
      const copia = resposta.clone();
      caches.open(CACHE).then((cache) => cache.put(evento.request, copia));
      return resposta;
    }))
  );
});
