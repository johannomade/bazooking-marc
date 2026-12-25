/* Pantin désarticulé : onze points reliés par des os. Le centre suit la trajectoire calculée
   par les règles ; tout le reste ballotte, cogne le décor et rebondit. Affichage seulement. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  BZ.OS = [
    ['cou', 'hanche', 15],
    ['cou', 'tete', 11],
    ['cou', 'cg', 8.6],
    ['cg', 'mg', 8.6],
    ['cou', 'cd', 8.6],
    ['cd', 'md', 8.6],
    ['hanche', 'gg', 9],
    ['gg', 'pg', 9],
    ['hanche', 'gd', 9],
    ['gd', 'pd', 9]
  ];
  BZ.POINTS = ['tete', 'cou', 'hanche', 'cg', 'mg', 'cd', 'md', 'gg', 'pg', 'gd', 'pd'];
  // distances minimales : évite que le pantin se replie complètement
  var ECARTS = [
    ['tete', 'hanche', 19],
    ['mg', 'hanche', 7],
    ['md', 'hanche', 7],
    ['pg', 'cou', 15],
    ['pd', 'cou', 15],
    ['pg', 'pd', 5]
  ];

  function Pantin(pose, vx, vy, elan) {
    this.p = {};
    this.reste = 0;
    this.calme = 0;
    var t = this,
      spin = (vx > 0 ? 1 : -1) * (0.05 + Math.random() * 0.1) * Math.min(2, elan / 6 + 0.4),
      cx = pose.hanche[0],
      cy = pose.hanche[1];
    BZ.POINTS.forEach(function (n) {
      var q = pose[n],
        ax = -(q[1] - cy) * spin + (Math.random() - 0.5) * elan * 0.45,
        ay = (q[0] - cx) * spin + (Math.random() - 0.5) * elan * 0.45;
      t.p[n] = { x: q[0], y: q[1], ox: q[0] - vx - ax, oy: q[1] - vy - ay };
    });
  }
  BZ.Pantin = Pantin;
  var P = Pantin.prototype;

  P.secouer = function (vx, vy) {
    for (var n in this.p) {
      var q = this.p[n];
      q.ox -= vx * (0.5 + Math.random() * 0.9);
      q.oy -= vy * (0.5 + Math.random() * 0.9);
    }
    this.calme = 0;
  };

  P.pas = function (jeu, b, dt) {
    this.reste += Math.min(dt, 0.1) * 60;
    var n = 0;
    while (this.reste >= 1 && n < 6) {
      this.reste--;
      n++;
      this._pas(jeu, b);
    }
    if (this.reste > 3) this.reste = 0;
  };
  P._pas = function (jeu, b) {
    var p = this.p,
      k,
      q,
      i,
      amorti = b.etat === 'gisant' || b.etat === 'assomme' ? 0.86 : 0.985,
      ter = jeu.terrain,
      sol = jeu.carte.ySol;
    // une fois par terre, il se détend en moins d'une seconde puis ne bouge plus du tout
    if (this.bx != null && Math.abs(b.x - this.bx) + Math.abs(b.y - this.by) < 0.6) this.calme++;
    else {
      this.calme = 0;
      this.bx = b.x;
      this.by = b.y;
    }
    var mou = 1 - Math.max(0, this.calme - 8) / 36,
      avant = {};
    if (mou <= 0) return;
    for (k in p) {
      q = p[k];
      avant[k] = [q.x, q.y];
      var vx = (q.x - q.ox) * amorti,
        vy = (q.y - q.oy) * amorti,
        v = Math.sqrt(vx * vx + vy * vy);
      if (v > 22) {
        vx *= 22 / v;
        vy *= 22 / v;
      }
      q.ox = q.x;
      q.oy = q.y;
      q.x += vx;
      q.y += vy + 0.32;
    }
    // le milieu du torse est tenu par les règles
    var dx = b.x - (p.cou.x + p.hanche.x) / 2,
      dy = b.y - 10 - (p.cou.y + p.hanche.y) / 2;
    p.cou.x += dx;
    p.cou.y += dy;
    p.hanche.x += dx;
    p.hanche.y += dy;
    if (dx * dx + dy * dy > 160 * 160)
      for (k in p)
        if (k !== 'cou' && k !== 'hanche') {
          p[k].x += dx;
          p[k].y += dy;
          p[k].ox += dx;
          p[k].oy += dy;
        }
    for (var it = 0; it < 5; it++) {
      for (i = 0; i < BZ.OS.length; i++) lier(p[BZ.OS[i][0]], p[BZ.OS[i][1]], BZ.OS[i][2], false);
      for (i = 0; i < ECARTS.length; i++) lier(p[ECARTS[i][0]], p[ECARTS[i][1]], ECARTS[i][2], true);
      if (it % 2 === 0)
        for (k in p) {
          q = p[k];
          var r = k === 'tete' ? 9 : 3;
          if (q.y > sol - r + 2) {
            q.y = sol - r + 2;
            q.ox = q.x - (q.x - q.ox) * 0.5;
          }
          var c =
            ter.solide(q.x, q.y + r) || ter.solide(q.x, q.y - r) || ter.solide(q.x + r, q.y) || ter.solide(q.x - r, q.y)
              ? jeu._choc(q.x, q.y, r)
              : null;
          if (!c) continue;
          q.x += c.x * 1.6;
          q.y += c.y * 1.6;
          var wx = q.x - q.ox,
            wy = q.y - q.oy,
            vn = wx * c.x + wy * c.y; // rebond et frottement
          if (vn < 0) {
            wx = (wx - vn * c.x) * 0.72 - vn * c.x * 0.45;
            wy = (wy - vn * c.y) * 0.72 - vn * c.y * 0.45;
            q.ox = q.x - wx;
            q.oy = q.y - wy;
          }
        }
    }
    if (mou < 1)
      for (k in p) {
        q = p[k];
        q.x = avant[k][0] + (q.x - avant[k][0]) * mou;
        q.y = avant[k][1] + (q.y - avant[k][1]) * mou;
        q.ox = avant[k][0];
        q.oy = avant[k][1];
      }
  };
  function lier(a, b, l, mini) {
    var dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.sqrt(dx * dx + dy * dy) || 0.01;
    if (mini && d >= l) return;
    var k = ((d - l) / d) * 0.5;
    dx *= k;
    dy *= k;
    a.x += dx;
    a.y += dy;
    b.x -= dx;
    b.y -= dy;
  }
  P.pose = function () {
    var r = {};
    for (var k in this.p) r[k] = [this.p[k].x, this.p[k].y];
    return r;
  };
})();
