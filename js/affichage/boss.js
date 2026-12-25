/* Le dessin du boss (la machine à café géante), de ses jets, et de la pluie de codes de l'apocalypse. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var D = BZ.dessins;

  /* Une cafetière à filtre, centrée en (0, 0) : réservoir à gauche, filtre en haut, verseuse en verre au milieu.
     Le café dans la verseuse baisse avec sa vie. o = { t, vie: 0..1, rage: attaque en cours, x: où elle regarde (-1..1), neuve: la remplaçante, avec son nœud } */
  D.machineCafe = function (c, o) {
    var t = o.t || 0,
      rouge = o.neuve ? '#2fbfa8' : o.rage ? '#ff2f25' : '#e2413b',
      sombre = o.neuve ? '#1d8a79' : '#a82622',
      metal = '#c9d0df',
      i;
    // vapeur
    [-46, -14, 18].forEach(function (x, k) {
      var h = o.rage ? 40 : 28,
        l = [];
      for (i = 0; i <= 10; i++) l.push(x + Math.sin(t * 3 + k * 1.7 + i * 0.62) * (2 + i * 0.5), -110 - (h * i) / 10);
      c.trait(l, { s: '#ffffff', e: 5.5 });
    });
    // tuyères qui la tiennent en l'air
    (o.neuve ? [] : [-46, 46]).forEach(function (x, k) {
      var f = 26 + 10 * Math.sin(t * 23 + k * 2);
      c.forme([x - 13, 96, x + 13, 96, x + 6, 96 + f * 0.7, x, 96 + f, x - 6, 96 + f * 0.7], { f: '#ffb62e', e: 2, h: 4 });
      c.forme([x - 14, 84, x + 14, 84, x + 18, 98, x - 18, 98], { f: '#59617a', e: 3 });
    });
    // réservoir d'eau et sa jauge
    c.rect(-74, -70, 38, 142, { f: rouge, e: 4 });
    c.rect(-74, -70, 10, 142, { f: sombre, s: null, h: 5 });
    c.rect(-58, -26, 13, 78, { f: '#eaf6ff', e: 2.6, h: 0 });
    c.rect(-56.5, 6 + Math.sin(t * 5) * 2, 10, 44, { f: '#58b8f0', s: null, h: 4 });
    // socle et plaque chauffante
    c.forme([-76, 66, 76, 66, 80, 88, -80, 88], { f: rouge, e: 4 });
    c.rect(-24, 60, 88, 8, { f: o.rage ? '#ff9a3c' : '#3a3350', e: 2.6, h: 0 });
    c.cercle(-54, 77, 5.5, { f: '#7dff8a', e: 2.2, h: 0 });
    c.rect(28, 72, 34, 10, { f: '#231d33', e: 2, h: 0 });
    // le haut, qui contient le filtre
    c.forme([-76, -88, -66, -100, 60, -100, 72, -88, 72, -48, -76, -48], { f: rouge, e: 4 });
    c.forme([-76, -60, 72, -60, 72, -48, -76, -48], { f: sombre, s: null, h: 5 });
    c.rect(-18, -108, 42, 9, { f: '#2b3048', e: 3, h: 3 });
    c.rect(-62, -90, 46, 22, { f: '#231d33', e: 2.6, h: 0 });
    c.texte(o.neuve ? 'OK' : '11 h', -39, -79, 16, { f: o.rage ? '#ff5a4e' : '#7dff8a' });
    c.cercle(46, -78, 9, { f: metal, e: 2.6, h: 0 });
    c.trait([46, -78, 46 + Math.cos(o.rage ? 0.4 : -1.9) * 7, -78 + Math.sin(o.rage ? 0.4 : -1.9) * 7], { s: '#ff3b2f', e: 2.6 });
    c.forme([-16, -48, 54, -48, 38, -28, 0, -28], { f: '#3a3350', e: 3.2 });
    if (!o.mort) c.trait([19, -28, 19, -8], { s: '#6b3d1c', e: o.rage ? 8 : 4.5 });
    // la verseuse : anse, verre, café, couvercle
    c.trait([56, -8, 80, -8, 82, 30, 60, 44], { e: 13 });
    c.trait([56, -8, 80, -8, 82, 30, 60, 44], { s: '#4b4466', e: 6.5 });
    var verre = [-8, -14, 46, -14, 50, -4, 64, 16, 66, 36, 56, 58, -18, 58, -28, 36, -26, 16, -12, -4],
      haut = 58 - 62 * Math.max(0.12, Math.min(1, o.vie == null ? 1 : o.vie)),
      bout = Math.sin(t * (o.rage ? 16 : 3)) * 2;
    c.forme(verre, { f: '#dff1fb', e: 0, s: null, h: 0 });
    var g = bord(haut + bout, -1),
      d = bord(haut - bout, 1),
      cafe = [g, haut + bout];
    cafe.push(d, haut - bout);
    [16, 36, 58].forEach(function (y) {
      if (y > haut + 3) cafe.push(bord(y, 1), y);
    });
    [58, 36, 16].forEach(function (y) {
      if (y > haut + 3) cafe.push(bord(y, -1), y);
    });
    c.forme(cafe, { f: '#5a2f14', e: 0, s: null, h: 3 });
    c.forme(verre, { e: 4 });
    c.forme([-13, -22, 51, -22, 48, -12, -10, -12], { f: '#2b3048', e: 3, h: 3 });
    c.trait([-19, 20, -20, 36, -14, 48], { s: '#ffffff', e: 4 });
    // le visage, sur la verseuse
    var clin = Math.sin(t * 1.3) > 0.97 ? 0.15 : 1,
      oeil = o.rage ? '#ff6a4e' : '#ffd23f',
      rx = (o.x || 0) * 5;
    [-1, 1].forEach(function (k) {
      var x = 19 + k * 19 + rx;
      if (o.mort) {
        c.trait([x - 8, 8, x + 8, 24], { s: '#ff5a4e', e: 4.5 });
        c.trait([x + 8, 8, x - 8, 24], { s: '#ff5a4e', e: 4.5 });
        return;
      }
      c.ovale(x, 17, 11.5, 11.5 * clin, { f: oeil, e: 2.6, h: 0 });
      c.ovale(x + rx * 0.7, 18, 4.6, 5 * clin, { f: '#231d33', e: c.style === 'anime' ? 0 : 3, h: 0, simple: 1 });
      if (!o.neuve) c.trait([19 + k * 33 + rx, -1, 19 + k * 7 + rx, 9], { e: 7 });
    });
    if (o.neuve) {
      // un sourire, un nœud de cadeau et l'étiquette
      c.trait([2, 38, 8, 46, 19, 50, 30, 46, 36, 38], { e: 8 });
      c.trait([2, 38, 8, 46, 19, 50, 30, 46, 36, 38], { s: '#fffdf4', e: 3.6 });
      c.forme([0, -110, -38, -134, -34, -98], { f: '#ffd23f', e: 3.6 });
      c.forme([0, -110, 38, -134, 34, -98], { f: '#ffd23f', e: 3.6 });
      c.cercle(0, -112, 9, { f: '#ff9a3c', e: 3, h: 0 });
      c.rect(-70, 68, 62, 24, { f: '#fffdf4', e: 2.6, h: 0 });
      c.texte('NEUVE', -39, 80.5, 16, { f: '#e2413b' });
      return;
    }
    c.trait([-2, 46, 6, 39, 13, 45, 20, 38, 27, 45, 34, 39, 40, 46], { e: 6 });
    c.trait([-2, 46, 6, 39, 13, 45, 20, 38, 27, 45, 34, 39, 40, 46], { s: '#fffdf4', e: 3 });
    // les coups reçus
    if (o.vie < 0.5) {
      c.trait([58, 2, 48, 10, 56, 18, 47, 30], { e: 2.4 });
      c.trait([-72, 30, -62, 38, -68, 48, -56, 60], { e: 3 });
      if (o.vie < 0.25) {
        c.trait([10, -98, 18, -86, 8, -76, 20, -62], { e: 3 });
        for (i = 0; i < 2; i++) c.trait([-66 + i * 12, -46, -60 + i * 12, -34], { e: 2.6 });
      }
    }
  };
  /* Le bord du verre à la hauteur y, à gauche (-1) ou à droite (1). */
  function bord(y, cote) {
    var p = [
        [-14, 27],
        [-4, 31],
        [16, 45],
        [36, 47],
        [58, 37]
      ],
      i = 1;
    while (i < p.length - 1 && y > p[i][0]) i++;
    var u = Math.max(0, Math.min(1, (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
    return 19 + cote * (p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u);
  }
  /* La classe mobile : un chariot à roulettes plein d'ordinateurs portables, avec une bombe scotchée dessus. */
  D.classemobile = function (c) {
    var i,
      x,
      col = ['#58b8f0', '#7ed957', '#ffd23f', '#c9d0df', '#ff9a3c'];
    // roulettes et poignée
    [-15, 15].forEach(function (r) {
      c.cercle(r, 21, 4.6, { f: '#2b3048', e: 2, h: 0 });
      c.cercle(r, 21, 1.4, { f: '#c9d0df', e: 0, s: null, h: 0, simple: 1 });
    });
    c.trait([22, -12, 29, -14, 29, -3], { e: 5 });
    c.trait([22, -12, 29, -14, 29, -3], { s: '#c9d0df', e: 2 });
    // la caisse et ses deux étages d'ordinateurs rangés debout
    c.rect(-23, -17, 46, 34, { f: '#3f7fd6', e: 2.6, h: 4 });
    [-13, 2].forEach(function (y, k) {
      c.rect(-19, y, 38, 12, { f: '#1d2340', e: 1.8, h: 0 });
      for (i = 0; i < 5; i++) {
        x = -16.6 + i * 7;
        c.rect(x, y + 1.6, 4.6, 9, { f: col[(i + k * 2) % 5], e: 1.2, h: 0 });
      }
    });
    // la bombe : trois bâtons, un ruban, une mèche allumée
    c.trait([4, -29, 9, -34, 15, -31], { e: 1.8 });
    c.cercle(16, -31, 3.4, { f: '#ffd23f', s: '#ff5a2f', e: 1.8, h: 0 });
    [-9, -2, 5].forEach(function (q) {
      c.rect(q - 3.6, -29, 7.2, 13, { f: '#e2413b', e: 1.8, h: 2 });
    });
    c.rect(-13, -25, 22, 4.4, { f: '#fff3d6', e: 1.4, h: 0 });
  };
  D.ticket = function (c) {
    c.forme([-16, -10, 16, -10, 16, -4, 13, 0, 16, 4, 16, 10, -16, 10, -16, 4, -13, 0, -16, -4], { f: '#ffe14d', e: 2.4 });
    c.trait([-9, -4, 5, -4], { e: 1.8 });
    c.trait([-9, 1, 1, 1], { e: 1.8 });
    c.texte('!', 9, 1.5, 15, { f: '#e2413b' });
  };
  D.virus = function (c) {
    // un cadenas avec une tête de mort
    c.trait([-8, -3, -8, -11, -4, -16, 4, -16, 8, -11, 8, -3], { e: 6.4 });
    c.trait([-8, -3, -8, -11, -4, -16, 4, -16, 8, -11, 8, -3], { s: '#c9d0df', e: 2.8 });
    c.rect(-14, -4, 28, 21, { f: '#231d33', e: 2.4, h: 2.6 });
    c.cercle(0, 4, 6.6, { f: '#5fe06a', e: 0, s: null, h: 0 });
    c.rect(-3.6, 9, 7.2, 4.4, { f: '#5fe06a', s: null, h: 0 });
    c.cercle(-2.6, 4, 1.7, { f: '#231d33', e: 0, s: null, h: 0, simple: 1 });
    c.cercle(2.6, 4, 1.7, { f: '#231d33', e: 0, s: null, h: 0, simple: 1 });
  };
  D.TAILLES.classemobile = 1.25;
  D.TAILLES.ticket = 0.9;
  D.TAILLES.virus = 0.9;

  /* La machine sur la carte, avec sa vie. flash = touchée à l'instant (0..1). */
  BZ.dessinerBoss = function (c, jeu, o) {
    var q = jeu.etat.boss;
    if (!q) return;
    var ctx = c.ctx,
      vie = q.pv / q.max,
      y = q.y + Math.sin(o.t * 2.2) * 5,
      k = Math.max(1, c.px * 0.8),
      s = c.style,
      f = o.flash || 0,
      rage = jeu.etat.phase === 'boss' && !q.entre && !q.repos && jeu.etat.tPhase < 75;
    ctx.save();
    ctx.translate(q.x + Math.sin(o.t * 60) * f * 6, y);
    ctx.rotate(Math.sin(o.t * 1.4) * 0.035 + (rage ? Math.sin(o.t * 40) * 0.02 : 0));
    D.machineCafe(c, { t: o.t, vie: vie, rage: rage || f > 0.5, x: o.regard });
    if (f > 0 && s === 'anime') {
      ctx.globalAlpha = f * 0.5;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-74, -98, 146, 50);
      ctx.fillRect(-74, -48, 38, 114);
      ctx.fillRect(-28, -14, 94, 72);
      ctx.fillRect(-76, 66, 152, 22);
    }
    ctx.restore();
    // nom et vie
    var L = 170 * k,
      H = 13 * k,
      by = y - 146 - 8 * k,
      coul = vie < 0.3 ? '#ff4b3e' : vie < 0.6 ? '#ffc233' : '#53d769';
    c.texte(BZ.REGLAGES.boss.nom, q.x, by - 15 * k, 18 * k, {
      f: s === 'graphe' ? '#23304d' : '#ff6b57',
      halo: s === 'anime' ? '#221c33' : '#ffffff'
    });
    c.rect(q.x - L / 2, by, L, H, { f: s === 'anime' ? '#5a5470' : '#ffffff', s: '#221c33', e: 3 * k, h: 0 });
    if (vie > 0.01) c.rect(q.x - L / 2, by, L * vie, H, { f: coul, s: s === 'anime' ? null : undefined, e: 1.6, h: 3 });
    if (s === 'graphe') c.texte('PV(boss) = ' + q.pv, q.x, by - 34 * k, 14 * k, { f: '#23304d', halo: '#ffffff' });
  };
  /* La machine est hors de l'image : une pastille au bord montre de quel côté elle se trouve. */
  BZ.indiquerBoss = function (ctx, cam, q, l, h, t) {
    var v = cam.versEcran(q.x, q.y),
      m = 60 * cam.z;
    if (v.x > -m && v.x < l + m && v.y > -m && v.y < h + m) return;
    var x = Math.max(34, Math.min(l - 34, v.x)),
      y = Math.max(h * 0.32, Math.min(h * 0.72, v.y)),
      a = Math.atan2(v.y - y, v.x - x);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 + 0.06 * Math.sin(t * 6), 1 + 0.06 * Math.sin(t * 6));
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = '#ff4b3e';
    ctx.strokeStyle = '#221c33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(32, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.font = '22px "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☕', 0, 1);
    ctx.restore();
  };
  /* Un jet de café brûlant : une grosse goutte et sa traînée. */
  BZ.dessinerJetCafe = function (c, p) {
    var a = Math.atan2(p.vy, p.vx),
      acide = p.t === 'jetacide';
    if (acide && p.age < BZ.armeParId(p.arme).attente) return;
    c.ctx.save();
    c.ctx.translate(p.x, p.y);
    c.ctx.rotate(a);
    if (acide) c.ctx.scale(1.5, 1.5);
    c.forme([14, 0, 7, -9, -6, -10, -34, 0, -6, 10, 7, 9], { f: acide ? '#5fd62b' : '#8a5228', e: 2.6 });
    c.ovale(2, -3, 4, 2.2, { f: acide ? '#e6ff8a' : '#c98a45', e: 0, s: null, h: 0, simple: 1 });
    c.ctx.restore();
  };

  /* Apocalypse : l'écran se remplit de codes qui dégringolent. Affichage seulement, en points d'écran. */
  BZ.pluieDeCodes = function (ctx, l, h, t, force, style) {
    var T = Math.max(15, h / 42),
      n = Math.ceil(l / (T * 1.7)),
      s = '01<>{}#$%&@!?/;=*ABCDEF9';
    ctx.save();
    if (style === 'anime') {
      ctx.fillStyle = 'rgba(8, 26, 14, ' + 0.42 * force + ')';
      ctx.fillRect(0, 0, l, h);
    }
    ctx.font = 'bold ' + T + 'px Consolas, "Courier New", monospace';
    ctx.textAlign = 'center';
    for (var i = 0; i < n; i++) {
      var v = 7 + ((i * 37) % 11),
        tete = (((t * v + i * 13.7) % 62) - 8) | 0;
      for (var k = 0; k < 11; k++) {
        var y = (tete - k) * T;
        if (y < 0 || y > h) continue;
        ctx.globalAlpha = force * (k ? 0.5 * (1 - k / 11) : 0.95);
        ctx.fillStyle = style === 'cahier' ? '#17803d' : style === 'graphe' ? '#0b7f93' : k ? '#4dff7c' : '#e6ffec';
        ctx.fillText(s[(i * 7 + (tete - k) * 5 + ((t * 6) | 0) * (k === 0)) % s.length] || '0', (i + 0.5) * T * 1.7, y);
      }
    }
    ctx.restore();
  };
})();
