/* Ce qui est gardé dans le navigateur : les choix du menu, les boutons de son, la partie en cours. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var CLE = 'bazooking-marc.'; // à part : la partie gardée par la version de Trunks n'est pas touchée

  var memoire = null;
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

  /* Une partie écrite avec d'anciennes armes reste jouable après une modification de armes.js. */
  function reparer(e) {
    e.options = BZ.Options.verifier(e.options);
    e.bonshommes.forEach(function (b) {
      if (b.nom === 'Jordan') b.nom = 'Jordane';
      BZ.COMBATTANTS.forEach(function (f) {
        if (f.nom === b.nom) b.tete = f.tete;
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
    /* Le prénom du personnage choisi. */
    moi: function () {
      return lire('moi') || BZ.YO.nom;
    },
    garderMoi: function (nom) {
      ecrire('moi', nom);
    },
    /* Les adversaires de la dernière partie : la suivante prend les autres d'abord. */
    derniers: function () {
      var l = lire('derniers');
      return Array.isArray(l) ? l : [];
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
    /* Campagne solo. ouvert = dernier niveau ouvert ; reussis = numéros réussis ; etoiles = le meilleur score de chaque niveau (1 à 3) ;
       tirs = tirs faits sur un niveau depuis la dernière réussite, essais ratés compris. */
    campagne: function () {
      var c = lire('campagne') || memoire || {};
      return {
        ouvert: Math.max(1, Math.min(BZ.NIVEAUX.length, c.ouvert || 1)),
        reussis: Array.isArray(c.reussis) ? c.reussis : [],
        etoiles: c.etoiles || {},
        tirs: c.tirs || {}
      };
    },
    garderCampagne: function (c) {
      memoire = c; // si le navigateur refuse d'écrire, la progression tient au moins jusqu'à la fermeture
      ecrire('campagne', c);
    },
    /* Faux si le navigateur a refusé de garder la progression. */
    campagneGardee: function () {
      return !memoire || !!lire('campagne');
    },
    effacerPartie: function () {
      effacer('partie');
    }
  };
})();
