/* Le décor solide : une grille de points (0 vide, 1 décor, 2 barrette plantée)
   et la liste de tout ce qui l'a modifié. Rejouer la liste redonne le même décor. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    modeles = {};

  function remplir(d, l, h, p, valeur) {
    // remplissage ligne par ligne, pair-impair
    var n = p.length,
      y0 = 1e9,
      y1 = -1e9,
      i;
    for (i = 1; i < n; i += 2) {
      if (p[i] < y0) y0 = p[i];
      if (p[i] > y1) y1 = p[i];
    }
    y0 = Math.max(0, Math.floor(y0));
    y1 = Math.min(h - 1, Math.ceil(y1));
    for (var y = y0; y <= y1; y++) {
      var c = [],
        yc = y + 0.5;
      for (i = 0; i < n; i += 2) {
        var j = (i + 2) % n,
          ya = p[i + 1],
          yb = p[j + 1];
        if ((ya <= yc && yb > yc) || (yb <= yc && ya > yc)) c.push(p[i] + ((yc - ya) / (yb - ya)) * (p[j] - p[i]));
      }
      c.sort(function (a, b) {
        return a - b;
      });
      for (i = 0; i + 1 < c.length; i += 2) {
        var xa = Math.max(0, Math.ceil(c[i] - 0.5)),
          xb = Math.min(l - 1, Math.floor(c[i + 1] - 0.5));
        for (var x = xa; x <= xb; x++) d[y * l + x] = valeur;
      }
    }
  }

  function Terrain(carte, ops) {
    this.carte = carte;
    this.l = carte.largeur;
    this.h = carte.hauteurDecor;
    if (!modeles[carte.nom]) {
      var m = new Uint8Array(this.l * this.h),
        t = this;
      BZ.Formes.deCarte(carte).forEach(function (o) {
        o.formes.forEach(function (f) {
          remplir(m, t.l, t.h, f.p, f.trou ? 0 : 1);
        });
      });
      modeles[carte.nom] = m;
      // l'acier : rien ne le creuse
      if (carte.acier) {
        var dur = (modeles[carte.nom + ' acier'] = new Uint8Array(this.l * this.h));
        BZ.Formes.deCarte(carte).forEach(function (o) {
          if (o.o.type === 'acier')
            o.formes.forEach(function (f) {
              remplir(dur, t.l, t.h, f.p, 1);
            });
        });
      }
    }
    this.dur = modeles[carte.nom + ' acier'] || null;
    this.d = new Uint8Array(modeles[carte.nom]);
    this.ops = [];
    if (ops) for (var i = 0; i < ops.length; i++) this.appliquer(ops[i]);
  }
  Terrain.prototype = {
    solide: function (x, y) {
      x = Math.floor(x);
      y = Math.floor(y);
      if (x < 0 || y < 0 || x >= this.l || y >= this.h) return 0;
      return this.d[y * this.l + x];
    },
    /* op = ['c', x, y, rayon] ou ['r', x, y, angle en degrés, longueur, épaisseur] */
    appliquer: function (op) {
      if (op[0] === 'c') this._trou(op[1], op[2], op[3]);
      else if (op[0] === 'e') {
        for (var i = 3; i < op.length; i += 3) this.d.fill(0, op[i] * this.l + op[i + 1], op[i] * this.l + op[i + 2] + 1);
      } else remplir(this.d, this.l, this.h, this.formeBarrette(op), 2);
      this.ops.push(op);
    },
    _trou: function (cx, cy, r) {
      var d = this.d,
        l = this.l;
      for (var y = Math.max(0, cy - r); y <= Math.min(this.h - 1, cy + r); y++) {
        var dx = Math.floor(Math.sqrt(r * r - (y - cy) * (y - cy)));
        var a = Math.max(0, cx - dx),
          b = Math.min(l - 1, cx + dx);
        if (b < a) continue;
        if (!this.dur) d.fill(0, y * l + a, y * l + b + 1);
        else for (var i = y * l + a; i <= y * l + b; i++) if (!this.dur[i]) d[i] = 0;
      }
    },
    /* Les miettes laissées en l'air ou au sol autour d'un trou : ['e', x, y, puis ligne, début, fin…], ou null.
       Sans elles, personne ne reste accroché à un éclat de quelques points. */
    miettes: function (cx, cy, r) {
      var x0 = Math.max(0, cx - r - 34),
        x1 = Math.min(this.l - 1, cx + r + 34),
        y0 = Math.max(0, cy - r - 34),
        y1 = Math.min(this.h - 1, cy + r + 34);
      var w = x1 - x0 + 1,
        h = y1 - y0 + 1;
      if (w < 3 || h < 3) return null;
      var vu = new Uint8Array(w * h),
        op = ['e', cx, cy],
        l = this.l,
        d = this.d;
      for (var y = 0; y < h; y++)
        for (var x = 0; x < w; x++) {
          if (vu[y * w + x] || !d[(y + y0) * l + x + x0]) continue;
          var pile = [y * w + x],
            bout = false,
            n = 0;
          vu[pile[0]] = 1;
          while (n < pile.length) {
            var c = pile[n++],
              px = c % w,
              py = (c - px) / w;
            if (!px || !py || px === w - 1 || py === h - 1 || d[(py + y0) * l + px + x0] === 2 || (this.dur && this.dur[(py + y0) * l + px + x0])) bout = true; // relié au reste, ou barrette plantée : on garde
            if (px && !vu[c - 1] && d[(py + y0) * l + px - 1 + x0]) {
              vu[c - 1] = 1;
              pile.push(c - 1);
            }
            if (px < w - 1 && !vu[c + 1] && d[(py + y0) * l + px + 1 + x0]) {
              vu[c + 1] = 1;
              pile.push(c + 1);
            }
            if (py && !vu[c - w] && d[(py - 1 + y0) * l + px + x0]) {
              vu[c - w] = 1;
              pile.push(c - w);
            }
            if (py < h - 1 && !vu[c + w] && d[(py + 1 + y0) * l + px + x0]) {
              vu[c + w] = 1;
              pile.push(c + w);
            }
          }
          if (bout || n > 900) continue;
          pile.sort(function (a, b) {
            return a - b;
          });
          for (var i = 0; i < n; ) {
            var k = i;
            while (k + 1 < n && pile[k + 1] === pile[k] + 1 && pile[k + 1] % w) k++;
            op.push(Math.floor(pile[i] / w) + y0, (pile[i] % w) + x0, (pile[k] % w) + x0);
            i = k + 1;
          }
        }
      return op.length > 3 ? op : null;
    },
    formeBarrette: function (op) {
      var a = (op[3] * M.PI) / 180,
        c = (M.cos(a) * op[4]) / 2,
        s = (M.sin(a) * op[4]) / 2;
      return BZ.Formes.barre(op[1] - c, op[2] - s, op[1] + c, op[2] + s, op[5]);
    },
    /* Premier point solide sur un segment, ou null. */
    rayon: function (x1, y1, x2, y2, pas) {
      var d = M.dist(x1, y1, x2, y2),
        n = Math.max(1, Math.ceil(d / (pas || 2)));
      for (var i = 0; i <= n; i++) {
        var x = x1 + ((x2 - x1) * i) / n,
          y = y1 + ((y2 - y1) * i) / n;
        if (this.solide(x, y)) return { x: x, y: y, d: (d * i) / n };
      }
      return null;
    }
  };
  BZ.Terrain = Terrain;

  /* Personne ne démarre enfermé (dans l'anse de la tasse par exemple) : il faut une issue d'un côté ou vers le haut. */
  function degage(t, x, y) {
    return !t.rayon(x, y, x, y - 340, 4) || !t.rayon(x, y, x - 170, y, 4) || !t.rayon(x, y, x + 170, y, 4);
  }

  /* Tous les endroits où un bonhomme tient debout, avec un sol à peu près plat. */
  BZ.placesLibres = function (jeu, pasX) {
    var t = jeu.terrain,
      r = [];
    for (var x = 170; x < t.l - 170; x += pasX) {
      for (var y = 90; y < t.h - 2; y++) {
        if (t.solide(x, y) || !t.solide(x, y + 1)) continue;
        if (
          jeu.libre(x, y) &&
          t.rayon(x - 14, y - 6, x - 14, y + 16, 2) &&
          t.rayon(x + 14, y - 6, x + 14, y + 16, 2) &&
          degage(t, x, y - 30)
        )
          r.push([x, y]);
      }
    }
    return r;
  };
})();
