// Generado por herramientas/armar-sin-internet.js: no editar a mano.
const CACHE = 'ajedrez-627f783e90c3';
const FUENTES = 'ajedrez-fuentes';
const ARCHIVOS = ["./","analisis.js","aperturas-mas.js","aperturas.js","bot.js","index.html","lecciones.js","motor.js","partidas.js","puzzles.json","ui/analizar.js","ui/aperturas-movil.js","ui/aperturas.js","ui/base.js","ui/biblioteca.js","ui/cabecera-movil.js","ui/coordenadas.js","ui/espejo-movil.js","ui/jugar.js","ui/lecciones-movil.js","ui/lecciones.js","ui/libro-seccion.js","ui/linea.js","ui/motor-analisis.js","ui/nav-movil.js","ui/objetivo.js","ui/progreso.js","ui/puzzles-movil.js","ui/puzzles.js","ui/reloj.js","ui/secciones-movil.js","ui/sonido.js","ui/tablero.js","motor/LICENCIA-stockfish.txt","motor/stockfish-19-asm.js","motor/stockfish-19-lite-single.js","motor/stockfish-19-lite-single.wasm","iconos/icono-192.png","iconos/icono-512.png","iconos/icono-apple-180.png","iconos/icono-maskable-512.png","manifest.webmanifest"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== FUENTES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Letras de Google: se guardan la primera vez que se abren con conexión
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FUENTES).then(async c => {
      const guardada = await c.match(req);
      if (guardada) return guardada;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Todo lo propio sale de la copia guardada; la portada siempre es index.html
  const clave = req.mode === 'navigate' ? new URL('./', self.registration.scope).href : req;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(clave, { ignoreSearch: true }))
    .then(r => r || fetch(req)));
});
