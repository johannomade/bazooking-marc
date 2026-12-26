/* Le tuto et la campagne solo : l'écran des 15 niveaux, le panneau d'objectif, l'indice, la solution, la réussite et l'échec.
   Tuto : js/donnees/campagne.js, niveaux 1 à 15. Campagne solo : js/donnees/puzzles.js, niveaux 101 à 115 dans le jeu, affichés 1 à 15.
   Leurs cinématiques sont dans js/scenes.js et js/scenes-puzzles.js. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  function $(id) {
    return document.getElementById(id);
  }
  /* Trois étoiles, dont n allumées. */
  function etoiles(n) {
    var d = document.createElement('em');
    d.className = 'etoiles';
    for (var i = 1; i <= 3; i++) {
      var s = document.createElement('u');
      s.textContent = '★';
      if (i <= n) s.className = 'oui';
      d.appendChild(s);
    }
    return d;
  }
  /* Les étoiles d'un niveau. Réussi avant l'arrivée des étoiles : trois. */
  function score(c, n) {
    return c.reussis.indexOf(n) < 0 ? 0 : c.etoiles[n] || 3;
  }
  /* Les deux séries. Chacune a sa sauvegarde, à la même forme. */
  var SERIES = {
    tuto: {
      base: 0, nom: 'Tuto',
      niveaux: function () { return BZ.NIVEAUX; },
      lire: function () { return BZ.Sauvegarde.campagne(); },
      garder: function (c) { BZ.Sauvegarde.garderCampagne(c); },
      gardee: function () { return BZ.Sauvegarde.campagneGardee(); },
      bravo: function (n) { return BZ.BRAVOS[(n - 1) % BZ.BRAVOS.length]; },
      fini: 'Tuto terminé !', tout: 'Les quinze niveaux sont réussis. Tu es prêt pour la campagne solo.', reste: 'Le bureau du patron est à toi. Il reste des niveaux à réussir.'
    },
    solo: {
      base: 100, nom: 'Campagne solo',
      niveaux: function () { return BZ.PUZZLES; },
      lire: function () { return BZ.Sauvegarde.puzzles(); },
      garder: function (c) { BZ.Sauvegarde.garderPuzzles(c); },
      gardee: function () { return BZ.Sauvegarde.puzzlesGardes(); },
      bravo: function (n) { return BZ.PUZZLES[n - 1].bravo; },
      fini: 'Campagne terminée !', tout: 'Quinze casse-têtes, zéro survivant. Respect, {moi}.', reste: 'La séance est levée. Il reste des niveaux à réussir.'
    }
  };
  var ATTENTE = 1.5; // secondes entre la fin du niveau et le panneau

  function Campagne(app) {
    var t = this;
    this.app = app;
    this.serie = SERIES.tuto;
    this.essais = {}; // échecs par niveau, depuis l'ouverture de la page
    this.indice = false;
    this.bilan = null;
    function clic(id, f) {
      $(id).addEventListener('click', function () {
        BZ.Son.demarrer();
        BZ.Son.clic();
        f();
      });
    }
    clic('t-tuto', function () {
      t.serie = SERIES.tuto;
      app.ecrans.montrer('campagne');
    });
    clic('t-campagne', function () {
      t.serie = SERIES.solo;
      app.ecrans.montrer('campagne');
    });
    clic('c-retour', function () {
      app.ecrans.montrer('titre');
    });
    ['n-recommencer', 'r-recommencer'].forEach(function (id) {
      clic(id, function () {
        t.jouer(t.numero(), true);
      });
    });
    clic('n-indice', function () {
      t.indice = !t.indice;
      t.maj();
    });
    clic('r-indice', function () {
      t.jouer(t.numero(), true);
      t.indice = true;
    });
    ['n-solution', 'r-solution'].forEach(function (id) {
      clic(id, function () {
        t.solution();
      });
    });
    clic('r-suivant', function () {
      var n = t.numero();
      t.ouvrir(n + 1);
      if (n < t.serie.niveaux().length) t.jouer(n + 1);
      else app.ecrans.montrer('campagne');
    });
    clic('r-niveaux', function () {
      app.ecrans.montrer('campagne');
    });
  }
  BZ.Campagne = Campagne;
  var P = Campagne.prototype;

  /* Le numéro affiché, 1 à 15, dans la série en cours. */
  P.numero = function () {
    return this.app.jeu ? this.app.jeu.etat.options.campagne - this.serie.base : 0;
  };

  function nTirs(k) {
    return k + ' tir' + (k > 1 ? 's' : '');
  }
  /* Compte ses tirs au fur et à mesure : recommencer ou fermer le jeu ne les efface pas, réussir si. */
  P.compter = function () {
    var j = this.app.jeu,
      k = j.b(0).stats.tirs,
      n = this.numero(),
      c;
    if (k === this.vus) return;
    c = this.serie.lire();
    c.tirs[n] = (c.tirs[n] || 0) + k - this.vus;
    this.vus = k;
    this.serie.garder(c);
  };

  /* ------------------------------------------------ l'écran des niveaux : le tableau de chasse */
  P.ecran = function () {
    var t = this,
      c = this.serie.lire(),
      d = $('niveaux'),
      style = this.app.rendu.style;
    d.innerHTML = '';
    var total = 0,
      liste = this.serie.niveaux();
    $('c-titre').textContent = this.serie.nom;
    c.reussis.forEach(function (n) {
      total += score(c, n);
    });
    $('c-compte').textContent =
      c.reussis.length + ' niveau' + (c.reussis.length > 1 ? 'x validés' : ' validé') + ' sur ' + liste.length + ' · ★ ' + total + ' sur ' + liste.length * 3;
    $('c-garde').textContent = this.serie.gardee()
      ? 'Sauvegarde automatique après chaque niveau.'
      : 'Attention : ce navigateur refuse la sauvegarde. Tout sera perdu à la fermeture.';
    liste.forEach(function (q, i) {
      var n = i + 1,
        ok = c.reussis.indexOf(n) >= 0,
        ferme = n > c.ouvert,
        b = document.createElement('button'),
        h = document.createElement('b'),
        s = document.createElement('span'),
        a = document.createElement('i');
      b.className = 'niveau' + (ok ? ' reussi' : ferme ? ' ferme' : ' ouvert');
      b.dataset.niveau = n;
      b.disabled = ferme;
      h.textContent = n;
      s.textContent = q.nom;
      b.setAttribute('aria-label', 'Niveau ' + n + ' : ' + q.nom + (ok ? ', validé, étoiles : ' + score(c, n) + ' sur 3' : ferme ? ', fermé' : ', à faire'));
      if (ferme) a.textContent = '🔒';
      else
        Object.keys(q.armes).forEach(function (id) {
          var v = document.createElement('canvas');
          v.width = v.height = 72;
          BZ.icone(v, BZ.armeParId(id).dessin, style);
          a.appendChild(v);
        });
      b.appendChild(h);
      b.appendChild(s);
      b.appendChild(etoiles(score(c, n)));
      b.appendChild(a);
      b.addEventListener('click', function () {
        BZ.Son.demarrer();
        BZ.Son.clic();
        t.jouer(n);
      });
      d.appendChild(b);
    });
  };

  /* ------------------------------------------------ un niveau */
  P.jouer = function (n, encore) {
    var app = this.app,
      id = n + this.serie.base;
    app.revue = null;
    this.indice = false;
    this.bilan = null;
    this.vus = 0;
    $('bilan').hidden = true;
    app.debut = BZ.horloge.maintenant();
    app.base = app.memoire = null;
    // de nouveaux adversaires à chaque fois qu'on ouvre le niveau ; les mêmes quand on recommence
    if (!encore) BZ.tirerGens(id, BZ.Sauvegarde.derniers());
    app._ouvrir(BZ.creerNiveau(id, app.ecrans.o.style));
    BZ.Sauvegarde.garderDerniers(app.jeu.etat.bonshommes.slice(1));
    this.texte = '';
    this.maj();
    $('passe').hidden = false;
    app.cine = new BZ.Scene(app, id);
    if (encore) app.cine.passer(); // on ne revoit pas la cinématique à chaque essai
  };
  /* Ouvre le niveau n sur l'écran des niveaux. */
  P.ouvrir = function (n) {
    var c = this.serie.lire();
    c.ouvert = Math.max(c.ouvert, Math.min(n, this.serie.niveaux().length));
    this.serie.garder(c);
  };
  /* Le niveau est fini : gagné ou perdu. Le panneau attend que tout soit retombé. */
  P.fin = function (j) {
    var n = this.numero(),
      gagne = j.etat.fini.gagnant === 0,
      gain = 0,
      c;
    this.compter();
    c = this.serie.lire();
    var tirs = c.tirs[n] || 0;
    if (gagne) {
      gain = BZ.etoiles(n + this.serie.base, tirs);
      c.etoiles[n] = Math.max(gain, score(c, n));
      delete c.tirs[n]; // la prochaine partie repart de zéro : on peut améliorer son score
      if (c.reussis.indexOf(n) < 0) c.reussis.push(n);
      c.ouvert = Math.max(c.ouvert, Math.min(n + 1, this.serie.niveaux().length));
      this.serie.garder(c);
      var b = j.b(0);
      this.app.rendu.acteurs[0].sentir('danse', 60);
      this.app.rendu.confettis(b.x, b.y - 330);
    } else this.essais[n] = (this.essais[n] || 0) + 1;
    BZ.Son.fin(gagne);
    BZ.Son.musique(false);
    this.bilan = { t: ATTENTE, gagne: gagne, etoiles: gain, tirs: tirs, raison: j.etat.fini.raison, reste: j.etat.fini.reste };
  };
  P.avancer = function (dt) {
    var b = this.bilan;
    this.compter();
    if (!b || b.vu || this.app.revue || (b.t -= dt) > 0) return;
    b.vu = true;
    this.montrerBilan();
  };
  P.montrerBilan = function () {
    var b = this.bilan,
      n = this.numero(),
      q = this.serie,
      dernier = n === q.niveaux().length,
      tout = q.lire().reussis.length === q.niveaux().length;
    $('bilan').className = b.gagne ? 'gagne' : 'perdu';
    $('r-titre').textContent = b.gagne ? (dernier ? q.fini : 'Niveau ' + n + ' réussi !') : 'Raté !';
    $('r-phrase').textContent = b.gagne
      ? dernier
        ? tout
          ? BZ.texteNiveau(n + q.base, q.tout)
          : q.reste
        : q.bravo(n)
      : b.raison === 'mort'
        ? BZ.RATES.mort
        : b.reste > 1
          ? 'Plus de munitions, et ils sont encore ' + b.reste + ' debout.'
          : 'Plus de munitions, et il en reste un debout.';
    $('r-etoiles').innerHTML = '';
    if (b.gagne) $('r-etoiles').appendChild(etoiles(b.etoiles));
    $('r-conseil').textContent = !b.gagne
      ? ''
      : 'Réussi en ' + nTirs(b.tirs) + '.' + (b.etoiles === 3 ? '' : ' Rejoue-le en ' + nTirs(BZ.tirsMini(n + q.base)) + ' pour avoir trois étoiles.');
    // après trois échecs, on peut passer au suivant : personne ne reste bloqué
    var passe = !b.gagne && !dernier && (this.essais[n] >= 3 || this.serie.lire().ouvert > n);
    $('r-suivant').hidden = !b.gagne && !passe;
    $('r-suivant').textContent = b.gagne ? (dernier ? 'Voir les niveaux' : 'Niveau suivant') : 'Passer ce niveau';
    $('r-suivant').classList.toggle('second', !b.gagne);
    $('r-recommencer').classList.toggle('second', b.gagne);
    $('r-indice').hidden = $('r-solution').hidden = b.gagne;
    $('r-niveaux').hidden = b.gagne && dernier; // le premier bouton y mène déjà
    $('bilan').hidden = false;
  };

  /* La solution : une vraie partie rejouée devant lui, puis le niveau repart à neuf. */
  P.solution = function () {
    var app = this.app,
      t = this,
      n = this.numero();
    if (app.revue || app.cine) return;
    $('bilan').hidden = true;
    this.bilan = null;
    app.souris.recommencer();
    app.revue = {
      jeu: BZ.creerNiveau(n + this.serie.base, app.rendu.style),
      i: 0,
      journal: BZ.solution(n + this.serie.base),
      fin: 1e9,
      vitesse: 1,
      garde: 0,
      solution: true,
      apres: function () {
        if (app.jeu && app.ecran === 'jeu' && app.jeu.puzzle()) t.jouer(n, true);
      }
    };
    app.reste = 0;
    app.rendu.cam.table = true;
    app.rendu.charger(app.revue.jeu, app.rendu.style);
    app.comm.fin = 0;
    app.ui.phrase('');
    app.ui.maj(true);
  };

  /* ------------------------------------------------ le panneau d'objectif, pendant le jeu */
  P.maj = function () {
    var app = this.app,
      j = app.scene(),
      oui = !!(j && j.puzzle() && app.ecran === 'jeu' && !app.cine);
    app.ui.montrer('mission', oui);
    if (!oui) return;
    var n = this.numero(),
      id = n + this.serie.base,
      q = BZ.niveau(id),
      reste = j.etat.bonshommes.filter(function (b) {
        return b.id && !b.mort;
      }).length,
      rev = !!app.revue;
    app.ui.ecrire('n-titre', '<small>' + this.serie.nom + ', niveau ' + n + ' sur ' + this.serie.niveaux().length + '</small>' + q.nom);
    app.ui.ecrire('n-but', rev ? (this.serie.base ? 'Voilà comment faire. C’était tordu, hein ?' : 'Voici une solution. Il y en a peut-être d’autres.') : BZ.texteNiveau(id, q.but));
    app.ui.ecrire('n-reste', '🎯 ' + (reste ? 'Encore ' + reste + ' à éliminer' : 'Plus personne en face'));
    app.ui.ecrire('n-tirs', nTirs(this.serie.lire().tirs[n] || 0) + ' · ★★★ en ' + nTirs(BZ.tirsMini(id)));
    app.ui.montrer('n-tirs', !rev && !j.etat.fini);
    app.ui.ecrire('n-aide', this.indice ? '💡 ' + BZ.texteNiveau(id, q.indice) : '');
    app.ui.montrer('n-aide', this.indice && !rev);
    app.ui.classe('n-indice', 'mis', this.indice);
    app.ui.montrer('n-boutons', !rev && !j.etat.fini);
  };
})();
