/* L'ordinateur : il réfléchit, puis donne exactement les mêmes ordres que Marc.
   Il a son propre hasard, tiré du numéro de la partie et du tour. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    R = BZ.REGLAGES,
    S = BZ.PAS,
    DEG = M.PI / 180;

  var NIVEAUX = {
    facile: { angle: 8, force: 0.1, angles: 16, forces: 4, choix: 7, pas: 9, bouge: 0.25, gout: 0.5, varie: 0.5, lasse: 0.6 },
    moyen: { angle: 3.4, force: 0.045, angles: 30, forces: 6, choix: 3, pas: 8, bouge: 0.6, gout: 0.4, varie: 0.42, lasse: 0.6 },
    fort: {
      angle: 0.7,
      force: 0.01,
      angles: 44,
      forces: 8,
      choix: 1,
      pas: 7,
      bouge: 1,
      gout: 0.1,
      varie: 0.1,
      lasse: 0.9,
      affine: true,
      cable: true
    }
  };

  function Cerveau(jeu) {
    this.jeu = jeu;
    this.tour = -1;
    this.derniere = {};
  }
  BZ.Cerveau = Cerveau;
  var C = Cerveau.prototype;

  C.alea = function () {
    return BZ.tirage(this);
  };
  C.cloche = function () {
    return this.alea() + this.alea() + this.alea() - 1.5;
  };

  /* À appeler avant chaque pas du moteur. */
  C.pas = function () {
    var j = this.jeu,
      e = j.etat,
      b = j.actif();
    if (e.phase === 'choix') {
      // il a abattu le boss : il prend une des trois récompenses
      var l = BZ.recompenses();
      if (!j.b(e.recompense).humain && e.tPhase > (j.narratif() ? 150 : 70))
        j.ordonner({ type: 'choisir', arme: l[Math.floor(this.alea() * l.length)].id });
      return;
    }
    if (!b || b.humain || e.fini) return;
    if (this.tour !== e.tour) {
      this.tour = e.tour;
      this.rng = (Math.imul(e.graine + 17, 7919) + e.tour * 104729) | 0;
      this.stade = 'debut';
      this.t = 0;
      this.saute = 0;
      this.n = NIVEAUX[b.niveau] || NIVEAUX.moyen;
    }
    this.t++;
    if (e.phase === 'attente') {
      if (this.t > (j.narratif() ? BZ.NARRATIF.annonce * S : 12)) {
        j.ordonner({ type: 'accepter' });
        this.t = 0;
      }
      return;
    }
    if (e.phase === 'agir') this._agir(j, e, b);
    else if (e.phase === 'action') this._balayer(j, b);
    else if (e.phase === 'abri') this._fuir(j, e, b);
  };

  C._agir = function (j, e, b) {
    if (this.stade === 'debut') {
      if (b.etat !== 'debout') {
        if (this.t > 200) this._stade('vise');
        return;
      }
      this.plan = this.reflechir(b);
      if (this.plan.cable) {
        this._stade('cable');
        return;
      }
      if (this.plan.x != null) {
        j.ordonner({ type: 'marcher', x: Math.round(this.plan.x) });
        this._stade('marche');
        return;
      }
      this._stade('vise');
    }
    if (this.stade === 'cable') {
      var c = this.plan.cable;
      if (this.t === 1 && !j.ordonner({ type: 'cable', x: c.x, y: c.y })) {
        this._stade('retir');
        return;
      }
      if (this.t === 2) j.ordonner({ type: 'balancer', h: c.h, v: c.v });
      if (this.t === c.duree) j.ordonner({ type: 'detacher' });
      if ((this.t > c.duree && b.etat === 'debout') || this.t > 260) this._stade('retir');
      return;
    }
    if (this.stade === 'marche') {
      if (
        b.etat === 'debout' &&
        b.cibleX == null &&
        Math.abs(b.x - this.plan.x) > 26 &&
        !this.saute &&
        !b.bord &&
        this._libre(b, this.plan.x > b.x ? 1 : -1)
      ) {
        this.saute = 1;
        j.ordonner({ type: 'sauter', dir: this.plan.x > b.x ? 1 : -1 });
        return;
      }
      if ((b.etat === 'debout' && b.cibleX == null) || this.t > 135) this._stade('retir');
      return;
    }
    if (this.stade === 'retir') {
      if (b.etat !== 'debout' && this.t < 160) return;
      this.plan = this._meilleurTir(b);
      this._stade('vise');
    }
    if (this.stade === 'vise') {
      var tir = this.plan && this.plan.tir;
      if (!tir) tir = this.plan.tir = this._tirDeSecours(b);
      if (this.t < 1) return; // on vise à partir du pas suivant
      if (this.t === 1) {
        if (tir.arme !== b.arme) j.ordonner({ type: 'arme', arme: tir.arme });
        this.angle0 = j.angleVise(b);
        var a0 = BZ.armeParId(tir.arme);
        tir.a = tir.angle + this.cloche() * this.n.angle * DEG * (a0.type === 'frappe' || a0.type === 'pose' ? 0 : 1);
        tir.p = M.borne(tir.puissance * (1 + this.cloche() * this.n.force), 0.05, 1);
        if (tir.x != null) tir.x += Math.round(this.cloche() * this.n.angle * 6);
      }
      var k = Math.min(1, this.t / (j.narratif() ? BZ.NARRATIF.visee * S : 14)),
        da = tir.a - this.angle0;
      while (da > M.PI) da -= 2 * M.PI;
      while (da < -M.PI) da += 2 * M.PI;
      if (this.t % 3 === 0 || k === 1) this._viser(b, tir, this.angle0 + da * k);
      if (k === 1) {
        var arme = BZ.armeParId(b.arme);
        if (arme.type === 'deplacement') {
          j.ordonner({ type: 'couper', cible: tir.cible });
          this._stade('colle');
          return;
        }
        if (arme.charge) j.ordonner({ type: 'charger' });
        this._stade('tire');
      }
      return;
    }
    if (this.stade === 'colle') {
      if (this.t === 26) {
        var q = this.plan.tir;
        if (!j.ordonner({ type: 'coller', x: q.x, y: q.y }) && !j.ordonner({ type: 'coller', x: q.x, y: q.y - 60 })) this._changerArme(b);
      }
      if (this.t > 40) this._stade('retir');
      return;
    }
    if (this.stade === 'tire') {
      var r = this.plan.tir,
        ar = BZ.armeParId(b.arme);
      if (ar.charge && e.charge >= 0 && e.charge + 0.012 < r.p && this.t < 200) return;
      if (!ar.charge && this.t < 8) return;
      var ordre = { type: 'tirer', arme: b.arme, angle: r.a, puissance: r.p };
      if (r.x != null) {
        ordre.x = r.x;
        ordre.y = r.y;
      }
      if (!j.ordonner(ordre) && this.t < 240) return;
      this.derniere[b.id] = ordre.arme;
      // deuxième barrette : on vise de nouveau
      if (e.phase === 'agir') this._stade('retir');
      if (this.t > 260) {
        this._changerArme(b);
        this._stade('retir');
      }
    }
  };
  C._stade = function (s) {
    this.stade = s;
    this.t = s === 'debut' ? 0 : 0;
  };
  C._changerArme = function (b) {
    var l = this.jeu.armesDispo(b).filter(function (a) {
      return a.type !== 'deplacement';
    });
    if (l.length) this.jeu.ordonner({ type: 'arme', arme: l[0].id });
    else this.jeu.ordonner({ type: 'accepter' });
  };
  C._viser = function (b, tir, angle) {
    var x = b.x + M.cos(angle) * 220,
      y = b.y - 30 + M.sin(angle) * 220;
    if (tir.x != null) {
      x = tir.x;
      y = tir.y;
    }
    this.jeu.ordonner({ type: 'viser', x: Math.round(x), y: Math.round(y) });
  };
  C._balayer = function (j, b) {
    // rafale : garder la cible en vue, avec un peu de tremblote
    if (this.t % 10) return;
    var tir = this.plan && this.plan.tir,
      c = tir && tir.boss ? j.etat.boss && { x: j.etat.boss.x, y: j.etat.boss.y + 26 } : tir && tir.cible != null ? j.b(tir.cible) : null;
    if (!c || BZ.armeParId(b.arme).type !== 'rafale') return;
    var a = M.atan2(c.y - 26 - (b.y - 30), c.x - b.x) + this.cloche() * this.n.angle * DEG;
    this._viser(b, {}, a);
  };
  C._fuir = function (j, e, b) {
    var p = e.projectiles.filter(function (q) {
        return q.par === b.id && q.t === 'pose';
      })[0],
      a;
    // sa clé USB s'arme à la fin du tour : il s'en éloigne, comme d'une batterie, et s'arrête une fois à l'abri
    if (!p)
      p = e.mines.filter(function (m) {
        return m.par === b.id && !m.armee && M.dist(m.x, m.y, b.x, b.y) < BZ.armeParId(m.arme).souffle + 60;
      })[0];
    if (!p) {
      if (this.t > 10) j.ordonner({ type: 'finAbri' });
      return;
    }
    if (b.etat !== 'debout') return;
    if (this.fuite !== e.tour) {
      this.fuite = e.tour;
      var g = this._marcheVirtuelle(b, -1, 420),
        d = this._marcheVirtuelle(b, 1, 420);
      this.sens = b.x - g.x > d.x - b.x ? -1 : 1;
      this.dernierSaut = -99;
      j.ordonner({ type: 'marcher', x: this._jusquAuxCles(b, this.sens, 520) });
      return;
    }
    a = BZ.armeParId(p.arme);
    if (
      b.cibleX == null &&
      Math.abs(b.x - p.x) < a.souffle + 40 &&
      this.t - this.dernierSaut > 30 &&
      !b.bord &&
      this._libre(b, this.sens)
    ) {
      this.dernierSaut = this.t;
      j.ordonner({ type: 'sauter', dir: this.sens });
    } else if (
      b.cibleX == null &&
      this.t - this.dernierSaut > 8 &&
      this.t - this.dernierSaut < 30 &&
      Math.abs(b.x - p.x) < a.souffle + 60
    ) {
      j.ordonner({ type: 'marcher', x: this._jusquAuxCles(b, this.sens, 400) });
    }
  };

  /* ------------------------------------------------ réfléchir */
  C._marcheVirtuelle = function (b, dir, dist) {
    var m = { x: b.x, y: b.y, grimpe: 0 },
      j = this.jeu;
    for (var d = 0; d < dist; d += 2) {
      var dx = m.x + dir * 7;
      if (!j.pieds(dx, m.y + 1) && j.profondeur(dx, m.y) > R.chute.sansMal * BZ.TAILLE) break;
      var x0 = m.x,
        y0 = m.y,
        res = j.avancer(m, dir * 2);
      if (res === 'mur') break;
      if (this._surUneCle(m, b)) {
        m.x = x0; // jamais sur une clé USB armée
        m.y = y0;
        break;
      }
      if (res === 'vide') {
        m.y += j.profondeur(m.x, m.y);
        if (m.y > j.carte.yTable + 60) {
          m.x = x0;
          m.y = y0;
          break;
        }
      }
    }
    return m;
  };
  C._surUneCle = function (m, b) {
    return this.jeu.etat.mines.some(function (q) {
      var r = BZ.armeParId(q.arme).declenche + 30,
        d = M.dist(q.x, q.y, m.x, m.y);
      return q.armee && d < r && d < M.dist(q.x, q.y, b.x, b.y);
    });
  };
  /* Jusqu'où marcher dans ce sens sans déclencher une clé USB armée. */
  C._jusquAuxCles = function (b, sens, dist) {
    this.jeu.etat.mines.forEach(function (q) {
      var d = (q.x - b.x) * sens;
      if (q.armee && d > 0 && Math.abs(q.y - b.y) < 140) dist = Math.min(dist, Math.max(0, d - BZ.armeParId(q.arme).declenche - 40));
    });
    return Math.round(M.borne(b.x + sens * dist, 170, 3030));
  };
  C._libre = function (b, sens) {
    return Math.abs(this._jusquAuxCles(b, sens, 170) - b.x) > 150 || !this.jeu.etat.mines.length;
  };
  C._place = function (b, x, y) {
    var p = Object.create(b);
    p.x = x;
    p.y = y;
    return p;
  };

  C.reflechir = function (b) {
    var j = this.jeu,
      e = j.etat,
      n = this.n,
      t = this;
    var ici = this._meilleurTir(b),
      mieux = { valeur: ici.valeur + this._valeurPlace(b), tir: ici.tir, x: null };
    if (this.alea() > n.bouge) return mieux;
    // une caisse toute proche ?
    var caisse = null;
    e.caisses.forEach(function (c) {
      if (c.pose && Math.abs(c.x - b.x) < 210 && Math.abs(c.y - b.y) < 90) {
        var m = t._marcheVirtuelle(b, c.x > b.x ? 1 : -1, Math.abs(c.x - b.x));
        if (Math.abs(m.x - c.x) < 24) caisse = c;
      }
    });
    if (caisse) return { valeur: 60, tir: null, x: caisse.x };
    var pas = mieux.valeur < 48 ? [-150, -70, 70, 150] : [];
    this._ennemis(b).forEach(function (c) {
      // aller coller un coup de tampon ou une batterie au voisin
      var dx = c.x - b.x;
      if (Math.abs(dx) > 50 && Math.abs(dx) < 330 && Math.abs(c.y - b.y) < 90 && pas.length < 6) pas.push(dx - (dx > 0 ? 34 : -34));
    });
    if (pas.length) {
      pas.forEach(function (dx) {
        var m = t._marcheVirtuelle(b, dx < 0 ? -1 : 1, Math.abs(dx));
        if (Math.abs(m.x - b.x) < 24) return;
        var p = t._place(b, m.x, m.y),
          r = t._meilleurTir(p, true),
          v = r.valeur + t._valeurPlace(p) - 5;
        if (v > mieux.valeur + 4) mieux = { valeur: v, tir: r.tir, x: m.x };
      });
    }
    if (n.cable && (mieux.valeur < 45 || this.alea() < 0.3)) {
      var c = this._essaiCable(b, mieux.valeur < 45 ? mieux.valeur : 35);
      if (c) return c;
    }
    return mieux;
  };

  /* Un endroit que le café va recouvrir ne vaut rien. */
  C._valeurPlace = function (p) {
    var e = this.jeu.etat;
    if (!e.cafe.actif) return 0;
    return p.y - 34 > e.cafe.cible - R.cafe.montee ? -45 : 0;
  };

  /* Balancement simple : essayé d'abord sur une copie de la partie. */
  C._essaiCable = function (b, seuil) {
    var j = this.jeu,
      meilleur = null,
      t = this;
    [-48, -66, -114, -132].forEach(function (deg) {
      var ux = M.cos(deg * DEG),
        uy = M.sin(deg * DEG),
        h = ux > 0 ? 1 : -1;
      var x = b.x + ux * 560,
        y = b.y - 30 + uy * 560;
      if (!j.terrain.rayon(b.x + ux * 30, b.y - 30 + uy * 30, x, y, 4)) return;
      [38, 62].forEach(function (duree) {
        var c = Object.create(BZ.Jeu.prototype);
        c.etat = j.copieEtat();
        c.etat.mines = [];
        c.etat.caisses = [];
        c.carte = j.carte;
        c.terrain = j.terrain;
        c.ev = [];
        c.journal = null;
        var o = { x: Math.round(x), y: Math.round(y), h: h, v: -0.4, duree: duree },
          q = c.actif();
        if (!c.ordonner({ type: 'cable', x: o.x, y: o.y })) return;
        c.pas();
        c.ordonner({ type: 'balancer', h: h, v: o.v });
        for (var i = 0; i < 230 && !(i > duree && q.etat === 'debout'); i++) {
          if (i === duree - 2) c.ordonner({ type: 'detacher' });
          c.pas();
        }
        if (q.mort || q.pv < b.pv || q.etat !== 'debout' || Math.abs(q.x - b.x) < 90 || q.y > j.carte.yTable + 20) return;
        var r = t._meilleurTir(t._place(b, q.x, q.y), true),
          v = r.valeur + t._valeurPlace(q) - 2;
        if (v > seuil + 6 && (!meilleur || v > meilleur.valeur)) meilleur = { valeur: v, tir: null, cable: o };
      });
    });
    return meilleur;
  };

  C._ennemis = function (b) {
    var j = this.jeu;
    return j.etat.bonshommes.filter(function (v) {
      return !v.mort && v.etat !== 'absent' && j.ennemis(b.id, v.id);
    });
  };

  C._valeurExplosion = function (b, a, x, y, direct, sansMoi) {
    var j = this.jeu,
      v = 0,
      proche = 1e9,
      l = j.etat.bonshommes;
    for (var i = 0; i < l.length; i++) {
      var q = l[i];
      if (q.mort || q.etat === 'absent') continue;
      var moi = q.id === b.id,
        corps = moi ? b : q,
        d = corps === direct ? 0 : j.distanceCorps(corps, x, y),
        ennemi = j.ennemis(b.id, q.id);
      if (ennemi && d < proche) proche = d;
      if (d >= a.souffle) continue;
      var n = Math.round(a.degats * (1 - d / a.souffle)),
        tue = n >= q.pv;
      n = Math.min(n, q.pv);
      if (moi) {
        if (!sansMoi) v -= n * 1.5 + (tue ? 80 : 0) + 6;
      } else if (ennemi) v += n + (tue ? 45 : 0);
      else v -= n * 1.3 + (tue ? 60 : 0);
    }
    if (j.etat.boss) {
      var db = j.distanceBoss(x, y);
      proche = Math.min(proche, db);
      if (db < a.souffle) v += this._valeurBoss(Math.round((a.boss || a.degats) * (1 - db / a.souffle)));
    }
    return v + Math.max(-6, 3 - proche / 60);
  };

  /* Tous contre la machine : un point pris au boss vaut presque un point pris à un ennemi, et l'abattre rapporte. */
  C._valeurBoss = function (n) {
    var q = this.jeu.etat.boss;
    return Math.min(n, q.pv, 100) * R.boss.envie + (n >= q.pv ? 60 : 0);
  };

  C._meilleurTir = function (b, vite) {
    var t = this,
      j = this.jeu,
      n = this.n,
      tous = [],
      ennemis = this._ennemis(b);
    if (!ennemis.length) return { valeur: 0, tir: null };
    this.gouts = this.goutTour === this.tour ? this.gouts : {};
    this.goutTour = this.tour;
    j.armesDispo(b).forEach(function (a) {
      if (t.gouts[a.id] == null) t.gouts[a.id] = 1 + (t.alea() * 2 - 1) * n.gout;
      var f = TIRS[a.type];
      if (!f || (j.etat.lancers && a.id !== b.arme)) return;
      f(
        t,
        j,
        b,
        a,
        ennemis,
        function (valeur, tir) {
          tir.arme = a.id;
          tir.puissance = tir.puissance == null ? 1 : tir.puissance;
          var lasse = t.derniere[b.id] === a.id ? n.lasse : 1; // varier les plaisirs
          tous.push({ valeur: valeur > 0 ? valeur * t.gouts[a.id] * lasse : valeur, tir: tir });
        },
        vite
      );
    });
    if (!tous.length) return { valeur: 0, tir: null };
    tous.sort(function (x, y) {
      return y.valeur - x.valeur;
    });
    // de temps en temps, une autre arme presque aussi bonne : la partie est plus variée
    if (!vite && this.alea() < n.varie) {
      var premiere = tous[0].tir.arme,
        seuil = tous[0].valeur * 0.5,
        autres = [],
        vues = {};
      tous.forEach(function (q) {
        var id = q.tir.arme;
        if (id !== premiere && !vues[id] && q.valeur > 8 && q.valeur > seuil) {
          vues[id] = 1;
          autres.push(q);
        }
      });
      if (autres.length) {
        var au = autres[Math.floor(this.alea() * autres.length)];
        return { valeur: au.valeur, tir: au.tir };
      }
    }
    var i = vite ? 0 : Math.floor(this.alea() * Math.min(n.choix, tous.length));
    if (tous[i].valeur < tous[0].valeur * 0.35) i = 0;
    return { valeur: tous[i].valeur, tir: tous[i].tir };
  };

  C._tirDeSecours = function (b) {
    var l = this.jeu.armesDispo(b).filter(function (a) {
        return a.type !== 'deplacement' && a.type !== 'marcheur'; // un étudiant qui ne trouvera personne reviendrait vers lui
      }),
      e = this._ennemis(b)[0];
    var a = e ? M.atan2(e.y - b.y - 200, e.x - b.x) : -1.2;
    var r = { arme: l.length ? l[0].id : b.arme, angle: a, puissance: 0.8, valeur: 0 };
    if (l.length && l[0].type === 'frappe' && e) {
      r.x = Math.round(e.x);
      r.y = Math.round(e.y);
    }
    if (BZ.armeParId(r.arme).type === 'deplacement') {
      r.cible = e ? e.id : b.id;
      r.x = 70;
      r.y = 200;
    }
    return r;
  };

  function balistique(max, valeur) {
    return function (t, j, b, a, ennemis, ajoute, vite) {
      var n = t.n,
        na = vite ? Math.round(n.angles * 0.6) : n.angles,
        nf = vite ? Math.max(3, n.forces - 2) : n.forces,
        l = [],
        opt = { pas: n.pas };
      if (a.type === 'grenade') {
        na = Math.round(na * 0.6);
        nf = Math.max(3, nf - 2);
      }
      function essai(angle, p) {
        var r = BZ.simuler(j, b, a, angle, p, max, opt),
          v = valeur(t, b, a, r);
        v -= a.type === 'grenade' ? 9 : Math.max(0, r.t - 80) * 0.16; // les tirs qui traînent en l'air font attendre tout le monde
        l.push({ v: v, angle: angle, p: p });
      }
      for (var i = 0; i < na; i++) {
        var ang = -M.PI * 1.08 + (M.PI * 1.16 * (i + t.alea() * 0.6)) / na;
        for (var k = 1; k <= nf; k++) essai(ang, 0.16 + (0.84 * k) / nf);
      }
      l.sort(function (x, y) {
        return y.v - x.v;
      });
      if (n.affine && !vite) {
        l.slice(0, 3).forEach(function (q) {
          for (var i = -2; i <= 2; i++)
            for (var k = -2; k <= 2; k++) if (i || k) essai(q.angle + i * 1.1 * DEG, M.borne(q.p + k * 0.022, 0.05, 1));
        });
        l.sort(function (x, y) {
          return y.v - x.v;
        });
      }
      for (i = 0; i < Math.min(5, l.length); i++) ajoute(l[i].v, { angle: l[i].angle, puissance: l[i].p });
    };
  }

  var TIRS = {
    roquette: balistique(260, function (t, b, a, r) {
      if (r.y > t.jeu.carte.yTable + 160) return -9;
      return t._valeurExplosion(b, a, r.x, r.y, r.corps) * (a.eclats ? 1.6 : 1);
    }),
    grenade: balistique(320, function (t, b, a, r) {
      if (r.y > t.jeu.carte.yTable + 160) return -9;
      return t._valeurExplosion(b, a, r.x, r.y - 3, null) * 0.78;
    }),
    plantee: balistique(200, function (t, b, a, r) {
      if (r.boss) return t._valeurBoss(a.degats) * 1.6;
      if (!r.corps) return -3;
      return t.jeu.ennemis(b.id, r.corps.id) ? Math.min(a.degats, r.corps.pv) * 1.6 + (r.corps.pv <= a.degats ? 45 : 0) : -30;
    }),
    apocalypse: function (t, j, b, a, ennemis, ajoute) {
      ajoute(ennemis.length * 26, { angle: -M.PI / 2 });
    },
    rafale: function (t, j, b, a, ennemis, ajoute) {
      var q = j.etat.boss;
      if (q && M.dist(b.x, b.y, q.x, q.y) < a.portee - 40) {
        var ab = M.atan2(q.y - (b.y - 30), q.x - b.x);
        if (BZ.simuler(j, b, a, ab, 1, 80, { pas: 6 }).boss) ajoute(t._valeurBoss(a.degats * a.nombre) * 1.45, { angle: ab, boss: true });
      }
      ennemis.forEach(function (c) {
        var d = M.dist(b.x, b.y, c.x, c.y);
        if (d > a.portee - 40) return;
        var ang = M.atan2(c.y - 26 - (b.y - 30), c.x - b.x),
          r = BZ.simuler(j, b, a, ang, 1, 80, { pas: 6 });
        if (!r.corps || !j.ennemis(b.id, r.corps.id)) return;
        var chance = Math.min(1, 20 / d / ((a.dispersion + t.n.angle * 0.5) * DEG)),
          total = a.degats * a.nombre * chance;
        ajoute(Math.min(total, c.pv) * 1.45 + (total >= c.pv ? 45 : 0), { angle: ang, cible: c.id });
      });
    },
    ricochet: function (t, j, b, a, ennemis, ajoute, vite) {
      var n = vite ? 14 : 34;
      for (var i = 0; i < n; i++) {
        var ang = -M.PI + (2 * M.PI * (i + t.alea())) / n,
          r = BZ.simuler(j, b, a, ang, 1, 260, { pas: 8 }),
          v = 0;
        r.vus.forEach(function (c) {
          v += j.ennemis(b.id, c.id) ? Math.min(c.pv, a.degats * a.nombre * 0.7) + 14 : -30;
        });
        if (r.boss) v += t._valeurBoss(a.degats * a.nombre);
        if (v > 0) ajoute(v, { angle: ang });
      }
    },
    poussee: function (t, j, b, a, ennemis, ajoute) {
      ennemis.forEach(function (c) {
        if (j.distanceCorps(c, b.x, b.y - 30) > a.portee - 6) return;
        var d = c.x < b.x ? -1 : 1,
          bord = d > 0 ? 3050 - c.x : c.x - 150,
          v = Math.min(a.degats, c.pv) + 20;
        if (bord < 300 || j.profondeur(c.x + d * 90, c.y) > 160) v += 28;
        ajoute(v + (c.pv <= a.degats ? 45 : 0), { angle: d > 0 ? -0.5 : -M.PI + 0.5 });
      });
    },
    pose: function (t, j, b, a, ennemis, ajoute) {
      var v = t._valeurExplosion(b, a, b.x, b.y - 9, null, true) * 1.15;
      if (v < 12) return;
      var g = b.x - t._marcheVirtuelle(b, -1, 300).x,
        d = t._marcheVirtuelle(b, 1, 300).x - b.x;
      if (Math.max(g, d) < a.souffle + 10) v -= 60;
      ajoute(v, { angle: 0 });
    },
    mine: function (t, j, b, a, ennemis, ajoute) {
      // il lui faut la place de fuir ; un ennemi tout contre lui la fait sauter dès la fin du tour
      var g = b.x - t._marcheVirtuelle(b, -1, 300).x,
        d = t._marcheVirtuelle(b, 1, 300).x - b.x;
      if (Math.max(g, d) < 150) return;
      var colle = ennemis.some(function (c) {
          return j.distanceCorps(c, b.x, b.y - 8) < a.declenche;
        }),
        pres = ennemis.filter(function (c) {
          return M.dist(c.x, c.y, b.x, b.y) < 240;
        }).length;
      ajoute(colle ? t._valeurExplosion(b, a, b.x, b.y - 6, null, true) : 12 + Math.min(2, pres) * 22, { angle: b.dir > 0 ? 0 : M.PI });
    },
    frappe: function (t, j, b, a, ennemis, ajoute) {
      ennemis.slice(0, 10).forEach(function (c) {
        var v = 0;
        for (var i = 0; i < a.nombre; i++) {
          var x = c.x + (i - (a.nombre - 1) / 2) * a.ecart,
            r = j.terrain.rayon(x, 0, x, j.terrain.h, 6);
          if (r)
            v +=
              Math.max(-20, t._valeurExplosion(b, a, x, Math.min(r.y, Math.abs(x - c.x) < 18 ? c.y - 40 : 9999), null)) *
              (a.traverse ? 1.3 : 0.62);
        }
        ajoute(v, { angle: -M.PI / 2, x: Math.round(c.x), y: Math.round(c.y - 20) });
      });
    },
    marcheur: function (t, j, b, a, ennemis, ajoute) {
      [-1, 1].forEach(function (d) {
        var r = BZ.TYPES.marcheur.prevoir(j, b, a, d);
        ajoute(r.corps ? t._valeurExplosion(b, a, r.x, r.y - 12, r.corps) * 0.8 : -40, { angle: d > 0 ? 0 : M.PI });
      });
    },
    deplacement: function (t, j, b, a, ennemis, ajoute) {
      var c = ennemis.slice().sort(function (x, y) {
          return y.pv - x.pv;
        })[0],
        pire = R.chute.maximum;
      ennemis.forEach(function (q) {
        if (q.pv <= pire && (c.pv > pire || q.pv > c.pv)) c = q;
      });
      ajoute(Math.min(pire, c.pv) + (c.pv <= pire ? 45 : 0), { angle: -1.5, cible: c.id, x: c.x < 1600 ? 70 : 3130, y: 200 });
    }
  };
})();
