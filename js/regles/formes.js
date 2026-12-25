/* Catalogue des objets de la carte : pour chaque type, les formes solides.
   Une forme = { n: nom de la partie, p: [x,y, x,y, ...], trou: true si elle enlève de la matière }.
   Les règles remplissent ces formes, l'affichage les dessine : elles sont donc toujours d'accord. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M;

  var F = (BZ.Formes = {
    rect: function (x, y, l, h) {
      return [x, y, x + l, y, x + l, y + h, x, y + h];
    },
    ellipse: function (cx, cy, rx, ry, n) {
      var p = [];
      n = n || 36;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * M.PI * 2;
        p.push(cx + M.cos(a) * rx, cy + M.sin(a) * ry);
      }
      return p;
    },
    arrondi: function (x, y, l, h, r) {
      var p = [],
        c = [
          [x + l - r, y + r, -1],
          [x + l - r, y + h - r, 0],
          [x + r, y + h - r, 1],
          [x + r, y + r, 2]
        ];
      c.forEach(function (q) {
        for (var i = 0; i <= 6; i++) {
          var a = ((q[2] + i / 6) * M.PI) / 2;
          p.push(q[0] + M.cos(a) * r, q[1] + M.sin(a) * r);
        }
      });
      return p;
    },
    barre: function (x1, y1, x2, y2, e) {
      // barre épaisse
      var d = M.dist(x1, y1, x2, y2) || 1,
        nx = ((-(y2 - y1) / d) * e) / 2,
        ny = (((x2 - x1) / d) * e) / 2;
      return [x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny];
    }
  });

  var TYPES = {
    table: function (o) {
      return [{ n: 'plateau', p: F.arrondi(o.x, o.y, o.l, o.h, 22) }];
    },

    /* Campagne solo : l'acier ne se casse pas ; le carton et la cloison, si. */
    acier: function (o) {
      return [{ n: 'corps', p: F.rect(o.x, o.y - o.h, o.l, o.h) }];
    },
    carton: function (o) {
      return [{ n: 'corps', p: F.rect(o.x, o.y - o.h, o.l, o.h) }];
    },
    cloison: function (o) {
      return [{ n: 'corps', p: F.arrondi(o.x, o.y - o.h, o.l, o.h, 6) }];
    },

    etagere: function (o) {
      return [
        { n: 'equerre', p: [o.x + 70, o.y, o.x + 92, o.y, o.x + 92, o.y + 66, o.x + 80, o.y + 70] },
        { n: 'equerre', p: [o.x + o.l - 92, o.y, o.x + o.l - 70, o.y, o.x + o.l - 80, o.y + 70, o.x + o.l - 92, o.y + 66] },
        { n: 'planche', p: F.arrondi(o.x, o.y - o.h, o.l, o.h, 7) }
      ];
    },
    classeur: function (o) {
      return [{ n: 'corps', p: F.arrondi(o.x, o.y - o.h, o.l, o.h, 6) }];
    },
    livre: function (o) {
      return [{ n: 'corps', p: F.arrondi(o.x, o.y - o.h, o.l, o.h, 5) }];
    },

    cactus: function (o) {
      var cx = o.x + o.l / 2,
        hp = 54;
      return [
        { n: 'bras', p: F.arrondi(cx - 46, o.y - 118, 20, 40, 9) },
        { n: 'bras', p: F.arrondi(cx - 46, o.y - 92, 40, 18, 8) },
        { n: 'bras', p: F.arrondi(cx + 24, o.y - 134, 20, 46, 9) },
        { n: 'bras', p: F.arrondi(cx + 6, o.y - 106, 38, 18, 8) },
        { n: 'plante', p: F.arrondi(cx - 19, o.y - o.h, 38, o.h - hp + 10, 18) },
        { n: 'pot', p: [o.x, o.y - hp, o.x + o.l, o.y - hp, o.x + o.l - 12, o.y, o.x + 12, o.y] }
      ];
    },

    dossiers: function (o) {
      var r = [],
        y = o.y;
      o.couches.forEach(function (c, i) {
        var x = o.x + c.d,
          t = ((i % 3) - 1) * 4;
        if (i % 2)
          r.push({ n: 'feuilles', p: [x + c.l - 20, y - c.h + 12, x + c.l + 26, y - c.h + 17, x + c.l + 24, y - 8, x + c.l - 20, y - 8] });
        else r.push({ n: 'feuilles', p: [x + 20, y - c.h + 14, x - 20, y - c.h + 20, x - 22, y - 9, x + 20, y - 8] });
        r.push({
          n: 'chemise',
          i: i,
          c: c.c,
          p: [
            x,
            y - c.h + 5 + t / 2,
            x + 60,
            y - c.h + 1,
            x + 72,
            y - c.h - 7,
            x + 128,
            y - c.h - 7,
            x + 140,
            y - c.h,
            x + c.l,
            y - c.h + 3 - t / 2,
            x + c.l + 2,
            y + 1,
            x - 2,
            y + 1
          ]
        });
        y -= c.h;
      });
      return r;
    },

    postit: function (o) {
      return [{ n: 'corps', p: [o.x, o.y - o.h, o.x + o.l - 4, o.y - o.h, o.x + o.l, o.y, o.x + 3, o.y] }];
    },

    clavier: function (o) {
      var r = [],
        h1 = o.h * 0.45,
        h2 = o.h * 0.78,
        n = o.touches,
        pas = (o.l - 36) / n;
      for (var i = 0; i < n; i++) {
        var x = o.x + 18 + i * pas,
          t = (i + 0.5) / n,
          yb = o.y - h1 - (h2 - h1) * t;
        r.push({ n: 'touche', i: i, p: [x + 5, yb - 15, x + pas - 9, yb - 17, x + pas - 4, yb + 6, x, yb + 6] });
      }
      r.push({
        n: 'corps',
        p: [o.x + 4, o.y - h1, o.x + o.l - 6, o.y - h2, o.x + o.l, o.y - h2 + 10, o.x + o.l, o.y, o.x, o.y, o.x, o.y - h1 + 8]
      });
      return r;
    },

    tasse: function (o) {
      var x = o.x,
        y = o.y,
        l = o.l,
        h = o.h;
      return [
        { n: 'anse', p: F.ellipse(x + l + 6, y - h * 0.52, 78, 92) },
        { n: 'trouAnse', trou: true, p: F.ellipse(x + l + 8, y - h * 0.52, 46, 58) },
        {
          n: 'corps',
          p: [x, y - h, x + l, y - h, x + l - 8, y - 50, x + l - 24, y - 16, x + l - 52, y, x + 52, y, x + 24, y - 16, x + 8, y - 50]
        },
        { n: 'creux', trou: true, p: [x + 24, y - h - 6, x + l - 24, y - h - 6, x + l - 27, y - h + 78, x + 27, y - h + 78] }
      ];
    },

    gomme: function (o) {
      return [{ n: 'corps', p: [o.x + 8, o.y - o.h, o.x + o.l, o.y - o.h + 6, o.x + o.l - 6, o.y, o.x, o.y, o.x - 2, o.y - 14] }];
    },

    agrafeuse: function (o) {
      var x = o.x,
        y = o.y,
        l = o.l,
        h = o.h;
      return [
        { n: 'base', p: [x, y - 15, x + l, y - 20, x + l, y, x, y] },
        { n: 'charniere', p: [x + l - 62, y - 62, x + l - 6, y - 58, x + l - 4, y - 14, x + l - 58, y - 14] },
        {
          n: 'bras',
          p: [x + 4, y - 44, x + 22, y - 60, x + l - 60, y - h, x + l - 16, y - h + 4, x + l, y - h + 22, x + l - 4, y - 44, x + 10, y - 32]
        }
      ];
    },

    ecran: function (o) {
      var cx = o.x + o.l / 2,
        hd = o.h - o.pied;
      return [
        { n: 'cou', p: [cx - 42, o.y - o.pied - 10, cx + 42, o.y - o.pied - 10, cx + 58, o.y - 16, cx - 58, o.y - 16] },
        { n: 'socle', p: [cx - 128, o.y - 12, cx - 112, o.y - 26, cx + 112, o.y - 26, cx + 128, o.y - 12, cx + 128, o.y, cx - 128, o.y] },
        { n: 'dalle', p: F.arrondi(o.x, o.y - o.h, o.l, hd, 20) }
      ];
    },

    pot: function (o) {
      var x = o.x,
        y = o.y,
        l = o.l,
        h = o.h;
      return [
        { n: 'crayon', i: 0, p: [x + 16, y - h + 20, x + 4, y - h - 74, x + 9, y - h - 98, x + 22, y - h - 78, x + 36, y - h + 20] },
        { n: 'crayon', i: 1, p: [x + 46, y - h + 20, x + 44, y - h - 104, x + 55, y - h - 128, x + 66, y - h - 104, x + 66, y - h + 20] },
        { n: 'crayon', i: 2, p: [x + 76, y - h + 20, x + 92, y - h - 58, x + 108, y - h - 74, x + 112, y - h - 54, x + 98, y - h + 20] },
        { n: 'corps', p: [x, y - h, x + l, y - h, x + l - 8, y, x + 8, y] }
      ];
    },

    imprimante: function (o) {
      var x = o.x,
        y = o.y,
        l = o.l,
        h = o.h;
      return [
        { n: 'papier', p: [x + l - 176, y - h + 16, x + l - 132, y - h - 92, x + l - 18, y - h - 96, x + l - 52, y - h + 16] },
        { n: 'bac', p: [x - 74, y - 92, x + 30, y - 74, x + 30, y - 54, x - 76, y - 78] },
        { n: 'sortie', p: [x - 46, y - 112, x + 26, y - 104, x + 26, y - 78, x - 50, y - 90] },
        {
          n: 'corps',
          p: [
            x,
            y - h * 0.62,
            x + 16,
            y - h * 0.68,
            x + 46,
            y - h + 12,
            x + 66,
            y - h,
            x + l - 20,
            y - h,
            x + l,
            y - h + 22,
            x + l,
            y - 12,
            x + l - 10,
            y,
            x + 10,
            y,
            x,
            y - 12
          ]
        }
      ];
    },

    lampe: function (o) {
      var bx = o.x + o.l / 2,
        cx = bx + 26,
        cy = o.y - o.h * 0.56,
        tx = o.teteX,
        ty = o.teteY;
      return [
        { n: 'tige', p: F.barre(bx, o.y - 18, cx, cy, 20) },
        { n: 'tige', p: F.barre(cx, cy, tx, ty, 20) },
        { n: 'rotule', p: F.ellipse(cx, cy, 21, 21, 20) },
        {
          n: 'socle',
          p: [o.x, o.y, o.x + 8, o.y - 18, o.x + 32, o.y - 30, o.x + o.l - 32, o.y - 30, o.x + o.l - 8, o.y - 18, o.x + o.l, o.y]
        },
        { n: 'tete', p: [tx - 26, ty - 34, tx + 26, ty - 34, tx + 40, ty - 6, tx + 86, ty + 64, tx - 86, ty + 64, tx - 40, ty - 6] }
      ];
    }
  };

  F.types = TYPES;
  /* Toutes les formes d'une carte, dans l'ordre. */
  F.deCarte = function (carte) {
    var tout = (carte.tables || [carte.table]).map(function (q) {
      var o = { type: 'table', x: q.x, y: q.y || carte.yTable, l: q.l, h: 118, couleur: q.couleur };
      return { o: o, formes: TYPES.table(o) };
    });
    carte.objets.forEach(function (o) {
      tout.push({ o: o, formes: TYPES[o.type](o) });
    });
    return tout;
  };
})();
