/* Les petits dessins : armes, projectiles, caisses. Tous passent par le crayon du style choisi.
   Chaque arme est dessinée à l'origine, pointée vers la droite, pour une longueur d'environ 40. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});

  var D = (BZ.dessins = {
    /* ---- armes tenues ---- */
    bazooka: function (c) {
      c.forme([-24, -7, -16, -5, -16, 5, -24, 8], { f: '#59617a', e: 2.2 });
      c.rect(-17, -5.5, 44, 11, { f: '#4f9d69', e: 2.4 });
      c.rect(-6, -5.5, 5, 11, { f: '#ffcf4a', s: null, h: 3 });
      c.forme([25, -7.5, 32, -9, 32, 9, 25, 7.5], { f: '#356f4a', e: 2.2 });
      c.forme([2, 5, 9, 5, 7, 14, 2, 14], { f: '#59617a', e: 2 });
      c.trait([6, -6, 6, -11, 12, -11], { e: 2.4 });
    },
    roquette: function (c, o) {
      c.forme([-15, -8, -7, -4, -7, 4, -15, 8, -12, 0], { f: '#ff6b57', e: 1.8 });
      c.rect(-9, -4.5, 17, 9, { f: '#f4f6fb', e: 2 });
      c.forme([8, -4.5, 17, 0, 8, 4.5], { f: '#e2413b', e: 2 });
      c.rect(-3, -4.5, 3.5, 9, { f: '#ffcf4a', s: null, h: 3 });
    },
    patate: function (c, o) {
      // une pomme de terre toute fumante
      c.forme([-13, -1, -10, -8, -2, -10, 6, -9, 13, -4, 14, 3, 9, 9, 1, 9, -6, 10, -12, 6], { f: '#c98a45', e: 2.4 });
      c.ovale(-4, -4, 3.6, 2, { f: '#e2ab66', e: 0, s: null, h: 0, simple: 1 });
      [
        [4, -3],
        [-6, 3],
        [8, 3],
        [1, 4]
      ].forEach(function (q) {
        c.cercle(q[0], q[1], 1.2, { f: '#7a4c1f', e: 0, s: null, simple: 1, h: 0 });
      });
      if (!o || !o.vol)
        [-6, 1, 8].forEach(function (x) {
          c.trait([x, -13, x + 2.5, -16, x - 1.5, -19, x + 1, -23], { s: '#ff6b57', e: 2 });
        });
    },
    pistolet: function (c) {
      // un petit pistolet, pour tirer des mots de passe
      c.forme([-3, 0, 5, 0, 3, 13, -5, 13], { f: '#8a5a3c', e: 2 });
      c.trait([5, 5, 10, 5, 10, 0], { e: 1.8 });
      c.forme([-6, -7, 20, -7, 20, 1, -6, 1], { f: '#8b93a8', e: 2.2 });
      c.rect(16, -9.5, 2.5, 3, { f: '#2b3048', e: 1, h: 0 });
    },
    motdepasse: function (c) {
      // la fenêtre qui surgit : cadenas et petits points
      c.rect(-17, -12, 36, 25, { f: '#f7f9ff', e: 2.4 });
      c.rect(-17, -12, 36, 7, { f: '#e2413b', e: 1.8, h: 0 });
      c.cercle(14.5, -8.5, 1.7, { f: '#ffffff', e: 0, s: null, simple: 1, h: 0 });
      c.rect(-13, -1, 28, 9, { f: '#ffffff', e: 1.4, h: 0 });
      for (var i = 0; i < 4; i++) c.cercle(-9 + i * 5, 3.5, 1.5, { f: '#2b3048', e: 0, s: null, simple: 1, h: 0 });
      c.rect(10.5, 1.4, 1.5, 5, { f: '#e2413b', s: null, h: 0 });
    },
    batterie: function (c, o) {
      var g = 1 + ((o && o.gonfle) || 0) * 0.35,
        r = (o && o.rouge) || 0;
      c.rect(-4.5, -15 * g, 9, 5, { f: '#8b93a8', e: 1.8 });
      c.forme([-8, -11 * g, 8, -11 * g, 12 * g, -3, 11 * g, 7, 7, 10, -7, 10, -11 * g, 7, -12 * g, -3], {
        f: r > 0.5 ? '#ff4b3e' : '#ffb62e',
        e: 2.4
      });
      c.forme([2, -9, -4, 0, 0, 0, -2, 7, 5, -2, 1, -2], { f: '#2b3048', e: 0.8, h: 0, simple: 1 });
    },
    imprimante: function (c) {
      c.forme([-9, -9, -6, -17, 8, -17, 9, -9], { f: '#fffdf6', e: 1.8 });
      c.forme([-15, -8, 15, -8, 16, 9, -16, 9], { f: '#dfe4ee', e: 2.3 });
      c.rect(-9, 2, 18, 4, { f: '#2b3048', e: 1.4, h: 0 });
      c.forme([-8, 5, 8, 5, 10, 14, -10, 14], { f: '#fffdf6', e: 1.7 });
      c.cercle(11, -3, 1.9, { f: '#ff4b3e', e: 1, simple: 1 });
    },
    telecommande: function (c, o) {
      // un seul gros bouton rouge, qui s'enfonce au tir
      var bas = (o && o.presse) || 0;
      c.trait([-9, -7, -14, -19], { e: 2 });
      c.cercle(-14, -20, 2.2, { f: '#ffcf4a', e: 1.4, simple: 1, h: 0 });
      c.rect(-13, -7, 27, 15, { f: '#59617a', e: 2.4 });
      c.rect(-6, -10, 14, 4, { f: '#2b3048', e: 1.6, h: 0 });
      c.ovale(1, -11.5 + bas * 3.5, 6.6, 4.6 - bas * 1.8, { f: '#ff2f25', e: 2.1 });
      c.cercle(9.5, 1.5, 1.8, { f: bas > 0.2 ? '#7dff8a' : '#2f8f4f', e: 1, simple: 1, h: 0 });
    },
    drone: function (c, o) {
      // un drone de livraison à quatre hélices, avec sa poignée
      var a = ((o && o.t) || 0) * 40;
      c.trait([-24, -6, 24, -6], { e: 3 });
      [-24, -11, 11, 24].forEach(function (x, i) {
        var l = 10 * Math.abs(Math.cos(a + i)) + 2;
        c.trait([x, -6, x, -11], { e: 2.2 });
        c.trait([x - l, -12, x + l, -12], { s: '#8b93a8', e: 2.6 });
      });
      c.rect(-10, -9, 20, 10, { f: '#f4f6fb', e: 2.2 });
      c.rect(-10, -4, 20, 3, { f: '#ff8a24', s: null, h: 0 });
      c.cercle(6, 1.5, 2.4, { f: '#2f9bff', e: 1.3, simple: 1, h: 0 });
      c.trait([-7, 1, -8, 8, 8, 8, 7, 1], { e: 2.2 });
    },
    tampon: function (c) {
      c.ovale(-8, 0, 7, 6.4, { f: '#d8843f', e: 2.2 });
      c.rect(-4, -3.4, 15, 6.8, { f: '#c06f2f', e: 2.2 });
      c.rect(10, -11, 8, 22, { f: '#59617a', e: 2.3 });
      c.rect(18, -11, 4.4, 22, { f: '#e2413b', e: 1.8 });
    },
    cle: function (c, o) {
      c.rect(9, -4, 10, 8, { f: '#c9d0df', e: 2 });
      c.rect(-12, -6.5, 21, 13, { f: '#8b5cf6', e: 2.4 });
      c.cercle(-6, 0, 2.7, { f: o && o.allume ? '#ff3030' : '#55306b', e: 1.2, simple: 1, h: o && o.allume ? 2 : 0 });
      c.trait([-1, 0, 5, 0], { s: '#ffffff', e: 1.8 });
    },
    ciseaux: function (c) {
      c.trait([-6, 5, 22, -6], { e: 5 });
      c.trait([-6, -5, 22, 6], { e: 5 });
      c.trait([-6, 5, 22, -6], { s: '#dfe5f2', e: 2.4 });
      c.trait([-6, -5, 22, 6], { s: '#dfe5f2', e: 2.4 });
      c.cercle(-11, 7, 5.2, { s: '#ff6b57', e: 3.6 });
      c.cercle(-11, -7, 5.2, { s: '#ff6b57', e: 3.6 });
      c.cercle(6, 0, 1.7, { f: '#2b3048', e: 0.8, simple: 1, h: 0 });
    },
    disque: function (c) {
      c.cercle(0, 0, 12.5, { f: '#d5e4ff', e: 2.2 });
      if (c.style === 'anime') {
        var x = c.ctx;
        ['#ff9ecb', '#ffe88a', '#9bf0c0', '#9ec7ff'].forEach(function (k, i) {
          x.fillStyle = k;
          x.globalAlpha *= 0.75;
          x.beginPath();
          x.moveTo(0, 0);
          x.arc(0, 0, 11, -1.1 + i * 0.28, -0.82 + i * 0.28);
          x.closePath();
          x.fill();
          x.beginPath();
          x.moveTo(0, 0);
          x.arc(0, 0, 11, 2.04 + i * 0.28, 2.32 + i * 0.28);
          x.closePath();
          x.fill();
          x.globalAlpha /= 0.75;
        });
      } else c.trait([4, -9, 8, -4], { s: '#5b8dff', e: 1.4 });
      c.cercle(0, 0, 3.8, { f: '#ffffff', e: 1.8, h: 0 });
    },
    barrette: function (c, l, e) {
      var L = typeof l === 'number' ? l : 34,
        h = typeof e === 'number' ? e : 9,
        x = -L / 2,
        y = -h / 2,
        n = 4,
        w = (L - 8) / n;
      c.rect(x, y, L, h, { f: '#2f9e62', e: 2, h: 3 });
      for (var i = 0; i < n; i++) c.rect(x + 4 + i * w, y + 1.6, w - 2.4, h - 5, { f: '#2b3048', e: 0.8, simple: 1, h: 2 });
      c.trait([x + 3, y + h - 1.4, x + L - 3, y + h - 1.4], { s: '#ffcf4a', e: 1.8 });
    },
    etudiant: function (c, o) {
      // tenu à la main : un tout petit, sac au dos
      c.ctx.save();
      c.ctx.scale(0.62, 0.62);
      D.marcheur(c, { t: 0, dir: 1, y: 24 });
      c.ctx.restore();
    },

    /* ---- l'étudiant qui marche, pieds en (0, y) ---- */
    marcheur: function (c, o) {
      var t = o.t || 0,
        y = o.y || 0,
        a = Math.sin(t * 0.32) * 7,
        u = o.urgence || 0;
      c.trait([-1, y - 15, a, y - 7, a * 1.1, y], { s: '#3a4160', e: 4 });
      c.trait([1, y - 15, -a, y - 7, -a * 1.1, y], { s: '#3a4160', e: 4 });
      c.rect(-13, y - 31, 9, 15, { f: '#ff8a2b', e: 2 });
      c.forme([-6, y - 31, 6, y - 31, 7, y - 14, -7, y - 14], { f: '#7cc46a', e: 2.1 });
      c.trait([4, y - 27, 12, y - 22 + Math.sin(t * 0.3) * 2, 16, y - 30], { s: '#f0b48a', e: 3.4 });
      c.rect(13, y - 38, 8, 10, { f: '#fffdf6', e: 1.5 });
      c.cercle(1, y - 40, 9.5, { f: u > 0.6 && Math.floor(t / 5) % 2 ? '#ff6b57' : '#f6c59d', e: 2.2, h: 0 });
      c.forme([-9, y - 42, -7, y - 50, 2, y - 53, 10, y - 48, 9, y - 44, 0, y - 47], { f: '#6b4423', e: 1.8 });
      c.cercle(4.5, y - 40, 3, { f: '#ffffff', e: 1.5, h: 0, simple: 1 });
      c.cercle(-2.6, y - 40, 3, { f: '#ffffff', e: 1.5, h: 0, simple: 1 });
      c.ovale(3, y - 34, 2.6, 1.6, { f: '#5b2333', e: 1, h: 0, simple: 1 });
    },

    /* ---- caisses ---- */
    caisse: function (c, o) {
      var soin = !o.arme;
      if (o.parachute) {
        c.trait([-22, -58, -10, -27], { e: 1.5 });
        c.trait([22, -58, 10, -27], { e: 1.5 });
        c.trait([0, -62, 0, -27], { e: 1.5 });
        c.forme([-28, -58, -25, -72, -14, -82, 0, -86, 14, -82, 25, -72, 28, -58, 14, -61, 0, -57, -14, -61], {
          f: soin ? '#ffffff' : '#ff8a2b',
          e: 2.4
        });
        c.forme([-14, -61, -9, -81, 0, -86, 9, -81, 14, -61, 0, -57], { f: soin ? '#ff6b7f' : '#ffd35c', e: 1.6 });
      }
      if (soin) {
        c.rect(-14, -24, 28, 24, { f: '#ffffff', e: 2.6 });
        c.trait([-5, -24, -5, -29, 5, -29, 5, -24], { e: 2.4 });
        c.forme([-3, -20, 3, -20, 3, -15, 8, -15, 8, -9, 3, -9, 3, -4, -3, -4, -3, -9, -8, -9, -8, -15, -3, -15], { f: '#e2413b', e: 1.4 });
      } else {
        c.rect(-14, -26, 28, 26, { f: '#d9a066', e: 2.6 });
        c.rect(-4, -26, 8, 26, { f: '#f2d3a5', s: null, h: 6 });
        c.texte('?', 0, -12, 20, { f: '#7a4623' });
      }
    },
    parachute: function (c, couleur) {
      // au-dessus d'un bonhomme, mains en (0, -48)
      c.trait([-40, -104, -4, -50], { e: 1.6 });
      c.trait([40, -104, 4, -50], { e: 1.6 });
      c.trait([-14, -108, 0, -50, 14, -108], { e: 1.4 });
      c.forme([-46, -102, -40, -122, -22, -136, 0, -141, 22, -136, 40, -122, 46, -102, 24, -108, 0, -103, -24, -108], {
        f: couleur,
        e: 2.8
      });
      c.forme([-24, -108, -14, -134, 0, -141, 14, -134, 24, -108, 0, -103], { f: '#ffffff', e: 2 });
    },
    prise: function (c) {
      // bout du câble réseau
      c.rect(-5, -4, 12, 8, { f: '#dfe9ff', e: 1.8 });
      c.trait([1, -4, 1, -7, 6, -7], { e: 1.6 });
      for (var i = 0; i < 3; i++) c.trait([3 + i * 0.1, -2 + i * 2, 6, -2 + i * 2], { s: '#d8a21c', e: 1 });
    }
  });

  /* Taille de l'arme en main, par dessin. */
  D.TAILLES = {
    bazooka: 0.95,
    patate: 1,
    motdepasse: 0.95,
    pistolet: 0.9,
    telecommande: 0.85,
    batterie: 1,
    imprimante: 0.9,
    tampon: 1,
    cle: 1,
    ciseaux: 0.9,
    disque: 0.95,
    barrette: 1,
    etudiant: 1
  };

  /* Icône d'une arme pour les boutons. */
  BZ.icone = function (toile, dessin, style, fond) {
    var ctx = toile.getContext('2d'),
      c = new BZ.Crayon(ctx, style),
      l = toile.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, l, l);
    var k = l / 58;
    ctx.setTransform(k, 0, 0, k, l / 2, l / 2);
    c.debut(ctx, 1 / k, 5);
    var f = D[dessin];
    if (!f) f = D.patate;
    var deca = {
      bazooka: [-3, -1, -0.5],
      motdepasse: [-1, 0, -0.08],
      ciseaux: [-4, 0, -0.6],
      tampon: [-3, -4, 1.57],
      cle: [-3, 0, -0.5],
      etudiant: [0, 6, 0],
      batterie: [0, 2, 0],
      barrette: [0, 0, -0.5],
      patate: [0, 4, -0.1],
      classemobile: [-3, 5, 0],
      prise: [0, 0, 0]
    }[dessin] || [0, 0, 0];
    ctx.rotate(deca[2]);
    ctx.translate(deca[0], deca[1]);
    var z =
      {
        batterie: 1.5,
        patate: 1.45,
        classemobile: 0.84,
        motdepasse: 1.2,
        imprimante: 1.35,
        disque: 1.5,
        cle: 1.4,
        barrette: 1.25,
        etudiant: 1.5,
        tampon: 1.35,
        ciseaux: 1.3
      }[dessin] || 1;
    if (dessin === 'cable') {
      c.trait([-22, 16, -8, 20, -10, 2, 4, 4, 8, -10], { s: '#221c33', e: 7 });
      c.trait([-22, 16, -8, 20, -10, 2, 4, 4, 8, -10], { s: '#2f9bff', e: 3.6 });
      ctx.translate(11, -15);
      ctx.rotate(-1.1);
      ctx.scale(1.9, 1.9);
      D.prise(c);
      return;
    }
    ctx.scale(z, z);
    if (dessin === 'drone') ctx.translate(0, 3);
    f(c);
  };
})();
