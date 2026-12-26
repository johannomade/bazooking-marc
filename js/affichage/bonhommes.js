/* Les bonshommes à l'écran : poses, humeurs, têtes en emoji, passage au pantin. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var K = BZ.couleur,
    tetes = {};
  var EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';

  /* Tête : emoji normal, redessiné au stylo pour le cahier. */
  function tete(t, style) {
    var cle = t + style;
    if (tetes[cle]) return tetes[cle];
    var n = 112,
      c = document.createElement('canvas');
    c.width = c.height = n;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.font = '88px ' + EMOJI;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#333';
    if (BZ.DESSINEES[t]) BZ.DESSINEES[t](x);
    else x.fillText(t, n / 2, n / 2 + 6);
    if (style !== 'cahier') return (tetes[cle] = c);
    var d;
    try {
      d = x.getImageData(0, 0, n, n);
    } catch (e) {
      return (tetes[cle] = c);
    }
    var s = d.data,
      g = new Float32Array(n * n),
      a = new Float32Array(n * n),
      i,
      px,
      py;
    for (i = 0; i < n * n; i++) {
      a[i] = s[i * 4 + 3] / 255;
      g[i] = ((s[i * 4] * 0.3 + s[i * 4 + 1] * 0.59 + s[i * 4 + 2] * 0.11) / 255) * a[i] + (1 - a[i]) * 1.25;
    }
    var r = x.createImageData(n, n),
      o = r.data;
    for (py = 2; py < n - 2; py++)
      for (px = 2; px < n - 2; px++) {
        i = py * n + px;
        var gx = g[i + 2] - g[i - 2],
          gy = g[i + 2 * n] - g[i - 2 * n],
          b = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 2.3);
        var trame = (px + py) % 9 < 2.4 ? Math.max(0, 0.78 - g[i]) * 0.9 * a[i] : 0,
          plein = g[i] < 0.3 && a[i] > 0.5 ? 0.75 : 0;
        var enc = Math.max(b > 0.24 ? b : 0, trame, plein),
          j = i * 4;
        if (enc > 0.05) {
          o[j] = 34;
          o[j + 1] = 40;
          o[j + 2] = 92;
          o[j + 3] = 255 * Math.min(1, enc);
        } else if (a[i] > 0.5) {
          o[j] = 253;
          o[j + 1] = 252;
          o[j + 2] = 244;
          o[j + 3] = 255;
        }
      }
    x.putImageData(r, 0, 0);
    return (tetes[cle] = c);
  }
  BZ.tete = tete;
  /* La même tête dans une page : l'emoji, ou l'image de la tête dessinée. */
  var images = {};
  BZ.teteHtml = function (t) {
    if (!BZ.DESSINEES[t]) return t;
    return (images[t] = images[t] || '<img alt="" src="' + tete(t, 'anime').toDataURL() + '">');
  };
  BZ.POLICE_EMOJI = EMOJI;

  function ik(ax, ay, bx, by, l1, l2, s) {
    var dx = bx - ax,
      dy = by - ay,
      d = Math.sqrt(dx * dx + dy * dy) || 0.01,
      m = Math.min(d, l1 + l2 - 0.02);
    var a = Math.atan2(dy, dx),
      k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + m * m - l2 * l2) / (2 * l1 * m))));
    return { c: [ax + Math.cos(a + s * k) * l1, ay + Math.sin(a + s * k) * l1], m: [ax + (dx / d) * m, ay + (dy / d) * m] };
  }

  function Acteur(id) {
    this.id = id;
    this.pantin = null;
    this.melange = 0;
    this.t = Math.random() * 40;
    this.humeur = null;
    this.fin = 0;
    this.prochaine = 1 + Math.random() * 6;
    this.flash = 0;
    this.retourne = 0;
    this.arme = 0;
    this.sonne = 0;
    this.xp = null;
    this.cycle = 0;
    this.penche = 0;
  }
  BZ.Acteur = Acteur;
  var P = Acteur.prototype;

  /* Pose voulue (hors pantin), en coordonnées du monde. */
  P.poser = function (b, i) {
    var t = this.t,
      d = this.humeur && this.cote && b.etat === 'debout' && b.cibleX == null && !i.tir ? this.cote : b.dir,
      h = this.humeur,
      souffle = Math.sin(t * 2.4);
    var hx = 0,
      hy = -17,
      nx = 0,
      ny = -32 + souffle * 0.7,
      tx = 0.5,
      ty = -43 + souffle * 0.9;
    var mg = [-9, -17 + souffle],
      md = [9, -17 + souffle],
      pg = [-4.5, 0],
      pd = [4.5, 0],
      inc = 0;
    if (b.etat === 'debout' && b.cibleX != null) {
      // marche
      var c = this.cycle;
      hy += Math.abs(Math.sin(c)) * -1.4;
      nx = 2;
      tx = 3.5;
      pg = [Math.cos(c) * 8, Math.min(0, -Math.sin(c) * 6)];
      pd = [Math.cos(c + Math.PI) * 8, Math.min(0, -Math.sin(c + Math.PI) * 6)];
      mg = [-Math.cos(c) * 9, -19];
      md = [Math.cos(c) * 9, -19];
      inc = 0.06;
    } else if (b.etat === 'air' && b.saut === 2 && b.elan) {
      // vrai saut : il pousse, se regroupe, puis tend les jambes
      var u = Math.min(1, b.elan.t / Math.max(1, b.elan.duree)),
        pousse = Math.max(0, 1 - u / 0.22),
        pose = Math.max(0, (u - 0.7) / 0.3),
        rond = Math.max(0, 1 - pousse - pose);
      nx = 2;
      tx = 3 + rond * 2;
      ny += rond * 3;
      ty += rond * 6;
      hy -= rond * 2;
      pg = [-9 * pousse - 1 * rond - 4 * pose, 3 * pousse - 9 * rond];
      pd = [-4 * pousse + 6 * rond + 8 * pose, 2 * pousse - 11 * rond - 2 * pose];
      mg = [4 * pousse + 7 * rond - 15 * pose, -48 * pousse - 15 * rond - 40 * pose];
      md = [11 * pousse + 9 * rond + 14 * pose, -47 * pousse - 14 * rond - 42 * pose];
      inc = 0.14 * pousse + 0.3 * rond - 0.12 * pose;
    } else if (b.etat === 'jet') {
      // suspendu au drone, jambes qui traînent
      var pj = Math.max(-1, Math.min(1, (b.vx * d) / 6));
      inc = pj * 0.3;
      mg = [-5, -47];
      md = [6, -47];
      pg = [-5 - pj * 7, -1 + Math.sin(t * 9) * 1.5];
      pd = [3 - pj * 7, -3 + Math.sin(t * 9 + 1) * 1.5];
    } else if (b.etat === 'air') {
      var monte = b.vy < 0;
      pg = [-6, monte ? -4 : -1];
      pd = [6, monte ? -8 : -3];
      mg = [-14, monte ? -26 : -44];
      md = [14, monte ? -36 : -46];
    } else if (b.etat === 'cable' && b.cable) {
      var pv = b.cable.p[b.cable.p.length - 1],
        ax = (pv[0] - b.x) * d,
        ay = pv[1] - (b.y - 32),
        l = Math.sqrt(ax * ax + ay * ay) || 1,
        tr = Math.max(-1, Math.min(1, (b.vx * d) / 9));
      mg = [(ax / l) * 15, -32 + (ay / l) * 15];
      md = [(ax / l) * 10, -32 + (ay / l) * 10];
      pg = [-6 - tr * 9, -2];
      pd = [3 - tr * 11, -4];
      hx = -tr * 4;
      inc = tr * 0.2;
    } else if (b.etat === 'parachute') {
      mg = [-5, -48];
      md = [5, -48];
      pg = [-5 + Math.sin(t * 3) * 3, 1];
      pd = [5 + Math.sin(t * 3 + 1) * 3, -1];
    } else if (h === 'panique') {
      var tr2 = Math.sin(t * 38) * 1.1;
      hy = -9;
      ny = -21;
      ty = -30;
      nx = 3 + tr2;
      tx = 6 + tr2;
      hx = -2;
      inc = 0.25;
      mg = [2 + tr2, -39];
      md = [11 + tr2, -36];
      pg = [-7, 0];
      pd = [6, 0];
    } else if (h === 'applaudit') {
      var cl = Math.abs(Math.sin(t * 11)) * 6;
      mg = [11, -33 - cl];
      md = [11 + cl * 0.4, -31 + cl];
      hy += Math.abs(Math.sin(t * 5.5)) * -2;
      ty += Math.abs(Math.sin(t * 5.5)) * -1.5;
      inc = Math.sin(t * 5.5) * 0.08;
    } else if (h === 'salue') {
      md = [11 + Math.sin(t * 9) * 4, -47];
      inc = 0.1;
    } else if (h === 'danse') {
      var q = t * 7;
      hx = Math.sin(q) * 3;
      hy += Math.abs(Math.cos(q)) * -3;
      nx = -Math.sin(q) * 2;
      mg = [-21 - Math.sin(q) * 2, -34 + Math.cos(q) * 15]; // les bras battent de chaque côté de la tête
      md = [21 - Math.sin(q) * 2, -34 - Math.cos(q) * 15];
      pg = [-6, Math.min(0, Math.sin(q) * 5)];
      pd = [6, Math.min(0, -Math.sin(q) * 5)];
      inc = Math.sin(q) * 0.25;
    } else if (h === 'poing') {
      // il montre le poing à celui qui l'a touché
      var pg2 = Math.sin(t * 15) * 4;
      md = [18 + pg2 * 0.6, -39 + pg2];
      mg = [-8, -20];
      inc = 0.16 + pg2 * 0.012;
      pd = [7, 0];
      tx += 2;
    } else if (h === 'moque') {
      // il montre du doigt et rit
      var rire = Math.sin(t * 20) * 1.3;
      md = [17, -33];
      mg = [2, -20];
      hy += Math.abs(rire) * -0.6;
      ny += rire;
      ty += rire;
      inc = -0.14 + rire * 0.03;
    } else if (h === 'fache') {
      // bras croisés, il tape du pied
      mg = [7, -25];
      md = [-3, -24];
      pd = [6, Math.min(0, Math.sin(t * 14) * 3)];
      tx -= 1;
      inc = -0.07;
    } else if (h === 'nonmerci') {
      // l'étudiant relou approche : debout, penché en arrière, il agite les deux mains pour dire non
      var non = Math.sin(t * 13);
      nx = -2;
      tx = -4 + Math.sin(t * 8) * 1.2;
      mg = [12 + non * 3, -31 - non * 3];
      md = [13 - non * 3, -39 + non * 3];
      pg = [-8, 0];
      pd = [5, 0];
      inc = -0.1;
    } else if (h === 'oreilles') {
      // l'étudiant lui parle : debout, il se bouche les oreilles, secoue la tête et tape du pied
      var sec = Math.sin(t * 10) * 2.4;
      nx = sec * 0.3;
      tx = sec;
      mg = [sec - 10, -43];
      md = [sec + 10, -43];
      pg = [-5, 0];
      pd = [6, Math.min(0, Math.sin(t * 14) * 3)];
      inc = sec * 0.03;
    } else if (h === 'cache') {
      // accroupi, les mains sur la tête
      hy = -8;
      ny = -20;
      ty = -29;
      mg = [-6, -37];
      md = [8, -37];
      nx = 2;
      tx = 3;
      pg = [-7, 0];
      pd = [6, 0];
      inc = 0.18 + Math.sin(t * 30) * 0.02;
    } else if (h === 'assis') {
      // assis par terre, il balance un pied
      hx = -3;
      hy = -4;
      nx = -5;
      ny = -19 + souffle * 0.5;
      tx = -3;
      ty = -30 + souffle * 0.6;
      mg = [-15, -1];
      md = [2, -8];
      pg = [13, 0];
      pd = [12, -2 - Math.abs(Math.sin(t * 2.6)) * 4];
      inc = Math.sin(t * 1.3) * 0.08;
    } else if (h === 'pompes') {
      var po = (1 - Math.cos(t * 5)) * 3.6;
      hx = -4;
      hy = -11 + po * 0.55;
      nx = 9;
      ny = -16 + po;
      tx = 20;
      ty = -20 + po;
      mg = [9, 0];
      md = [13, 0];
      pg = [-20, 0];
      pd = [-18, 0];
      inc = 0.5;
    } else if (h === 'squats') {
      var sq = (1 - Math.cos(t * 4.4)) / 2;
      hx = -5 * sq;
      hy = -17 + 8 * sq;
      nx = 1;
      ny = -32 + 9 * sq;
      tx = 2;
      ty = -43 + 9 * sq;
      mg = [5 + 10 * sq, -23 + 2 * sq];
      md = [8 + 10 * sq, -22 + 2 * sq];
      pg = [-7, 0];
      pd = [7, 0];
    } else if (h === 'corde') {
      // la corde passe sous les pieds quand il est en l'air
      var saute = Math.max(0, Math.cos(t * 9)) * 7;
      hy -= saute;
      ny -= saute;
      ty -= saute;
      pg = [-3, -saute];
      pd = [3, -saute];
      mg = [-14 + Math.sin(t * 9) * 1.5, -22 - saute * 0.5];
      md = [14 - Math.sin(t * 9) * 1.5, -22 - saute * 0.5];
    } else if (h === 'etire') {
      // bras en l'air, d'un côté puis de l'autre
      var et = Math.sin(t * 1.9);
      hx = et * 2;
      nx = et * 5;
      tx = et * 8;
      ty += Math.abs(et) * 1.5;
      mg = [-16 + et * 6, -40 - et * 3];
      md = [17 + et * 6, -40 + et * 3];
      pg = [-6, 0];
      pd = [6, 0];
      inc = et * 0.3;
    } else if (h === 'ennui') {
      md = [7, -38];
      mg = [-7, -18];
      ty += 1.5;
      inc = 0.16;
    }
    this.sens = d;
    if (i.tir && b.etat !== 'cable' && b.etat !== 'jet' && !b.doux) {
      // tient son arme, tournée vers la cible
      var ang = i.tir.angle,
        co = Math.cos(ang) * d,
        si = Math.sin(ang),
        rec = this.recul || 0;
      this.armeX = 11 - rec * 4;
      md = [co * (12 - rec * 5), -28 + si * (12 - rec * 5)];
      mg = [co * (5 - rec * 5) + 2, -25 + si * (5 - rec * 5)];
      inc += Math.max(-0.5, Math.min(0.5, si * 0.45));
    }
    if (i.regard != null && h !== 'panique' && b.etat === 'debout') inc += Math.max(-0.55, Math.min(0.55, i.regard));
    if (this.tasse > 0 && b.etat === 'debout') {
      // il amortit l'arrivée, genoux pliés
      var q2 = this.tasse * this.tasse * (3 - 2 * this.tasse);
      hy += 7 * q2;
      ny += 10 * q2;
      ty += 12 * q2;
      pg[0] -= 3 * q2;
      pd[0] += 3 * q2;
      if (!i.tir) {
        mg = [mg[0] - 5 * q2, mg[1] + 6 * q2];
        md = [md[0] + 5 * q2, md[1] + 6 * q2];
      }
    }
    var gg = ik(hx, hy, pg[0], pg[1], 9, 9, -1),
      gd = ik(hx, hy, pd[0], pd[1], 9, 9, -1),
      cg = ik(nx, ny + 2, mg[0], mg[1], 8.6, 8.6, 1),
      cd = ik(nx, ny + 2, md[0], md[1], 8.6, 8.6, 1);
    if (b.etat === 'debout') {
      // un genou plié ne passe jamais sous le sol
      gg.c[1] = Math.min(gg.c[1], -3.4);
      gd.c[1] = Math.min(gd.c[1], -3.4);
    }
    var tour = (this.salto = this._salto(b)),
      ct = Math.cos(tour),
      st = Math.sin(tour);
    inc += tour;
    function M(q) {
      var mx = q[0],
        my = q[1] + 26;
      return [b.x + (mx * ct - my * st) * d, b.y - 26 + mx * st + my * ct];
    }
    return {
      tete: M([tx, ty]),
      cou: M([nx, ny]),
      hanche: M([hx, hy]),
      cg: M(cg.c),
      mg: M(cg.m),
      cd: M(cd.c),
      md: M(cd.m),
      gg: M(gg.c),
      pg: M(gg.m),
      gd: M(gd.c),
      pd: M(gd.m),
      inc: inc * d
    };
  };

  /* Un grand saut en avant se finit en salto : l'angle du tour, qui revient à zéro avant l'arrivée. */
  P._salto = function (b) {
    if (b.etat !== 'air' || b.saut !== 2 || !b.elan || b.elan.duree < 26 || Math.abs(b.vx) < 1.2 || b.elan.bute) return 0;
    var u = Math.max(0, Math.min(1, (b.elan.t / b.elan.duree - 0.14) / 0.68));
    return u * u * (3 - 2 * u) * Math.PI * 2;
  };

  P.avancer = function (jeu, b, dt, i) {
    this.tasse = Math.max(0, (this.tasse || 0) - dt / 0.26);
    if (this.volait && b.etat === 'debout') this.tasse = Math.min(1, 0.3 + this.volait / 11);
    this.volait = b.etat === 'air' && b.vy > 2 ? b.vy : 0;
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt * 2.6);
    this.sonne = Math.max(0, this.sonne - dt);
    this.recul = Math.max(0, (this.recul || 0) - dt * 5);
    this.colle = Math.max(0, (this.colle || 0) - dt);
    if (this.xp != null) this.cycle += Math.min(30, Math.abs(b.x - this.xp)) * 0.17;
    this.xp = b.x;
    var mou = b.etat === 'projete' || b.etat === 'assomme' || b.etat === 'gisant';
    if (mou) {
      if (!this.pantin) {
        this.pantin = new BZ.Pantin(
          this.derniere || this.poser(b, {}),
          b.vx,
          b.vy,
          b.etat === 'gisant' ? 1 : Math.abs(b.vx) + Math.abs(b.vy)
        );
        this.avantVX = b.vx;
        this.avantVY = b.vy;
      } else if (Math.abs(b.vx - this.avantVX) + Math.abs(b.vy - this.avantVY) > 5)
        this.pantin.secouer((b.vx - this.avantVX) * 0.35, (b.vy - this.avantVY) * 0.35);
      this.avantVX = b.vx;
      this.avantVY = b.vy;
      this.pantin.pas(jeu, b, dt);
      this.melange = 1;
    } else if (this.pantin) {
      if (this.melange === 1) this.sonne = 1.6;
      this.melange -= dt / 0.4;
      if (this.melange <= 0 || b.etat !== 'debout') {
        this.pantin = null;
        this.melange = 0;
      }
    }
    // petite vie au repos
    if (
      this.occupe &&
      this.humeur === this.occupe &&
      (jeu.etat.actif === b.id || b.cibleX != null || jeu.etat.charge >= 0 || jeu.etat.emission || jeu.etat.projectiles.length)
    )
      this.fin = 0; // c'est à lui, ou ça tire : il se remet debout
    if (this.humeur && this.t > this.fin) {
      this.humeur = null;
      this.cote = 0;
    }
    if (b.etat === 'debout' && !this.humeur && this.t > this.prochaine && !jeu.etat.projectiles.length) {
      this.prochaine = this.t + 4 + Math.random() * 9;
      if (jeu.etat.actif === b.id) {
        this.humeur = ['salue', 'regarde', 'regarde', 'ennui'][Math.floor(Math.random() * 4)];
        this.fin = this.t + 1.4 + Math.random();
      } else {
        this.humeur = this.occupe = autre(this.occupe);
        // au tour de l'étudiant relou, tout le monde reste debout
        if (jeu.etat.bilan && jeu.etat.bilan.arme === 'etudiant' && /assis|pompes|squats/.test(this.humeur)) this.humeur = this.occupe = 'etire';
        this.fin = this.t + (this.humeur === 'regarde' || this.humeur === 'salue' ? 1.8 : 4 + Math.random() * 3);
        this.prochaine = this.fin + 1 + Math.random() * 4;
      }
    }
  };
  /* Ce que fait un bonhomme en attendant son tour, jamais deux fois de suite la même chose. */
  var OCCUPE = [
    'assis',
    'danse',
    'pompes',
    'squats',
    'corde',
    'etire',
    'assis',
    'danse',
    'pompes',
    'squats',
    'corde',
    'regarde',
    'salue',
    'ennui'
  ];
  function autre(avant) {
    var h;
    do h = OCCUPE[Math.floor(Math.random() * OCCUPE.length)];
    while (h === avant);
    return h;
  }
  P.sentir = function (h, duree, cote) {
    this.cote = cote || 0;
    this.humeur = h;
    this.fin = this.t + duree;
    this.prochaine = this.fin + 2;
  };

  P.joints = function (b, i) {
    var v = this.poser(b, i);
    if (!this.pantin) {
      this.derniere = v;
      return v;
    }
    var p = this.pantin.pose(),
      c = p.cou,
      h = p.tete;
    p.inc = Math.atan2(h[0] - c[0], -(h[1] - c[1]));
    if (this.melange < 1) {
      var m = this.melange * this.melange * (3 - 2 * this.melange);
      for (var k in v) {
        if (k === 'inc') p.inc = v.inc * (1 - m) + p.inc * m;
        else {
          p[k][0] = v[k][0] * (1 - m) + p[k][0] * m;
          p[k][1] = v[k][1] * (1 - m) + p[k][1] * m;
        }
      }
    }
    this.derniere = p;
    return p;
  };

  /* c = crayon. i = { tir: {arme, angle}, actif, moi, gros, regard, coupe, zoom } */
  P.dessiner = function (c, b, i) {
    if (b.etat === 'absent' || b.etat === 'parti') return;
    var ctx = c.ctx,
      j = this.joints(b, i),
      col = b.couleur,
      s = c.style,
      g = i.gros || 1;
    ctx.save();
    if (g !== 1) {
      ctx.translate(b.x, b.y);
      ctx.scale(g, g);
      ctx.translate(-b.x, -b.y);
    }
    if (b.mort) ctx.globalAlpha = 0.72;
    if (b.etat === 'parachute') {
      ctx.save();
      ctx.translate(b.x, b.y);
      BZ.dessins.parachute(c, col);
      ctx.restore();
    }
    function f(n) {
      return j[n];
    }
    /* La jambe s'arrête à la cheville, au-dessus du pied, qui la termine. Debout, le pied est à plat ;
       en l'air ou par terre, il suit la jambe. Repère du pied : a = appui, v = vers la pointe, h = vers le haut. */
    var aPlat = b.etat === 'debout' && !this.pantin;
    function pied(n, genou) {
      var a = f(n),
        q = f(genou),
        hx = aPlat ? 0 : q[0] - a[0],
        hy = aPlat ? -1 : q[1] - a[1],
        l = Math.sqrt(hx * hx + hy * hy) || 1;
      hx /= l;
      hy /= l;
      return { a: a, v: [-hy * b.dir, hx * b.dir], cheville: [a[0] + hx * 3.2, a[1] + hy * 3.2], h: [hx, hy] };
    }
    function semelle(p, talon, pointe, haut) {
      return [talon, pointe].map(function (d) {
        return [p.a[0] + p.v[0] * d + p.h[0] * haut, p.a[1] + p.v[1] * d + p.h[1] * haut];
      });
    }
    var piedG = pied('pg', 'gg'),
      piedD = pied('pd', 'gd');
    var lignes = [
        [f('hanche'), f('gg'), piedG.cheville],
        [f('hanche'), f('gd'), piedD.cheville],
        [f('cou'), f('hanche')],
        [f('cou'), f('cg'), f('mg')]
      ],
      bras = [f('cou'), f('cd'), f('md')];
    function tracer(l, e, coul) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = e;
      ctx.strokeStyle = coul;
      ctx.beginPath();
      l.forEach(function (q) {
        ctx.moveTo(q[0][0], q[0][1]);
        for (var k = 1; k < q.length; k++) ctx.lineTo(q[k][0], q[k][1]);
      });
      ctx.stroke();
    }
    function plat(q) {
      var r = [];
      q.forEach(function (z) {
        r.push(z[0], z[1]);
      });
      return r;
    }
    var pieds = [piedG, piedD],
      chaussures = pieds.map(function (p) {
        return semelle(p, -0.9, 4.2, 1.9);
      }),
      encre = '#221c33',
      vif = this.flash > 0 && Math.floor(this.flash * 12) % 2 ? '#ffffff' : col;

    if (s === 'anime') {
      tracer(lignes.concat([bras]), 8.4, encre);
      tracer(chaussures, 8.4, encre);
      tracer(lignes.concat([bras]), 4.7, vif);
      tracer(lignes.slice(2, 3), 1.3, 'rgba(255,255,255,.65)');
      tracer(chaussures, 4.9, K.ton(col, -0.35));
      ['mg', 'md'].forEach(function (n) {
        var a = f(n);
        ctx.fillStyle = encre;
        ctx.beginPath();
        ctx.arc(a[0], a[1], 4.2, 0, 6.2832);
        ctx.fill();
        ctx.fillStyle = K.ton(col, 0.3);
        ctx.beginPath();
        ctx.arc(a[0], a[1], 2.5, 0, 6.2832);
        ctx.fill();
      });
      this._cravate(c, j);
    } else if (s === 'cahier') {
      lignes.concat([bras]).forEach(function (q) {
        c.trait(plat(q), { s: col, e: 4.4, a: 0.7 });
      });
      pieds.forEach(function (p) {
        c.trait(plat(semelle(p, -1, 6, 1.4)), { s: col, e: 3.6, a: 0.4 });
      });
      this._cravate(c, j);
    } else {
      lignes.concat([bras]).forEach(function (q) {
        c.trait(plat(q), { s: col, e: i.moi ? 5.2 : 4 });
      });
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = BZ.traitGraphe(col);
      ctx.lineWidth = 1.2 * c.px;
      BZ.POINTS.forEach(function (n) {
        if (n === 'tete') return;
        var a = n === 'pg' ? piedG.cheville : n === 'pd' ? piedD.cheville : f(n);
        ctx.beginPath();
        ctx.arc(a[0], a[1], 1.9, 0, 6.2832);
        ctx.fill();
        ctx.stroke();
      });
    }
    this._tete(c, b, j, i);
    if (b.tampons && s) this._marque(c, b, j);
    if (i.tir) this._arme(c, b, j, i);
    if (this.sonne > 0 || b.etat === 'assomme') this._etoiles(c, j);
    if (this.humeur === 'panique' && !b.mort && !this.pantin) {
      // gouttes de sueur
      for (var k = 0; k < 2; k++) {
        var u = (this.t * 2.2 + k * 0.5) % 1;
        c.trait([j.tete[0] + (k ? 11 : -11), j.tete[1] - 7 - u * 10, j.tete[0] + (k ? 14 : -14), j.tete[1] - 11 - u * 12], {
          s: '#3f9bff',
          e: 2.6,
          simple: 1
        });
      }
    }
    if (this.humeur === 'corde' && !this.pantin && !i.tir && b.etat === 'debout' && b.cibleX == null) {
      var ph = Math.cos(this.t * 9),
        m0 = j.mg,
        m1 = j.md,
        my = (m0[1] + m1[1]) / 2,
        cy = my + ph * (ph > 0 ? 50 : 86),
        pts = [],
        u2,
        w2;
      for (var n2 = 0; n2 <= 10; n2++) {
        u2 = n2 / 10;
        w2 = 1 - u2;
        pts.push(
          w2 * w2 * m0[0] + 2 * u2 * w2 * ((m0[0] + m1[0]) / 2 + (u2 - 0.5) * 30) + u2 * u2 * m1[0],
          w2 * w2 * m0[1] + 2 * u2 * w2 * cy + u2 * u2 * m1[1]
        );
      }
      c.trait(pts, { s: s === 'anime' ? '#ff5a8a' : '#c9252c', e: 2.6, a: 0.2, simple: 1 });
    }
    if (i.coupe) this._decoupe(c, b);
    ctx.restore();
  };

  P._cravate = function (c, j) {
    var a = j.cou,
      h = j.hanche,
      dx = h[0] - a[0],
      dy = h[1] - a[1],
      l = Math.sqrt(dx * dx + dy * dy) || 1,
      ux = dx / l,
      uy = dy / l,
      w = 2.7,
      z = Math.sin(this.t * 2.4) * 0.8;
    function q(t, o) {
      return [a[0] + ux * t - uy * o, a[1] + uy * t + ux * o];
    }
    var p = [].concat(q(3, -1.4), q(3, 1.4), q(9, w + z), q(12, z), q(9, -w + z));
    if (c.style === 'anime') {
      c.chemin(c.ctx, p);
      c.ctx.fillStyle = '#2b2140';
      c.ctx.fill();
    } else c.trait(q(3, 0).concat(q(11, z)), { s: '#2b2d3a', e: 3.6, a: 0.3 });
  };

  /* Dessine un personnage debout, seul, dans une petite toile. */
  BZ.portrait = function (toile, f, style, graine) {
    var ctx = toile.getContext('2d'),
      c = new BZ.Crayon(ctx, style),
      k = toile.height / 88,
      a = new BZ.Acteur(0),
      b = {
        id: 0, nom: f.nom, tete: f.tete, couleur: f.couleur, x: 0, y: 0, vx: 0, vy: 0, dir: 1, etat: 'debout', mort: false, pv: 100, tampons: 0,
        cibleX: null, saut: 0, tEtat: 0, munitions: {}
      };
    a.sentir('regarde', 99);
    ctx.setTransform(k, 0, 0, k, toile.width / 2, toile.height * 0.93);
    c.debut(ctx, 1 / k, 5 + graine);
    a.dessiner(c, b, {});
  };
  P._tete = function (c, b, j, i) {
    var ctx = c.ctx,
      x = j.tete[0],
      y = j.tete[1],
      r = 15.5; // la tête est l'emoji lui-même, sans rond autour
    ctx.save();
    ctx.translate(x, y);
    var inc = j.inc || 0;
    if (this.humeur === 'regarde' && !this.pantin) inc += Math.sin(this.t * 2.2) * 0.22;
    ctx.rotate(inc);
    if (c.style !== 'graphe') ctx.translate(0, -2.5);
    if (c.style === 'graphe') {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = BZ.traitGraphe(b.couleur);
      ctx.lineWidth = (i.moi ? 2.6 : 1.7) * c.px;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, 6.2832);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = BZ.traitGraphe(b.couleur);
      ctx.beginPath();
      ctx.arc(0, 0, i.moi ? 5.4 : 4, 0, 6.2832);
      ctx.fill();
      if (i.moi) {
        ctx.lineWidth = 1.2 * c.px;
        ctx.beginPath();
        ctx.arc(0, 0, 14.5, 0, 6.2832);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-19, 0);
        ctx.lineTo(-10, 0);
        ctx.moveTo(10, 0);
        ctx.lineTo(19, 0);
        ctx.moveTo(0, -19);
        ctx.lineTo(0, -10);
        ctx.stroke();
      }
    } else {
      if ((this.pantin ? b.dir : this.sens || b.dir) < 0) ctx.scale(-1, 1);
      ctx.drawImage(tete(b.tete, c.style), -r - 1.5, -r - 1.5, r * 2 + 3, r * 2 + 3);
      if (this.flash > 0 && c.style === 'anime') {
        ctx.globalAlpha = this.flash * 0.5;
        ctx.fillStyle = '#ff3b2f';
        ctx.beginPath();
        ctx.arc(0, 0, r - 1, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  P._marque = function (c, b, j) {
    // marque rouge du tampon
    var ctx = c.ctx;
    ctx.save();
    ctx.translate((j.cou[0] + j.hanche[0]) / 2, (j.cou[1] + j.hanche[1]) / 2);
    ctx.rotate(-0.25 + (j.inc || 0));
    c.rect(-17, -5.5, 34, 11, { f: '#fff2f0', s: '#d8221a', e: 1.8, h: 0 });
    c.texte('REFUSÉ', 0, 0.6, 7.6, { f: '#d8221a' });
    ctx.restore();
  };

  P._arme = function (c, b, j, i) {
    var a = BZ.armeParId(i.tir.arme);
    var nom = a && (a.main || a.dessin);
    if (!a || !BZ.dessins[nom]) return;
    var ctx = c.ctx,
      m = j.md,
      k = BZ.dessins.TAILLES[nom] || 1,
      ang = i.tir.angle;
    ctx.save();
    ctx.translate(m[0], m[1]);
    if (a.type === 'frappe' || a.type === 'deplacement') ang = b.dir > 0 ? -0.5 : Math.PI + 0.5;
    if (a.type === 'pose' || a.type === 'mine') ang = b.dir > 0 ? 0 : Math.PI;
    ctx.rotate((this.salto || 0) * b.dir);
    ctx.rotate(ang);
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    ctx.translate(a.type === 'roquette' ? -2 : 5, 0);
    ctx.scale(k, k);
    BZ.dessins[nom](c, { allume: Math.floor(this.t * 3) % 2, presse: Math.max(this.recul || 0, i.presse || 0) });
    ctx.restore();
  };

  P._etoiles = function (c, j) {
    for (var k = 0; k < 3; k++) {
      var a = this.t * 4 + k * 2.094,
        x = j.tete[0] + Math.cos(a) * 16,
        y = j.tete[1] - 15 + Math.sin(a) * 4.5,
        p = [];
      for (var q = 0; q < 10; q++) {
        var r = q % 2 ? 1.9 : 4.6;
        p.push(x + Math.sin(q * 0.628) * r, y - Math.cos(q * 0.628) * r);
      }
      c.forme(p, { f: '#ffd83d', e: 1.3, h: 0, a: 0.4 });
    }
  };
  P._decoupe = function (c, b) {
    var ctx = c.ctx;
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -this.t * 22;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(b.x - 23, b.y - 62, 46, 66);
    ctx.lineDashOffset = -this.t * 22 + 6;
    ctx.strokeStyle = '#221c33';
    ctx.strokeRect(b.x - 23, b.y - 62, 46, 66);
    ctx.restore();
  };
})();
