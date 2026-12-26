/* Ce qui est gardé dans le navigateur : les choix du menu, les boutons de son, la partie en cours. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var CLE = 'bazooking-marc.'; // à part : la partie gardée par la version de Trunks n'est pas touchée

  var memoire = null,
    memoireP = null;
  function lire(n) {
    try {
      return JSON.parse(localStorage.getItem(CLE + n));
    } catch (e) {
      return null;
    }
  }
  function ecrire(n, v) {
    try {
      localStorage.setItem(CLE + n, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  }
  function effacer(n) {
    try {
      localStorage.removeItem(CLE + n);
    } catch (e) {
      /* rien à faire */
    }
  }

  /* Le prénom d'aujourd'hui de quelqu'un qui a été renommé. */
  function nouveau(nom) {
    // un stickman créé par Yo peut reprendre un ancien prénom : il le garde
    var cree = (BZ.PERSOS || []).some(function (p) {
      return p.nom === nom;
    });
    return (!cree && BZ.ANCIENS_NOMS[nom]) || nom;
  }
  /* Une partie écrite avec d'anciennes armes reste jouable après une modification de armes.js. */
  function reparer(e) {
    e.options = BZ.Options.verifier(e.options);
    e.bonshommes.forEach(function (b) {
      b.nom = nouveau(b.nom);
      BZ.personnages().forEach(function (f) {
        if (f.nom !== b.nom) return;
        b.tete = f.tete;
        if (BZ.ANCIENS_SURNOMS.indexOf(b.surnom) >= 0) b.surnom = f.surnom; // un surnom gagné en jouant reste
      });
      BZ.ARMES.forEach(function (a) {
        if (b.munitions[a.id] == null) b.munitions[a.id] = a.bonus || e.options.armes[a.id] === false ? 0 : a.quantite;
      });
      Object.keys(b.munitions).forEach(function (k) {
        if (!BZ.armeParId(k)) delete b.munitions[k];
      });
      if (!BZ.armeParId(b.arme)) b.arme = null;
      if (!b.arme) {
        var l = BZ.ARMES.filter(function (a) {
          return b.munitions[a.id];
        });
        if (l.length) b.arme = l[0].id;
        else {
          b.arme = BZ.ARMES[0].id;
          b.munitions[b.arme] = 1;
        }
      }
    });
    e.projectiles = e.projectiles.filter(function (p) {
      return BZ.armeParId(p.arme);
    });
    e.mines = e.mines.filter(function (p) {
      return BZ.armeParId(p.arme);
    });
    e.caisses.forEach(function (c) {
      if (c.arme && !BZ.armeParId(c.arme)) c.arme = null;
    });
    if (e.boss === undefined) e.options.boss = e.options.boss && !!e.bossTable; // partie d'avant le boss : elle finit sans lui
    return e;
  }

  function progression(c, total) {
    c = c || {};
    return {
      ouvert: Math.max(1, Math.min(total, c.ouvert || 1)),
      reussis: Array.isArray(c.reussis) ? c.reussis : [],
      etoiles: c.etoiles || {},
      tirs: c.tirs || {}
    };
  }

  BZ.Sauvegarde = {
    options: function () {
      var o = lire('options');
      // une seule fois : les réglages gardés avant le 25/12/2026 passent à 3 câbles et 1 drone
      if (o && !lire('outils')) {
        o.cables = 3;
        o.drones = 1;
        ecrire('options', o);
        ecrire('outils', 1);
      }
      return BZ.Options.verifier(o);
    },
    garderOptions: function (o) {
      ecrire('options', o);
      ecrire('outils', 1);
    },
    /* Les personnages créés dans l'atelier : [{ nom, surnom, tete, couleur }]. */
    persos: function () {
      var l = lire('persos'),
        vus = {};
      return (Array.isArray(l) ? l.map(BZ.ficheCreee) : []).filter(function (f) {
        if (!f || vus[f.nom]) return false;
        return (vus[f.nom] = true);
      });
    },
    garderPersos: function (l) {
      ecrire('persos', l);
    },
    /* Le prénom du personnage choisi. */
    moi: function () {
      return nouveau(lire('moi') || BZ.YO.nom);
    },
    garderMoi: function (nom) {
      ecrire('moi', nom);
    },
    /* Les adversaires de la dernière partie : la suivante prend les autres d'abord. */
    derniers: function () {
      var l = lire('derniers');
      return Array.isArray(l) ? l.map(nouveau) : [];
    },
    garderDerniers: function (bonshommes) {
      ecrire('derniers', bonshommes.map(function (b) {
        return b.nom;
      }));
    },
    sons: function () {
      return lire('sons') || { musique: true, tout: true };
    },
    garderSons: function (s) {
      ecrire('sons', s);
    },
    partie: function () {
      var p = lire('partie');
      if (!p || !p.etat || p.etat.version !== 1 || p.etat.fini) return null;
      reparer(p.etat);
      if (p.base) reparer(p.base);
      if (p.beau) reparer(p.beau.base);
      return p;
    },
    /* { etat, base, journal, debut } */
    garderPartie: function (p) {
      if (!ecrire('partie', p)) {
        p.base = null;
        p.journal = [];
        p.beau = null;
        ecrire('partie', p);
      }
    },
    /* Le tuto (clé « campagne », son nom d'avant). ouvert = dernier niveau ouvert ; reussis = numéros réussis ; etoiles = le meilleur score de chaque niveau (1 à 3) ;
       tirs = tirs faits sur un niveau depuis la dernière réussite, essais ratés compris. */
    campagne: function () {
      return progression(lire('campagne') || memoire, BZ.NIVEAUX.length);
    },
    garderCampagne: function (c) {
      memoire = c; // si le navigateur refuse d'écrire, la progression tient au moins jusqu'à la fermeture
      ecrire('campagne', c);
    },
    /* Faux si le navigateur a refusé de garder la progression. */
    campagneGardee: function () {
      return !memoire || !!lire('campagne');
    },
    /* La campagne solo : même forme, numéros 1 à 15, clé « puzzles ». */
    puzzles: function () {
      return progression(lire('puzzles') || memoireP, BZ.PUZZLES.length);
    },
    garderPuzzles: function (c) {
      memoireP = c;
      ecrire('puzzles', c);
    },
    puzzlesGardes: function () {
      return !memoireP || !!lire('puzzles');
    },
    effacerPartie: function () {
      effacer('partie');
    }
  };
})();
