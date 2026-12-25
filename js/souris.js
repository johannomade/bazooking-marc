/* Les gestes de Marc sur la scène, traduits en ordres pour le moteur.
   Bouton droit : clic = marcher jusque-là (ou câble). Il ne tire jamais.
   Double-clic droit : saut avant, avec une roulade en l'air. Le premier clic lance la marche, le saut part dès le deuxième appui.
   Bouton gauche : maintenu = viser et charger, relâché = tirer (ou couper-coller). Il ne fait jamais marcher ni sauter.
   Un clic gauche trop bref ne tire pas : pas de coup parti par accident.
   Quand c'est à Marc, le premier clic n'importe où prend le tour, et ne fait rien d'autre. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var MARCHE = 2,
    TIR = 0; // boutons de la souris : 0 = gauche, 2 = droit (les échanger inverse les commandes)
  var APPUI = 150; // ms : au-delà, le bouton de tir n'est plus un clic
  var NEUTRE = 0.06; // jauge en dessous de laquelle relâcher ne tire pas
  var TENIR = 0.34; // secondes d'appui pour les armes sans jauge
  var DOUBLE = 450; // ms entre les deux clics d'un saut
  var AVANT = 130; // distance minimale d'un saut avant, sur un sol plat

  function Souris(toile, app) {
    this.app = app;
    this.x = 0;
    this.y = 0;
    this.dedans = false;
    this.appui = null;
    this.cable = false;
    this.dernier = null; // dernier clic de marche
    this.vise = null;
    this.balance = '';
    var t = this;
    toile.addEventListener('pointermove', function (e) {
      t.x = e.clientX;
      t.y = e.clientY;
      t.dedans = true;
      if (e.button === MARCHE || e.button === TIR) {
        if (e.buttons & (e.button === 2 ? 2 : 1)) t.enfoncer(e.button);
        else t.relacher(e.button);
      } // l'autre bouton est déjà enfoncé
    });
    toile.addEventListener('pointerleave', function () {
      if (!t.appui) t.dedans = false;
    });
    toile.addEventListener('pointerdown', function (e) {
      if (e.button !== MARCHE && e.button !== TIR) return;
      t.x = e.clientX;
      t.y = e.clientY;
      t.dedans = true;
      try {
        toile.setPointerCapture(e.pointerId);
      } catch (x) {
        /* pas grave */
      }
      t.enfoncer(e.button);
    });
    window.addEventListener('pointerup', function (e) {
      t.relacher(e.button);
    });
    window.addEventListener('pointercancel', function () {
      t.abandon();
    });
    window.addEventListener('blur', function () {
      t.abandon();
    });
    window.addEventListener(
      'wheel',
      function (e) {
        // un cran = un niveau de zoom, même avec une roulette très sensible
        if (app.ecran !== 'jeu' || !app.jeu || app.cine || !e.deltaY) return;
        e.preventDefault();
        var n = performance.now(),
          neuf = n - (t.rouT || 0) > 180 || e.deltaY > 0 !== t.rouS;
        t.rouT = n;
        t.rouS = e.deltaY > 0;
        if (neuf) app.rendu.cam.roulette(e.deltaY < 0 ? 1 : -1);
      },
      { passive: false }
    );
    window.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });
  }
  BZ.Souris = Souris;
  var P = Souris.prototype;

  P.monde = function () {
    return this.app.rendu.cam.versMonde(this.x, this.y);
  };
  /* Nouveau tour : on oublie tout. */
  P.recommencer = function () {
    this.appui = null;
    this.cable = false;
    this.jet = false;
    this.dernier = null;
    this.vise = null;
    this.balance = '';
    this.saut = null;
    this.pasDansLeVide = null;
    this.app.rendu.maintien = 0;
  };
  P.abandon = function () {
    var j = this.app.jeuDeYo();
    if (this.appui && this.appui.charge && j) {
      j.ordonner({ type: 'annuler' });
      BZ.Son.finCharge();
    }
    if (this.appui && this.appui.jet && j) j.ordonner({ type: 'jetFin' });
    this.appui = null;
    this.app.rendu.maintien = 0;
  };
  P.message = function (txt) {
    var b = this.app.jeu.actif();
    this.app.rendu.effets.texte(b.x, b.y - 126, txt, this.app.rendu.style === 'anime' ? '#ffffff' : '#c9252c', 17, 1.5);
  };

  P.enfoncer = function (bouton) {
    var J = this.app.jeu;
    if (J && !this.app.revue && !this.app.cine && !J.etat.fini && J.etat.phase === 'attente' && J.actif() && J.actif().humain) {
      if (this.attend && performance.now() - this.attend > 500) this.app.accepter();
      return;
    } // un clic lancé juste avant (passer l'intro) ne compte pas
    if (!this.app.jeuDeYo()) {
      this.appui = null;
      return;
    }
    if (this.appui) return; // un seul geste à la fois
    this.appui = {
      tir: bouton === TIR,
      bouton: bouton,
      t: performance.now(),
      m: this.monde(),
      sx: this.x,
      sy: this.y,
      charge: false,
      tenu: false,
      fini: false
    };
    var j = this.app.jeu,
      b = j.actif();
    if (bouton === MARCHE && !this.jet && !this.cable && b.etat !== 'cable' && this._double(j, b, this.appui)) this.appui.fini = true;
  };

  P.relacher = function (bouton) {
    var a = this.appui,
      j = this.app.jeuDeYo();
    if (a && a.bouton !== bouton) return;
    this.appui = null;
    this.app.rendu.maintien = 0;
    if (a && a.jet) {
      if (j) j.ordonner({ type: 'jetFin' });
      return;
    }
    if (!a || a.fini || !j) return;
    var b = j.actif(),
      e = j.etat;
    if (a.charge) {
      if (e.charge < 0) return; // la jauge pleine a déjà tiré
      if (e.charge < NEUTRE) {
        j.ordonner({ type: 'annuler' });
        BZ.Son.finCharge();
        this.message('Maintiens pour tirer');
        return;
      }
      this._viser(j, b);
      j.ordonner({
        type: 'tirer',
        arme: b.arme,
        angle: Math.round(j.angleVise(b) * 1e4) / 1e4,
        puissance: Math.round(e.charge * 1e3) / 1e3
      });
      return;
    }
    if (a.tir && (this.cable || b.etat === 'cable')) {
      this.clic(j, b, a);
      return;
    }
    if (a.tir) {
      if (e.phase === 'agir' && this.decouper(j, b, a.m)) return;
      if (e.phase === 'agir') this.message('Maintiens pour tirer');
      return;
    }
    this.clic(j, b, a);
  };

  P.clic = function (j, b, a) {
    var e = j.etat,
      m = a.m,
      r = this.app.rendu,
      t = performance.now();
    // au câble : raccrocher ou lâcher
    if (b.etat === 'cable') {
      if (this.surDecor(j, m)) j.ordonner({ type: 'cable', x: Math.round(m.x), y: Math.round(m.y) });
      else j.ordonner({ type: 'detacher' });
      return;
    }
    if (this.cable) {
      j.ordonner({ type: 'cable', x: Math.round(m.x), y: Math.round(m.y) });
      return;
    }
    // la caméra est partie suivre le tir : un clic à gauche ou à droite de l'écran suffit pour courir
    if (e.phase === 'abri' && Math.abs(r.cam.versEcran(b.x, b.y).x - r.l / 2) > r.l * 0.45)
      m = { x: b.x + (a.sx - r.l / 2) / r.cam.z, y: b.y };
    this.dernier = { t: t, x: a.sx, y: a.sy, m: m };
    // au bord du vide, on attend de savoir si c'est un clic (descendre) ou un double-clic (sauter)
    if (b.etat === 'debout' && b.bord && b.bord === (m.x < b.x ? -1 : 1)) {
      this.pasDansLeVide = { x: Math.round(m.x), t: t };
      return;
    }
    if (j.ordonner({ type: 'marcher', x: Math.round(m.x) })) r.marque = { x: m.x, y: this.sol(j, m), t: 0.5 };
  };

  /* Deuxième appui au même endroit : saut avant. Renvoie false sinon. */
  P._double = function (j, b, a) {
    var t = performance.now(),
      d = this.dernier;
    this.dernier = null;
    if (!d || t - d.t >= DOUBLE || Math.abs(a.sx - d.x) + Math.abs(a.sy - d.y) >= 44) return false;
    var m = d.m, // l'endroit du premier clic : la vue a pu glisser entre les deux
      x = m.x,
      y = this.dessus(j, m),
      cote = x < b.x ? -1 : 1;
    if (Math.abs(x - b.x) < AVANT && Math.abs(y - b.y) < 24) {
      x = BZ.M.borne(b.x + cote * AVANT, 20, j.carte.largeur - 20);
      y = this.sol(j, { x: x, y: b.y });
    } // tout près, sur du plat : un vrai saut quand même
    this.pasDansLeVide = null;
    this.saut = { o: { type: 'sauter', x: Math.round(x), y: Math.round(y) }, t: t };
    this._sauter(j);
    return true;
  };

  /* Couper-coller, avec le bouton de tir. Renvoie false si ce n'est pas l'arme choisie. */
  P.decouper = function (j, b, m) {
    var e = j.etat,
      arme = BZ.armeParId(b.arme);
    if (!arme || arme.type !== 'deplacement') return false;
    if (e.coupe < 0) {
      var c = this.bonhommeIci(j, m);
      if (c) j.ordonner({ type: 'couper', cible: c.id });
      else this.message('Vise un bonhomme');
    } else if (!j.ordonner({ type: 'coller', x: Math.round(m.x), y: Math.round(m.y) })) this.message('Pas de place ici');
    return true;
  };

  P._sauter = function (j) {
    if (this.saut && (j.ordonner(this.saut.o) || performance.now() - this.saut.t > 900)) this.saut = null;
  };
  /* Le dessus de ce qui est cliqué : cliquer dans un objet veut dire « monte dessus ». */
  P.dessus = function (j, m) {
    if (!j.terrain.solide(m.x, m.y)) return this.sol(j, m);
    for (var y = Math.floor(m.y); y > m.y - 220; y--) if (!j.terrain.solide(m.x, y)) return y;
    return m.y;
  };

  P.surDecor = function (j, m) {
    for (var dx = -12; dx <= 12; dx += 6) for (var dy = -12; dy <= 12; dy += 6) if (j.terrain.solide(m.x + dx, m.y + dy)) return true;
    return false;
  };
  P.sol = function (j, m) {
    var y = m.y - 40;
    if (j.terrain.solide(m.x, y)) return m.y;
    var p = j.profondeur(m.x, y);
    return p < 500 ? y + p : m.y;
  };
  P.bonhommeIci = function (j, m) {
    var d = Math.max(34, 34 / this.app.rendu.cam.z),
      mieux = null;
    j.etat.bonshommes.forEach(function (b) {
      if (b.mort || b.etat === 'absent') return;
      var q = Math.hypot(b.x - m.x, (b.y - 28 - m.y) * 0.8);
      if (q < d) {
        d = q;
        mieux = b;
      }
    });
    return mieux;
  };

  P._viser = function (j, b) {
    if (!this.dedans) return;
    var m = this.monde(),
      x = Math.round(m.x),
      y = Math.round(m.y),
      k = x + ',' + y;
    if (k !== this.vise || !b.vise) {
      if (j.ordonner({ type: 'viser', x: x, y: y })) this.vise = k;
    }
  };

  /* À chaque image, avant les pas du moteur. */
  P.avancer = function (dt) {
    var j = this.app.jeuDeYo(),
      r = this.app.rendu,
      a = this.appui;
    var J = this.app.jeu,
      at = J && !this.app.cine && !J.etat.fini && J.etat.phase === 'attente' && J.actif() && J.actif().humain;
    this.attend = at ? this.attend || performance.now() : 0;
    if (!j) {
      this.appui = null;
      r.maintien = 0;
      r.curseur = null;
      return;
    }
    var e = j.etat,
      b = j.actif();
    r.curseur = this.monde();
    if (b.etat === 'cable') {
      this.auCable = true;
      this._balancer(j, b);
    } else if (this.auCable && b.etat === 'debout') {
      this.auCable = false;
      this.cable = false;
      this.balance = '';
    }
    if (this.saut) this._sauter(j);
    var pv = this.pasDansLeVide;
    if (pv && performance.now() - pv.t > DOUBLE) {
      this.pasDansLeVide = null;
      j.ordonner({ type: 'marcher', x: pv.x });
    }
    this._viser(j, b);
    if (a && this.jet && !a.fini) {
      // drone : il l'emporte vers le curseur
      var w = r.curseur;
      a.jet = true;
      if (a.vole && b.etat !== 'jet') {
        // batterie vide en plein vol : on ne prend pas un autre drone sans un nouveau clic
        a.fini = true;
        if (b.drones === 0) this.jet = false;
        return;
      }
      if (!j.ordonner({ type: 'jet', x: Math.round(w.x / 4) * 4, y: Math.round(w.y / 4) * 4 }) && b.carburant <= 0) {
        a.fini = true;
        this.jet = false;
        this.message('Plus de drone');
      }
      if (b.etat === 'jet') a.vole = true;
      return;
    }
    if (!a || a.fini) {
      r.maintien = 0;
      return;
    }
    if (a.charge) {
      if (e.charge < 0) {
        a.fini = true;
      }
      return;
    }
    if (!a.tir || performance.now() - a.t < APPUI || e.phase !== 'agir') return;
    var arme = BZ.armeParId(b.arme);
    if (!arme) return;
    if (b.etat === 'cable' && arme.type !== 'pose') {
      a.fini = true;
      this.message('Au câble, seule la batterie se lâche');
      return;
    }
    if (arme.type === 'deplacement') return; // tout se joue en relâchant
    a.tenu = true;
    if (arme.charge) {
      if (j.ordonner({ type: 'charger' })) a.charge = true;
      return;
    }
    r.maintien += dt / TENIR;
    if (r.maintien >= 1) {
      a.fini = true;
      r.maintien = 0;
      var o = { type: 'tirer', arme: b.arme, angle: Math.round(j.angleVise(b) * 1e4) / 1e4, puissance: 1 };
      if (arme.type === 'frappe' && b.vise) {
        o.x = b.vise[0];
        o.y = b.vise[1];
      }
      if (!j.ordonner(o) && arme.type === 'poussee') this.message('Personne à portée : approche-toi');
    }
  };

  /* Au câble : la place du curseur autour du bonhomme donne l'élan et la longueur. */
  P._balancer = function (j, b) {
    var c = this.app.rendu.cam.versEcran(b.x, b.y - 30),
      dx = this.x - c.x,
      dy = this.y - c.y;
    function doux(v, mort, plein) {
      var a = Math.abs(v);
      return a < mort ? 0 : (v < 0 ? -1 : 1) * Math.min(1, (a - mort) / (plein - mort));
    }
    var h = Math.round(doux(dx, 24, 130) * 10) / 10,
      v = Math.round(doux(dy, 80, 190) * 10) / 10,
      k = h + '/' + v;
    if (!this.dedans) {
      h = v = 0;
      k = '0/0';
    }
    if (b.cable !== this.cableVu) {
      this.cableVu = b.cable;
      this.balance = '';
    } // nouveau câble : on redonne l'ordre
    if (k !== this.balance) {
      if (j.ordonner({ type: 'balancer', h: h, v: v })) this.balance = k;
    }
  };
})();
