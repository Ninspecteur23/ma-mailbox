/* Service worker de Ma Mailbox.
 * Il garde la « coquille » de l'app (page, icônes) pour qu'elle s'ouvre même sans réseau.
 * Les données ne passent pas par ici : elles viennent du script Apps Script (requêtes POST vers
 * un autre site, jamais mises en cache) et la page garde elle-même le dernier état reçu.
 * Changer COQUILLE (v2, v3…) quand on modifie les icônes ou le manifest. La page, elle, est
 * toujours reprise sur le réseau quand il répond vite : une mise à jour arrive au lancement suivant.
 */
const COQUILLE = 'mb-coquille-v3';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icone-180.png', './icone-192.png', './icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(COQUILLE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(noms => Promise.all(noms.filter(n => n.indexOf('mb-coquille-') === 0 && n !== COQUILLE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(pageReseauPuisCache(req)); return; }
  /* Icônes, manifest : depuis la coquille, sinon le réseau. */
  e.respondWith(caches.open(COQUILLE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || fetch(req))));
});

/* La page : le réseau s'il répond en moins de 2,5 s (version à jour), sinon la copie gardée. */
function pageReseauPuisCache(req) {
  return caches.open(COQUILLE).then(c => new Promise(resolve => {
    let fini = false;
    const finir = r => { if (!fini && r) { fini = true; resolve(r); } };
    const copie = () => c.match('./index.html').then(r => r || c.match('./'));
    const minuteur = setTimeout(() => copie().then(finir), 2500);
    /* « no-cache » : on redemande toujours la page au serveur (sinon une copie du navigateur peut servir 10 min). */
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(rep => rep.redirected ? fetch(req) : rep, () => fetch(req))
      .then(rep => {
        clearTimeout(minuteur);
        if (rep.ok && !rep.redirected) c.put('./index.html', rep.clone());
        finir(rep);
      }).catch(() => {
        clearTimeout(minuteur);
        copie().then(r => finir(r || Response.error()));
      });
  }));
}
