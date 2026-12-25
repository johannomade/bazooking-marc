/* Hasard à graine et mathématiques stables : même départ, même partie, sur tous les navigateurs. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var PI = 3.141592653589793,
    DEUXPI = PI * 2;

  function sin(x) {
    x -= Math.round(x / DEUXPI) * DEUXPI;
    if (x > PI / 2) x = PI - x;
    else if (x < -PI / 2) x = -PI - x;
    var y = x * x;
    return x * (1 - (y / 6) * (1 - (y / 20) * (1 - (y / 42) * (1 - (y / 72) * (1 - (y / 110) * (1 - y / 156))))));
  }
  function cos(x) {
    return sin(x + PI / 2);
  }
  function atanPetit(a) {
    // 0 <= a <= 1
    var base = 0;
    if (a > 0.41421356) {
      a = (a - 1) / (a + 1);
      base = PI / 4;
    }
    var y = a * a,
      s = 0;
    for (var k = 21; k >= 1; k -= 2) s = 1 / k - y * s;
    return base + a * s;
  }
  function atan2(y, x) {
    if (x === 0 && y === 0) return 0;
    var ax = Math.abs(x),
      ay = Math.abs(y);
    var r = ax >= ay ? atanPetit(ay / ax) : PI / 2 - atanPetit(ax / ay);
    if (x < 0) r = PI - r;
    return y < 0 ? -r : r;
  }

  BZ.M = {
    PI: PI,
    sin: sin,
    cos: cos,
    atan2: atan2,
    dist: function (x1, y1, x2, y2) {
      var a = x2 - x1,
        b = y2 - y1;
      return Math.sqrt(a * a + b * b);
    },
    borne: function (v, a, b) {
      return v < a ? a : v > b ? b : v;
    }
  };

  /* Un tirage. « porteur.rng » est un entier qui avance : il se sauvegarde avec la partie. */
  BZ.tirage = function (porteur) {
    porteur.rng = (porteur.rng + 0x6d2b79f5) | 0;
    var t = porteur.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  BZ.melanger = function (porteur, liste) {
    var l = liste.slice();
    for (var i = l.length - 1; i > 0; i--) {
      var j = Math.floor(BZ.tirage(porteur) * (i + 1)),
        t = l[i];
      l[i] = l[j];
      l[j] = t;
    }
    return l;
  };
  BZ.empreinte = function (texte) {
    var h = 2166136261;
    for (var i = 0; i < texte.length; i++) {
      h ^= texte.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  };
})();
