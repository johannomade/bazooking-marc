/* Les petites cinématiques : l'intro courte (un clic la passe) et la fête de fin. Affichage seulement.
   La grande intro, qui raconte l'histoire, est dans js/histoire.js. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  function lisse(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  /* Texte de cinéma, dans le style choisi. */
  function titre(ctx, style, txt, x, y, taille, a, couleur, max) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = 'bold ' + taille + 'px ' + BZ.POLICES[style];
    var l = ctx.measureText(txt).width;
    if (max && l > max) {
      taille *= max / l;
      ctx.font = 'bold ' + taille + 'px ' + BZ.POLICES[style];
    }
    ctx.strokeStyle = style === 'anime' ? '#221c33' : style === 'cahier' ? '#fbf9ec' : '#ffffff';
    ctx.lineWidth = taille * 0.3;
    ctx.strokeText(txt, x, y);
    ctx.fillStyle = couleur || (style === 'anime' ? '#ffffff' : style === 'cahier' ? '#2342b0' : '#23304d');
    ctx.fillText(txt, x, y);
    ctx.restore();
  }
  function bandes(ctx, style, l, h, k) {
    var b = h * 0.12 * k;
    ctx.fillStyle = style === 'anime' ? '#17122a' : style === 'cahier' ? '#2342b0' : '#23304d';
    ctx.fillRect(0, 0, l, b);
    ctx.fillRect(0, h - b, l, b);
  }

  /* ---- intro : la table au petit matin, les adversaires, puis Marc et le premier coup ---- */
  function Intro(app) {
    this.app = app;
    this.t = 0;
    this.fini = false;
    this.etape = -1;
    var e = app.jeu.etat,
      yo = e.bonshommes[0],
      autres = e.bonshommes.filter(function (b) {
        return b.equipe !== 0;
      });
    this.yo = yo;
    this.lui = autres[0];
    this.elle = autres[autres.length > 1 ? 1 : 0];
    var cam = app.rendu.cam;
    cam.x = 430;
    cam.y = 960;
    cam.z = cam.zoomProche() * 0.62;
    app.rendu.sansVisee = true;
    app.rendu.spectacle = this.dessiner.bind(this);
  }
  var P = Intro.prototype;
  P.avancer = function (dt) {
    var r = this.app.rendu,
      t = (this.t += dt * 0.55), // au ralenti, pour avoir le temps de lire les trois titres
      n = t < 2.4 ? 0 : t < 3.9 ? 1 : t < 5.4 ? 2 : t < 7.6 ? 3 : 4;
    if (n !== this.etape) {
      this.etape = n;
      var ac = r.acteurs;
      if (n === 0) r.cam.cine = { x: 2500, y: 900, z: 0.62, vite: 0.42 };
      if (n === 1) {
        ac[this.lui.id].sentir('salue', 3);
        r.cam.cine = { x: this.lui.x + 30, y: this.lui.y - 50, z: 1.35, vite: 5 };
      }
      if (n === 2) {
        ac[this.elle.id].sentir('ennui', 3);
        r.cam.cine = { x: this.elle.x - 30, y: this.elle.y - 50, z: 1.5, vite: 5 };
      }
      if (n === 3) {
        r.cam.cine = { x: this.yo.x, y: this.yo.y - 60, z: 1.25, vite: 6 };
        var d = this.yo.x < 1600 ? 1 : -1;
        this.boumX = this.yo.x + d * 230;
        this.boumY = this.yo.y - 70;
      }
      if (n === 4) this.passer();
    }
    if (n === 3 && t > 5.95 && !this.boum) {
      this.boum = true;
      r.effets.explosion(this.boumX, this.boumY, 130, 60, '#d9a066', true);
      r.acteurs.forEach(function (q) {
        q.sentir('panique', 1.6);
      });
      BZ.Son.evenement({ t: 'explosion', r: 130, arme: BZ.ARMES[0].id }, this.app.jeu);
    }
  };
  P.passer = function () {
    if (this.fini) return;
    this.fini = true;
    var r = this.app.rendu;
    r.cam.cine = null;
    r.spectacle = null;
    r.sansVisee = false;
    this.app.finIntro();
  };
  P.dessiner = function (ctx, l, h) {
    var t = this.t,
      s = this.app.rendu.style;
    bandes(ctx, s, l, h, lisse(t / 0.5) * (1 - lisse((t - 7.2) / 0.4)));
    [
      [0.3, 2.3],
      [2.5, 5.2],
      [5.5, 7.5]
    ].forEach(function (q, i) {
      if (t < q[0] || t > q[1]) return;
      var a = Math.min(1, (t - q[0]) * 4, (q[1] - t) * 4);
      titre(ctx, s, BZ.INTRO[i][1], l / 2, h * 0.8, Math.max(20, h * 0.052), a, null, l * 0.9);
    });
    if (t > 6.05) {
      var k = Math.min(1, (t - 6.05) / 0.16),
        z = 1 + (1 - k) * 1.8;
      titre(
        ctx,
        s,
        'BAZOOKING',
        l / 2,
        h * 0.3,
        Math.min(l * 0.13, h * 0.22) * z,
        k * Math.min(1, (7.6 - t) * 4),
        s === 'anime' ? '#ffd23f' : s === 'cahier' ? '#c9252c' : '#d62728',
        l * 0.94
      );
    }
  };
  BZ.Intro = Intro;

  /* ---- fin : la caméra va voir le vainqueur, confettis, puis le classement ---- */
  function Final(app) {
    this.app = app;
    this.t = 0;
    this.fini = false;
    this.c = 0;
    var j = app.jeu,
      g = j.etat.fini.gagnant,
      br = j.etat.options.mode === 'br';
    this.b =
      g == null
        ? null
        : br
          ? j.b(g)
          : j.etat.bonshommes.filter(function (b) {
              return b.equipe === g && !b.mort;
            })[0];
    if (this.b && this.b.mort && this.b.fond) this.b = null;
    app.rendu.cam.boum = null;
    app.rendu.cam.table = app.rendu.cam.pres = false;
    app.rendu.spectacle = this.dessiner.bind(this);
  }
  P = Final.prototype;
  P.avancer = function (dt) {
    this.t += dt;
    var r = this.app.rendu;
    if (this.t > 0.9) r.cam.cine = this.b ? { x: this.b.x, y: this.b.y - 70, z: 1.25, vite: 3 } : { x: 1600, y: 800, z: 0.45, vite: 2 };
    if (this.b && this.t > 1.3 && (this.c -= dt) <= 0) {
      this.c = 0.5;
      r.confettis(this.b.x, this.b.y - 330);
    }
    if (this.t > 4.6 + BZ.NARRATIF.plus) this.passer();
  };
  P.passer = function () {
    if (this.fini) return;
    this.fini = true;
    this.app.rendu.spectacle = null;
    this.app.finFinal();
  };
  P.dessiner = function (ctx, l, h) {
    var s = this.app.rendu.style,
      t = this.t;
    bandes(ctx, s, l, h, lisse((t - 0.6) / 0.5));
    if (t > 1.1)
      titre(
        ctx,
        s,
        this.b ? this.b.nom + ' « ' + this.b.surnom + ' »' : 'Plus personne au bureau',
        l / 2,
        h * 0.8,
        Math.max(20, h * 0.06),
        Math.min(1, (t - 1.1) * 4),
        null,
        l * 0.9
      );
  };
  BZ.Final = Final;

  /* ---- la machine à café est vaincue : elle s'emballe, explose, puis tout le monde fête celui qui l'a eue ---- */
  var BOUM = 3.7, // l'explosion
    FETE = 6.9, // la danse et les applaudissements
    DUREE = 11.8;
  function Victoire(app, v) {
    this.app = app;
    this.t = 0;
    this.reste = 0;
    this.petits = [0.45, 0.85, 1.15, 1.4, 1.6, 1.78, 1.94, 2.08].map(function (q) {
      return (q * BOUM) / 2.2;
    });
    this.x = v.x;
    this.y = v.y;
    this.b = app.jeu.b(v.id);
    this.morceaux = [];
    var r = app.rendu,
      t = this;
    r.effets.vider();
    r.cam.boum = null;
    r.sansVisee = true;
    r.cam.cine = { x: v.x, y: v.y + 10, z: 1.45, vite: 4 };
    r.epave = {
      dessin: function (c) {
        t._machine(c);
      }
    };
    r.spectacle = this.dessiner.bind(this);
    this.public = new Foule(app, this.b.id);
    this.muet = true; // le commentaire attend la fin
    app.ui.montrer('phrase', false);
    BZ.Son.evenement({ t: 'surchauffe', d: BOUM }, app.jeu);
  }
  P = Victoire.prototype;
  P.avancer = function (dt) {
    var app = this.app,
      j = app.jeu,
      r = app.rendu,
      f = r.effets,
      avant = this.t,
      t = (this.t += dt),
      x = this.x,
      y = this.y;
    // ceux qui volent encore retombent pendant ce temps ; dès que tout est calme, la partie attend
    this.reste = Math.min(6, this.reste + dt * 60);
    while (this.reste >= 1) {
      this.reste--;
      if (j.etat.phase !== 'resolution' || !j.agite(false)) continue;
      app._pas(j, app.cerveau);
      app._evenements(j, true, true);
    }
    if (t < BOUM) {
      var k = t / BOUM;
      if (Math.random() < 0.25 + k * 0.6)
        f.fumer(x + (Math.random() - 0.5) * 120, y - 95, 8 + k * 12, k > 0.5 ? '#6b6580' : '#ffffff', -90 - k * 120);
      if (Math.random() < k * 0.5) f.etincelles(x + (Math.random() - 0.5) * 130, y + (Math.random() - 0.5) * 150, 5);
      if (Math.random() < k * 0.6) f.gouttes(x + 20, y - 20, 2, 420);
      while (this.petits.length && t >= this.petits[0]) {
        this.petits.shift();
        var px = x + (Math.random() - 0.5) * 150,
          py = y + (Math.random() - 0.5) * 170;
        f.explosion(px, py, 42, 0, '#ffb62e', false);
        f.eclats(px, py, 6, '#e2413b', 380);
        BZ.Son.evenement({ t: 'explosion', r: 46, arme: BZ.ARMES[0].id }, j);
      }
      return;
    }
    if (avant < BOUM) this._boum();
    if (t < BOUM + 1.6) f.gouttes(x, y, 7, 1050); // le geyser de café
    this.morceaux.forEach(function (m) {
      m.vy += 900 * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.a += m.va * dt;
      if (Math.random() < 0.3) f.fumer(m.x, m.y, 5, '#8f8aa3', -20);
    });
    if (avant < FETE && t >= FETE) {
      r.mainsLibres = true;
      r.cam.cine = { x: this.b.x, y: this.b.y - (0.2 * r.cam.h) / (2.1 * r.cam.zoomProche()), z: 2.1, vite: 6 }; // lui en grand, la foule devant
      r.acteurs.forEach(function (q) {
        q.occupe = null; // sinon la danse passe pour une occupation, qui s'arrête dès que ça joue
        q.sentir(q.id === this.b.id ? 'danse' : 'applaudit', DUREE - FETE);
      }, this);
      BZ.Son.evenement({ t: 'ovation', d: DUREE - FETE }, j);
    }
    if (t >= FETE) {
      this.public.avancer(dt);
    }
    if (t > DUREE) this.passer();
  };
  P._boum = function () {
    var r = this.app.rendu,
      f = r.effets,
      x = this.x,
      y = this.y,
      t = this;
    f.explosion(x, y, 250, 0, '#e2413b', true);
    f.gouttes(x, y, 90, 900);
    ['#e2413b', '#dff1fb', '#2b3048', '#5a2f14'].forEach(function (c) {
      f.eclats(x, y, 16, c, 900);
    });
    MORCEAUX.forEach(function (d, i) {
      var a = -Math.PI * (0.08 + (0.84 * (i + 0.5)) / MORCEAUX.length),
        v = 520 + ((i * 137) % 260);
      t.morceaux.push({ d: d, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, a: 0, va: (i % 2 ? 1 : -1) * (4 + (i % 4)) });
    });
    r.cam.cine = { x: x, y: y + 60, z: 0.72, vite: 7 };
    r.acteurs.forEach(function (q) {
      q.sentir('panique', 0.1);
    });
    BZ.Son.evenement({ t: 'bossMort' }, this.app.jeu);
  };
  /* Les pièces détachées : verseuse, anse, couvercle, horloge, réservoir, filtre, éclats de verre. */
  var MORCEAUX = [
    function (c) {
      c.trait([-10, -18, 14, -18, 16, 18, -8, 26], { e: 13 });
      c.trait([-10, -18, 14, -18, 16, 18, -8, 26], { s: '#4b4466', e: 6.5 });
    },
    function (c) {
      c.forme([-32, -5, 32, -5, 29, 5, -29, 5], { f: '#2b3048', e: 3 });
    },
    function (c) {
      c.forme([-30, -26, 24, -30, 30, 10, 6, 28, -8, 12, -26, 20], { f: '#dff1fb', e: 3.4 });
      c.ovale(-8, -8, 9, 9, { f: '#ffd23f', e: 2.6, h: 0 });
      c.ovale(-8, -7, 4, 4, { f: '#231d33', e: 0, h: 0, simple: 1 });
    },
    function (c) {
      c.rect(-23, -11, 46, 22, { f: '#231d33', e: 2.6, h: 0 });
      c.texte('11 h', 0, 0, 16, { f: '#7dff8a' });
    },
    function (c) {
      c.rect(-19, -40, 38, 80, { f: '#ff2f25', e: 4 });
      c.rect(-6, -26, 13, 52, { f: '#58b8f0', e: 2.6, h: 0 });
    },
    function (c) {
      c.forme([-35, -12, 35, -12, 19, 12, -19, 12], { f: '#3a3350', e: 3.2 });
    },
    function (c) {
      c.forme([-14, -14, 16, -4, -2, 18], { f: '#dff1fb', e: 3 });
    },
    function (c) {
      c.forme([-52, -10, 52, -10, 56, 10, -56, 10], { f: '#e2413b', e: 4 });
    }
  ];
  P._machine = function (c) {
    var ctx = c.ctx,
      t = this.t,
      k = Math.min(1, t / BOUM);
    if (t < BOUM) {
      var z = 1 + 0.05 * k * Math.sin(t * 22) + 0.22 * k * k * k; // elle gonfle
      ctx.save();
      ctx.translate(this.x + Math.sin(t * 71) * 9 * k, this.y + Math.sin(t * 57) * 7 * k);
      ctx.rotate(Math.sin(t * 38) * 0.09 * k);
      ctx.scale(z, 2 * z - z * z);
      BZ.dessins.machineCafe(c, { t: t * (1 + 3 * k), vie: 0.1, rage: true, x: Math.sin(t * 14) });
      ctx.restore();
      return;
    }
    this.morceaux.forEach(function (m) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.a);
      m.d(c);
      ctx.restore();
    });
  };
  P.passer = function () {
    if (this.fini) return;
    this.fini = true;
    var r = this.app.rendu;
    r.cam.cine = null;
    r.mainsLibres = false;
    r.spectacle = r.epave = null;
    r.sansVisee = false;
    this.app.finFete();
  };
  P.dessiner = function (ctx, l, h) {
    var s = this.app.rendu.style,
      t = this.t,
      u = t - BOUM,
      k;
    if (u > 0 && u < 0.35) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (1 - u / 0.35) * 0.9 + ')';
      ctx.fillRect(0, 0, l, h);
    }
    if (u > 0 && t < FETE + 1) this._eclaboussures(ctx, l, h, u);
    bandes(ctx, s, l, h, lisse(t / 0.4));
    var gros = Math.min(l * 0.12, h * 0.2);
    if (t < BOUM)
      titre(
        ctx,
        s,
        'Réparation presque terminée…',
        l / 2,
        h * 0.81,
        Math.max(20, h * 0.055),
        Math.min(1, t * 5, (BOUM - t) * 6),
        null,
        l * 0.9
      );
    else if (t < FETE) {
      k = Math.max(0, Math.min(1, (u - 0.3) / 0.16)); // on voit d'abord l'explosion
      titre(
        ctx,
        s,
        'COMPLÈTEMENT CASSÉE !',
        l / 2,
        h * 0.74,
        gros * (1 + (1 - k) * 1.6),
        k * Math.min(1, (FETE - t) * 5),
        rouge(s),
        l * 0.92
      );
    } else {
      u = t - FETE;
      this._neuve(ctx, l, h, u - 0.5);
      this.public.dessiner(ctx, l, h, lisse(u / 0.45), this.b);
      pluie(ctx, l, h, u);
      k = Math.min(1, u / 0.18);
      titre(ctx, s, 'VICTOIRE !', l / 2, h * 0.22, gros * (1 + (1 - k) * 1.2) * (1 + 0.03 * Math.sin(t * 9)), k, or(s), l * 0.92);
      titre(
        ctx,
        s,
        this.b.nom + ' l’a bien réparée : on en a une neuve',
        l / 2,
        h * 0.345,
        Math.max(19, h * 0.052),
        Math.min(1, u * 3),
        null,
        l * 0.9
      );
    }
  };
  /* La machine à café toute neuve : elle tombe du ciel à droite, rebondit et se pose. */
  P._neuve = function (ctx, l, h, u) {
    if (u < 0) return;
    var c = new BZ.Crayon(ctx, this.app.rendu.style),
      z = Math.min((h * 0.36) / 200, (l * 0.2) / 150),
      v = u / 0.45,
      haut = v < 1 ? 1 - v * v : v < 1.8 ? 0.12 * Math.sin(((v - 1) / 0.8) * Math.PI) : 0, // chute, puis un rebond
      plat = 1 - 0.16 * Math.max(0, 1 - Math.abs(v - 1.02) / 0.16);
    ctx.save();
    ctx.translate(l * 0.8, h * 0.72 - haut * h);
    ctx.scale(z * (2 - plat), z * plat);
    ctx.translate(0, -88);
    c.debut(ctx, 1 / z, 7);
    BZ.dessins.machineCafe(c, { t: this.t, vie: 1, neuve: true, x: -1 });
    ctx.restore();
  };
  /* Les confettis, sur toute l'image. */
  function pluie(ctx, l, h, u) {
    var c = ['#ff5d5d', '#ffc94d', '#38c172', '#19d3ee', '#e879f9'],
      T = Math.max(9, h * 0.021);
    ctx.save();
    for (var i = 0; i < 280; i++) {
      var v = 0.34 + ((i * 0.37) % 1) * 0.36,
        y = u * v - ((i * 0.618) % 1) * 0.8 + 0.05;
      if (y < -0.05) continue;
      y = ((y + 0.05) % 1.1) - 0.05;
      ctx.save();
      ctx.translate((((i * 0.7548) % 1) + Math.sin(u * 2 + i) * 0.015) * l, y * h);
      ctx.rotate(u * (2 + (i % 5)) + i);
      ctx.scale(1, Math.cos(u * (5 + (i % 4)) + i));
      ctx.fillStyle = c[i % 5];
      ctx.fillRect(-T / 2, -T / 3, T, T * 0.66);
      ctx.restore();
    }
    ctx.restore();
  }
  function rouge(s) {
    return s === 'anime' ? '#ff6b57' : s === 'cahier' ? '#c9252c' : '#d62728';
  }
  function or(s) {
    return s === 'anime' ? '#ffd23f' : rouge(s);
  }
  /* Du café sur l'objectif, qui coule. */
  P._eclaboussures = function (ctx, l, h, u) {
    ctx.save();
    ctx.fillStyle = '#5a2f14';
    ctx.globalAlpha = 0.85 * Math.min(1, u * 12) * Math.max(0, 1 - Math.max(0, u - 0.9) / 0.9);
    for (var i = 0; i < 9; i++) {
      var x = ((i * 0.377 + 0.06) % 1) * l,
        y = ((i * 0.617 + 0.2) % 0.7) * h,
        q = h * (0.018 + ((i * 7) % 5) * 0.008),
        c = q * u * (2 + (i % 3) * 2);
      ctx.beginPath();
      ctx.ellipse(x, y, q * 1.25, q, 0.3 * i, 0, Math.PI * 2);
      ctx.arc(x + q * 1.5, y - q * 0.8, q * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - q * 0.22, y, q * 0.44, c);
      ctx.beginPath();
      ctx.arc(x, y + c, q * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  BZ.Victoire = Victoire;
  BZ.cinema = { titre: titre, bandes: bandes, lisse: lisse, or: or }; // pour js/histoire.js

  /* Tous les autres, au premier rang en bas de l'image, qui applaudissent. Même ceux qui attendent de revenir. */
  function Foule(app, sauf) {
    this.app = app;
    this.l = app.jeu.etat.bonshommes
      .filter(function (b) {
        return b.id !== sauf;
      })
      .map(function (b, i) {
        var a = new BZ.Acteur(b.id);
        a.t = i * 0.37;
        a.sentir('applaudit', 60);
        return { a: a, b: fantome(b) };
      });
    var g = app.jeu.b(sauf);
    this.g = { a: new BZ.Acteur(g.id), b: fantome(g) };
    this.g.a.sentir('danse', 60);
  }
  function fantome(b) {
    var q = Object.assign({}, b);
    q.etat = 'debout';
    q.mort = false;
    q.x = q.y = q.vx = q.vy = 0;
    q.cibleX = null;
    return q;
  }
  Foule.prototype.avancer = function (dt) {
    var j = this.app.jeu;
    this.l.concat(this.g).forEach(function (q) {
      q.a.avancer(j, q.b, dt, {});
    });
  };
  Foule.prototype.dessiner = function (ctx, l, h, k, vainqueur) {
    var n = this.l.length,
      rangs = n > 12 ? 2 : 1,
      c = new BZ.Crayon(ctx, this.app.rendu.style),
      z = Math.min((h * (rangs > 1 ? 0.16 : 0.23)) / 62, l / Math.ceil(n / rangs) / 34),
      liste = this.l;
    function un(q, x, y, e) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(e, e);
      c.debut(ctx, 1 / e, 5);
      q.a.dessiner(c, q.b, { gros: 1 });
      ctx.restore();
    }
    // celui qui a gagné n'est pas debout sur la carte : on le montre quand même, en grand
    if (vainqueur.etat !== 'debout') un(this.g, l / 2, h * 0.68, ((h * 0.24) / 62) * k);
    liste.forEach(function (q, i) {
      var r = i % rangs,
        m = Math.ceil((n - r) / rangs),
        x = (l * (Math.floor(i / rangs) + 0.5 + (rangs > 1 && r ? 0.5 : 0))) / (m + (rangs > 1 ? 0.5 : 0));
      x = x < l / 2 ? x * 0.86 : l - (l - x) * 0.86; // la place du vainqueur, au milieu
      q.b.dir = x < l / 2 ? 1 : -1;
      un(q, x, h * (rangs > 1 ? 0.83 + r * 0.075 : 0.9) + (1 - k) * h * 0.3, z);
    });
  };

  /* ---- la récompense est choisie : tout le monde est prévenu ---- */
  function Annonce(app, v) {
    this.app = app;
    this.t = 0;
    this.b = app.jeu.b(v.id);
    this.arme = BZ.armeParId(v.arme);
    this.muet = true;
    app.ui.montrer('phrase', false);
    var r = app.rendu,
      n = document.createElement('canvas');
    n.width = n.height = 360;
    BZ.icone(n, this.arme.dessin, r.style);
    this.icone = n;
    r.cam.cine = { x: this.b.x, y: this.b.y - 40, z: 1.3, vite: 4 };
    r.sansVisee = true;
    r.spectacle = this.dessiner.bind(this);
    r.acteurs.forEach(function (q) {
      q.occupe = null;
      q.sentir(q.id === v.id ? 'danse' : 'panique', 2.5);
    });
  }
  P = Annonce.prototype;
  P.avancer = function (dt) {
    if ((this.t += dt) > 3 + BZ.NARRATIF.plus) this.passer();
  };
  P.passer = Victoire.prototype.passer;
  P.dessiner = function (ctx, l, h) {
    var s = this.app.rendu.style,
      t = this.t,
      a = Math.min(1, t * 5, (3 + BZ.NARRATIF.plus - t) * 5),
      k = 1 + 1.4 * Math.max(0, 1 - t / 0.2),
      T = h * 0.36 * k * (1 + 0.03 * Math.sin(t * 6));
    ctx.save();
    ctx.globalAlpha = Math.max(0, a) * 0.72;
    ctx.fillStyle = s === 'anime' ? '#17122a' : '#ffffff';
    ctx.fillRect(0, 0, l, h);
    ctx.globalAlpha = Math.max(0, a);
    ctx.translate(l / 2, h * 0.42);
    ctx.rotate(Math.sin(t * 5) * 0.06);
    ctx.drawImage(this.icone, -T / 2, -T / 2, T, T);
    ctx.restore();
    bandes(ctx, s, l, h, lisse(t / 0.3));
    a = Math.max(0, a);
    titre(ctx, s, 'ATTENTION !', l / 2, h * 0.2, Math.min(l * 0.09, h * 0.13), a * (0.75 + 0.25 * Math.cos(t * 9)), rouge(s), l * 0.9);
    titre(
      ctx,
      s,
      'Maintenant, ' + this.b.nom + ' dispose ' + this.arme.annonce + '.',
      l / 2,
      h * 0.69,
      Math.max(20, h * 0.062),
      a,
      null,
      l * 0.92
    );
    titre(
      ctx,
      s,
      'Tenez-vous à carreau.',
      l / 2,
      h * 0.79,
      Math.max(18, h * 0.05),
      a * Math.min(1, Math.max(0, t - 0.7) * 4),
      or(s),
      l * 0.9
    );
  };
  BZ.Annonce = Annonce;
})();
