/* Service worker de Mot à mot : le jeu marche sans connexion après la première ouverture. */
const CACHE = 'mot-a-mot-v1';
const FICHIERS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './icon-maskable-192.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(cles => Promise.all(cles.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  // La page : on prend la version en ligne si possible (mises à jour), sinon celle gardée.
  if (req.mode === 'navigate') {
    ev.respondWith(fetch(req)
      .then(r => { const copie = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copie)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Le reste (icônes, polices) : d'abord la copie gardée, sinon le réseau, puis on la garde.
  ev.respondWith(caches.match(req).then(gardee => gardee || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const copie = r.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
    return r;
  })));
});
