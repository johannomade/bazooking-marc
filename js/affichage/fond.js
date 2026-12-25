/* L'arrière-plan : le bureau (dessin animé), la page de cahier, ou la feuille de graphique. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var X0 = -700,
    Y0 = -700,
    L = 4600,
    H = 2900,
    ECH = 0.5;

  /* tables : dans la campagne, les pieds de bureau suivent les plateaux du niveau. */
  function Fond(style, tables) {
    this.style = style;
    pieds = tables || null;
    if (style === 'graphe') return;
    var t = document.createElement('canvas'),
      e = style === 'cahier' ? 0.8 : ECH;
    this.e = e;
    t.width = L * e;
    t.height = H * e;
    var c = t.getContext('2d');
    c.setTransform(e, 0, 0, e, -X0 * e, -Y0 * e);
    if (style === 'anime') bureau(c);
    else gribouillis(c);
    this.image = t;
    if (style === 'anime') {
      // léger flou de profondeur
      var f = document.createElement('canvas');
      f.width = t.width;
      f.height = t.height;
      var g = f.getContext('2d');
      g.filter = 'blur(2.2px)';
      g.drawImage(t, 0, 0);
      this.image = f;
    }
  }
  BZ.Fond = Fond;

  var pieds = null;
  function degrade(c, x0, y0, x1, y1, l) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    l.forEach(function (q) {
      g.addColorStop(q[0], q[1]);
    });
    return g;
  }
  function boite(c, x, y, l, h, r, f, s, e) {
    c.beginPath();
    c.roundRect(x, y, l, h, r);
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = e || 8;
      c.stroke();
    }
  }

  function bureau(c) {
    var i,
      x,
      r = 11,
      E = '#3b3663';
    function al() {
      r = (r * 16807) % 2147483647;
      return r / 2147483647;
    }
    c.fillStyle = degrade(c, 0, Y0, 0, 1700, [
      [0, '#4d5a9e'],
      [0.5, '#7489c8'],
      [1, '#6474b4']
    ]);
    c.fillRect(X0, Y0, L, H);
    c.fillStyle = 'rgba(255,255,255,.045)';
    for (x = X0; x < X0 + L; x += 220) c.fillRect(x, Y0, 110, 2500);
    // fenêtre
    var fx = 60,
      fy = -330,
      fl = 1560,
      fh = 1180;
    c.save();
    c.beginPath();
    c.rect(fx, fy, fl, fh);
    c.clip();
    c.fillStyle = degrade(c, 0, fy, 0, fy + fh, [
      [0, '#6fb5ea'],
      [0.42, '#b9dcf2'],
      [0.7, '#ffe2b0'],
      [1, '#ffb27a']
    ]);
    c.fillRect(fx, fy, fl, fh);
    var s = c.createRadialGradient(1120, 520, 20, 1120, 520, 620);
    s.addColorStop(0, 'rgba(255,250,214,1)');
    s.addColorStop(0.13, 'rgba(255,240,180,.95)');
    s.addColorStop(0.17, 'rgba(255,226,150,.55)');
    s.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = s;
    c.fillRect(fx, fy, fl, fh);
    c.fillStyle = 'rgba(255,255,255,.85)';
    [
      [330, 20, 1],
      [820, -140, 0.8],
      [1330, 90, 1.2],
      [560, 250, 0.7]
    ].forEach(function (n) {
      c.beginPath();
      [
        [0, 0, 60],
        [60, -24, 52],
        [120, 4, 56],
        [180, 14, 38],
        [-50, 14, 36]
      ].forEach(function (q) {
        c.moveTo(n[0] + q[0] * n[2], n[1]);
        c.arc(n[0] + q[0] * n[2], n[1] + q[1] * n[2], q[2] * n[2], 0, 6.3);
      });
      c.fill();
    });
    [
      ['#c7a3b8', 90, 420],
      ['#8f86b8', 110, 270],
      ['#6a6aa8', 130, 170]
    ].forEach(function (q, k) {
      for (x = fx - 20; x < fx + fl; x += q[1] * (0.8 + al() * 0.7)) {
        var h = q[2] * (0.45 + al() * 0.75) + 60,
          l = q[1] * (0.8 + al() * 0.5);
        c.fillStyle = q[0];
        c.fillRect(x, fy + fh - h, l, h);
        if (al() < 0.3) c.fillRect(x + l / 2 - 4, fy + fh - h - 50, 8, 50);
        c.fillStyle = k === 2 ? 'rgba(255,226,140,.8)' : 'rgba(255,240,210,.35)';
        for (var wy = fy + fh - h + 16; wy < fy + fh; wy += 30)
          for (var wx = x + 12; wx < x + l - 14; wx += 24) if (al() < 0.45) c.fillRect(wx, wy, 11, 15);
      }
    });
    c.restore();
    c.strokeStyle = '#eef0fb';
    c.lineWidth = 34;
    c.strokeRect(fx, fy, fl, fh);
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(fx + fl / 3, fy);
    c.lineTo(fx + fl / 3, fy + fh);
    c.moveTo(fx + (fl * 2) / 3, fy);
    c.lineTo(fx + (fl * 2) / 3, fy + fh);
    c.stroke();
    c.strokeStyle = E;
    c.lineWidth = 7;
    c.strokeRect(fx - 19, fy - 19, fl + 38, fh + 38);
    c.strokeRect(fx + 14, fy + 14, fl - 28, fh - 28);
    boite(c, fx - 60, fy + fh + 10, fl + 120, 40, 8, '#eef0fb', E, 7);
    for (i = 0; i < 9; i++) boite(c, fx - 10, fy - 6 + i * 25, fl + 20, 17, 4, i % 2 ? '#dfe4f8' : '#f7f8ff', 'rgba(59,54,99,.35)', 3);
    // tableau blanc
    boite(c, 2060, -330, 900, 560, 16, '#f8faff', E, 9);
    boite(c, 2060, -330, 900, 560, 16, null, '#c3cbe6', 4);
    c.fillStyle = '#3e52a8';
    c.font = 'bold 62px ' + BZ.POLICES.anime;
    c.textAlign = 'center';
    c.fillText('Objectif : + 200 %', 2510, -235);
    c.strokeStyle = '#8c94b8';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(2160, -170);
    c.lineTo(2160, 160);
    c.lineTo(2860, 160);
    c.stroke();
    c.strokeStyle = '#e2413b';
    c.lineWidth = 15;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(2180, -120);
    c.lineTo(2330, -70);
    c.lineTo(2430, -100);
    c.lineTo(2590, 40);
    c.lineTo(2700, 20);
    c.lineTo(2830, 130);
    c.stroke();
    c.beginPath();
    c.moveTo(2776, 132);
    c.lineTo(2836, 136);
    c.lineTo(2832, 74);
    c.stroke();
    c.fillStyle = '#17803d';
    c.font = 'bold 40px ' + BZ.POLICES.anime;
    c.fillText('(bientôt)', 2720, -60);
    // horloge
    c.fillStyle = 'rgba(40,34,80,.25)';
    c.beginPath();
    c.arc(1868, 10, 150, 0, 6.3);
    c.fill();
    c.fillStyle = '#fdfcf7';
    c.strokeStyle = E;
    c.lineWidth = 16;
    c.beginPath();
    c.arc(1855, -5, 142, 0, 6.3);
    c.fill();
    c.stroke();
    c.lineWidth = 9;
    for (i = 0; i < 12; i++) {
      var a = i * 0.5236;
      c.beginPath();
      c.moveTo(1855 + Math.cos(a) * 112, -5 + Math.sin(a) * 112);
      c.lineTo(1855 + Math.cos(a) * 126, -5 + Math.sin(a) * 126);
      c.stroke();
    }
    c.lineWidth = 14;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(1855, -5);
    c.lineTo(1820, -66); // 11 h, l'heure de la réunion
    c.stroke();
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(1855, -5);
    c.lineTo(1855, -100);
    c.stroke();
    // affiche
    boite(c, 3150, -260, 420, 600, 6, '#ffcf5c', E, 9);
    c.fillStyle = '#e8604c';
    c.beginPath();
    c.moveTo(3170, 200);
    c.lineTo(3320, -60);
    c.lineTo(3400, 60);
    c.lineTo(3450, 0);
    c.lineTo(3550, 200);
    c.fill();
    c.fillStyle = E;
    c.font = 'bold 56px ' + BZ.POLICES.anime;
    c.fillText('SOURIEZ', 3360, -170);
    c.font = 'bold 34px ' + BZ.POLICES.anime;
    c.fillText('c’est dans le contrat', 3360, 280);
    // poster « Keep calm and mail @SVP »
    boite(c, 2334, 391, 280, 420, 6, 'rgba(40,34,80,.25)');
    boite(c, 2325, 380, 280, 420, 6, '#c8202f', E, 9);
    boite(c, 2420, 407, 90, 60, 6, '#ffffff');
    c.strokeStyle = '#c8202f';
    c.lineWidth = 7;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(2424, 413);
    c.lineTo(2465, 445);
    c.lineTo(2506, 413);
    c.stroke();
    c.fillStyle = '#ffffff';
    [
      ['KEEP', 533, 66],
      ['CALM', 599, 66],
      ['AND', 641, 32],
      ['MAIL', 707, 66],
      ['@SVP', 773, 66]
    ].forEach(function (q) {
      c.font = 'bold ' + q[2] + 'px ' + BZ.POLICES.anime;
      c.fillText(q[0], 2465, q[1]);
    });
    // sous la table
    c.fillStyle = degrade(c, 0, 1180, 0, 1760, [
      [0, 'rgba(38,30,78,.72)'],
      [0.5, 'rgba(38,30,78,.42)'],
      [1, 'rgba(38,30,78,.18)']
    ]);
    c.fillRect(X0, 1180, L, 560);
    c.fillStyle = degrade(c, 0, 1690, 0, 2200, [
      [0, '#4d5796'],
      [1, '#2f3568']
    ]);
    c.fillRect(X0, 1690, L, 600);
    c.fillStyle = '#e6e9f8';
    c.fillRect(X0, 1650, L, 40);
    c.strokeStyle = E;
    c.lineWidth = 6;
    c.strokeRect(X0 - 10, 1650, L + 20, 40);
    (pieds
      ? [].concat.apply([], pieds.map(function (q) { return [[q.x + 50, 0], [q.x + q.l - 146, 0]]; }))
      : [
      [250, 0],
      [2850, 0]
    ]).forEach(function (q) {
      boite(c, q[0], 1280, 96, 445, 8, '#9d602f', E, 9);
      c.fillStyle = 'rgba(255,255,255,.14)';
      c.fillRect(q[0] + 14, 1300, 18, 405);
    });
    if (!pieds) boite(c, 520, 1290, 520, 330, 12, '#b97a42', E, 9);
    for (i = 0; i < 3 && !pieds; i++) {
      boite(c, 545, 1312 + i * 101, 470, 86, 8, '#c98f55', E, 6);
      boite(c, 740, 1346 + i * 101, 80, 18, 8, '#e8ecf8', E, 5);
    }
    // fauteuil
    c.fillStyle = '#39427f';
    c.strokeStyle = E;
    c.lineWidth = 9;
    boite(c, 1560, 1240, 420, 250, 60, '#4a56a0', E, 9);
    boite(c, 1530, 1470, 480, 70, 34, '#5a67b5', E, 9);
    c.beginPath();
    c.moveTo(1770, 1540);
    c.lineTo(1770, 1650);
    c.moveTo(1610, 1700);
    c.lineTo(1770, 1640);
    c.lineTo(1930, 1700);
    c.lineWidth = 26;
    c.stroke();
    [1610, 1770, 1930].forEach(function (q) {
      c.fillStyle = '#2b3048';
      c.beginPath();
      c.arc(q, 1712, 22, 0, 6.3);
      c.fill();
    });
    // corbeille
    c.fillStyle = '#7c89c8';
    c.beginPath();
    c.moveTo(2350, 1440);
    c.lineTo(2620, 1440);
    c.lineTo(2585, 1735);
    c.lineTo(2385, 1735);
    c.closePath();
    c.fill();
    c.lineWidth = 9;
    c.stroke();
    c.fillStyle = '#fdfcf7';
    [
      [2400, 1430, 44],
      [2480, 1410, 56],
      [2560, 1432, 42],
      [2300, 1712, 34],
      [2670, 1716, 30]
    ].forEach(function (q) {
      c.beginPath();
      for (i = 0; i < 9; i++) {
        var b = (i / 9) * 6.283,
          d = q[2] * (0.75 + al() * 0.35);
        c.lineTo(q[0] + Math.cos(b) * d, q[1] + Math.sin(b) * d);
      }
      c.closePath();
      c.fill();
      c.lineWidth = 6;
      c.stroke();
    });
    // rayons de soleil
    c.globalCompositeOperation = 'lighter';
    [
      [420, 210],
      [820, 250],
      [1240, 190]
    ].forEach(function (q) {
      c.fillStyle = degrade(c, 0, -100, 0, 1500, [
        [0, 'rgba(255,214,140,.20)'],
        [1, 'rgba(255,214,140,0)']
      ]);
      c.beginPath();
      c.moveTo(q[0], -330);
      c.lineTo(q[0] + q[1], -330);
      c.lineTo(q[0] + q[1] + 900, 1500);
      c.lineTo(q[0] + 700, 1500);
      c.fill();
    });
    c.globalCompositeOperation = 'source-over';
  }

  function gribouillis(ctx) {
    var c = new BZ.Crayon(ctx, 'cahier');
    c.debut(ctx, 1, 4);
    ctx.globalAlpha = 0.34;
    var i, a, p;
    c.rect(120, -230, 900, 640, { s: '#2b2d3a', e: 5 });
    c.trait([570, -230, 570, 410], { e: 4 });
    c.trait([120, 90, 1020, 90], { e: 4 });
    c.cercle(840, 240, 76, { f: '#ffb62e', e: 3, h: 9 });
    for (i = 0; i < 14; i++) {
      a = (i / 14) * 6.283;
      c.trait([840 + Math.cos(a) * 92, 240 + Math.sin(a) * 92, 840 + Math.cos(a) * 124, 240 + Math.sin(a) * 124], { s: '#ffb62e', e: 3 });
    }
    p = [];
    for (i = 0; i < 9; i++) p.push(150 + i * 50, i % 2 ? 330 : 380 - i * 9);
    c.trait(p, { s: '#2342b0', e: 3 });
    c.texte('Réunion à 11 h', 1330, -200, 58, { f: '#2342b0' });
    c.trait([1130, -160, 1530, -164], { s: '#c9252c', e: 5 });
    c.texte('(encore !!)', 1360, -112, 40, { f: '#c9252c' });
    // spirale d'ennui
    p = [];
    for (i = 0; i < 90; i++) p.push(1890 + Math.cos(i * 0.33) * i * 1.5, 60 + Math.sin(i * 0.33) * i * 1.5);
    c.trait(p, { s: '#7a35ad', e: 3 });
    // morpion
    for (i = 0; i < 2; i++) {
      c.trait([2240 + i * 90, -260, 2240 + i * 90, 10], { e: 4 });
      c.trait([2150, -170 + i * 90, 2420, -170 + i * 90], { e: 4 });
    }
    [
      [2195, -215, 0],
      [2285, -125, 0],
      [2375, -35, 0],
      [2285, -215, 1],
      [2195, -35, 1]
    ].forEach(function (q) {
      if (q[2]) c.cercle(q[0], q[1], 28, { s: '#2342b0', e: 5 });
      else {
        c.trait([q[0] - 24, q[1] - 24, q[0] + 24, q[1] + 24], { s: '#c9252c', e: 5 });
        c.trait([q[0] + 24, q[1] - 24, q[0] - 24, q[1] + 24], { s: '#c9252c', e: 5 });
      }
    });
    c.trait([2150, -260, 2420, 20], { s: '#c9252c', e: 6 });
    c.texte('J − 4 avant le week-end', 2900, -190, 48, { f: '#17803d' });
    for (i = 0; i < 5; i++) {
      var fx = 2660 + i * 110;
      c.cercle(fx, 60, 14, { f: '#ffb62e', e: 3, h: 4 });
      for (a = 0; a < 6; a++) c.ovale(fx + Math.cos(a * 1.047) * 26, 60 + Math.sin(a * 1.047) * 26, 12, 12, { s: '#c2347f', e: 3 });
      c.trait([fx, 90, fx + 4, 170], { s: '#17803d', e: 3 });
    }
    // poster « Keep calm and mail @SVP »
    c.rect(2325, 380, 280, 420, { s: '#c9252c', e: 6 });
    [
      ['KEEP', 460, 64],
      ['CALM', 540, 64],
      ['AND', 600, 38],
      ['MAIL', 670, 64],
      ['@SVP', 750, 64]
    ].forEach(function (q) {
      c.texte(q[0], 2465, q[1], q[2], { f: '#c9252c' });
    });
    // sous la table
    (pieds || [{ x: 240, l: 2750 }]).forEach(function (q) {
      c.rect(q.x + 60, 1300, 70, 400, { s: '#2b2d3a', e: 5 });
      c.rect(q.x + q.l - 130, 1300, 70, 400, { s: '#2b2d3a', e: 5 });
    });
    c.trait([X0, 1700, X0 + L, 1702], { e: 6 });
    c.texte('Ne pas gribouiller pendant les réunions.', 1560, 1500, 60, { f: '#2342b0' });
    c.trait([780, 1530, 2330, 1524], { s: '#2342b0', e: 4 });
    c.texte('→ ici : le vide', 3280, 1330, 44, { f: '#c9252c' });
    c.texte('sol', -120, 1670, 44);
    c.texte('0/20 en rebonds', 780, 1640, 50, { f: '#c9252c' });
    ctx.globalAlpha = 1;
  }

  /* ctx est déjà en coordonnées du monde ; v = zone visible. */
  Fond.prototype.dessiner = function (ctx, v, px) {
    var i;
    if (this.style === 'anime') {
      ctx.fillStyle = '#4d5a9e';
      ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
      if (v.y0 < Y0) {
        ctx.fillStyle = 'rgba(255,255,255,.045)';
        for (i = X0; i < X0 + L; i += 220) ctx.fillRect(i, v.y0, 110, Y0 - v.y0);
      }
      ctx.drawImage(this.image, X0, Y0, L, H);
      if (v.y1 > Y0 + H) {
        ctx.fillStyle = '#2f3568';
        ctx.fillRect(v.x0, Y0 + H - 2, v.x1 - v.x0, v.y1);
      }
      return;
    }
    if (this.style === 'cahier') {
      ctx.fillStyle = '#fbf9ec';
      ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
      ctx.lineWidth = Math.max(1, 1.1 * px);
      ctx.strokeStyle = 'rgba(94,140,214,.38)';
      ctx.beginPath();
      for (i = Math.ceil(v.y0 / 42) * 42; i < v.y1; i += 42) {
        ctx.moveTo(v.x0, i);
        ctx.lineTo(v.x1, i);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220,70,90,.55)';
      ctx.lineWidth = 2 * px + 1;
      ctx.beginPath();
      ctx.moveTo(60, v.y0);
      ctx.lineTo(60, v.y1);
      ctx.stroke();
      ctx.fillStyle = 'rgba(120,115,100,.35)';
      for (i = -200; i < 2100; i += 560) {
        ctx.beginPath();
        ctx.arc(-70, i, 26, 0, 6.3);
        ctx.fill();
      }
      ctx.drawImage(this.image, X0, Y0, L, H);
      return;
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    ctx.lineWidth = px;
    ctx.strokeStyle = '#eef1f7';
    ctx.beginPath();
    for (i = Math.ceil(v.x0 / 20) * 20; i < v.x1; i += 20) {
      ctx.moveTo(i, v.y0);
      ctx.lineTo(i, v.y1);
    }
    for (i = Math.ceil(v.y0 / 20) * 20; i < v.y1; i += 20) {
      ctx.moveTo(v.x0, i);
      ctx.lineTo(v.x1, i);
    }
    if (px < 1.6) ctx.stroke();
    ctx.strokeStyle = '#d3dbea';
    ctx.beginPath();
    for (i = Math.ceil(v.x0 / 100) * 100; i < v.x1; i += 100) {
      ctx.moveTo(i, v.y0);
      ctx.lineTo(i, v.y1);
    }
    for (i = Math.ceil((v.y0 - 80) / 100) * 100 + 80; i < v.y1; i += 100) {
      ctx.moveTo(v.x0, i);
      ctx.lineTo(v.x1, i);
    }
    ctx.stroke();
    this._equations(ctx, v, px);
  };

  var EQUATIONS = [
    ['∂u/∂t = κ ∇²u + café(x, t)', 420, 330],
    ['∑ réunions = ∞', 1330, 430],
    ['e^(iπ) + 1 = 0', 1420, 540],
    ['P(gagner) = 1 − P(rater)', 1255, 690],
    ['∇ × papier = 0', 2440, 660],
    ['lim(t → 18 h) motivation(t) = 0', 2300, 290],
    ['keep(calm) ∧ mail(@SVP)', 1700, 1500],
    ['F = m·a', 3110, 700],
    ['H₀ : le tir est raté', 80, 560],
    ['R² = 0,03', 740, 900],
    ['∫ pause dt > ∫ travail dt', 2800, 400],
    ['χ² = 42', 45, 860],
    ['x = (−b ± √Δ) / 2a', 870, 95],
    ['σ(vent) ≈ 0,58', 2000, 130],
    ['log₂(24) ≈ 4,58', 3010, 560],
    ['n = 24, p < 0,05', 480, 95],
    ['sol : y = −520', 2350, 1650],
    ['h > 2T ⇒ aïe', 640, 1500],
    ['Var(emploi du temps) → ∞', 2380, 1500]
  ];
  Fond.prototype._equations = function (ctx, v, px) {
    ctx.fillStyle = '#9aa8c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic ' + Math.max(24, 13 * px) + 'px ' + BZ.POLICES.graphe;
    var cache = (this.cache = this.cache || {}),
      pan = this.panneaux || [],
      etiq = this.etiquettes || [],
      haut = Math.max(24, 13 * px) * 0.7;
    EQUATIONS.forEach(function (e, n) {
      // une équation qui touche le bord, un panneau ou une étiquette s'efface en douceur : jamais de texte coupé
      if (e[1] > v.x1 || e[2] < v.y0 || e[2] > v.y1) {
        cache[n] = 0;
        return;
      }
      var large = ctx.measureText(e[0]).width,
        bord = Math.min(e[1] - v.x0 - 44 * px, v.x1 - e[1] - large - 4 * px, e[2] - v.y0 - 12 * px, v.y1 - e[2] - 30 * px),
        a = e[1],
        b = e[1] + large;
      function gene(x0, x1, y0, y1) {
        return a < x1 && b > x0 && e[2] - haut < y1 && e[2] + haut > y0;
      }
      var pris =
        pan.some(function (r) {
          return gene(v.x0 + r[0] * px, v.x0 + r[2] * px, v.y0 + r[1] * px, v.y0 + r[3] * px);
        }) ||
        etiq.some(function (q) {
          return gene(q[0] - q[2], q[0] + q[2], q[1] - q[3], q[1] + 60);
        });
      var k = (cache[n] = Math.max(0, Math.min(1, (cache[n] || 0) + (pris ? -0.16 : 0.06))));
      if (bord <= 0 || k <= 0) return;
      ctx.globalAlpha = Math.min(k, bord / (26 * px));
      ctx.fillText(e[0], a, e[2]);
    });
    ctx.globalAlpha = 1;
    // courbes de fond : sinus amorti, gaussienne
    ctx.lineWidth = 1.2 * px;
    ctx.strokeStyle = 'rgba(214,39,40,.32)';
    ctx.beginPath();
    for (var x = 1250; x < 2050; x += 10) {
      var y = 170 - Math.exp(-(x - 1250) / 380) * Math.sin((x - 1250) / 34) * 95;
      if (x === 1250) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(44,160,44,.34)';
    ctx.beginPath();
    for (x = 40; x < 640; x += 10) {
      y = 430 - Math.exp(-Math.pow((x - 340) / 110, 2)) * 170;
      if (x === 40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(148,103,189,.34)';
    ctx.beginPath();
    for (x = 2500; x < 3150; x += 8) {
      y = 500 + Math.sin((x - 2500) / 41) * 60 * Math.cos((x - 2500) / 200);
      if (x === 2500) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  /* Axes gradués, dessinés par-dessus, en points d'écran. */
  Fond.prototype.axes = function (ctx, cam, l, h) {
    if (this.style !== 'graphe') return;
    var z = cam.z,
      x0 = cam.x - l / 2 / z,
      y0 = cam.y - h / 2 / z,
      pas = z > 0.8 ? 100 : z > 0.45 ? 200 : 500,
      i,
      s;
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.fillRect(0, 0, 38, h);
    ctx.fillRect(0, h - 18, l, 18);
    ctx.strokeStyle = '#23304d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(38.5, 0);
    ctx.lineTo(38.5, h - 18.5);
    ctx.lineTo(l, h - 18.5);
    ctx.stroke();
    ctx.fillStyle = '#23304d';
    ctx.font = '11px ' + BZ.POLICES.graphe;
    ctx.textBaseline = 'middle';
    ctx.beginPath();
    ctx.textAlign = 'right';
    for (i = Math.ceil((1180 - y0 - h / z) / pas) * pas; (s = (1180 - i - y0) * z) > 4; i += pas) {
      if (s < h - 24 && s > (this.sousRang || 0)) {
        ctx.fillText((i < 0 ? '−' : '') + Math.abs(i), 30, s);
        ctx.moveTo(33, s + 0.5);
        ctx.lineTo(43, s + 0.5);
      }
    }
    ctx.textAlign = 'center';
    for (i = Math.ceil(x0 / pas) * pas; (s = (i - x0) * z) < l - 14; i += pas)
      if (s > 54 && Math.abs(s - l / 2) > (this.sousBarre || 0)) {
        ctx.fillText((i < 0 ? '−' : '') + Math.abs(i), s, h - 8);
        ctx.moveTo(s + 0.5, h - 23);
        ctx.lineTo(s + 0.5, h - 14);
      }
    ctx.stroke();
  };
})();
