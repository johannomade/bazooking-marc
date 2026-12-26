/* Le jeu marche aussi sans réseau. On prend d'abord la version en ligne, sinon la copie gardée. */
var CACHE = 'bzmarc-177e2f5e84';
var FICHIERS = ["./", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png", "icones/icone-masque-512.png", "installer.css", "installer.js", "js/affichage/bonhommes.js", "js/affichage/boss.js", "js/affichage/camera.js", "js/affichage/crayon.js", "js/affichage/decor.js", "js/affichage/dessins.js", "js/affichage/effets.js", "js/affichage/fond.js", "js/affichage/objets.js", "js/affichage/pantin.js", "js/affichage/rendu.js", "js/affichage/tetes.js", "js/atelier.js", "js/campagne.js", "js/cinema.js", "js/commentateur.js", "js/donnees/armes.js", "js/donnees/campagne.js", "js/donnees/carte.js", "js/donnees/narratif.js", "js/donnees/noms.js", "js/donnees/options.js", "js/donnees/phrases.js", "js/donnees/puzzles.js", "js/donnees/sauvegarde.js", "js/donnees/solutions-puzzles.js", "js/donnees/solutions.js", "js/ecrans.js", "js/histoire.js", "js/interface.js", "js/principal.js", "js/realisateur.js", "js/regles/boss.js", "js/regles/corps.js", "js/regles/formes.js", "js/regles/hasard.js", "js/regles/moteur.js", "js/regles/ordinateur.js", "js/regles/projectiles.js", "js/regles/terrain.js", "js/scenes-puzzles.js", "js/scenes.js", "js/son.js", "js/souris.js", "manifest.webmanifest", "marc.css", "marc.js", "mode.css", "mots.js", "style.css", "tactile.css", "tactile.js"];
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (l) {
      return Promise.all(l.filter(function (n) { return n.indexOf('bzmarc-') === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(function (rep) {
      if (!rep.ok) throw new Error(rep.status);
      return rep;
    }).catch(function () {
      return caches.open(CACHE).then(function (c) {
        return c.match(r, { ignoreSearch: true }).then(function (m) {
          return m || (r.mode === 'navigate' ? c.match('./') : null) || Response.error();
        });
      });
    })
  );
});
