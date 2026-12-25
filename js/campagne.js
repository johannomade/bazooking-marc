/* La campagne solo : l'écran des 15 niveaux, le panneau d'objectif, l'indice, la solution, la réussite et l'échec.
   Les niveaux sont dans js/donnees/campagne.js, leurs cinématiques dans js/scenes.js. */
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
  var ATTENTE = 1.5; // secondes entre la fin du niveau et le panneau

  function Campagne(app) {
    var t = this;
    this.app = app;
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
    clic('t-campagne', function () {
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
      if (n < BZ.NIVEAUX.length) t.jouer(n + 1);
      else app.ecrans.montrer('campagne');
    });
    clic('r-niveaux', function () {
      app.ecrans.montrer('campagne');
    });
  }
  BZ.Campagne = Campagne;
  var P = Campagne.prototype;

  P.numero = function () {
    return this.app.jeu ? this.app.jeu.etat.options.campagne : 0;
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
    c = BZ.Sauvegarde.campagne();
    c.tirs[n] = (c.tirs[n] || 0) + k - this.vus;
    this.vus = k;
    BZ.Sauvegarde.garderCampagne(c);
  };

  /* ------------------------------------------------ l'écran des niveaux : le tableau de chasse */
  P.ecran = function () {
    var t = this,
      c = BZ.Sauvegarde.campagne(),
      d = $('niveaux'),
      style = this.app.rendu.style;
    d.innerHTML = '';
    var total = 0;
    c.reussis.forEach(function (n) {
      total += score(c, n);
    });
    $('c-compte').textContent =
      c.reussis.length + ' niveau' + (c.reussis.length > 1 ? 'x validés' : ' validé') + ' sur ' + BZ.NIVEAUX.length + ' · ★ ' + total + ' sur ' + BZ.NIVEAUX.length * 3;
    $('c-garde').textContent = BZ.Sauvegarde.campagneGardee()
      ? 'Sauvegarde automatique après chaque niveau.'
      : 'Attention : ce navigateur refuse la sauvegarde. Tout sera perdu à la fermeture.';
    BZ.NIVEAUX.forEach(function (q, i) {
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
    var app = this.app;
    app.revue = null;
    this.indice = false;
    this.bilan = null;
    this.vus = 0;
    $('bilan').hidden = true;
    app.debut = BZ.horloge.maintenant();
    app.base = app.memoire = null;
    // de nouveaux adversaires à chaque fois qu'on ouvre le niveau ; les mêmes quand on recommence
    if (!encore) BZ.tirerGens(n, BZ.Sauvegarde.derniers());
    app._ouvrir(BZ.creerNiveau(n, app.ecrans.o.style));
    BZ.Sauvegarde.garderDerniers(app.jeu.etat.bonshommes.slice(1));
    this.texte = '';
    this.maj();
    $('passe').hidden = false;
    app.cine = new BZ.Scene(app, n);
    if (encore) app.cine.passer(); // on ne revoit pas la cinématique à chaque essai
  };
  /* Ouvre le niveau n sur l'écran des niveaux. */
  P.ouvrir = function (n) {
    var c = BZ.Sauvegarde.campagne();
    c.ouvert = Math.max(c.ouvert, Math.min(n, BZ.NIVEAUX.length));
    BZ.Sauvegarde.garderCampagne(c);
  };
  /* Le niveau est fini : gagné ou perdu. Le panneau attend que tout soit retombé. */
  P.fin = function (j) {
    var n = this.numero(),
      gagne = j.etat.fini.gagnant === 0,
      gain = 0,
      c;
    this.compter();
    c = BZ.Sauvegarde.campagne();
    var tirs = c.tirs[n] || 0;
    if (gagne) {
      gain = BZ.etoiles(n, tirs);
      c.etoiles[n] = Math.max(gain, score(c, n));
      delete c.tirs[n]; // la prochaine partie repart de zéro : on peut améliorer son score
      if (c.reussis.indexOf(n) < 0) c.reussis.push(n);
      c.ouvert = Math.max(c.ouvert, Math.min(n + 1, BZ.NIVEAUX.length));
      BZ.Sauvegarde.garderCampagne(c);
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
      dernier = n === BZ.NIVEAUX.length,
      tout = BZ.Sauvegarde.campagne().reussis.length === BZ.NIVEAUX.length;
    $('bilan').className = b.gagne ? 'gagne' : 'perdu';
    $('r-titre').textContent = b.gagne ? (dernier ? 'Campagne terminée !' : 'Niveau ' + n + ' réussi !') : 'Raté !';
    $('r-phrase').textContent = b.gagne
      ? dernier
        ? tout
          ? 'Les quinze niveaux sont réussis. Le bureau du patron est à toi, cactus compris.'
          : 'Le bureau du patron est à toi. Il reste des niveaux à réussir.'
        : BZ.BRAVOS[(n - 1) % BZ.BRAVOS.length]
      : b.raison === 'mort'
        ? BZ.RATES.mort
        : b.reste > 1
          ? 'Plus de munitions, et ils sont encore ' + b.reste + ' debout.'
          : 'Plus de munitions, et il en reste un debout.';
    $('r-etoiles').innerHTML = '';
    if (b.gagne) $('r-etoiles').appendChild(etoiles(b.etoiles));
    $('r-conseil').textContent = !b.gagne
      ? ''
      : 'Réussi en ' + nTirs(b.tirs) + '.' + (b.etoiles === 3 ? '' : ' Rejoue-le en ' + nTirs(BZ.TIRS[n - 1]) + ' pour avoir trois étoiles.');
    // après trois échecs, on peut passer au suivant : personne ne reste bloqué
    var passe = !b.gagne && !dernier && (this.essais[n] >= 3 || BZ.Sauvegarde.campagne().ouvert > n);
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
      jeu: BZ.creerNiveau(n, app.rendu.style),
      i: 0,
      journal: BZ.SOLUTIONS[n - 1],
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
      q = BZ.niveau(n),
      reste = j.etat.bonshommes.filter(function (b) {
        return b.id && !b.mort;
      }).length,
      rev = !!app.revue;
    app.ui.ecrire('n-titre', '<small>Niveau ' + n + ' sur ' + BZ.NIVEAUX.length + '</small>' + q.nom);
    app.ui.ecrire('n-but', rev ? 'Voici une solution. Il y en a peut-être d’autres.' : BZ.texteNiveau(n, q.but));
    app.ui.ecrire('n-reste', '🎯 ' + (reste ? 'Encore ' + reste + ' à éliminer' : 'Plus personne en face'));
    app.ui.ecrire('n-tirs', nTirs(BZ.Sauvegarde.campagne().tirs[n] || 0) + ' · ★★★ en ' + nTirs(BZ.TIRS[n - 1]));
    app.ui.montrer('n-tirs', !rev && !j.etat.fini);
    app.ui.ecrire('n-aide', this.indice ? '💡 ' + BZ.texteNiveau(n, q.indice) : '');
    app.ui.montrer('n-aide', this.indice && !rev);
    app.ui.classe('n-indice', 'mis', this.indice);
    app.ui.montrer('n-boutons', !rev && !j.etat.fini);
  };
})();
