/* La caméra : proche de celui qui joue, elle suit le tir, puis revient. Affichage seulement. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  // zone du monde que la caméra a le droit de montrer
  var X0 = -650,
    X1 = 3850,
    Y0 = -1100,
    Y1 = 2050;

  function Camera() {
    this.x = 1600;
    this.y = 900;
    this.z = 0.4;
    this.l = 1280;
    this.h = 720;
    this.table = false; // le bouton « toute la table »
    this.pres = false; // zoom très proche, à la roulette (corps à corps)
    this.boum = null; // dernière explosion à regarder
    this.suivi = null; // corps projeté que l'on suit
    this.cine = null; // { x, y, z } imposé par l'intro ou la fin
    this.narr = false; // mode narratif : gestes plus doux, et on reste sur celui qui est touché
    this.volet = 0; // largeur du volet des commentaires, à droite
    this.touche = null; // numéro du bonhomme touché par le tir
    this.loupe = 1; // plus de 1 : on se rapproche (ralenti des replays)
    this.elan = 1; // au ralenti, la caméra, elle, garde sa vitesse
    this.regard = { x: 0, y: 0 };
  }
  BZ.Camera = Camera;
  var P = Camera.prototype;

  /* La roulette : trois niveaux, très proche, autour de lui, toute la table. Un cran = un niveau. */
  P.roulette = function (sens) {
    if (sens > 0) {
      if (this.table) {
        this.table = false;
        this.pres = false;
      } else this.pres = true;
    } else if (this.pres && !this.table) this.pres = false;
    else {
      this.table = true;
      this.pres = false;
    }
  };
  P.taille = function (l, h) {
    this.l = l;
    this.h = h;
  };
  P.zoomProche = function () {
    return 1.16 * Math.pow(Math.max(300, this.h) / 720, 0.66) * Math.min(1, Math.pow(this.l / 900, 0.4));
  };
  P.zoomTable = function () {
    var v = this.vue;
    return v ? Math.min(this.l / (v[2] - v[0]), this.h / (v[3] - v[1])) : Math.min(this.l / 3340, this.h / 1540);
  };
  P.versMonde = function (sx, sy) {
    return { x: this.x + (sx - this.l / 2) / this.z, y: this.y + (sy - this.h / 2) / this.z };
  };
  P.versEcran = function (x, y) {
    return { x: (x - this.x) * this.z + this.l / 2, y: (y - this.y) * this.z + this.h / 2 };
  };
  P.zone = function () {
    var a = this.l / 2 / this.z,
      b = this.h / 2 / this.z;
    return { x0: this.x - a, x1: this.x + a, y0: this.y - b, y1: this.y + b };
  };

  /* Où regarder maintenant ? souris = { x, y, dedans } en points d'écran, ou null. */
  P.but = function (jeu, dt, souris) {
    var e = jeu.etat,
      calme = e.phase === 'resolution' && e.calme > 0 && !this.cine && !this.table;
    if (calme && this.garde) {
      if (this.boum && (this.boum.t -= dt) <= 0) this.boum = null;
      return Object.assign({}, this.garde);
    } // la seconde de pause : l'image reste sur ce qui vient d'arriver
    var r = this._but(jeu, dt, souris);
    this.garde = e.phase === 'resolution' && !this.cine && !this.table ? Object.assign({}, r) : null;
    return r;
  };
  P._but = function (jeu, dt, souris) {
    var e = jeu.etat,
      zp = this.zoomProche() * (this.cine || this.decale ? 1 : 0.8) * this.loupe, // un peu de recul : l'action sort moins vite de l'image
      zt = this.zoomTable(),
      v = this.vue,
      t = { x: v ? (v[0] + v[2]) / 2 : 1600, y: v ? (v[1] + v[3]) / 2 : 970, z: zt, vite: 3.2 },
      b = jeu.actif(),
      i,
      p;
    if (this.cine) return { x: this.cine.x, y: this.cine.y, z: this.cine.z * zp, vite: this.cine.vite || 2.2 };
    if (this.boum && (this.boum.t -= dt) <= 0) this.boum = null;
    if (this.table || e.phase === 'avalanche' || e.phase === 'montee') return t;

    if (e.boss && (e.boss.entre || (e.phase === 'boss' && !e.boss.repos)) && !(souris && souris.appui))
      return { x: 1500, y: e.boss.entre ? 560 : 700, z: Math.max(zt * 1.3, zp * 0.5), vite: 3.6 }; // la machine et ceux qu'elle arrose
    if (e.projectiles.some(aCodes) || (e.emission && e.emission.tenace)) return t; // apocalypse : on voit tout
    var vol = e.projectiles.filter(function (q) {
      return q.t !== 'rafale' && q.t !== 'pose' && q.t !== 'jetacide';
    });
    var pose = e.projectiles.filter(function (q) {
      return q.t === 'pose';
    })[0];
    if (vol.length && !(b && (b.etat === 'cable' || b.etat === 'jet'))) {
      p = vol[0];
      for (i = 1; i < vol.length; i++) if (p.t === 'frappe' && vol[i].y > p.y) p = vol[i];
      var y = p.y;
      if (p.t === 'frappe') y = Math.max(p.y, (this.cibleY || 900) - 260);
      // tir très haut : on recule pour garder la table en bas de l'image
      var haut = p.t === 'frappe' ? 0 : Math.max(0, 260 - y),
        recul = Math.max(0.46, 1 - haut / 1100);
      return { x: p.x + p.vx * 7 * recul, y: y + p.vy * 5 * recul + haut * 0.42, z: zp * recul, vite: 5 };
    }
    if (this.boum) return { x: this.boum.x, y: this.boum.y - 10, z: zp, vite: 3.6 };
    // un corps qui vole
    var vif = null,
      vm = 3;
    e.bonshommes.forEach(function (q) {
      if (q.etat !== 'projete' && q.etat !== 'parachute') return;
      var v = Math.abs(q.vx) + Math.abs(q.vy) + (q.etat === 'parachute' ? 6 : 0);
      if (v > vm) {
        vm = v;
        vif = q;
      }
    });
    if (vif && e.phase !== 'agir' && !pose) return { x: vif.x, y: vif.y - 30, z: zp, vite: 3.6 };
    if (e.phase === 'attente' && !(b && b.humain)) {
      for (i = 0; i < e.caisses.length; i++)
        if (!e.caisses[i].pose && e.caisses[i].y > 0 && b && Math.abs(e.caisses[i].x - b.x) < 500)
          return { x: (b.x + e.caisses[i].x) / 2, y: b.y - 60, z: zp, vite: 3 };
    }
    if (this.narr && this.touche != null && (e.phase === 'resolution' || (e.phase === 'abri' && !b.humain && !pose))) {
      var c = jeu.b(this.touche);
      if (
        c &&
        this.parti !== c.id &&
        c.etat !== 'absent' &&
        c.etat !== 'parti' &&
        c.y < jeu.carte.yTable + 40 &&
        c.x > 0 &&
        c.x < jeu.carte.largeur
      )
        this.vu = { n: c.id, x: c.x, y: c.y - 50 };
      if (this.vu && this.vu.n === this.touche) return { x: this.vu.x, y: this.vu.y, z: zp, vite: 3.6 };
    }
    if (!b || b.etat === 'absent' || b.etat === 'parti') return t;
    var r = { x: b.x, y: b.y - 60, z: zp, vite: b.etat === 'cable' || b.etat === 'jet' ? 5 : 4.4 };
    if (pose && b.etat !== 'cable') {
      // on garde la batterie dans l'image pendant la fuite
      var ecart = Math.max((-this.l * 0.32) / zp, Math.min((this.l * 0.32) / zp, (pose.x - b.x) / 2));
      r.x = b.x + ecart;
      r.y = b.y - 60 + Math.max(-90, Math.min(90, (pose.y - b.y) / 2));
      return r;
    }
    if (b.etat === 'cable' || b.etat === 'jet') {
      r.z = zp * 0.82;
      r.y = b.y - 90;
      return r;
    }
    if (this.pres && b.humain) {
      r.z = this.zoomProche() * 1.9;
      zp = r.z;
    }
    if (b.humain && souris && souris.dedans) {
      // on regarde un peu vers le curseur
      var dx = (souris.x - this.l / 2) / (this.l / 2),
        dy = (souris.y - this.h / 2) / (this.h / 2);
      var haut0 = zoneMorte(dy, 0.6);
      r.x += (zoneMorte(dx, 0.6) * (this.l / 2 - Math.max(110, this.l * 0.12))) / r.z; // celui qui joue reste dans l'image
      r.y += (haut0 * this.h * 0.5) / zp;
      // celui qui joue ne passe jamais derrière les boutons du bas ni les panneaux du haut
      r.y = Math.min(
        b.y - 95 + (this.h / 2 - Math.min(90, this.h * 0.17)) / r.z,
        Math.max(b.y - (this.h / 2 - Math.min(150, this.h * 0.29)) / r.z, r.y)
      );
    } else if (b.vise && !b.humain && e.phase !== 'attente') {
      // l'ordinateur vise : on ouvre un peu de ce côté
      var a = jeu.angleVise(b);
      r.x += Math.cos(a) * 150;
      r.y += Math.sin(a) * 70;
    }
    return r;
  };
  function zoneMorte(v, m) {
    var a = Math.abs(v);
    if (a < m) return 0;
    return (v < 0 ? -1 : 1) * Math.min(1, (a - m) / (1 - m));
  }

  function aCodes(q) {
    return q.t === 'apocalypse';
  }

  /* Pendant que Marc appuie ou balaie, l'image ne bouge plus : ce qu'il vise reste sous le curseur. */
  P.figee = function (jeu, souris) {
    var e = jeu.etat,
      a = jeu.actif();
    if (!souris || !a || !a.humain || this.table || a.etat !== 'debout') return false;
    return (e.phase === 'action' && !(e.emission && e.emission.tenace)) || (e.phase === 'agir' && !!souris.appui);
  };
  P.avancer = function (jeu, dt, souris) {
    if (this.figee(jeu, souris)) return;
    var b = this.but(jeu, dt, souris),
      k,
      kz;
    if (this.narr && !this.cine && !(souris && souris.dedans)) b.vite *= b.vite > 6 ? 0.85 : 0.6;
    this._volet(b);
    if (this.table && !this.cine && jeu.etat.boss) b.y = Math.min(b.y, 180 + (this.h / 2 - 140) / b.z); // la machine passe sous le bandeau
    dt *= this.elan;
    k = 1 - Math.exp(-dt * b.vite);
    if (!this.cine && !this.table && !this.decale) {
      // vue zoomée : tant que l'action reste près du centre, l'image ne bouge pas
      b.x = this._tranquille(this.x, b.x, (this.l - this.volet) * (this.loupe > 1 ? 0.06 : 0.2));
      b.y = this._tranquille(this.y, b.y, this.h * (this.loupe > 1 ? 0.05 : 0.1));
    }
    kz = 1 - Math.exp(-dt * Math.min(4, b.vite));
    if (this.decale) {
      b.z *= 0.72;
      b.x -= (this.decale * this.l) / b.z;
    } // écran titre : l'action se montre de plus loin, à droite des boutons
    this.z *= Math.pow(b.z / this.z, kz);
    this.x += (b.x - this.x) * k;
    this.y += (b.y - this.y) * k;
    this._borner();
  };
  P._tranquille = function (ici, but, marge) {
    var m = marge / this.z,
      d = but - ici;
    return Math.abs(d) <= m ? ici : but - (d < 0 ? -m : m);
  };
  /* Le volet couvre la droite : l'action se centre dans la place qui reste. */
  P._volet = function (b) {
    if (!this.volet || this.cine) return;
    if (this.table) b.z *= Math.min(1, (this.l - this.volet) / (this.vue ? this.vue[2] - this.vue[0] : 3340) / b.z);
    b.x += this.volet / 2 / b.z;
  };
  P.sauter = function (jeu) {
    var b = this.but(jeu, 0, null);
    this._volet(b);
    this.x = b.x;
    this.y = b.y;
    this.z = b.z;
    this._borner();
  };
  P._borner = function () {
    var a = this.l / 2 / this.z,
      c = this.h / 2 / this.z,
      cache = this.cine ? 0 : this.volet / this.z, // ce que le volet recouvre ne compte pas : on peut aller plus loin à droite
      x1 = X1 + cache;
    this.x = a * 2 > x1 - X0 ? (X0 + x1) / 2 : Math.max(X0 + a, Math.min(x1 - a, this.x));
    this.y = c * 2 > Y1 - Y0 ? (Y0 + Y1) / 2 : Math.max(Y0 + c, Math.min(Y1 - c, this.y));
  };
})();
