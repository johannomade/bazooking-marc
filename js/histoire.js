/* La grande cinématique d'intro, en 33 secondes : la réunion de 11 h, la machine à café en panne, puis la bagarre.
   Elle est jouée à la première partie après l'ouverture de la page ; un clic la passe. Affichage seulement.
   Ses textes sont dans js/donnees/phrases.js (BZ.HISTOIRE). Les scènes se dessinent dans un cadre de 1600 sur 900. */
(function () {
  'use strict';
  var BZ = window.BZ;
  var C = BZ.cinema,
    lisse = C.lisse,
    PI2 = Math.PI * 2;
  var L = 1600,
    H = 900;

  /* Les scènes, dans l'ordre : nom et durée en secondes. Chacune reste assez longtemps pour être comprise. */
  var SCENES = [
    ['immeuble', 3.3],
    ['reunion', 4.6],
    ['machine', 6.6],
    ['silence', 4.1],
    ['armes', 3.6],
    ['bagarre', 4.2],
    ['logo', 4.7]
  ];
  var DEBUT = {},
    DUREE = 0;
  SCENES.forEach(function (s) {
    DEBUT[s[0]] = DUREE;
    DUREE += s[1];
  });
  var LENT = 0.7; // la bagarre se joue un peu au ralenti : 4,2 secondes en durent 6
  var PANNE = 3; // dans la scène de la machine : le moment où elle lâche

  var CHAUFFE = 1.9; // elle commence à trembler
  var ZF = 2.2; // les explosions du jeu, agrandies pour ces scènes

  function borne(x) {
    return Math.max(0, Math.min(1, x));
  }

  function Histoire(app) {
    var t = this,
      r = app.rendu;
    this.app = app;
    this.t = 0;
    this.fini = false;
    this.muet = true;
    this.fumee = [];
    this.fx = new BZ.Effets(r.style);
    this.mots = []; // « BOUM ! », « PAF ! »
    this.vols = {}; // ceux que les explosions envoient valser
    this.gens = this._gens();
    this.actes = this._actes();
    r.sansVisee = true;
    r.spectacle = function (ctx, l, h) {
      t.dessiner(ctx, l, h);
    };
    // tant que la scène remplit l'image, la carte derrière n'est pas dessinée
    r.spectacle.plein = function () {
      return t.t < DEBUT.logo;
    };
    BZ.Son.musique(false); // la musique attend la première explosion
  }
  var P = Histoire.prototype;

  /* Sept personnes : Marc, puis ceux de la partie ; à deux ou trois joueurs, des collègues complètent la salle. */
  P._gens = function () {
    var l = this.app.jeu.etat.bonshommes.slice(0, 7),
      noms = l.map(function (b) {
        return b.nom;
      });
    BZ.COMBATTANTS.forEach(function (b) {
      if (l.length < 7 && noms.indexOf(b.nom) < 0) l.push(b);
    });
    return l.map(function (b, i) {
      var a = new BZ.Acteur(-1 - i);
      a.t = i * 0.73;
      return {
        a: a,
        b: Object.assign({}, b, { id: -1 - i, etat: 'debout', mort: false, tampons: 0, x: 0, y: 0, vx: 0, vy: 0, cibleX: null, dir: 1, saut: 0 })
      };
    });
  };

  var CRIE = 0.95, // fin du silence
    IMPR = 1.3, // l'imprimante touche le sol
    FUSEE = 1.85; // Marc passe à cheval sur la machine à café

  /* Ce qui arrive une seule fois : [seconde, action]. Les bruits et les humeurs. */
  P._actes = function () {
    var t = this,
      g = this.gens,
      l = [],
      T = BZ.HISTOIRE,
      d;
    function a(s, f) {
      l.push([d + s, f]);
    }
    function son(s, v) {
      a(s, function () {
        BZ.Son.evenement(v, t.app.jeu);
      });
    }
    function humeur(s, qui, h, duree) {
      a(s, function () {
        qui.forEach(function (i) {
          g[i].a.sentir(h, duree);
        });
      });
    }
    function boum(s, x, y, r, mot, creux) {
      a(s, function () {
        t.fx.explosion(x / ZF, y / ZF, r / ZF, 0, creux || '#d9a066', true);
        if (mot) t.mots.push({ x: x, y: y - r * 0.9, txt: mot, t: 0, a: (t.mots.length % 2 ? 1 : -1) * 0.13 });
      });
      son(s, { t: 'explosion', r: r * 0.75, arme: 'bazooka' });
    }
    function vole(s, i, x, y, vx, vy, vr) {
      a(s, function () {
        g[i].a.sentir('danse', 9);
        t.vols[i] = { x: x, y: y, vx: vx, vy: vy, a: 0, vr: vr };
      });
    }
    function vider(s) {
      a(s, function () {
        t.fx.vider();
        t.mots = [];
        t.vols = {};
      });
    }
    d = DEBUT.immeuble;
    humeur(0, [0, 1, 2, 3], 'regarde', 9);
    son(0.05, { t: 'introMatin' });
    son(0.75, { t: 'introCoucou' });
    son(1.25, { t: 'introSifflet', haut: false });
    d = DEBUT.reunion;
    humeur(0, [1], 'salue', 9);
    humeur(0, [0, 2, 3, 4, 5, 6], 'ennui', 9);
    [0.05, 0.75, 1.45, 2.15, 2.85, 3.55].forEach(function (s) {
      son(s, { t: 'parle' });
    });
    son(0.8, { t: 'introRonfle' });
    son(2.05, { t: 'introBonk' });
    a(2.05, function () {
      t.mots.push({ x: 470, y: 500, txt: T.bonk, t: 0, a: -0.15 });
    });
    d = DEBUT.machine;
    vider(0);
    humeur(0, [0], 'danse', CHAUFFE);
    humeur(CHAUFFE, [0], 'regarde', PANNE - CHAUFFE);
    humeur(PANNE, [0], 'panique', 9);
    son(0.1, { t: 'introPouet', h: 1.4 });
    son(CHAUFFE, { t: 'surchauffe', d: PANNE - CHAUFFE });
    son(CHAUFFE + 0.3, { t: 'introRessort' });
    boum(PANNE, 985, 420, 230, T.bruits[0], '#e2413b');
    a(PANNE, function () {
      t.fx.gouttes(985 / ZF, 420 / ZF, 90, 620);
    });
    son(PANNE + 0.05, { t: 'introPanne' });
    son(PANNE + 0.55, { t: 'introRessort' });
    son(PANNE + 0.9, { t: 'tampon', touches: [1] });
    son(PANNE + 1.15, { t: 'introTrombone' });
    d = DEBUT.silence;
    vider(0);
    humeur(0, [0, 1, 2, 3, 4, 5, 6], 'fige', CRIE);
    son(0.1, { t: 'introGrillon' });
    son(0.5, { t: 'introGrillon' });
    humeur(CRIE, [0, 2, 4, 6], 'moque', 9);
    humeur(CRIE, [1, 3, 5], 'poing', 9);
    [0, 1, 2, 3].forEach(function (i) {
      son(CRIE + i * 0.38, { t: 'introCrie', h: [1, 1.5, 0.75, 1.9][i] });
    });
    d = DEBUT.armes;
    [0, 1, 2, 3].forEach(function (i) {
      son(i * 0.42, { t: 'introArme' });
      son(i * 0.42 + 0.1, { t: 'introPouet', h: 0.8 + i * 0.22 });
    });
    d = DEBUT.bagarre;
    vider(0);
    son(0.2, { t: 'tir', arme: 'bazooka' });
    son(0.28, { t: 'tir', arme: 'bazooka' });
    boum(0.55, 800, 430, 230, T.bruits[1]);
    vole(0.55, 1, 800, 560, 260, -1250, 11);
    son(0.6, { t: 'introSifflet', haut: true });
    boum(0.95, 390, 640, 210, T.bruits[2]);
    vole(0.95, 2, 300, 760, -330, -1150, -9);
    vole(0.95, 3, 480, 760, 420, -1350, 13);
    son(1, { t: 'introPouet', h: 1.7 });
    son(1.05, { t: 'introSifflet', haut: false });
    son(IMPR, { t: 'introBonk' });
    son(IMPR + 0.08, { t: 'introRessort' });
    a(IMPR, function () {
      t.fx.secousse = 1;
      t.fx.eclats(1120 / ZF, 560 / ZF, 16, '#dfe4ee', 520);
      t.mots.push({ x: 1120, y: 390, txt: T.bruits[3], t: 0, a: 0.12 });
    });
    son(FUSEE, { t: 'jet' });
    son(FUSEE + 0.1, { t: 'introCrie', h: 1.7 });
    boum(FUSEE + 0.3, 330, 690, 170, '');
    boum(FUSEE + 0.55, 760, 700, 190, T.bruits[4]);
    boum(FUSEE + 0.8, 1180, 690, 200, '');
    vole(FUSEE + 0.8, 6, 1120, 760, 300, -1300, 14);
    son(FUSEE + 0.85, { t: 'introPouet', h: 1 });
    boum(3.05, 800, 450, 420, '');
    d = DEBUT.logo;
    a(0, function () {
      t._carte();
    });
    [0.02, 0.45, 0.85, 1.3].forEach(function (s, i) {
      a(s, function () {
        t._boum(i);
      });
    });
    son(0.25, { t: 'introRessort' });
    son(1.35, { t: 'introPouet', h: 1.2 });
    a(0.1, function () {
      BZ.Son.musique(true);
    });
    return l.sort(function (x, y) {
      return x[0] - y[0];
    });
  };

  P.avancer = function (dt) {
    var t = this,
      j = this.app.jeu;
    if (this.t >= DEBUT.bagarre && this.t < DEBUT.logo) dt *= LENT;
    this.t += dt;
    while (this.actes.length && this.t >= this.actes[0][0]) this.actes.shift()[1]();
    this.gens.forEach(function (q) {
      q.a.avancer(j, q.b, dt, {});
    });
    this.fx.avancer(dt, null);
    if (this.fx.style === 'graphe')
      this.fx.boums = this.fx.boums.filter(function (q) {
        return q.t < 0.75; // sinon les cercles cachent la suite
      });
    this.mots = this.mots.filter(function (q) {
      return (q.t += dt) < 0.8;
    });
    for (var i in this.vols) {
      var v = this.vols[i];
      v.vy += 2300 * dt;
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.a += v.vr * dt;
    }
    // la fumée de la machine à café
    var u = this.t - DEBUT.machine;
    if (u > CHAUFFE && u < SCENES[2][1] && Math.random() < (u < PANNE ? 0.5 : 0.6))
      this.fumee.push({ x: 900 + Math.random() * 180, y: 190, r: 14 + Math.random() * 16, vx: Math.random() * 40 - 20, t: 0, n: u > PANNE });
    this.fumee = this.fumee.filter(function (q) {
      q.t += dt;
      q.x += q.vx * dt;
      q.y -= 110 * dt;
      q.r += 26 * dt;
      return q.t < 1.4;
    });
    if (t.t >= DUREE) this.passer();
  };

  /* Retour sur la vraie carte : de près d'abord, puis on découvre qu'ils sont minuscules sur un bureau. */
  P._carte = function () {
    var r = this.app.rendu,
      cam = r.cam,
      yo = this.app.jeu.etat.bonshommes[0],
      z = cam.zoomProche();
    r.effets.vider();
    cam.x = yo.x;
    cam.y = yo.y - 60;
    cam.z = 1.25 * z;
    cam.cine = { x: yo.x, y: yo.y - 60, z: 1.25, vite: 5 };
    r.acteurs.forEach(function (q) {
      q.occupe = null;
      q.sentir('panique', 2.6);
    });
  };
  P._boum = function (i) {
    var r = this.app.rendu,
      cam = r.cam,
      yo = this.app.jeu.etat.bonshommes[0],
      d = yo.x < 1600 ? 1 : -1;
    r.effets.explosion(yo.x + d * [240, -330, 620, 1100][i], yo.y - [70, 160, 120, 260][i], [150, 120, 170, 190][i], 0, '#d9a066', true);
    BZ.Son.evenement({ t: 'explosion', r: 150, arme: 'bazooka' }, this.app.jeu);
    if (i === 1) cam.cine = { x: 1600, y: 970, z: cam.zoomTable() / cam.zoomProche(), vite: 2.4 };
  };

  P.passer = function () {
    if (this.fini) return;
    this.fini = true;
    var r = this.app.rendu;
    r.cam.cine = null;
    r.spectacle = null;
    r.sansVisee = false;
    BZ.Son.musique(true);
    this.app.finIntro();
  };

  /* ------------------------------------------------ le dessin */
  P.dessiner = function (ctx, l, h) {
    var s = this.app.rendu.style,
      t = this.t,
      i = 0;
    while (i < SCENES.length - 1 && t >= DEBUT[SCENES[i + 1][0]]) i++;
    var nom = SCENES[i][0],
      u = t - DEBUT[nom],
      reste = SCENES[i][1] - u,
      c = new BZ.Crayon(ctx, s);
    this.phase = Math.floor(t * 7) % 24;
    ctx.save();
    if (nom !== 'logo') papier(ctx, l, h, s);
    this['_' + nom](ctx, c, l, h, u, reste);
    ctx.restore();
    // un petit éclair entre deux scènes ; un grand pour l'explosion
    var e = nom === 'logo' ? 1 - u / 0.7 : i > 0 ? 0.55 * (1 - u / 0.16) : 0;
    if (e > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + e + ')';
      ctx.fillRect(0, 0, l, h);
    }
    if (i === 0 && u < 0.3) {
      ctx.fillStyle = 'rgba(23, 18, 42, ' + (1 - u / 0.3) + ')';
      ctx.fillRect(0, 0, l, h);
    }
    C.bandes(ctx, s, l, h, nom === 'logo' ? lisse(reste / 0.5) : 1);
    var T = BZ.HISTOIRE;
    if (nom === 'immeuble') legende(ctx, s, l, h, T.immeuble, u, reste);
    if (nom === 'reunion') legende(ctx, s, l, h, T.reunion, u, reste);
    if (nom === 'machine') {
      if (u < PANNE) legende(ctx, s, l, h, T.cafe, u, PANNE - u);
      else legende(ctx, s, l, h, T.panne, u - PANNE, reste);
    }
    if (nom === 'silence') legende(ctx, s, l, h, T.silence, u - 0.15, reste);
    if (nom === 'armes') legende(ctx, s, l, h, T.armes, u, reste);
    if (nom === 'bagarre') legende(ctx, s, l, h, T.bagarre, u, reste);
  };

  /* Le sous-titre, écrit dans la bande du bas. */
  function legende(ctx, s, l, h, txt, u, reste) {
    var a = Math.min(1, u * 4, reste * 5),
      T = Math.max(17, h * 0.05),
      max = Math.max(l * 0.5, l - 380); // à droite, « Clique pour passer » garde sa place
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + T + 'px ' + BZ.POLICES[s];
    T = Math.min(T, (T * max) / ctx.measureText(txt).width);
    ctx.font = 'bold ' + T + 'px ' + BZ.POLICES[s];
    ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, l / 2, h * 0.942);
    ctx.restore();
  }

  /* La feuille de chaque style. */
  function papier(ctx, l, h, s) {
    var p = Math.max(16, h / 28),
      i;
    ctx.fillStyle = s === 'anime' ? '#7f97c6' : s === 'cahier' ? '#fbf9ec' : '#ffffff';
    ctx.fillRect(0, 0, l, h);
    if (s === 'anime') return;
    ctx.strokeStyle = s === 'cahier' ? 'rgba(90, 140, 210, .28)' : 'rgba(35, 48, 77, .1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (i = p; i < h; i += p) {
      ctx.moveTo(0, i);
      ctx.lineTo(l, i);
    }
    for (i = p; i < l; i += p) {
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
    }
    ctx.stroke();
  }

  /* Place le cadre de 1600 sur 900 dans l'image ; (cx, cy) est au centre, z rapproche. */
  P._cadre = function (ctx, c, l, h, cx, cy, z) {
    var k = Math.min(l / L, h / H) * z;
    var q = Math.min(1, this.fx.secousse) * 16 * k;
    ctx.translate(l / 2 + Math.sin(this.t * 71) * q, h / 2 + Math.cos(this.t * 83) * q);
    ctx.scale(k, k);
    ctx.translate(-cx, -cy);
    c.debut(ctx, 1 / k, this.phase);
  };
  /* Un bonhomme, pieds en (x, y), e fois sa taille. */
  P._un = function (ctx, c, i, x, y, e, dir, o) {
    var q = this.gens[i];
    q.b.dir = dir;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(e, e);
    var px = c.px;
    c.px = px / e;
    q.a.dessiner(c, q.b, Object.assign({ gros: 1 }, o));
    c.px = px;
    ctx.restore();
  };
  /* Les explosions, puis les gros mots par-dessus. */
  P._effets = function (ctx, c) {
    var px = c.px,
      s = c.style;
    ctx.save();
    ctx.scale(ZF, ZF);
    c.px = px / ZF;
    this.fx.dessinerGrains(c, { x0: -500, x1: 1400, y0: -500, y1: 900 });
    this.fx.dessinerBoums(c, {
      coupe: function () {
        return true; // les mots sont écrits ici, en plus gros
      }
    });
    c.px = px;
    ctx.restore();
    this.mots.forEach(function (q) {
      var k = q.t < 0.12 ? 0.3 + (q.t / 0.12) * 1.1 : 1.4 - 0.4 * lisse((q.t - 0.12) / 0.12),
        p = [];
      ctx.save();
      ctx.globalAlpha = borne((0.8 - q.t) * 6);
      ctx.translate(q.x, q.y);
      ctx.rotate(q.a);
      ctx.scale(k, k);
      ctx.font = 'bold 74px ' + BZ.POLICES[s];
      var w = ctx.measureText(q.txt).width / 2 + 46;
      for (var i = 0; i < 28; i++) {
        var a = (i / 28) * PI2,
          r = i % 2 ? 1 : 1.32;
        p.push(Math.cos(a) * w * r, Math.sin(a) * 74 * r);
      }
      c.forme(p, { f: '#ffe14d', e: 7, h: 0 });
      c.texte(q.txt, 0, 4, 74, { f: '#e2413b' });
      ctx.restore();
    });
  };
  /* Une bulle de parole ; sa pointe descend vers (x, y). */
  function bulle(ctx, c, x, y, txt, T, a) {
    if (a <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    var k = lisse(a * 1.2);
    ctx.scale(k, k);
    ctx.font = 'bold ' + T + 'px ' + BZ.POLICES[c.style];
    var w = ctx.measureText(txt).width / 2 + T * 0.7,
      b = T * 0.7,
      g = T * 1.9,
      q = T * 0.45;
    c.forme(
      [-w + q, -b - g, w - q, -b - g, w, -b - g + q, w, -b - q, w - q, -b, T * 0.4, -b, 0, 0, -T * 0.4, -b, -w + q, -b, -w, -b - q, -w, -b - g + q],
      { f: '#fffdf4', e: 4, h: 0 }
    );
    c.texte(txt, 0, -b - g / 2, T, { f: '#221c33' });
    ctx.restore();
  }

  /* 1. L'immeuble au petit matin. On plonge dans la fenêtre de la salle de réunion. */
  P._immeuble = function (ctx, c, l, h, u, reste) {
    var plonge = lisse(1 - reste / 0.55),
      z = 1 + u * 0.08 + plonge * plonge * 9,
      an = c.style === 'anime',
      i,
      j;
    if (an) {
      var ciel = ctx.createLinearGradient(0, 0, 0, h);
      ciel.addColorStop(0, '#5f8fd6');
      ciel.addColorStop(0.6, '#ffc98f');
      ciel.addColorStop(1, '#ff9f7a');
      ctx.fillStyle = ciel;
      ctx.fillRect(0, 0, l, h);
    }
    this._cadre(ctx, c, l, h, 800, 392 + plonge * 38, z);
    c.cercle(1250, 470 - u * 28, 74, { f: '#ffe27a', e: 5 });
    [
      [130, 470],
      [420, 700],
      [860, 330],
      [1330, 250]
    ].forEach(function (q, n) {
      var x = ((q[0] + u * (14 + n * 5) + 200) % 2000) - 200,
        y = 150 + ((n * 83) % 190);
      if (n !== 2) c.forme([x - 80, y, x - 62, y - 26, x - 26, y - 30, x, y - 52, x + 38, y - 30, x + 70, y - 26, x + 86, y], { f: '#ffffff', e: 4 });
    });
    // les voisins
    [
      [-560, 420, 260],
      [-260, 330, 240],
      [40, 520, 230],
      [290, 400, 210],
      [1110, 560, 220],
      [1360, 380, 250],
      [1640, 480, 270],
      [1950, 350, 260]
    ].forEach(function (q) {
      c.rect(q[0], q[1], q[2], 1000, { f: '#6a6f9c', e: 5, h: 16 });
    });
    // le nôtre, avec l'horloge et la salle allumée
    c.rect(520, 175, 560, 1000, { f: '#e2805f', e: 7, h: 22 });
    c.rect(495, 150, 610, 40, { f: '#b9573f', e: 6 });
    var neuf = u > 0.7;
    c.rect(700, 78, 200, 74, { f: '#231d33', e: 6, h: 0 });
    if (an) c.texte(neuf ? '11:00' : '10:59', 800, 117, 54 * (neuf ? 1 + 0.25 * Math.max(0, 1 - (u - 0.7) * 4) : 1), { f: neuf ? '#ff6b57' : '#7dff8a' });
    else c.texte(neuf ? '11:00' : '10:59', 800, 117, 54, { f: '#c9252c' });
    for (j = 0; j < 5; j++)
      for (i = 0; i < 4; i++) {
        var x = 556 + i * 128,
          y = 225 + j * 150;
        if (j === 1 && (i === 1 || i === 2)) continue;
        c.rect(x, y, 104, 96, { f: (i * 3 + j * 5) % 7 === 0 ? '#ffe9a0' : '#8fc3ea', e: 5, h: 12 });
        c.trait([x + 52, y, x + 52, y + 96], { e: 4 });
      }
    // la salle de réunion : trois têtes derrière la vitre
    c.rect(684, 375, 232, 112, { f: '#fff0a8', e: 7, h: 0 });
    ctx.save();
    ctx.beginPath();
    ctx.rect(684, 375, 232, 104);
    ctx.clip();
    for (i = 0; i < 4; i++) this._un(ctx, c, i, 722 + i * 52, 497, 1.35, i < 2 ? 1 : -1);
    ctx.restore();
    c.rect(684, 474, 232, 14, { f: '#b9573f', e: 4, h: 0 });
    // un pigeon passe
    var px = 1500 - u * 700,
      py = 300 + Math.sin(u * 5) * 20,
      aile = Math.sin(u * 22) * 26;
    c.trait([px - 34, py - aile, px, py, px + 34, py - aile], { e: 8 });
  };

  /* La salle de réunion, sans les gens. */
  P._mur = function (ctx, c, rouge) {
    var an = c.style === 'anime';
    if (an) {
      ctx.fillStyle = rouge ? '#8f4a63' : '#7f97c6';
      ctx.fillRect(-900, -500, 3400, 1130);
      ctx.fillStyle = rouge ? '#74384f' : '#6b82b3';
      ctx.fillRect(-900, 470, 3400, 160);
      ctx.fillStyle = '#4c4668';
      ctx.fillRect(-900, 620, 3400, 900);
    }
    c.trait([-900, 620, 2500, 620], { e: 6 });
    // l'horloge s'affole pendant la réunion
    var m = this.t < DEBUT.machine ? Math.max(0, this.t - DEBUT.reunion) * 5 : 15.5;
    c.cercle(290, 260, 74, { f: '#fffdf4', e: 7, h: 0 });
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * PI2;
      c.trait([290 + Math.cos(a) * 56, 260 + Math.sin(a) * 56, 290 + Math.cos(a) * 64, 260 + Math.sin(a) * 64], { e: 4, simple: 1 });
    }
    main(-Math.PI / 1.5 + m / 12, 34, 9, '#221c33');
    main(-Math.PI / 2 + m, 52, 6, '#e2413b');
    c.cercle(290, 260, 6, { f: '#221c33', e: 0, s: null, h: 0, simple: 1 });
    function main(a, r, e, s) {
      c.trait([290, 260, 290 + Math.cos(a) * r, 260 + Math.sin(a) * r], { s: s, e: e, simple: 1 });
    }
    // la plante verte, seul témoin
    c.trait([1370, 520, 1352, 400, 1330, 340], { s: '#2f9e62', e: 12 });
    c.trait([1370, 520, 1376, 380, 1370, 290], { s: '#38b06e', e: 12 });
    c.trait([1370, 520, 1396, 400, 1422, 350], { s: '#2f9e62', e: 12 });
    c.forme([1322, 510, 1418, 510, 1404, 620, 1336, 620], { f: '#d8843f', e: 6 });
  };
  P._table = function (ctx, c, tasses) {
    c.forme([150, 676, 1450, 676, 1530, 748, 70, 748], { f: '#e8ab6c', e: 6, h: 0 });
    c.rect(70, 748, 1460, 400, { f: '#b8733a', e: 6, h: 26 });
    [300, 530, 760, 990, 1240].forEach(function (x, i) {
      c.forme([x - 46, 726, x - 34, 696, x + 30, 696, x + 26, 726], { f: '#fffdf4', e: 3, h: 0 });
      c.trait([x - 30, 706, x + 18, 706], { e: 2.4, simple: 1 });
      c.trait([x - 34, 715, x + 10, 715], { e: 2.4, simple: 1 });
      if (tasses) tasse(c, x + 78, 722, 1, i % 2 ? '#ff6b57' : '#19d3ee');
    });
  };
  function tasse(c, x, y, k, f) {
    c.trait([x + 15 * k, y - 32 * k, x + 29 * k, y - 28 * k, x + 27 * k, y - 12 * k, x + 13 * k, y - 10 * k], { e: 6 * k });
    c.forme([x - 17 * k, y - 38 * k, x + 17 * k, y - 38 * k, x + 13 * k, y, x - 13 * k, y], { f: f, e: 4 * k, h: 5 });
  }
  /* Ce que la table cache ne se dessine pas : dans le cahier et le graphique, on le verrait à travers. */
  function derriere(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-900, -500, 3400, 1176);
    ctx.clip();
  }
  var PLACES = [
    [2, 330],
    [3, 510],
    [4, 690],
    [0, 870],
    [5, 1050],
    [6, 1230]
  ];

  /* 2. La réunion. Diapo sur diapo, l'horloge s'affole, tout le monde s'endort. */
  P._reunion = function (ctx, c, l, h, u) {
    var t = this,
      T = BZ.HISTOIRE,
      n = Math.min(T.diapos.length - 1, Math.floor(u / 0.75)),
      f = u - n * 0.75;
    this._cadre(ctx, c, l, h, 800, 450 + 10 * lisse(u / 3), 1 + 0.08 * lisse(u / 3));
    this._mur(ctx, c);
    // l'écran
    c.rect(410, 135, 600, 335, { f: '#59617a', e: 7, h: 0 });
    c.rect(428, 152, 564, 300, { f: '#fffdf4', e: 4, h: 0 });
    ctx.save();
    ctx.translate(710, 0);
    var arrive = 0.7 + 0.3 * lisse(f / 0.18);
    ctx.scale(arrive, 1);
    var d = T.diapos[n],
      taille = 44;
    ctx.font = 'bold ' + taille + 'px ' + BZ.POLICES[c.style];
    taille = Math.min(taille, (taille * 520) / ctx.measureText(d[1]).width);
    c.texte(d[1], 0, 205, taille, { f: '#2b3a8c' });
    if (n % 2) {
      // un graphique qui descend
      [120, 92, 66, 40, 22].forEach(function (q, i) {
        c.rect(-190 + i * 80, 405 - q, 54, q, { f: ['#38c172', '#a8e05f', '#ffd23f', '#ff8a2b', '#e2413b'][i], e: 4, h: 6 });
      });
    } else
      [262, 304, 346].forEach(function (y, i) {
        c.cercle(-215, y, 8, { f: '#e2413b', e: 0, s: null, h: 0, simple: 1 });
        c.trait([-190, y, 200 - i * 70, y], { s: '#8b93a8', e: 9 });
      });
    c.texte(d[0] + ' / 148', 0, 428, 25, { f: '#59617a' });
    ctx.restore();
    this._un(ctx, c, 1, 1122, 626, 4.1, -1);
    bulle(ctx, c, 1142, 395, T.blabla, 30 + 5 * Math.sin(u * 7), Math.min(1, u * 3));
    // les autres, assis derrière la table : ils piquent du nez
    derriere(ctx);
    PLACES.forEach(function (p, i) {
      var dort = lisse((u - 0.35 - i * 0.22) / 0.7),
        chute = i === 1 ? 78 * lisse((u - 1.93) / 0.12) : 0; // celui-là tombe le nez sur la table
      t._un(ctx, c, p[0], p[1] - 20, 790 + chute + dort * 16 + Math.sin(u * 1.7 + i) * 4 * dort, 4.3, i < 3 ? 1 : -1, { regard: dort * 0.5 });
      if (dort > 0.7 && i !== 4) // pas sur la figure de celui qui parle
        for (var k = 0; k < 3; k++) {
          var v = (u * 0.9 + k / 3 + i * 0.21) % 1;
          ctx.save();
          ctx.globalAlpha = Math.sin(v * Math.PI);
          c.texte('Z', p[1] + 40 + v * 46, 560 - v * 130, 24 + v * 30, { f: c.style === 'anime' ? '#ffffff' : '#2342b0', halo: c.style === 'anime' ? '#221c33' : null });
          ctx.restore();
        }
    });
    ctx.restore();
    this._table(ctx, c, true);
    this._effets(ctx, c);
  };

  /* 3. La machine à café : on y croit, elle chauffe, elle lâche. */
  P._machine = function (ctx, c, l, h, u) {
    var T = BZ.HISTOIRE,
      an = c.style === 'anime',
      hs = u >= PANNE,
      k = hs ? 0 : borne((u - CHAUFFE) / (PANNE - CHAUFFE)),
      z = 1 + 0.12 * k + (hs ? 0.12 * (1 - lisse((u - PANNE) / 0.3)) : 0);
    this._cadre(ctx, c, l, h, 800 + 60 * k, 450 - 10 * k, z);
    if (an) {
      ctx.fillStyle = hs ? '#5f6a94' : '#63b3a4';
      ctx.fillRect(-900, -500, 3400, 1500);
      ctx.fillStyle = hs ? '#6b77a3' : '#74c2b3';
      for (var i = -900; i < 2500; i += 200) ctx.fillRect(i, -500, 100, 1500);
    }
    // le mot sur le mur
    c.forme([240, 175, 560, 165, 566, 290, 246, 300], { f: '#ffe45c', e: 5, h: 0 });
    c.texte(T.affiche[0], 402, 212, 32, { f: '#221c33' });
    c.texte(T.affiche[1], 404, 256, 32, { f: '#221c33' });
    c.cercle(402, 176, 9, { f: '#e2413b', e: 3, h: 0 });
    // la machine
    ctx.save();
    var saute = hs ? borne((u - PANNE) / 0.55) : 0, // elle décolle, fait un tour et retombe de travers
      bond = Math.sin(saute * Math.PI) * 330,
      tasse2 = hs && saute === 1 ? Math.max(0, 1 - (u - PANNE - 0.55) / 0.3) * Math.sin((u - PANNE) * 40) * 0.12 : 0;
    ctx.translate(985 + Math.sin(u * 71) * 16 * k, 482 - bond + Math.sin(u * 57) * 11 * k);
    ctx.rotate(Math.sin(u * 38) * 0.09 * k + (hs ? lisse(saute) * PI2 + 0.05 : 0));
    var e = 2.62 * (1 + 0.08 * k * k);
    ctx.scale(e * (1 + 0.14 * k * Math.sin(u * 30) + tasse2), e * (1 - 0.14 * k * Math.sin(u * 30) - tasse2));
    var px = c.px;
    c.px = px / e;
    BZ.dessins.machineCafe(c, { t: u * (1 + 2 * k), vie: hs ? 0.12 : 0.62 - 0.4 * k, rage: k > 0.12, mort: hs, x: -1 });
    c.px = px;
    ctx.restore();
    this.fumee.forEach(function (q) {
      ctx.save();
      ctx.globalAlpha = 0.75 * (1 - q.t / 1.4);
      c.cercle(q.x, q.y, q.r, { f: q.n ? '#59546e' : '#ffffff', e: an ? 0 : 2, s: an ? null : undefined, h: 7, simple: 1 });
      ctx.restore();
    });
    // le meuble
    c.rect(640, 714, 2000, 500, { f: '#8a5a3c', e: 7, h: 24 });
    c.rect(612, 690, 2000, 32, { f: '#f1e4cf', e: 6, h: 0 });
    c.rect(700, 762, 260, 300, { f: '#a56c48', e: 5, h: 0 });
    c.rect(1000, 762, 260, 300, { f: '#a56c48', e: 5, h: 0 });
    // Marc et sa tasse vide
    this._un(ctx, c, 0, 430, 800, 5.6, 1);
    tasse(c, 675, 690, 1.35, '#19d3ee');
    if (u > 0.15 && u < CHAUFFE + 0.2) bulle(ctx, c, 455, 470, T.yoAvant, 40, Math.min(1, (u - 0.15) * 8, (CHAUFFE + 0.2 - u) * 8));
    if (u > PANNE + 0.35) bulle(ctx, c, 455, 530, T.yoApres, 52, Math.min(1, (u - PANNE - 0.35) * 8));
    // la pancarte tombe comme un coup de tampon
    var v = borne((u - PANNE - 0.75) / 0.15);
    if (v > 0) {
      ctx.save();
      ctx.translate(1000, 405);
      ctx.rotate(-0.14);
      ctx.scale(3 - 2 * v, 3 - 2 * v);
      ctx.globalAlpha = v;
      c.rect(-215, -58, 430, 116, { f: '#fff2f0', s: '#d8221a', e: 11, h: 0 });
      c.texte(T.pancarte, 0, 3, 72, { f: '#d8221a' });
      ctx.restore();
    }
    this._effets(ctx, c);
  };

  /* 4. Un grand silence, puis tout le monde accuse tout le monde. */
  P._silence = function (ctx, c, l, h, u) {
    var t = this,
      crie = u > CRIE,
      T = BZ.HISTOIRE,
      z = crie ? 1.08 + 0.01 * Math.sin(u * 40) : 1 + 0.13 * lisse(u / CRIE);
    this._cadre(ctx, c, l, h, 800, 465, z);
    this._mur(ctx, c, true);
    derriere(ctx);
    this._un(ctx, c, 1, 1390, 790, 4.3, -1);
    PLACES.forEach(function (p, i) {
      t._un(ctx, c, p[0], p[1] - 40, 790, 4.3, crie ? (i % 2 ? -1 : 1) : i < 3 ? 1 : -1);
    });
    ctx.restore();
    this._table(ctx, c, true);
    if (!crie) {
      c.texte('…', 800, 360, 190, { f: c.style === 'anime' ? '#ffffff' : '#c9252c' });
      return;
    }
    // chacun montre son voisin
    [
      [0, 330, 1],
      [1, 690, 2],
      [2, 1050, 3],
      [3, 1275, 0]
    ].forEach(function (q, i) {
      var a = u - CRIE - i * 0.38;
      if (a <= 0) return;
      var nom = t.gens[[3, 0, 6, 2][q[2]]].b.nom;
      bulle(ctx, c, q[1] - 40, i % 2 ? 402 : 505, T.accuse[i].replace('{B}', nom), 38 + 2 * Math.sin(u * 13 + i), Math.min(1, a * 9));
    });
  };

  /* 5. Chacun sort son arme : quatre bandes, une par une. */
  P._armes = function (ctx, c, l, h, u) {
    var t = this,
      ordre = [
        [1, 'bazooka', '#e2413b'],
        [2, 'souris', '#ffb62e'],
        [3, 'tampon', '#8b5cf6'],
        [0, 'bazooka', '#1597c4']
      ],
      biais = h * 0.09,
      w = l / 4,
      an = c.style === 'anime';
    if (an) {
      ctx.fillStyle = '#2b2140';
      ctx.fillRect(0, 0, l, h);
    }
    ordre.forEach(function (q, i) {
      var a = u - i * 0.42;
      if (a < 0) return;
      var glisse = (1 - lisse(a / 0.18)) * h * (i % 2 ? 1 : -1),
        g = i ? i * w + biais : -biais,
        d = i < 3 ? (i + 1) * w + biais : l + biais;
      ctx.save();
      ctx.translate(0, glisse);
      var bord = [g, 0, d, 0, i < 3 ? d - 2 * biais : d, h, i ? g - 2 * biais : g, h];
      ctx.save();
      c.chemin(ctx, bord);
      ctx.clip();
      ctx.fillStyle = an ? q[2] : c.style === 'cahier' ? '#fbf9ec' : '#ffffff';
      ctx.fillRect(-biais, 0, l + 2 * biais, h);
      // les rayons, qui tournent
      var x = i * w + w / 2,
        y = h * 0.5;
      ctx.fillStyle = an ? 'rgba(255, 255, 255, .2)' : BZ.couleur.alpha(q[2], 0.2);
      for (var k = 0; k < 12; k++) {
        var b = (k / 12) * PI2 + u * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(b) * h * 1.4, y + Math.sin(b) * h * 1.4);
        ctx.lineTo(x + Math.cos(b + 0.26) * h * 1.4, y + Math.sin(b + 0.26) * h * 1.4);
        ctx.fill();
      }
      var e = Math.min((h * 0.5) / 62, w / 62) * (1 + 0.35 * Math.max(0, 1 - a / 0.25)),
        dir = i < 2 ? 1 : -1;
      c.debut(ctx, 1, t.phase);
      t._un(ctx, c, q[0], x - dir * w * 0.06, h * 0.7, e, dir, { tir: { arme: q[1], angle: dir > 0 ? -0.2 : Math.PI + 0.2 } });
      C.titre(ctx, c.style, t.gens[q[0]].b.nom, x - biais * 0.3, h * 0.79, h * 0.07, borne(a * 5), null, w * 0.8);
      ctx.restore();
      ctx.strokeStyle = an ? '#221c33' : c.style === 'cahier' ? '#2342b0' : '#23304d';
      ctx.lineWidth = h * 0.012;
      c.chemin(ctx, bord);
      ctx.stroke();
      ctx.restore();
    });
  };

  /* 6. La bagarre générale : roquettes, vols planés, une imprimante, et Marc à cheval sur la machine à café. */
  P._bagarre = function (ctx, c, l, h, u) {
    var t = this,
      px = c.px;
    this._cadre(ctx, c, l, h, 800, 465, 1.05 + 0.03 * Math.sin(u * 5));
    this._mur(ctx, c, true);
    function lui(i, x, y, e, dir, arme, angle) {
      var v = t.vols[i];
      if (!v) return t._un(ctx, c, i, x, y, e, dir, { tir: { arme: arme, angle: angle } });
      ctx.save();
      ctx.translate(v.x, v.y - 26 * e);
      ctx.rotate(v.a);
      t._un(ctx, c, i, 0, 26 * e, e, dir);
      ctx.restore();
    }
    if (!this.vols[1]) lui(1, 800, 640, 3.4, 1, 'bazooka', -1.2);
    this._table(ctx, c, false);
    lui(2, 300, 850, 5, 1, 'bazooka', -0.35);
    lui(3, 480, 850, 5, 1, 'souris', -0.12);
    if (u < FUSEE) lui(0, 1300, 850, 5, -1, 'bazooka', Math.PI + 0.35);
    // l'imprimante tombe du ciel : celui de droite finit tout plat
    var tombe = borne((u - IMPR + 0.35) / 0.35),
      plat = u > IMPR && !this.vols[6] ? 0.32 + 0.12 * Math.max(0, 1 - (u - IMPR) / 0.4) * Math.sin(u * 45) : 1;
    ctx.save();
    ctx.translate(1120, 850);
    ctx.scale(2 - plat, plat);
    ctx.translate(-1120, -850);
    lui(6, 1120, 850, 5, -1, 'tampon', Math.PI + 0.12);
    ctx.restore();
    if (tombe > 0 && !this.vols[6]) {
      var rebond = u > IMPR ? Math.abs(Math.sin((u - IMPR) * 9)) * 90 * Math.max(0, 1 - (u - IMPR) / 0.5) : 0;
      objet(1120, (u < IMPR ? -250 + tombe * tombe * 880 : 630) - rebond, u < IMPR ? tombe * 0.4 : 0.06, 10, BZ.dessins.imprimante);
    }
    if (this.vols[1]) lui(1, 0, 0, 3.8, 1);
    // les deux premières roquettes
    var v = borne((u - 0.2) / 0.35);
    if (v > 0 && v < 1)
      [
        [420, 690, 790, 440],
        [1180, 690, 810, 440]
      ].forEach(function (q) {
        var x = q[0] + (q[2] - q[0]) * v,
          y = q[1] + (q[3] - q[1]) * v,
          a = Math.atan2(q[3] - q[1], q[2] - q[0]);
        for (var k = 1; k < 7; k++) {
          ctx.save();
          ctx.globalAlpha = 0.7 - k * 0.09;
          c.cercle(x - Math.cos(a) * k * 30 * v, y - Math.sin(a) * k * 30 * v, 11 + k * 3, { f: '#e8e4f2', e: 0, s: null, h: 0, simple: 1 });
          ctx.restore();
        }
        objet(x, y, a, 3.4, BZ.dessins.roquette);
      });
    // Marc traverse la salle à cheval sur la machine à café
    var f = (u - FUSEE) / 1.15;
    if (f > 0 && f < 1.1) {
      var mx = -260 + f * 2150,
        my = 540 + Math.sin(f * 9) * 35;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(0.16 + Math.sin(u * 14) * 0.07);
      for (var n = 1; n < 9; n++) c.cercle(-130 - n * 46, Math.sin(u * 30 + n) * 16, 34 - n * 3, { f: n % 2 ? '#ffb62e' : '#e8e4f2', e: n < 5 ? 4 : 0, s: n < 5 ? undefined : null, h: 6, simple: 1 });
      ctx.save();
      ctx.scale(1.15, 1.15);
      c.px = px / 1.15;
      BZ.dessins.machineCafe(c, { t: u * 3, vie: 0.7, rage: true, x: 1 });
      c.px = px;
      ctx.restore();
      t._un(ctx, c, 0, -10, -120, 3.7, 1, { tir: { arme: 'bazooka', angle: 0.35 + Math.sin(u * 20) * 0.1 } });
      if (f < 0.85) bulle(ctx, c, 250, -250, BZ.HISTOIRE.yoFonce, 46, Math.min(1, f * 8));
      ctx.restore();
    }
    this._effets(ctx, c);
    function objet(x, y, a, e, dessin) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(e, e);
      c.px = px / e;
      dessin(c);
      c.px = px;
      ctx.restore();
    }
  };

  /* 7. Le titre, sur la vraie carte. */
  P._logo = function (ctx, c, l, h, u, reste) {
    var s = c.style,
      k = borne((u - 0.2) / 0.15),
      saut = u > 0.35 ? 0.16 * Math.exp(-(u - 0.35) * 5) * Math.sin((u - 0.35) * 26) : 0, // il rebondit en arrivant
      a = k * Math.min(1, reste * 3);
    if (k <= 0) return;
    C.titre(ctx, s, 'BAZOOKING', l / 2, h * 0.33, Math.min(l * 0.14, h * 0.24) * (1 + (1 - k) * 1.8) * (1 + saut + 0.02 * Math.sin(u * 8)), a, C.or(s), l * 0.94);
    C.titre(ctx, s, BZ.HISTOIRE.fin, l / 2, h * 0.52, Math.max(20, h * 0.055), Math.min(a, borne((u - 0.7) * 5)), null, l * 0.9);
  };

  BZ.Histoire = Histoire;
  /* Repris par les cinématiques de la campagne (js/scenes.js). */
  BZ.Histoire.outils = { legende: legende, bulle: bulle, papier: papier, tasse: tasse, ZF: ZF };
  BZ.Histoire.DEBUT = DEBUT;
  BZ.Histoire.DUREE = DUREE;
})();
