/* Les trois crayons. Un même dessin (forme, cercle, trait, texte) sort en dessin animé,
   au stylo sur un cahier, ou en lignes de graphique, selon le style choisi. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var cacheRVB = {};

  function rvb(c) {
    if (cacheRVB[c]) return cacheRVB[c];
    var r = [120, 120, 120];
    if (/^#[0-9a-f]{6}$/i.test(c)) r = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    return (cacheRVB[c] = r);
  }
  function hexa(r) {
    return (
      '#' +
      r
        .map(function (v) {
          v = Math.max(0, Math.min(255, Math.round(v)));
          return (v < 16 ? '0' : '') + v.toString(16);
        })
        .join('')
    );
  }
  BZ.couleur = {
    rvb: rvb,
    ton: function (c, k) {
      // k > 0 éclaircit, k < 0 assombrit
      var r = rvb(c);
      return hexa(
        r.map(function (v) {
          return k > 0 ? v + (255 - v) * k : v * (1 + k);
        })
      );
    },
    alpha: function (c, a) {
      var r = rvb(c);
      return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')';
    }
  };

  /* Stylos du cahier : chaque couleur est ramenée au stylo le plus proche. */
  var STYLOS = [
      ['#2342b0', 225],
      ['#c9252c', 0],
      ['#17803d', 140],
      ['#d5660c', 28],
      ['#7a35ad', 280],
      ['#0f86a8', 190],
      ['#b7860b', 48],
      ['#c2347f', 325]
    ],
    cacheStylo = {};
  function stylo(c) {
    if (cacheStylo[c]) return cacheStylo[c];
    var r = rvb(c),
      max = Math.max(r[0], r[1], r[2]),
      min = Math.min(r[0], r[1], r[2]),
      d = max - min,
      h = 0,
      res = '#2b2d3a';
    if (d > 45) {
      if (max === r[0]) h = (((r[1] - r[2]) / d) * 60 + 360) % 360;
      else if (max === r[1]) h = ((r[2] - r[0]) / d) * 60 + 120;
      else h = ((r[0] - r[1]) / d) * 60 + 240;
      var bd = 999;
      STYLOS.forEach(function (s) {
        var e = Math.abs(s[1] - h);
        e = Math.min(e, 360 - e);
        if (e < bd) {
          bd = e;
          res = s[0];
        }
      });
    }
    return (cacheStylo[c] = res);
  }
  /* Couleurs lisibles sur fond blanc pour le graphique. */
  var cacheTrait = {};
  function traitGraphe(c) {
    if (cacheTrait[c]) return cacheTrait[c];
    var r = rvb(c),
      l = (r[0] * 3 + r[1] * 6 + r[2]) / 10;
    return (cacheTrait[c] =
      l > 125
        ? hexa(
            r.map(function (v) {
              return (v * 125) / l;
            })
          )
        : c);
  }
  BZ.traitGraphe = traitGraphe;

  BZ.POLICES = {
    anime: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
    cahier: '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive',
    graphe: '"Cambria Math", Cambria, "Times New Roman", serif'
  };

  function Crayon(ctx, style) {
    this.ctx = ctx;
    this.style = style;
    this.encre = '#221c33';
    this.phase = 0;
    this.n = 0;
    this.px = 1;
    this.fixe = false;
  }
  BZ.Crayon = Crayon;
  var P = Crayon.prototype;

  /* px = taille d'un point d'écran en unités du monde. phase change la tremblote. */
  P.debut = function (ctx, px, phase) {
    this.ctx = ctx;
    this.px = px || 1;
    this.phase = phase || 0;
    this.n = 0;
  };
  P.al = function () {
    // petit hasard répétable, pour le tremblement
    this.n = (this.n + 1) & 0xffffff;
    var x = Math.sin(this.n * 12.9898 + this.phase * 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  };

  function chemin(ctx, p, ouvert) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    if (!ouvert) ctx.closePath();
  }
  P.chemin = chemin;
  /* Le même tracé, à main levée. */
  P.tremble = function (p, ouvert, ampl) {
    var ctx = this.ctx,
      n = p.length / 2,
      a = ampl == null ? 0.9 : ampl,
      fin = ouvert ? n - 1 : n;
    ctx.beginPath();
    ctx.moveTo(p[0] + this.al() * a, p[1] + this.al() * a);
    for (var i = 0; i < fin; i++) {
      var j = (i + 1) % n,
        x1 = p[i * 2],
        y1 = p[i * 2 + 1],
        x2 = p[j * 2],
        y2 = p[j * 2 + 1];
      var d = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)),
        k = Math.min(24, Math.max(1, Math.round(d / 46)));
      for (var q = 1; q <= k; q++) {
        var m = (q - 0.5) / k,
          f = q / k,
          w = a * (d > 30 ? 1.6 : 0.9);
        ctx.quadraticCurveTo(
          x1 + (x2 - x1) * m + this.al() * w,
          y1 + (y2 - y1) * m + this.al() * w,
          x1 + (x2 - x1) * f + this.al() * a,
          y1 + (y2 - y1) * f + this.al() * a
        );
      }
    }
  };
  P.hachures = function (p, couleur, pas, epais, alpha, angle) {
    var ctx = this.ctx,
      x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9,
      i;
    for (i = 0; i < p.length; i += 2) {
      x0 = Math.min(x0, p[i]);
      x1 = Math.max(x1, p[i]);
      y0 = Math.min(y0, p[i + 1]);
      y1 = Math.max(y1, p[i + 1]);
    }
    ctx.save();
    chemin(ctx, p);
    ctx.clip();
    var cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      r = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 2 + 4;
    var a = angle == null ? -0.8 : angle,
      ux = Math.cos(a),
      uy = Math.sin(a);
    ctx.strokeStyle = couleur;
    ctx.globalAlpha *= alpha;
    ctx.lineWidth = epais;
    ctx.beginPath();
    for (var d = -r; d < r; d += pas) {
      var j1 = this.al() * pas * 0.3,
        j2 = this.al() * pas * 0.3;
      ctx.moveTo(cx - ux * r - uy * (d + j1), cy - uy * r + ux * (d + j1));
      ctx.lineTo(cx + ux * r - uy * (d + j2), cy + uy * r + ux * (d + j2));
    }
    ctx.stroke();
    ctx.restore();
  };

  /* o = { f: remplissage, s: contour (null = aucun), e: épaisseur } */
  P.forme = function (p, o) {
    var ctx = this.ctx,
      e = o.e == null ? 2.4 : o.e;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (this.style === 'anime') {
      chemin(ctx, p);
      if (o.f) {
        ctx.fillStyle = o.f;
        ctx.fill();
      }
      if (o.s !== null && e) {
        ctx.strokeStyle = o.s || this.encre;
        ctx.lineWidth = e;
        ctx.stroke();
      }
    } else if (this.style === 'cahier') {
      var c = stylo(o.f || o.s || this.encre);
      if (o.f) {
        chemin(ctx, p);
        ctx.fillStyle = '#fdfcf4';
        ctx.globalAlpha *= 0.86;
        ctx.fill();
        ctx.globalAlpha /= 0.86;
        if (o.h !== 0) this.hachures(p, c, o.h || 4.2, 1, 0.62);
      }
      if (o.s !== null) {
        ctx.strokeStyle = o.s ? stylo(o.s) : c;
        ctx.lineWidth = Math.max(1.1, e * 0.55);
        this.tremble(p, false, o.a);
        ctx.closePath();
        ctx.stroke();
        if (!o.simple) {
          ctx.globalAlpha *= 0.55;
          this.tremble(p, false, o.a);
          ctx.stroke();
          ctx.globalAlpha /= 0.55;
        }
      }
    } else {
      chemin(ctx, p);
      if (o.f) {
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha *= 0.8;
        ctx.fill();
        ctx.globalAlpha /= 0.8;
        ctx.fillStyle = BZ.couleur.alpha(traitGraphe(o.f), 0.16);
        ctx.fill();
      }
      if (o.s !== null) {
        ctx.strokeStyle = traitGraphe(o.f || o.s || '#23304d');
        ctx.lineWidth = 1.3 * this.px;
        ctx.stroke();
      }
    }
  };
  P.ovale = function (x, y, rx, ry, o) {
    var ctx = this.ctx;
    if (this.style === 'cahier' || (this.style === 'graphe' && 0)) {
      var p = [],
        n = rx > 40 ? 26 : 12;
      for (var i = 0; i < n; i++) p.push(x + Math.cos((i / n) * 6.2832) * rx, y + Math.sin((i / n) * 6.2832) * ry);
      this.forme(p, o);
      return;
    }
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 6.2832);
    if (this.style === 'anime') {
      if (o.f) {
        ctx.fillStyle = o.f;
        ctx.fill();
      }
      if (o.s !== null && o.e !== 0) {
        ctx.strokeStyle = o.s || this.encre;
        ctx.lineWidth = o.e == null ? 2.4 : o.e;
        ctx.stroke();
      }
    } else {
      if (o.f) {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.fillStyle = BZ.couleur.alpha(traitGraphe(o.f), 0.18);
        ctx.fill();
      }
      if (o.s !== null) {
        ctx.strokeStyle = traitGraphe(o.f || o.s || '#23304d');
        ctx.lineWidth = 1.3 * this.px;
        ctx.stroke();
      }
    }
  };
  P.cercle = function (x, y, r, o) {
    this.ovale(x, y, r, r, o);
  };
  P.rect = function (x, y, l, h, o) {
    this.forme([x, y, x + l, y, x + l, y + h, x, y + h], o);
  };
  P.trait = function (p, o) {
    var ctx = this.ctx,
      e = o.e == null ? 2.4 : o.e;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (this.style === 'cahier') {
      ctx.strokeStyle = stylo(o.s || this.encre);
      ctx.lineWidth = Math.max(1, e * 0.6);
      this.tremble(p, true, o.a);
      ctx.stroke();
      if (e > 3.4 && !o.simple) {
        this.tremble(p, true, o.a);
        ctx.stroke();
      }
    } else if (this.style === 'graphe') {
      chemin(ctx, p, true);
      ctx.strokeStyle = traitGraphe(o.s || '#23304d');
      ctx.lineWidth = Math.max(1.2, Math.min(2.6, e * 0.5)) * this.px;
      ctx.stroke();
    } else {
      chemin(ctx, p, true);
      ctx.strokeStyle = o.s || this.encre;
      ctx.lineWidth = e;
      ctx.stroke();
    }
  };
  P.texte = function (t, x, y, taille, o) {
    var ctx = this.ctx;
    o = o || {};
    ctx.font = (o.italique ? 'italic ' : '') + (o.gras === false ? '' : 'bold ') + taille + 'px ' + BZ.POLICES[this.style];
    ctx.textAlign = o.al || 'center';
    ctx.textBaseline = o.base || 'middle';
    var c = o.f || this.encre;
    if (this.style === 'cahier') c = stylo(c);
    else if (this.style === 'graphe') c = traitGraphe(c);
    if (o.halo) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = o.halo;
      ctx.lineWidth = o.lh || taille * 0.26;
      ctx.strokeText(t, x, y);
    }
    ctx.fillStyle = c;
    ctx.fillText(t, x, y);
  };
})();
