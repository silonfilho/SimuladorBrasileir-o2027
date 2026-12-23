// Service worker do Simulador2027: deixa o site abrir como app e funcionar sem internet.
// Sempre tenta a rede primeiro (para pegar a versão nova assim que publicada) e usa a
// cópia guardada só quando estiver sem conexão.
const CACHE = 'simulador2027-v4';
const CORE = [
  './', 'index.html', 'simulator.css', 'serie-a.js', 'zonas.js', 'celular.js', 'campanha.js', 'manifest.webmanifest',
  'favicon.png', 'silon-filho.png', 'icone-192.png', 'icone-512.png', 'manrope-600.woff2',
  'escudos/atletico-mg.png', 'escudos/atletico-pr.webp', 'escudos/bahia.png', 'escudos/bragantino.png',
  'escudos/corinthians.png', 'escudos/coritiba.png', 'escudos/cruzeiro.png', 'escudos/flamengo.png',
  'escudos/fluminense.png', 'escudos/fortaleza.png', 'escudos/gremio.png', 'escudos/juventude.png',
  'escudos/mirassol.webp', 'escudos/novorizontino.svg', 'escudos/palmeiras.png', 'escudos/santos.png',
  'escudos/sao-paulo.png', 'escudos/vasco.png', 'escudos/vila-nova.png', 'escudos/vitoria.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request, {ignoreSearch: true})
      .then(cached => cached || (request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
