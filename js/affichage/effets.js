/* Explosions, fumée, débris, braises, papiers, gouttes : affichage seulement. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var PI2 = 6.2832;
  function h(a, b) {
    return a + Math.random() * (b - a);
  }
  function lisse(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  function Effets(style) {
    this.style = style;
    this.boums = [];
    this.g = [];
    this.textes = [];
    this.secousse = 0;
    this.dose = 1; // au ralenti, moins de fumée par image
    this.liens = [];
  }
  BZ.Effets = Effets;
  var P = Effets.prototype;

  P.vider = function () {
    this.boums = [];
    this.g = [];
    this.textes = [];
    this.secousse = 0;
    this.liens = [];
  };
  P.grain = function (o) {
    if (this.g.length < 620) {
      o.t = 0;
      o.rot = o.rot || 0;
      o.vr = o.vr || 0;
      this.g.push(o);
    }
  };

  P.explosion = function (x, y, r, creux, couleur, papiers, sansFeu) {
    var e = { x: x, y: y, r: r, creux: creux, t: 0, boules: [], fumees: [], pics: [], graine: Math.random() * 1000, k: r / 92 },
      i,
      a,
      d;
    for (i = 0; i < 17; i++) {
      a = (i / 17) * PI2 + h(-0.25, 0.25);
      d = h(0.25, 0.72) * r;
      e.boules.push({ a: a, d: d, r: h(0.26, 0.46) * r, m: h(-0.07, 0.05), v: h(0.4, 1) });
    }
    e.boules.push({ a: 0, d: 0, r: r * 0.55, m: 0, v: 0 });
    for (i = 0; i < 15; i++) {
      a = h(0, PI2);
      e.fumees.push({
        x: Math.cos(a) * h(0.1, 0.72) * r,
        y: Math.sin(a) * h(0.1, 0.6) * r,
        r: h(0.2, 0.42) * r,
        vy: h(22, 74),
        vx: h(-20, 20),
        m: h(0, 0.28),
        d: h(0.9, 1.75),
        g: h(0, 1)
      });
    }
    for (i = 0; i < 26; i++) e.pics.push(i % 2 ? h(0.62, 0.78) : h(1.05, 1.5));
    // sansFeu : pas de boule de feu ni de nuage, seulement les débris, les braises et la secousse
    if (!sansFeu) this.boums.push(e);
    if (this.boums.length > 9) this.boums.shift();
    this.secousse = Math.min(1.25, this.secousse + 0.42 + r / 190);
    var n = Math.round(15 * e.k);
    for (i = 0; i < n; i++) {
      a = h(-Math.PI, 0) + h(-0.3, 0.3);
      d = h(220, 640) * Math.sqrt(e.k);
      this.grain({
        type: 'debris',
        x: x + Math.cos(a) * creux * 0.5,
        y: y + Math.sin(a) * creux * 0.4,
        vx: Math.cos(a) * d,
        vy: Math.sin(a) * d - 90,
        vie: h(0.8, 1.7),
        r: h(3, 8.5),
        c: Math.random() < 0.7 ? couleur : '#59617a',
        g: 1050,
        vr: h(-12, 12),
        f: h(0, 9) | 0,
        rebond: 1
      });
    }
    for (i = 0; i < 26 * e.k; i++) {
      a = h(0, PI2);
      d = h(120, 560);
      this.grain({
        type: 'braise',
        x: x,
        y: y,
        vx: Math.cos(a) * d,
        vy: Math.sin(a) * d - 120,
        vie: h(0.5, 1.6),
        r: h(1.4, 3.2),
        c: '#ffb62e',
        g: 420,
        frein: 1.6
      });
    }
    // petites explosions qui éclatent autour, juste après la grosse
    e.filles = [];
    if (r > 60)
      for (i = 0; i < 5; i++) {
        a = (i / 5) * PI2 + h(-0.4, 0.4);
        d = h(0.75, 1.15) * r;
        e.filles.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8 - 8, r: h(0.17, 0.3) * r, m: h(0.08, 0.3) });
      }
    // fusées de matière en feu, avec leur traînée, et cendres qui montent
    for (i = 0; i < 7 * e.k; i++) {
      a = h(-2.9, -0.24);
      d = h(420, 760) * Math.sqrt(e.k);
      this.grain({
        type: 'brulot',
        x: x,
        y: y,
        vx: Math.cos(a) * d,
        vy: Math.sin(a) * d,
        vie: h(0.6, 1.15),
        r: h(3.4, 6),
        c: '#ff9a24',
        g: 900,
        frein: 0.7
      });
    }
    for (i = 0; i < 16 * e.k; i++)
      this.grain({
        type: 'cendre',
        x: x + h(-0.7, 0.7) * r,
        y: y + h(-0.4, 0.3) * r,
        vx: h(-26, 26),
        vy: h(-95, -25),
        vie: h(1.2, 2.6),
        r: h(1.2, 2.5),
        c: '#ffb04a',
        g: -16,
        frein: 0.4,
        f: h(0, 9)
      });
    for (i = 0; i < (papiers ? 9 : 4) * e.k; i++) {
      a = h(-2.7, -0.4);
      d = h(120, 380);
      this.grain({
        type: 'papier',
        x: x,
        y: y - 10,
        vx: Math.cos(a) * d,
        vy: Math.sin(a) * d - 60,
        vie: h(1.8, 3.4),
        r: h(6, 11),
        c: '#fffdf4',
        g: 170,
        frein: 1.5,
        vr: h(-5, 5),
        f: Math.random() * 9
      });
    }
  };
  P.poussiere = function (x, y, n, force) {
    for (var i = 0; i < n; i++)
      this.grain({
        type: 'poussiere',
        x: x + h(-8, 8),
        y: y - 2,
        vx: h(-70, 70) * force,
        vy: h(-50, -8) * force,
        vie: h(0.3, 0.7),
        r: h(3, 7) * Math.min(1.5, 0.6 + force * 0.4),
        c: '#e9dcc7',
        g: -20,
        frein: 3
      });
  };
  P.eclats = function (x, y, n, c, v) {
    for (var i = 0; i < n; i++) {
      var a = h(0, PI2);
      this.grain({
        type: 'debris',
        x: x,
        y: y,
        vx: Math.cos(a) * h(0.3, 1) * v,
        vy: Math.sin(a) * h(0.3, 1) * v - 70,
        vie: h(0.35, 0.9),
        r: h(1.8, 4.4),
        c: c,
        g: 900,
        vr: h(-14, 14),
        f: h(0, 9) | 0
      });
    }
  };
  P.etincelles = function (x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = h(0, PI2),
        d = h(60, 300);
      this.grain({
        type: 'braise',
        x: x,
        y: y,
        vx: Math.cos(a) * d,
        vy: Math.sin(a) * d,
        vie: h(0.2, 0.5),
        r: h(1.2, 2.6),
        c: '#ffd35c',
        g: 200,
        frein: 3
      });
    }
  };
  P.fumer = function (x, y, r, c, vy) {
    if (this.dose < 1 && Math.random() > this.dose) return;
    this.grain({
      type: 'fumee',
      x: x + h(-3, 3),
      y: y + h(-3, 3),
      vx: h(-12, 12),
      vy: vy == null ? h(-46, -20) : vy,
      vie: h(0.45, 0.9),
      r: r,
      c: c || '#c9cede',
      g: -10,
      frein: 0.8
    });
  };
  P.gouttes = function (x, y, n, v, couleur) {
    if (n === 1 && this.dose < 1 && Math.random() > this.dose) return;
    for (var i = 0; i < n; i++) {
      var a = h(-2.7, -0.4);
      this.grain({
        type: 'goutte',
        x: x + h(-20, 20),
        y: y,
        vx: Math.cos(a) * h(0.3, 1) * v,
        vy: Math.sin(a) * h(0.3, 1) * v,
        vie: h(0.5, 1.2),
        r: h(2.5, 7),
        c: couleur || '#8a5228',
        g: 1000
      });
    }
  };
  P.confettis = function (x, y, n) {
    for (var i = 0; i < n; i++)
      this.grain({
        type: 'papier',
        x: x + h(-260, 260),
        y: y + h(-60, 30),
        vx: h(-60, 60),
        vy: h(-20, 60),
        vie: h(2, 4),
        r: h(3.5, 6),
        c: ['#ff5d5d', '#ffc94d', '#38c172', '#19d3ee', '#e879f9'][i % 5],
        g: 70,
        frein: 0.9,
        vr: h(-6, 6),
        f: Math.random() * 9
      });
  };
  P.texte = function (x, y, t, c, taille, vie) {
    var s = taille || 22,
      k = 1,
      q; // on se décale vers le haut tant qu'un autre texte récent est au même endroit
    for (var n = 0; n < 8 && k; n++)
      for (k = 0; k < this.textes.length; k++) {
        q = this.textes[k];
        if (
          q.t > 0.9 ||
          Math.abs(q.x - x) > (q.txt.length * q.s + t.length * s) * 0.3 + 8 ||
          Math.abs(q.y - q.t * 34 - y) > (q.s + s) * 0.55
        ) {
          if (k === this.textes.length - 1) {
            k = 0;
            break;
          }
          continue;
        }
        y = q.y - q.t * 34 - (q.s + s) * 0.58;
        k = 1;
        break;
      }
    this.textes.push({ x: x, y: y, t: 0, txt: t, c: c, s: s, vie: (vie || 1.5) + BZ.NARRATIF.plus, d: h(-4, 4) });
    if (this.textes.length > 30) this.textes.shift();
  };

  P.avancer = function (dt, terrain) {
    var i, q;
    this.secousse = Math.max(0, this.secousse - dt * 2.1 * (0.4 + this.secousse));
    for (i = this.boums.length - 1; i >= 0; i--) {
      this.boums[i].t += dt;
      if (this.boums[i].t > (this.style === 'graphe' ? 3.4 : 2.3)) this.boums.splice(i, 1);
    }
    for (i = this.g.length - 1; i >= 0; i--) {
      q = this.g[i];
      q.t += dt;
      if (q.t > q.vie) {
        this.g.splice(i, 1);
        continue;
      }
      if (q.frein) {
        var f = Math.max(0, 1 - q.frein * dt);
        q.vx *= f;
        q.vy *= f;
      }
      q.vy += (q.g || 0) * dt;
      q.rot += q.vr * dt;
      if (q.type === 'papier') q.vx += Math.sin(q.t * 5 + q.f) * 260 * dt;
      if (q.type === 'cendre') q.vx += Math.sin(q.t * 4 + q.f) * 60 * dt;
      if (q.type === 'brulot' && this.style !== 'graphe' && (q.p = (q.p || 0) - dt) <= 0) {
        q.p = 0.035;
        this.grain({
          type: 'fumee',
          x: q.x,
          y: q.y,
          vx: h(-8, 8),
          vy: h(-26, -6),
          vie: h(0.35, 0.75),
          r: q.r * h(0.7, 1.1),
          c: q.t < q.vie * 0.4 ? '#ffb35a' : '#a9a3bd',
          g: -10,
          frein: 0.8
        });
      }
      var ny = q.y + q.vy * dt;
      if (q.rebond && terrain && terrain.solide(q.x, ny)) {
        q.vy *= -0.4;
        q.vx *= 0.6;
        q.vr *= 0.5;
      } else q.y = ny;
      q.x += q.vx * dt;
    }
    for (i = this.textes.length - 1; i >= 0; i--) {
      this.textes[i].t += dt;
      if (this.textes[i].t > this.textes[i].vie) this.textes.splice(i, 1);
    }
  };

  /* ------------------------------------------------ grains */
  P.dessinerGrains = function (c, v) {
    var ctx = c.ctx,
      s = this.style,
      i,
      q,
      a,
      r;
    for (i = 0; i < this.g.length; i++) {
      q = this.g[i];
      if (q.x < v.x0 - 30 || q.x > v.x1 + 30 || q.y < v.y0 - 30 || q.y > v.y1 + 30) continue;
      a = 1 - q.t / q.vie;
      if (q.type === 'fumee' || q.type === 'poussiere') {
        r = q.r * (0.6 + (1 - a) * 1.2);
        if (s === 'anime') {
          ctx.globalAlpha = Math.min(1, a * 1.6) * 0.72;
          ctx.fillStyle = q.c;
          ctx.beginPath();
          ctx.arc(q.x, q.y, r, 0, PI2);
          ctx.fill();
        } else if (s === 'cahier') {
          ctx.globalAlpha = a * 0.8;
          c.trait(
            [
              q.x - r,
              q.y,
              q.x - r * 0.3,
              q.y - r,
              q.x + r * 0.8,
              q.y - r * 0.4,
              q.x + r * 0.4,
              q.y + r * 0.8,
              q.x - r * 0.6,
              q.y + r * 0.5
            ],
            { s: q.c === '#c9cede' || q.c === '#e9dcc7' ? '#2b2d3a' : q.c, e: 1.8 }
          );
        } else {
          ctx.globalAlpha = a;
          ctx.strokeStyle = '#7f8db0';
          ctx.lineWidth = c.px;
          ctx.beginPath();
          ctx.arc(q.x, q.y, r * 0.7, 0, PI2);
          ctx.stroke();
        }
      } else if (q.type === 'braise') {
        ctx.globalAlpha = Math.min(1, a * 2);
        if (s === 'anime') {
          ctx.strokeStyle = a > 0.55 ? '#fff0a8' : a > 0.3 ? '#ffae34' : '#ff5a2a';
          ctx.lineWidth = q.r * (0.5 + a * 0.9);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x - q.vx * 0.028, q.y - q.vy * 0.028);
          ctx.stroke();
        } else if (s === 'cahier')
          c.trait([q.x, q.y, q.x - q.vx * 0.03, q.y - q.vy * 0.03], { s: i % 3 ? '#d5660c' : '#c9252c', e: 2.4, a: 0.5 });
        else {
          ctx.fillStyle = '#d62728';
          ctx.beginPath();
          ctx.arc(q.x, q.y, 1.5 * c.px, 0, PI2);
          ctx.fill();
        }
      } else if (q.type === 'brulot') {
        ctx.globalAlpha = Math.min(1, a * 3);
        if (s === 'anime') {
          ctx.fillStyle = '#7a1f14';
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r + 1.8, 0, PI2);
          ctx.fill();
          ctx.fillStyle = '#ff8a24';
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r, 0, PI2);
          ctx.fill();
          ctx.fillStyle = '#fff0a8';
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r * 0.5, 0, PI2);
          ctx.fill();
        } else if (s === 'cahier') c.cercle(q.x, q.y, q.r, { f: '#d5660c', s: '#c9252c', e: 2, simple: 1, h: 3 });
        else {
          ctx.strokeStyle = '#d62728';
          ctx.lineWidth = 1.2 * c.px;
          ctx.beginPath();
          ctx.arc(q.x, q.y, 2.6 * c.px, 0, PI2);
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x + q.vx * 0.06, q.y + q.vy * 0.06);
          ctx.stroke();
        }
      } else if (q.type === 'cendre') {
        if (s !== 'anime') continue;
        ctx.globalAlpha = Math.min(1, a * 2) * (0.55 + 0.45 * Math.sin(q.t * 17 + q.f));
        ctx.fillStyle = 'rgba(255,140,40,.35)';
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r * 2.6, 0, PI2);
        ctx.fill();
        ctx.fillStyle = a > 0.5 ? '#ffe08a' : '#ff8a3a';
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, PI2);
        ctx.fill();
      } else if (q.type === 'goutte') {
        ctx.globalAlpha = Math.min(1, a * 3);
        if (s === 'anime') {
          ctx.fillStyle = q.c === '#5fd62b' ? '#1f4a12' : '#4a2814';
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r + 1.8, 0, PI2);
          ctx.fill();
          ctx.fillStyle = q.c;
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r, 0, PI2);
          ctx.fill();
        } else c.cercle(q.x, q.y, q.r, { f: q.c, e: 1.6, simple: 1, h: 3 });
      } else {
        ctx.save();
        ctx.globalAlpha = Math.min(1, a * 4);
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        if (q.type === 'papier') {
          ctx.scale(1, 0.35 + Math.abs(Math.sin(q.t * 4 + q.f)) * 0.75);
          c.rect(-q.r * 0.75, -q.r, q.r * 1.5, q.r * 2, {
            f: q.c,
            e: s === 'anime' ? 1.5 : 1.4,
            simple: 1,
            h: q.c === '#fffdf4' ? 0 : 3,
            s: s === 'cahier' && q.c === '#fffdf4' ? '#2b2d3a' : undefined
          });
          if (q.r > 6.2 && s !== 'graphe') {
            ctx.strokeStyle = 'rgba(60,70,120,.5)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            for (var k = -2; k < 3; k++) {
              ctx.moveTo(-q.r * 0.5, k * q.r * 0.3);
              ctx.lineTo(q.r * 0.5, k * q.r * 0.3);
            }
            ctx.stroke();
          }
        } else {
          var f = q.f % 3,
            p =
              f === 0
                ? [-q.r, -q.r * 0.6, q.r, -q.r * 0.4, q.r * 0.6, q.r * 0.7, -q.r * 0.7, q.r * 0.6]
                : f === 1
                  ? [-q.r, q.r * 0.6, 0, -q.r, q.r, q.r * 0.7]
                  : [-q.r, -q.r * 0.3, 0, -q.r * 0.8, q.r, 0, q.r * 0.2, q.r * 0.8, -q.r * 0.8, q.r * 0.4];
          c.forme(p, { f: q.c, e: 1.9, simple: 1, h: 3, a: 0.5 });
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  };

  /* ------------------------------------------------ explosions */
  P.dessinerBoums = function (c, zone) {
    var l = this.boums,
      i,
      p = c.px;
    for (i = 0; i < l.length; i++) {
      // explosions serrées : seule la dernière garde sa formule, sinon les textes se chevauchent
      if (this.style === 'graphe')
        l[i].muet = l.some(function (o, k) {
          return k > i && Math.abs(o.x - l[i].x) < Math.max(o.r * 2.6, 230 * p) && Math.abs(o.y - l[i].y) < Math.max(o.r * 3, 75 * p);
        });
      this['_' + this.style](c, l[i], zone);
    }
    c.ctx.globalAlpha = 1;
  };

  P._anime = function (c, e) {
    var ctx = c.ctx,
      t = e.t,
      r = e.r,
      i,
      b,
      q,
      g;
    // fumée : silhouettes regroupées, contour épais, trois tons
    var fum = [];
    for (i = 0; i < e.fumees.length; i++) {
      b = e.fumees[i];
      q = (t - 0.1 - b.m * 0.6) / b.d;
      if (q <= 0 || q >= 1) continue;
      var rr = b.r * lisse(q * 7) * (1 - lisse((q - 0.35) / 0.65)) * 1.25;
      if (rr > 1) fum.push([e.x + b.x * (0.6 + q * 0.7) + b.vx * t, e.y + b.y * (0.6 + q * 0.6) - b.vy * t - 14 * t * t, rr, b.g]);
    }
    disques(ctx, fum, 3.6, '#2b2443');
    fum.forEach(function (f) {
      ctx.fillStyle = f[3] > 0.6 ? '#6d6a86' : f[3] > 0.3 ? '#827e9a' : '#585371';
      ctx.beginPath();
      ctx.arc(f[0], f[1], f[2], 0, PI2);
      ctx.fill();
    });
    fum.forEach(function (f) {
      ctx.fillStyle = 'rgba(214,208,232,.40)';
      ctx.beginPath();
      ctx.arc(f[0] - f[2] * 0.26, f[1] - f[2] * 0.3, f[2] * 0.56, 0, PI2);
      ctx.fill();
    });
    // lumière sur les alentours
    if (t < 0.6) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r * 3.6);
      var a = (1 - t / 0.6) * 0.62;
      g.addColorStop(0, 'rgba(255,190,90,' + a + ')');
      g.addColorStop(0.35, 'rgba(255,130,50,' + a * 0.42 + ')');
      g.addColorStop(1, 'rgba(255,90,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(e.x - r * 3.6, e.y - r * 3.6, r * 7.2, r * 7.2);
      ctx.restore();
    }
    // boule de feu
    if (t < 0.72) {
      var feu = [],
        u = t / 0.72;
      for (i = 0; i < e.boules.length; i++) {
        b = e.boules[i];
        var ou = 1 - Math.pow(1 - Math.min(1, (t - b.m * 0.4) / 0.3), 3),
          fin = lisse((u - 0.36 - b.v * 0.16) / 0.5);
        var ray = b.r * ou * (1 - fin) * 1.12;
        if (ray < 1.2) continue;
        feu.push([e.x + Math.cos(b.a) * b.d * ou, e.y + Math.sin(b.a) * b.d * ou * 0.94 - t * 34, ray]);
      }
      disques(ctx, feu, 4.4, '#3a1420');
      disques(ctx, feu, 0, u > 0.5 ? '#d43a1e' : '#f0531f');
      disques(
        ctx,
        feu.map(function (f) {
          return [f[0] + (e.x - f[0]) * 0.12, f[1] + (e.y - f[1]) * 0.12 - f[2] * 0.06, f[2] * 0.8];
        }),
        0,
        u > 0.5 ? '#f5761f' : '#ff9a24'
      );
      disques(
        ctx,
        feu.map(function (f) {
          return [f[0] + (e.x - f[0]) * 0.26, f[1] + (e.y - f[1]) * 0.26 - f[2] * 0.1, f[2] * (0.62 - u * 0.2)];
        }),
        0,
        '#ffd23f'
      );
      if (u < 0.6)
        disques(
          ctx,
          feu.map(function (f) {
            return [f[0] + (e.x - f[0]) * 0.45, f[1] + (e.y - f[1]) * 0.45, f[2] * (0.46 - u * 0.5)];
          }),
          0,
          '#fff7cf'
        );
    }
    // rayons de lumière et petites explosions satellites
    if (t < 0.42) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (1 - t / 0.42) * 0.34;
      ctx.fillStyle = '#ffcf7a';
      ctx.beginPath();
      for (i = 0; i < 9; i++) {
        var ra = e.graine + i * 0.698 + t * 0.5,
          rl = r * (1.7 + e.pics[i] * 0.9),
          la = 0.05 + 0.05 * ((i * 7) % 3);
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(ra - la) * rl, e.y + Math.sin(ra - la) * rl);
        ctx.lineTo(e.x + Math.cos(ra + la) * rl, e.y + Math.sin(ra + la) * rl);
      }
      ctx.fill();
      ctx.restore();
    }
    if (t < 0.8 && e.filles.length) {
      var f1 = [],
        f2 = [],
        f3 = [];
      e.filles.forEach(function (o) {
        var y = (t - o.m) / 0.4;
        if (y <= 0 || y >= 1) return;
        var z = o.r * (1 - Math.pow(1 - Math.min(1, y * 3), 3)) * (1 - lisse((y - 0.4) / 0.6));
        if (z < 1) return;
        var ox = e.x + o.x,
          oy = e.y + o.y - t * 26;
        f1.push([ox, oy, z], [ox - z * 0.6, oy + z * 0.3, z * 0.66], [ox + z * 0.6, oy - z * 0.2, z * 0.7]);
        f2.push([ox, oy, z * 0.8], [ox + z * 0.5, oy - z * 0.2, z * 0.45]);
        f3.push([ox, oy, z * 0.46]);
      });
      disques(ctx, f1, 3.6, '#3a1420');
      disques(ctx, f1, 0, '#f0531f');
      disques(ctx, f2, 0, '#ff9a24');
      disques(ctx, f3, 0, '#ffe37a');
    }
    // éclair en étoile
    if (t < 0.13) {
      var p = [],
        k = 0.55 + (t / 0.13) * 0.8;
      for (i = 0; i < 26; i++) {
        var an = (i / 26) * PI2 + e.graine;
        p.push(e.x + Math.cos(an) * r * e.pics[i] * k, e.y + Math.sin(an) * r * e.pics[i] * k);
      }
      c.forme(p, { f: '#ffffff', s: '#ffc53d', e: 7 });
    }
    // onde de choc
    if (t < 0.5) {
      var w = t / 0.5,
        R = r * (0.5 + 1.75 * (1 - Math.pow(1 - w, 2.4)));
      ctx.globalAlpha = (1 - w) * 0.9;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 15 * (1 - w) + 1;
      ctx.beginPath();
      ctx.arc(e.x, e.y, R, 0, PI2);
      ctx.stroke();
      ctx.globalAlpha = (1 - w) * 0.5;
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 6 * (1 - w) + 1;
      ctx.beginPath();
      ctx.arc(e.x, e.y, R * 0.82, 0, PI2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };
  function disques(ctx, l, plus, coul) {
    if (!l.length) return;
    ctx.fillStyle = coul;
    ctx.beginPath();
    for (var i = 0; i < l.length; i++) {
      ctx.moveTo(l[i][0] + l[i][2] + plus, l[i][1]);
      ctx.arc(l[i][0], l[i][1], Math.max(0.1, l[i][2] + plus), 0, PI2);
    }
    ctx.fill();
  }

  /* Le gros mot de l'explosion se met dessus, ou dessous si un panneau ou le bord le couperait ; sinon, pas de mot. */
  P._mot = function (e, zone) {
    if (e.mot !== undefined) return e.mot;
    var r = e.r,
      s = 27 + r * 0.17,
      txt = ['BOUM !', 'PAF !', 'BADABOUM !', 'KABLOUM !'][Math.floor(e.graine) % 4],
      l = txt.length * s * 0.36,
      y = [e.y - r * 2.15, e.y + r * 1.75],
      i;
    e.mot = null;
    for (i = 0; i < 2 && !e.mot; i++)
      if (!zone || !zone.coupe || !zone.coupe(e.x - l, y[i] - s - 20, e.x + l, y[i] + s)) e.mot = { txt: txt, y: y[i], s: s, l: l };
    return e.mot;
  };

  P._cahier = function (c, e, zone) {
    var ctx = c.ctx,
      t = e.t,
      r = e.r,
      i,
      k,
      p,
      a,
      d,
      ouv = 1 - Math.pow(1 - Math.min(1, t / 0.16), 3);
    // nuage gribouillé en boucles
    if (t > 0.12) {
      var u = (t - 0.12) / 2.1;
      ctx.globalAlpha = Math.max(0, 1 - u) * 0.8;
      for (k = 0; k < 6; k++) {
        var f = e.fumees[k];
        p = [];
        var R = f.r * (0.7 + Math.min(1, u * 4) * 0.9),
          cx = e.x + f.x * (0.8 + u) + f.vx * t,
          cy = e.y + f.y * 0.8 - f.vy * t * 0.9;
        for (i = 0; i < 30; i++) {
          a = i * 0.72 + k;
          d = R * (0.35 + 0.65 * (i / 30));
          p.push(cx + Math.cos(a) * d + c.al() * 2, cy + Math.sin(a) * d * 0.85 + c.al() * 2);
        }
        c.trait(p, { s: '#2b2d3a', e: 2, a: 1.4 });
      }
    }
    if (t < 0.85) {
      var force = Math.max(0, 1 - lisse((t - 0.4) / 0.45));
      ctx.globalAlpha = force;
      [
        [1.12, '#c9252c', 5],
        [0.8, '#d5660c', 4.6],
        [0.46, '#ffb62e', 4]
      ].forEach(function (q, j) {
        p = [];
        for (i = 0; i < 26; i++) {
          a = (i / 26) * PI2 + e.graine + j * 0.4;
          d = r * e.pics[i] * q[0] * ouv * (0.86 + c.al() * 0.04) * 0.82;
          p.push(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d);
        }
        c.forme(p, { f: q[1], e: q[2], h: 6.5 - j, a: 1.5 });
      });
      for (i = 0; i < 18; i++) {
        a = (i / 18) * PI2 + e.graine;
        d = r * (1.05 + t * 0.9);
        c.trait(
          [
            e.x + Math.cos(a) * d,
            e.y + Math.sin(a) * d,
            e.x + Math.cos(a) * (d + r * 0.42 * force),
            e.y + Math.sin(a) * (d + r * 0.42 * force)
          ],
          { s: i % 2 ? '#c9252c' : '#2b2d3a', e: 3.4, a: 1.2 }
        );
      }
    }
    var mot = t < 1.25 && r > 60 && this._mot(e, zone);
    if (mot) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1.25 - t) * 3);
      ctx.translate(e.x, mot.y - t * 16);
      ctx.rotate(-0.12 + Math.sin(e.graine) * 0.12);
      var z = Math.min(1, t / 0.12);
      ctx.scale(z, z);
      c.texte(mot.txt, 0, 0, mot.s, { f: '#c9252c', halo: '#fbf9ec', lh: 9 });
      ctx.restore();
    }
    if (t < 0.6) {
      ctx.globalAlpha = 1 - t / 0.6;
      c.cercle(e.x, e.y, r * (0.7 + t * 2.7), { s: '#2342b0', e: 3.4, a: 2.4 });
    }
  };

  P._graphe = function (c, e, zone) {
    var ctx = c.ctx,
      t = e.t,
      r = e.r,
      px = c.px,
      i,
      a,
      fin = Math.min(1, (3.4 - t) / 1.1),
      ou = 1 - Math.pow(1 - Math.min(1, t / 0.35), 3);
    var tons = ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'];
    for (i = 0; i < 5; i++) {
      // champ de dégâts, en lignes de niveau
      var R = r * ou * (1 - i * 0.2);
      ctx.globalAlpha = fin * 0.3 * Math.max(0.35, 1 - t * 0.35);
      ctx.fillStyle = tons[i];
      ctx.beginPath();
      ctx.arc(e.x, e.y, R, 0, PI2);
      ctx.fill();
      ctx.globalAlpha = fin;
      ctx.strokeStyle = tons[Math.min(i, 3)];
      ctx.lineWidth = 1.5 * px;
      ctx.beginPath();
      ctx.arc(e.x, e.y, R, 0, PI2);
      ctx.stroke();
    }
    if (t < 1.7) {
      // ondes u(r, t)
      for (i = 0; i < 3; i++) {
        var q = t * 1.15 - i * 0.16;
        if (q < 0 || q > 1.2) continue;
        var Q = r * (0.5 + q * 1.9);
        ctx.globalAlpha = (1 - q / 1.2) * 0.9;
        ctx.strokeStyle = '#d62728';
        ctx.lineWidth = 1.6 * px;
        ctx.beginPath();
        for (a = 0; a <= 120; a++) {
          var an = (a / 120) * PI2,
            d = Q + Math.sin(an * 14 - t * 16) * 5 * (1 - q / 1.2);
          if (a) ctx.lineTo(e.x + Math.cos(an) * d, e.y + Math.sin(an) * d);
          else ctx.moveTo(e.x + Math.cos(an) * d, e.y + Math.sin(an) * d);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = fin; // champ de vecteurs
    ctx.strokeStyle = '#1f77b4';
    ctx.fillStyle = '#1f77b4';
    ctx.lineWidth = 1.3 * px;
    for (i = 0; i < 12; i++) {
      a = (i / 12) * PI2 + 0.26;
      var d0 = r * 0.5 * ou,
        d1 = r * (0.5 + 0.72 * ou),
        ux = Math.cos(a),
        uy = Math.sin(a),
        f = 5 * Math.max(1, px * 0.8);
      ctx.beginPath();
      ctx.moveTo(e.x + ux * d0, e.y + uy * d0);
      ctx.lineTo(e.x + ux * d1, e.y + uy * d1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(e.x + ux * (d1 + f), e.y + uy * (d1 + f));
      ctx.lineTo(e.x + ux * d1 - uy * f * 0.5, e.y + uy * d1 + ux * f * 0.5);
      ctx.lineTo(e.x + ux * d1 + uy * f * 0.5, e.y + uy * d1 - ux * f * 0.5);
      ctx.fill();
    }
    // cotes
    if (e.muet) return;
    var s = Math.max(15, 12.5 * px),
      X = e.x + r * ou;
    ctx.strokeStyle = '#23304d';
    ctx.lineWidth = px;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(X, e.y);
    ctx.moveTo(e.x, e.y - 4 * px);
    ctx.lineTo(e.x, e.y + 4 * px);
    ctx.moveTo(X, e.y - 4 * px);
    ctx.lineTo(X, e.y + 4 * px);
    ctx.stroke();
    c.texte('r = ' + Math.round(r), e.x + r * 0.55, e.y - s * 0.8, s, { f: '#23304d', italique: true, halo: '#ffffff' });
    // la formule se met dessous, ou à côté si un panneau ou le bord la couperait ; sinon rien
    var places = [
        [e.x, e.y + r * 1.42],
        [e.x + r * 1.35 + s * 7, e.y - s * 1.5],
        [e.x - r * 1.35 - s * 7, e.y - s * 1.5]
      ],
      m = null;
    if (e.place != null) places.unshift(places[e.place]);
    for (i = 0; i < places.length && !m; i++)
      if (!zone || !zone.coupe(places[i][0] - s * 7, places[i][1], places[i][0] + s * 7, places[i][1] + s * 3)) {
        m = places[i];
        if (e.place == null) e.place = i;
      }
    e.formule = m;
    if (!m) return;
    c.texte('D(r) = Dₘₐₓ · (1 − r / ' + Math.round(r) + ')', m[0], m[1] + s * 0.9, s * 1.1, {
      f: '#d62728',
      italique: true,
      halo: '#ffffff'
    });
    c.texte('x₀ = ' + Math.round(e.x) + ' ; y₀ = ' + Math.round(1180 - e.y), m[0], m[1] + s * 2.2, s * 0.95, {
      f: '#5a6a94',
      italique: true,
      gras: false,
      halo: '#ffffff'
    });
  };

  P.dessinerTextes = function (c) {
    var ctx = c.ctx,
      p = c.px,
      s = this.style;
    this.textes.forEach(function (q) {
      var a = Math.min(1, (q.vie - q.t) * 3),
        z = q.t < 0.14 ? 0.5 + (q.t / 0.14) * 0.75 : 1 + Math.max(0, 0.25 - (q.t - 0.14));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(q.x + q.d, q.y - q.t * 34);
      ctx.scale(z, z);
      c.texte(q.txt, 0, 0, Math.max(q.s, q.s * p * 0.95), {
        f: q.c,
        halo: s === 'anime' ? '#221c33' : s === 'cahier' ? '#fbf9ec' : '#ffffff'
      });
      ctx.restore();
    });
  };

  /* ------------------------------------------------ café */
  BZ.dessinerCafe = function (c, jeu, v, t) {
    var e = jeu.etat,
      k = e.cafe;
    if (!k.actif) return;
    var ctx = c.ctx,
      s = c.style,
      av = e.phase === 'avalanche',
      front = av ? k.vague : 1e9,
      x,
      p = [],
      x0 = v.x0 - 20,
      x1 = Math.min(v.x1 + 20, front + 60),
      pas = Math.max(8, 14 * c.px * 0.7);
    if (x1 <= x0) return;
    function haut(x) {
      var y = k.niveau + Math.sin(x * 0.021 + t * 2.1) * 5 + Math.sin(x * 0.047 - t * 3.2) * 3;
      if (av) {
        var d = front - x,
          b = d < 0 ? 0 : Math.exp(-Math.pow((d - 90) / (d < 90 ? 62 : 250), 2));
        y = Math.min(y, 1690) - b * (Math.max(0, k.niveau - 820) * 0.75 + 330);
        if (d < 28) y += (28 - d) * 26;
      }
      return y;
    }
    p.push(x0, v.y1 + 40);
    for (x = x0; x < x1; x += pas) p.push(x, haut(x));
    p.push(x1, av ? Math.min(v.y1 + 40, haut(x1) + 900) : haut(x1), x1, v.y1 + 40);
    var crete = p.slice(2, p.length - (av ? 4 : 2));
    if (s === 'anime') {
      var y0 = av ? k.niveau - 420 : k.niveau,
        g = ctx.createLinearGradient(0, y0, 0, y0 + 520);
      g.addColorStop(0, 'rgba(158,96,48,.95)');
      g.addColorStop(0.25, 'rgba(110,60,28,.95)');
      g.addColorStop(1, 'rgba(50,24,14,.97)');
      c.chemin(ctx, p);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineJoin = 'round';
      c.chemin(ctx, crete, true);
      ctx.strokeStyle = '#2d150c';
      ctx.lineWidth = 15;
      ctx.stroke();
      ctx.strokeStyle = '#f0d3a4';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.strokeStyle = '#fff3dc';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.save();
      c.chemin(ctx, p);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,214,150,.20)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (var j = 1; j < 4; j++) {
        ctx.beginPath();
        for (x = Math.floor(x0 / 160) * 160; x < x1; x += 160) {
          var yy = haut(x) + j * 44 + Math.sin(t * 1.6 + x + j) * 6,
            xx = x + (j % 2) * 80 + Math.sin(t + j) * 16;
          ctx.moveTo(xx, yy);
          ctx.quadraticCurveTo(xx + 40, yy - 12, xx + 80, yy);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#f7e0b8';
      for (x = Math.floor(x0 / 70) * 70; x < x1; x += 70) {
        ctx.beginPath();
        ctx.arc(x + Math.sin(x) * 20, haut(x) + 9 + Math.sin(x * 3) * 5, 4 + Math.abs(Math.sin(x * 7)) * 6, 0, PI2);
        ctx.fill();
      }
      ctx.restore();
    } else if (s === 'cahier') {
      c.chemin(ctx, p);
      ctx.fillStyle = 'rgba(183,110,50,.16)';
      ctx.fill();
      c.hachures(p, '#8a4a1c', 13, 2, 0.62, -0.5);
      c.hachures(p, '#8a4a1c', 21, 1.6, 0.45, 0.6);
      ctx.strokeStyle = '#6b3713';
      ctx.lineWidth = 3.6;
      c.tremble(crete, true, 2);
      ctx.stroke();
      c.tremble(crete, true, 3);
      ctx.stroke();
      if (!av)
        c.texte('café froid', Math.max(v.x0 + 160, Math.min(v.x1 - 200, 1600)), k.niveau + 46, 34, { f: '#d5660c', halo: '#fbf9ec' });
    } else {
      c.chemin(ctx, p);
      ctx.fillStyle = 'rgba(140,86,75,.12)';
      ctx.fill();
      ctx.save();
      c.chemin(ctx, p);
      ctx.clip();
      ctx.strokeStyle = 'rgba(140,86,75,.75)';
      ctx.lineWidth = c.px;
      ctx.beginPath();
      var pp = 13 * Math.max(1, c.px),
        hy = v.y1 - v.y0 + 900;
      for (x = Math.floor((x0 - hy) / pp) * pp; x < x1; x += pp) {
        ctx.moveTo(x, v.y1 + 40);
        ctx.lineTo(x + hy, v.y1 + 40 - hy);
      }
      ctx.stroke();
      ctx.restore();
      c.chemin(ctx, crete, true);
      ctx.strokeStyle = '#8c564b';
      ctx.lineWidth = 2.6 * c.px;
      ctx.stroke();
      var s2 = Math.max(18, 14 * c.px);
      c.texte(
        av ? 'café(x − ct) : soliton, c = ' + Math.round(17) + ' px/pas' : '∫∫ café dx dy,  h(t) = ' + Math.round(1180 - k.niveau),
        Math.max(v.x0 + 240 * c.px, Math.min(v.x1 - 260 * c.px, av ? front - 320 : 1600)),
        av ? k.niveau - 40 : k.niveau + s2 * 1.6,
        s2,
        { f: '#8c564b', italique: true, halo: '#ffffff' }
      );
    }
  };
})();
