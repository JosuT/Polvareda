// Guarda el juego en el teléfono para que abra rápido y funcione sin conexión (el online sí necesita internet).
const CACHE = 'polvareda-202701020955';
const FILES = ['./', 'index.html', 'sim.js', 'cars.js', 'models.js', 'scenery.js', 'editor.js', 'vistas.js', 'engine.js', 'sounds.js', 'netroom.js', 'peerjs.min.js', 'three.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // primero la red (para recibir actualizaciones), si no hay, la copia guardada
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
