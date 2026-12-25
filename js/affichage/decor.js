/* Peint le décor solide dans une grande image, puis y découpe les trous.
   Les formes viennent de js/regles/formes.js : le dessin colle toujours aux règles. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var K = BZ.couleur,
    ECH = 1.25;

  var COULEURS = {
    etagere: { planche: '#b9743c', equerre: '#6b7285' },
    cactus: { plante: '#57ad5b', bras: '#4b9c50', pot: '#e07a4a' },
    dossiers: { feuilles: '#fffaf0' },
    clavier: { corps: '#4a5170', touche: '#eef1f8' },
    tasse: { corps: '#f6f3ec', anse: '#e9e4d8' },
    gomme: { corps: '#f58fa8' },
    agrafeuse: { base: '#6b7285', charniere: '#8b93a8', bras: '#e2413b' },
    ecran: { cou: '#7e869c', socle: '#8d95ab', dalle: '#2b3048' },
    pot: { corps: '#3f7fc4' },
    imprimante: { papier: '#fffdf6', bac: '#aab2c5', sortie: '#fffdf6', corps: '#dfe4ee' },
    lampe: { tige: '#d8a21c', rotule: '#7c8398', socle: '#d8a21c', tete: '#f2b926' },
    acier: { corps: '#8d9ab5' }
  };
  var CRAYONS = ['#ffb62e', '#ff5d5d', '#3fbf7f'];
  var TITRES = ['Factures', 'Brouillon', 'Final', 'Final (2)', 'Final OK', 'VRAI final', 'À classer', 'Urgent ?', 'Avant-hier', 'Vide'];

  function couleurDe(o, f) {
    if (f.c) return f.c;
    if (f.n === 'crayon') return CRAYONS[f.i % 3];
    var t = COULEURS[o.type];
    return (t && t[f.n]) || o.couleur || (o.type === 'table' ? '#c98548' : '#c9a27a');
  }

  /* Petits détails par objet. c = crayon. Tout reste à l'intérieur des formes. */
  var DETAILS = {
    table: function (c, o, fs) {
      var x0 = o.x || 150,
        l = o.l || 2900,
        y = o.y || 1180,
        bois = couleurDe(o, { n: 'plateau' }),
        fil = o.couleur ? K.ton(bois, -0.28) : '#a4672f',
        i,
        r = 7;
      function al() {
        r = (r * 16807) % 2147483647;
        return r / 2147483647;
      }
      if (c.style === 'anime') {
        c.rect(x0, y, l, 13, { f: o.couleur ? K.ton(bois, 0.32) : '#e6aa68', s: null });
        c.rect(x0, y + 86, l, 40, { f: o.couleur ? K.ton(bois, -0.25) : '#9d602f', s: null });
      }
      for (i = 0; i < 60; i++) {
        var x = x0 + 20 + al() * (l - 300),
          yy = y + 22 + al() * 84,
          w = 70 + al() * 220;
        c.trait([x, yy, x + w * 0.4, yy + al() * 5 - 2, x + w, yy + 1], { s: fil, e: 2.4 });
      }
      for (i = 0; i < 9; i++) c.ovale(x0 + 160 + i * 320 + al() * 90, y + 46 + al() * 24, 15, 7, { s: fil, e: 2.4 });
    },
    /* L'acier de la campagne : rivets et bandes, on voit tout de suite que ça ne cassera pas. */
    acier: function (c, o) {
      var x = o.x,
        y = o.y - o.h,
        m = Math.min(o.l, o.h),
        i,
        n;
      if (m >= 30) {
        n = Math.max(1, Math.round((o.l > o.h ? o.l : o.h) / 62));
        for (i = 0; i <= n; i++) {
          var f = i / n;
          if (o.l > o.h) {
            c.cercle(x + 11 + (o.l - 22) * f, y + 8, 3.2, { f: '#dfe6f4', e: 1.6, h: 0 });
            c.cercle(x + 11 + (o.l - 22) * f, y + o.h - 8, 3.2, { f: '#dfe6f4', e: 1.6, h: 0 });
          } else {
            c.cercle(x + 8, y + 11 + (o.h - 22) * f, 3.2, { f: '#dfe6f4', e: 1.6, h: 0 });
            c.cercle(x + o.l - 8, y + 11 + (o.h - 22) * f, 3.2, { f: '#dfe6f4', e: 1.6, h: 0 });
          }
        }
      } else
        for (i = 14; i < Math.max(o.l, o.h); i += 26) {
          if (o.l > o.h) c.trait([x + i, y + 2, x + i - 8, y + o.h - 2], { s: '#5d6884', e: 3 });
          else c.trait([x + 2, y + i, x + o.l - 2, y + i - 8], { s: '#5d6884', e: 3 });
        }
      if (o.texte) {
        var debout = o.l < 120 && o.h > o.l,
          T = Math.min(24, (debout ? o.l : o.h) * 0.62),
          w = o.texte.length * T * 0.72 + 22,
          cx = x + o.l / 2,
          cy = o.h > 120 ? y + 62 : y + o.h / 2;
        c.rect(cx - w / 2, cy - T * 0.72, w, T * 1.44, { f: '#ffd23f', e: 2.4, h: 0 });
        c.texte(o.texte, cx, cy + 1, T, { f: '#221c33' });
      }
    },
    carton: function (c, o) {
      var y = o.y - o.h,
        cx = o.x + o.l / 2;
      c.rect(cx - 13, y, 26, o.h, { f: '#ecd3a4', e: 1.6, h: 0 });
      if (o.texte) {
        var w = Math.min(o.l - 14, o.texte.length * 10 + 18);
        c.rect(cx - w / 2, y + o.h * 0.38, w, 26, { f: '#fffdf4', e: 2, h: 0 });
        c.texte(o.texte, cx, y + o.h * 0.38 + 14, 15, { f: '#c9252c' });
      }
    },
    cloison: function (c, o) {
      for (var i = 24; i < o.l; i += 30) c.trait([o.x + i, o.y - o.h + 4, o.x + i - 14, o.y - 4], { s: '#c98a1f', e: 3 });
    },
    etagere: function (c, o) {
      for (var i = 0; i < 7; i++) c.trait([o.x + 20 + i * 86, o.y - 12, o.x + 80 + i * 86, o.y - 10], { s: '#8f5527', e: 2 });
    },
    classeur: function (c, o) {
      var cx = o.x + o.l / 2,
        y = o.y - o.h;
      c.rect(o.x + 8, y + 16, o.l - 16, o.h * 0.56, { f: '#fffdf4', e: 2, h: 0 });
      c.ctx.save();
      c.ctx.translate(cx, y + 16 + o.h * 0.28);
      c.ctx.rotate(-Math.PI / 2);
      c.texte(o.texte, 0, 0, o.texte.length > 10 ? 10.5 : 13, { f: '#2b2d3a' });
      c.ctx.restore();
      c.cercle(cx, o.y - 28, 9, { f: '#2b3048', e: 2.5 });
    },
    livre: function (c, o) {
      c.trait([o.x + 9, o.y - o.h, o.x + 9, o.y], { s: '#ffffff', e: 2.5 });
      c.texte(o.texte, o.x + o.l / 2 + 4, o.y - o.h / 2, 11, { f: '#ffffff' });
    },
    cactus: function (c, o) {
      var cx = o.x + o.l / 2;
      for (var i = 0; i < 8; i++) {
        var y = o.y - o.h + 18 + i * 10;
        c.trait([cx - 8, y, cx - 4, y + 5], { s: '#e9ffd9', e: 1.8 });
        c.trait([cx + 8, y + 4, cx + 4, y + 9], { s: '#e9ffd9', e: 1.8 });
      }
      c.rect(o.x + 1, o.y - 54, o.l - 2, 13, { f: '#f39464', e: 2 });
      c.texte('Kiki', cx, o.y - 21, 14, { f: '#fff3e2' });
    },
    dossiers: function (c, o, fs) {
      fs.forEach(function (f) {
        var p = f.p,
          i;
        if (f.n === 'feuilles') {
          for (i = 1; i < 4; i++) c.trait([p[0], p[1] + i * 7, p[2], p[3] + i * 6], { s: '#c9c2ad', e: 1.6 });
          return;
        }
        c.rect(p[0] + 72, p[1] + 10, 104, 19, { f: '#fffdf4', e: 1.8, h: 0 });
        c.texte(TITRES[f.i % TITRES.length], p[0] + 124, p[1] + 20, 13, { f: '#2b2d3a' });
        c.trait([p[0] + 6, p[1] + 4, p[0] + 60, p[1]], { s: '#ffffff', e: 2 });
      });
    },
    postit: function (c, o) {
      for (var i = 1; i < o.h / 9; i++)
        c.trait([o.x + 2, o.y - i * 9, o.x + o.l - 2, o.y - i * 9 - 1], { s: K.ton(o.couleur, -0.18), e: 1.5 });
      if (o.h > 60) {
        c.rect(o.x + 14, o.y - 68, 86, 40, { f: K.ton(o.couleur, 0.35), e: 1.8, h: 0 });
        c.texte('Penser', o.x + 57, o.y - 56, 14);
        c.texte('à penser', o.x + 57, o.y - 40, 14);
      }
    },
    clavier: function (c, o, fs) {
      var mot = 'BAZOOKING';
      fs.forEach(function (f) {
        if (f.n !== 'touche') return;
        c.texte(mot[f.i % 9], (f.p[0] + f.p[2]) / 2, f.p[1] + 9, 15, { f: '#3a4160' });
      });
      c.trait([o.x + 20, o.y - 12, o.x + o.l - 22, o.y - 12], { s: '#6a7296', e: 3 });
      c.cercle(o.x + o.l - 26, o.y - 30, 4, { f: '#7dff8a', e: 1.5 });
    },
    tasse: function (c, o) {
      var cx = o.x + o.l / 2,
        y = o.y - o.h;
      c.trait([o.x + 6, y + 14, o.x + o.l - 6, y + 14], { s: '#c9c2b2', e: 3 });
      c.forme([o.x + 40, y + 2, o.x + 62, y + 2, o.x + 60, y + 60, o.x + 55, y + 96, o.x + 50, y + 62], { f: '#7a4623', e: 2 });
      c.ovale(cx, y + 190, 96, 84, { f: '#ff6b57', e: 4 });
      c.texte('N° 1', cx, y + 158, 46, { f: '#ffffff' });
      c.texte('des réunions', cx, y + 200, 24, { f: '#ffffff' });
      c.texte('(par défaut)', cx, y + 228, 16, { f: '#ffffff', gras: false });
    },
    gomme: function (c, o) {
      c.forme([o.x + 40, o.y - o.h, o.x + o.l, o.y - o.h + 5, o.x + o.l - 5, o.y, o.x + 34, o.y], { f: '#5b8dff', e: 2.2 });
      c.texte('OUPS', o.x + 66, o.y - 21, 15, { f: '#ffffff' });
    },
    agrafeuse: function (c, o) {
      c.trait([o.x + 30, o.y - 50, o.x + o.l - 70, o.y - 74], { s: '#ff9d92', e: 5 });
      c.texte('CLAC', o.x + o.l - 70, o.y - 58, 17, { f: '#ffffff' });
      c.cercle(o.x + o.l - 24, o.y - 40, 7, { f: '#c4cad9', e: 2 });
    },
    ecran: function (c, o) {
      var x = o.x + 18,
        y = o.y - o.h + 18,
        l = o.l - 36,
        h = o.h - o.pied - 52,
        cx = o.x + o.l / 2;
      if (c.style === 'anime') {
        var g = c.ctx.createLinearGradient(x, y, x + l, y + h);
        g.addColorStop(0, '#3a6ff0');
        g.addColorStop(1, '#22b8cf');
        c.rect(x, y, l, h, { f: '#3a6ff0', e: 3 });
        c.ctx.fillStyle = g;
        c.ctx.fillRect(x + 1, y + 1, l - 2, h - 2);
        c.forme([x + 60, y, x + 200, y, x + 60, y + h, x, y + h, x, y + 90], { f: 'rgba(255,255,255,.10)', s: null });
      } else c.rect(x, y, l, h, { f: '#3a6ff0', e: 3, h: 13 });
      c.rect(cx - 212, y + 48, 424, 214, { f: '#f7f9ff', e: 3, h: 0 });
      c.rect(cx - 212, y + 48, 424, 34, { f: '#ff6b57', e: 3 });
      c.texte('Mise à jour en cours', cx - 14, y + 66, 20, { f: '#ffffff' });
      c.texte('×', cx + 194, y + 66, 26, { f: '#ffffff' });
      c.texte('Encore 3 minutes', cx, y + 118, 27, { f: '#2b3048' });
      c.texte('(depuis mardi dernier)', cx, y + 148, 18, { f: '#5a637f', gras: false });
      c.rect(cx - 170, y + 176, 340, 28, { f: '#dfe5f5', e: 2.4, h: 0 });
      c.rect(cx - 168, y + 178, 38, 24, { f: '#38c172', s: null });
      c.texte('3 %', cx + 4, y + 191, 18, { f: '#2b3048' });
      c.texte('Ne pas éteindre le bureau', cx, y + 232, 17, { f: '#5a637f', gras: false });
      c.cercle(cx, o.y - o.pied - 17, 6, { f: '#7dff8a', e: 2 });
      c.rect(o.x + o.l - 96, o.y - o.h + 4, 66, 58, { f: '#ffe14d', e: 2 });
      c.texte('Mot de', o.x + o.l - 63, o.y - o.h + 20, 13);
      c.texte('passe :', o.x + o.l - 63, o.y - o.h + 34, 13);
      c.texte('1234', o.x + o.l - 63, o.y - o.h + 50, 15, { f: '#e2413b' });
    },
    pot: function (c, o, fs) {
      fs.forEach(function (f) {
        if (f.n !== 'crayon') return;
        var p = f.p;
        c.forme([p[2], p[3], p[4], p[5], p[6], p[7]], { f: '#ffe3bd', e: 2 });
        c.trait([(p[0] + p[8]) / 2, p[1], (p[2] + p[6]) / 2, p[3] + 6], { s: '#ffffff', e: 3 });
      });
      var cx = o.x + o.l / 2,
        y = o.y - o.h;
      c.rect(o.x + 1, y, o.l - 2, 15, { f: '#6aa5e4', e: 2.2 });
      c.rect(o.x + 16, y + 46, o.l - 32, 74, { f: '#fffdf4', e: 2 });
      c.texte('Stylos', cx, y + 62, 15);
      c.texte('presque', cx, y + 83, 15);
      c.texte('vides', cx, y + 104, 15);
    },
    imprimante: function (c, o) {
      var x = o.x,
        y = o.y - o.h,
        l = o.l;
      c.trait([x + 66, y + 34, x + l - 6, y + 34], { s: '#a6afc4', e: 4 });
      c.rect(x + 74, y + 56, 150, 58, { f: '#2b3048', e: 3 });
      c.texte('BOURRAGE', x + 149, y + 76, 20, { f: '#ff6b57' });
      c.texte('bac 7 sur 2', x + 149, y + 98, 14, { f: '#ffc94d' });
      [
        ['#ff5d5d', 0],
        ['#ffc94d', 1],
        ['#38c172', 2]
      ].forEach(function (q) {
        c.cercle(x + 252 + q[1] * 34, y + 84, 11, { f: q[0], e: 2.6 });
      });
      c.rect(x + 18, o.y - 118, l - 60, 20, { f: '#59617a', e: 3 });
      c.texte('Imprimatou 3000', x + l / 2 + 10, o.y - 48, 26, { f: '#59617a' });
      for (var i = 1; i < 5; i++) c.trait([x + l - 150 + i * 4, y - 84 + i * 16, x + l - 56, y - 86 + i * 16], { s: '#b8b29d', e: 2 });
      c.trait([x - 40, o.y - 103, x + 10, o.y - 96], { s: '#b8b29d', e: 2 });
    },
    lampe: function (c, o) {
      c.trait([o.teteX - 78, o.teteY + 56, o.teteX + 78, o.teteY + 56], { s: '#fff3b0', e: 9 });
      c.trait([o.teteX - 22, o.teteY - 18, o.teteX - 44, o.teteY + 26], { s: '#ffe79a', e: 6 });
      c.cercle(o.x + o.l / 2 + 26, o.y - o.h * 0.56, 8, { f: '#c4cad9', e: 2.4 });
    }
  };

  function chemin(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
  }
  function toile(l, h) {
    var t = document.createElement('canvas');
    t.width = l;
    t.height = h;
    return t;
  }

  function Decor(carte, style) {
    this.carte = carte;
    this.style = style;
    this.vierge = toile(carte.largeur * ECH, carte.hauteurDecor * ECH);
    this.image = toile(carte.largeur * ECH, carte.hauteurDecor * ECH);
    this.ctx = this.image.getContext('2d');
    this.crayon = new BZ.Crayon(this.ctx, style);
    this._peindre();
  }
  BZ.Decor = Decor;
  Decor.ECH = ECH;
  var P = Decor.prototype;

  P._peindre = function () {
    var ctx = this.vierge.getContext('2d'),
      c = new BZ.Crayon(ctx, this.style),
      t = this;
    ctx.setTransform(ECH, 0, 0, ECH, 0, 0);
    ctx.fillStyle = 'rgba(120,130,190,.03)';
    ctx.fillRect(0, 0, 4, 4); // témoin invisible : prouve que l'image est toujours là
    c.debut(ctx, 1 / ECH, 3);
    var tout = BZ.Formes.deCarte(this.carte);
    this.tout = tout;
    if (this.style === 'graphe') {
      this._peindreGraphe(ctx, tout);
      return;
    }
    tout.forEach(function (ob) {
      ob.formes.forEach(function (f) {
        if (f.trou) {
          t._decouper(ctx, c, f.p);
          return;
        }
        var col = couleurDe(ob.o, f);
        if (t.style === 'anime') t._volume(ctx, f.p, col);
        else c.forme(f.p, { f: col, e: 4, h: ob.o.type === 'table' ? 9 : 7, a: 1.3 });
      });
      if (DETAILS[ob.o.type]) {
        ctx.save();
        ctx.beginPath();
        ob.formes.forEach(function (f) {
          if (f.trou) return;
          ctx.moveTo(f.p[0], f.p[1]);
          for (var i = 2; i < f.p.length; i += 2) ctx.lineTo(f.p[i], f.p[i + 1]);
          ctx.closePath();
        });
        ctx.clip();
        // un objet plus petit que d'habitude (campagne) : ses détails rétrécissent avec lui
        var o = ob.o,
          k = o.l / ({ ecran: 620, imprimante: 390 }[o.type] || o.l);
        if (k < 1) {
          ctx.translate(o.x, o.y);
          ctx.scale(k, k);
          o = { type: o.type, x: 0, y: 0, l: o.l / k, h: o.h / k, pied: (o.pied || 0) / k };
        }
        DETAILS[o.type](c, o, ob.formes);
        ctx.restore();
        ob.formes.forEach(function (f) {
          if (f.trou) t._decouper(ctx, c, f.p);
        });
        if (t.style === 'anime')
          ob.formes.forEach(function (f, i) {
            // le contour repasse par-dessus les détails
            if (f.trou || (ob.o.type === 'dossiers' && f.n === 'feuilles')) return;
            if (ob.formes.length < 4 || f.n === 'corps' || f.n === 'chemise') {
              chemin(ctx, f.p);
              ctx.strokeStyle = c.encre;
              ctx.lineWidth = 4;
              ctx.lineJoin = 'round';
              ctx.globalCompositeOperation = 'source-atop';
              ctx.stroke();
              ctx.globalCompositeOperation = 'source-over';
            }
          });
      }
    });
  };

  /* Dessin animé : couleur, lumière en haut à gauche, ombre en bas à droite, contour épais. */
  P._volume = function (ctx, p, col) {
    var y0 = 1e9,
      y1 = -1e9;
    for (var i = 1; i < p.length; i += 2) {
      y0 = Math.min(y0, p[i]);
      y1 = Math.max(y1, p[i]);
    }
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, K.ton(col, 0.14));
    g.addColorStop(0.55, col);
    g.addColorStop(1, K.ton(col, -0.2));
    ctx.lineJoin = 'round';
    chemin(ctx, p);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    chemin(ctx, p);
    ctx.clip();
    var e = Math.min(26, (y1 - y0) * 0.24 + 5);
    ctx.save();
    ctx.translate(-e * 0.3, -e * 0.38);
    chemin(ctx, p);
    ctx.strokeStyle = 'rgba(40,14,60,.20)';
    ctx.lineWidth = e;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(e * 0.16, e * 0.2);
    chemin(ctx, p);
    ctx.strokeStyle = 'rgba(255,255,255,.34)';
    ctx.lineWidth = e * 0.5;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    chemin(ctx, p);
    ctx.strokeStyle = '#221c33';
    ctx.lineWidth = 4.4;
    ctx.stroke();
  };

  P._decouper = function (ctx, c, p) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    chemin(ctx, p);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = this.style === 'anime' ? '#221c33' : '#2b2d3a';
    ctx.lineWidth = this.style === 'anime' ? 8 : 4;
    ctx.stroke();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.restore();
  };

  /* Graphique : le décor n'est plus qu'une courbe au-dessus d'une aire. */
  P._peindreGraphe = function (ctx, tout) {
    var formes = [];
    tout.forEach(function (o) {
      o.formes.forEach(function (f) {
        formes.push(f);
      });
    });
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1b3a8f';
    ctx.lineWidth = 7;
    formes.forEach(function (f) {
      if (!f.trou) {
        chemin(ctx, f.p);
        ctx.stroke();
      }
    });
    ctx.fillStyle = '#edf2fc';
    formes.forEach(function (f) {
      if (!f.trou) {
        chemin(ctx, f.p);
        ctx.fill();
      }
    });
    // l'acier de la campagne : aire pleine, avec son nom
    var c = this.crayon;
    c.debut(ctx, 1, 1);
    tout.forEach(function (ob) {
      if (ob.o.type !== 'acier' && ob.o.type !== 'cloison') return;
      ob.formes.forEach(function (f) {
        chemin(ctx, f.p);
        ctx.fillStyle = ob.o.type === 'acier' ? '#8fa3cf' : '#ffe9ae';
        ctx.fill();
      });
      if (ob.o.texte && ob.o.l >= 100) c.texte(ob.o.texte, ob.o.x + ob.o.l / 2, ob.o.h > 120 ? ob.o.y - ob.o.h + 62 : ob.o.y - ob.o.h / 2, Math.min(24, ob.o.h * 0.6), { f: '#1b3a8f', italique: true });
    });
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.strokeStyle = 'rgba(70,110,200,.20)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (var x = -1300; x < 3300; x += 15) {
      ctx.moveTo(x, 1330);
      ctx.lineTo(x + 1330, 0);
    }
    ctx.stroke();
    // la hachure ne doit pas couvrir la courbe : on la repasse en fin
    ctx.restore();
    formes.forEach(function (f) {
      if (f.trou) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        chemin(ctx, f.p);
        ctx.strokeStyle = '#1b3a8f';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fill();
        ctx.restore();
      }
    });
  };
  /* Formules écrites sur les objets du graphique. Un trou qui en touche une l'efface : jamais de texte à moitié mangé. */
  var FORMULES = [
    ['f₁(x) = Σ dossiers', 356, 960],
    ['f₂(x) = clavier′(x)', 985, 1160],
    ['∮ tasse', 1430, 1020],
    ['f₃ : écran ⊄ ℝ', 2010, 740],
    ['lim papier → ∞', 2715, 1030],
    ['g(x) = étagère', 1000, 611],
    ['y = table = cte', 1600, 1240]
  ];
  P._formules = function (ctx, v, libre) {
    var c = this.crayon,
      vues = (this.vues = this.vues || {});
    c.debut(ctx, 1, 1);
    this.formules.forEach(function (q) {
      if (q[1] < v.x0 - 200 || q[1] > v.x1 + 200 || q[2] < v.y0 - 40 || q[2] > v.y1 + 40) {
        vues[q[0]] = 0;
        return;
      }
      var t = q[0].length > 17 ? 21 : 26,
        l = q[0].length * t * 0.29,
        ok = !libre || libre(q[1] - l, q[2] - t * 0.6, q[1] + l, q[2] + t * 0.6); // au bord ou sous un panneau, elle s'efface
      var k = (vues[q[0]] = Math.max(0, Math.min(1, (vues[q[0]] || 0) + (ok ? 0.08 : -0.16))));
      if (!k) return;
      ctx.globalAlpha = k;
      c.texte(q[0], q[1], q[2], t, { f: '#41599c', italique: true, gras: false });
    });
    ctx.globalAlpha = 1;
  };

  P.installer = function (ops) {
    var ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.image.width, this.image.height);
    ctx.drawImage(this.vierge, 0, 0);
    this.formules = this.carte.tables ? [] : FORMULES;
    this.faits = 0;
    this.suivre(ops);
  };
  /* Applique les nouveaux trous et barrettes de la liste. */
  P.suivre = function (ops) {
    if (ops.length < this.faits) {
      this.installer(ops);
      return;
    }
    while (this.faits < ops.length) this._operation(ops[this.faits++]);
  };
  P._operation = function (op) {
    var ctx = this.ctx,
      s = this.style,
      x = op[1],
      y = op[2],
      r = op[3];
    ctx.setTransform(ECH, 0, 0, ECH, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (op[0] === 'e') {
      // miettes effacées
      for (var m = 3; m < op.length; m += 3) ctx.clearRect(op[m + 1] - 2, op[m] - 2, op[m + 2] - op[m + 1] + 5, 5);
      return;
    }
    if (op[0] === 'r') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((op[3] * Math.PI) / 180);
      this.crayon.debut(ctx, 1 / ECH, 2);
      BZ.dessins.barrette(this.crayon, op[4], op[5]);
      ctx.restore();
      return;
    }
    this.formules = this.formules.filter(function (q) {
      return Math.abs(q[1] - x) > r + q[0].length * 7.5 || Math.abs(q[2] - y) > r + 13;
    });
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    if (s === 'anime') {
      if (r > 12) {
        var g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r + 20);
        g.addColorStop(0, 'rgba(45,18,20,.85)');
        g.addColorStop(0.55, 'rgba(70,28,20,.42)');
        g.addColorStop(1, 'rgba(70,28,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r + 20, 0, 6.2832);
        ctx.fill();
      }
      ctx.strokeStyle = '#221c33';
      ctx.lineWidth = r > 12 ? 9 : 4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
      ctx.stroke();
    } else if (s === 'cahier') {
      this.crayon.debut(ctx, 1, x * 0.7 + y);
      var p = [],
        n = r > 12 ? 20 : 7,
        i;
      for (i = 0; i < n; i++) p.push(x + Math.cos((i / n) * 6.2832) * (r + 1.6), y + Math.sin((i / n) * 6.2832) * (r + 1.6));
      ctx.strokeStyle = '#2b2d3a';
      ctx.lineWidth = r > 12 ? 3 : 1.6;
      for (i = 0; i < 3; i++) {
        this.crayon.tremble(p, false, r > 12 ? 2.6 : 0.8);
        ctx.stroke();
      }
      if (r > 12) {
        // petits traits de brûlé
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (i = 0; i < 34; i++) {
          var a = (i / 34) * 6.2832 + this.crayon.al() * 0.08,
            e = r + 6 + (this.crayon.al() + 1) * 7;
          ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          ctx.lineTo(x + Math.cos(a) * e, y + Math.sin(a) * e);
        }
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#1b3a8f';
      ctx.lineWidth = r > 12 ? 7 : 4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fill();
    ctx.restore();
    if (this.carte.acier) this._acier(x, y, r + 24);
  };
  /* L'acier ne se creuse pas : le trou s'arrête à lui, on remet son image par-dessus. */
  P._acier = function (x, y, r) {
    var ctx = this.ctx,
      t = this;
    this.carte.objets.forEach(function (o) {
      if (o.type !== 'acier') return;
      var x0 = Math.max(o.x - 2, x - r),
        x1 = Math.min(o.x + o.l + 2, x + r),
        y0 = Math.max(o.y - o.h - 2, y - r),
        y1 = Math.min(o.y + 2, y + r);
      if (x1 <= x0 || y1 <= y0) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath();
      ctx.rect(x0 * ECH, y0 * ECH, (x1 - x0) * ECH, (y1 - y0) * ECH);
      ctx.clip();
      ctx.drawImage(t.vierge, 0, 0);
      ctx.restore();
    });
  };

  /* Couleur de l'objet qui se trouve à cet endroit : pour les débris. */
  P.couleurIci = function (x, y) {
    var c = '#c98548';
    this.tout.forEach(function (ob) {
      ob.formes.forEach(function (f) {
        var p = f.p,
          a = 1e9,
          b = -1e9,
          e = 1e9,
          g = -1e9;
        for (var i = 0; i < p.length; i += 2) {
          a = Math.min(a, p[i]);
          b = Math.max(b, p[i]);
          e = Math.min(e, p[i + 1]);
          g = Math.max(g, p[i + 1]);
        }
        if (!f.trou && x > a - 14 && x < b + 14 && y > e - 14 && y < g + 14) c = couleurDe(ob.o, f);
      });
    });
    return c;
  };
  P.dessiner = function (ctx, v, libre) {
    // v = zone visible du monde
    var x0 = Math.max(0, v.x0),
      y0 = Math.max(0, v.y0),
      x1 = Math.min(this.carte.largeur, v.x1),
      y1 = Math.min(this.carte.hauteurDecor, v.y1);
    if (x1 <= x0 || y1 <= y0) return;
    ctx.drawImage(this.image, x0 * ECH, y0 * ECH, (x1 - x0) * ECH, (y1 - y0) * ECH, x0, y0, x1 - x0, y1 - y0);
    if (this.style === 'graphe') this._formules(ctx, v, libre);
  };
})();
