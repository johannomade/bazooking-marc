/* Ce qui bouge et n'est pas un bonhomme : projectiles, clés USB, caisses, câble. Et la visée. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    S = BZ.PAS;

  function nb(v, d) {
    var s = Math.abs(v)
      .toFixed(d == null ? 1 : d)
      .replace('.', ',');
    return (v < 0 && +Math.abs(v).toFixed(d == null ? 1 : d) !== 0 ? '−' : '') + s;
  }
  function plus(v, d) {
    return (v < 0 ? ' − ' : ' + ') + nb(Math.abs(v), d);
  }
  BZ.nombre = nb;

  /* La vraie équation d'un tir, avec les chiffres des règles (t en pas de temps, y vers le haut). */
  BZ.equations = function (a, x, y, vx, vy, vent) {
    var w = a.type === 'roquette' ? vent * BZ.REGLAGES.vent * (a.vent || 0) : 0,
      g = a.type === 'rafale' || a.type === 'ricochet' ? 0 : a.gravite || 0.3,
      y0 = 1180 - y;
    return [
      'x(t) = ' + nb(x, 0) + plus(vx + w / 2) + 't' + (Math.abs(w) > 0.0004 ? plus(w / 2, 3) + 't²' : ''),
      'y(t) = ' + nb(y0, 0) + plus(-vy - g / 2) + 't' + (g ? ' − ' + nb(g / 2, 2) + 't²' : '')
    ];
  };

  /* ------------------------------------------------ projectiles */
  BZ.dessinerProjectile = function (c, p, o) {
    // o = { t, gros, bulle, jeu }
    if (p.t === 'jetcafe' || p.t === 'jetacide') {
      BZ.dessinerJetCafe(c, p);
      return;
    }
    var ctx = c.ctx,
      a = BZ.armeParId(p.arme);
    if (!a) return;
    var g = o.gros || 1,
      ang = Math.atan2(p.vy, p.vx),
      s = c.style,
      cherche = p.t === 'marcheur' && p.colle == null, // l'étudiant n'a encore trouvé personne
      reste = p.mecheT != null && !cherche ? p.mecheT / S : null;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(g, g);
    if (s === 'anime' && p.t !== 'marcheur' && p.t !== 'rafale') {
      var h = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      h.addColorStop(0, 'rgba(255,255,255,.55)');
      h.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = h;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, 6.2832);
      ctx.fill();
    }
    switch (p.t) {
      case 'roquette':
        if (a.dessin === 'ticket') {
          ctx.rotate(p.age * 0.24 * (p.vx < 0 ? -1 : 1));
          ctx.scale(p.enfant ? 1 : 1.5, p.enfant ? 1 : 1.5);
          BZ.dessins.ticket(c);
          break;
        }
        ctx.rotate(ang);
        ctx.scale(1.25, 1.25);
        if (s !== 'graphe') {
          var f = 13 + Math.random() * 9;
          c.forme([-14, -4, -14 - f, 0, -14, 4], { f: '#ffb62e', e: s === 'anime' ? 0 : 1.6, s: s === 'anime' ? null : undefined, h: 3 });
        }
        BZ.dessins.roquette(c);
        break;
      case 'grenade':
        ctx.rotate(p.x * 0.05);
        ctx.scale(1.1, 1.1);
        (BZ.dessins[a.dessin] || BZ.dessins.patate)(c, { vol: true, t: p.age });
        break;
      case 'pose':
        var u = 1 - p.mecheT / (a.meche * S),
          tr = u * u * 1.6;
        ctx.translate((Math.random() - 0.5) * tr, (Math.random() - 0.5) * tr);
        ctx.scale(1.15, 1.15);
        (BZ.dessins[a.dessin] || BZ.dessins.batterie)(c, {
          gonfle: u,
          rouge: u > 0.35 && Math.floor(p.mecheT / (4 + 16 * (1 - u))) % 2 ? 1 : 0
        });
        break;
      case 'frappe':
        ctx.rotate(Math.sin(p.rot + p.age * 0.06) * 0.35);
        ctx.scale(a.traverse ? 2.6 : 1.45, a.traverse ? 2.6 : 1.45);
        (BZ.dessins[a.dessin] || BZ.dessins.imprimante)(c);
        break;
      case 'apocalypse': // un bout de code vert qui tombe
        ctx.rotate(Math.sin(p.rot + p.age * 0.05) * 0.18);
        var mot = a.signes[(p.n || 0) % a.signes.length],
          lm = mot.length * 5.6 + 9;
        c.rect(-lm, -12, lm * 2, 24, { f: '#0d2b17', s: '#4dff7c', e: 2.6, h: 0 });
        c.texte(mot, 0, 1, 18, { f: s === 'anime' ? '#7dff9a' : '#17803d' });
        break;
      case 'rafale':
        ctx.rotate(ang + p.age * 0.12);
        ctx.scale(1.35, 1.35);
        c.rect(-5.5, -5.5, 11, 11, { f: '#eef1f8', e: 2, h: 0 });
        var sg = a.signes || '•';
        c.texte(sg[(p.n || 0) % sg.length], 0, 0.6, 9.5, { f: '#e2413b' });
        break;
      case 'ricochet':
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.age * 0.35)));
        ctx.rotate(p.age * 0.5);
        BZ.dessins.disque(c);
        break;
      case 'plantee':
        ctx.rotate(p.age * 0.42 * (p.vx < 0 ? -1 : 1));
        BZ.dessins.barrette(c, a.longueur * 0.9, a.epaisseur);
        break;
      case 'marcheur':
        ctx.rotate(p.penche);
        ctx.translate(0, 6);
        ctx.scale(p.dir, 1);
        BZ.dessins.marcheur(c, { t: cherche ? p.age : 0, urgence: cherche ? 0 : 1 - reste / a.meche });
        break;
    }
    ctx.restore();
    if (reste != null && p.t !== 'marcheur') {
      // compte à rebours au-dessus
      var haut = 30 * g;
      c.texte(String(Math.max(1, Math.ceil(reste))), p.x, p.y - haut, Math.max(17, 15 * c.px), {
        f: reste < 1.6 ? '#ff4b3e' : '#ffffff',
        halo: s === 'anime' ? '#221c33' : '#ffffff'
      });
    }
    if (o.bulle) bulle(c, p.x, p.y - 82 * g - (p.colle != null ? 62 * Math.max(1, c.px * 0.95) : 0), o.bulle);
  };

  function bulle(c, x, y, txt) {
    var ctx = c.ctx,
      k = Math.max(1, c.px * 0.95);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.font = 'bold 15px ' + BZ.POLICES[c.style];
    var l = ctx.measureText(txt).width / 2 + 11;
    c.forme([-l, -30, l, -30, l, -5, 6, -5, 0, 6, -5, -5, -l, -5], { f: '#ffffff', s: '#221c33', e: 2.4, h: 0 });
    c.texte(txt, 0, -17, 15, { f: '#221c33' });
    ctx.restore();
  }

  BZ.dessinerMine = function (c, m, t, g) {
    var ctx = c.ctx,
      clair = m.bip ? Math.floor(m.bip / 4) % 2 : Math.floor(t * 2.2 + m.id) % 2;
    ctx.save();
    ctx.translate(m.x, m.y - 6 * g);
    ctx.scale(1.15 * g, 1.15 * g);
    if (clair && c.style === 'anime') {
      var h = ctx.createRadialGradient(-6, 0, 1, -6, 0, m.bip ? 46 : 22);
      h.addColorStop(0, 'rgba(255,60,50,.75)');
      h.addColorStop(1, 'rgba(255,60,50,0)');
      ctx.fillStyle = h;
      ctx.beginPath();
      ctx.arc(-6, 0, 46, 0, 6.2832);
      ctx.fill();
    } else if (clair) c.cercle(-6, 0, m.bip ? 22 : 11, { s: '#e2413b', e: 1.8 });
    BZ.dessins.cle(c, { allume: clair });
    ctx.restore();
    if (m.bip)
      c.texte('bip bip !', m.x, m.y - 40 * g, Math.max(17, 14 * c.px), { f: '#ff4b3e', halo: c.style === 'anime' ? '#ffffff' : '#ffffff' });
  };
  BZ.dessinerCaisse = function (c, k, t, g) {
    var ctx = c.ctx;
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.scale(1.2 * g, 1.2 * g);
    if (!k.pose && !k.libre) ctx.rotate(Math.sin(t * 2 + k.id) * 0.1);
    BZ.dessins.caisse(c, { arme: k.arme, parachute: !k.pose && !k.libre });
    ctx.restore();
  };

  BZ.dessinerCable = function (c, b, main) {
    var p = [],
      i;
    for (i = 0; i < b.cable.p.length; i++) p.push(b.cable.p[i][0], b.cable.p[i][1]);
    p.push(main[0], main[1]);
    var ctx = c.ctx;
    if (c.style === 'anime') {
      ctx.lineCap = ctx.lineJoin = 'round';
      c.chemin(ctx, p, true);
      ctx.strokeStyle = '#221c33';
      ctx.lineWidth = 6.4;
      ctx.stroke();
      ctx.strokeStyle = '#2f9bff';
      ctx.lineWidth = 3.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else c.trait(p, { s: '#2f7bff', e: 4.4 });
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.rotate(Math.atan2(p[1] - p[3], p[0] - p[2]));
    ctx.scale(1.4, 1.4);
    BZ.dessins.prise(c);
    ctx.restore();
    if (c.style === 'graphe') {
      var x = b.x - p[p.length - 4],
        y = b.y - 30 - p[p.length - 3];
      c.texte(
        'ℓ = ' + nb(b.cable.l, 0) + ' ;  θ″ = −(g/ℓ)·sin θ ;  θ = ' + nb(Math.atan2(x, y) * 57.3, 0) + '°',
        p[0],
        p[1] - 22 * c.px,
        Math.max(16, 13 * c.px),
        { f: '#1f4fd0', italique: true, halo: '#ffffff' }
      );
    }
  };

  /* ------------------------------------------------ la visée */
  function pointilles(c, pts, pas, force) {
    var ctx = c.ctx,
      reste = pas,
      n = 0,
      i,
      s = c.style;
    if (s === 'graphe') {
      ctx.setLineDash([9 * c.px, 5 * c.px]);
      c.trait([].concat.apply([], pts), { s: '#d62728', e: 3.4 });
      ctx.setLineDash([]);
      return;
    }
    for (i = 1; i < pts.length; i++) {
      var x0 = pts[i - 1][0],
        y0 = pts[i - 1][1],
        dx = pts[i][0] - x0,
        dy = pts[i][1] - y0,
        d = Math.sqrt(dx * dx + dy * dy),
        f = reste;
      while (f <= d) {
        var x = x0 + (dx * f) / d,
          y = y0 + (dy * f) / d,
          r = Math.max(1.6, 4.3 - n * 0.13) * Math.max(1, c.px * 0.8);
        n++;
        if (s === 'anime') {
          ctx.fillStyle = '#221c33';
          ctx.beginPath();
          ctx.arc(x, y, r + 1.7, 0, 6.2832);
          ctx.fill();
          ctx.fillStyle = force ? '#ffd23f' : '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.2832);
          ctx.fill();
        } else
          c.trait([x - (dx / d) * r * 1.5, y - (dy / d) * r * 1.5, x + (dx / d) * r * 1.5, y + (dy / d) * r * 1.5], {
            s: '#c9252c',
            e: 4.4,
            a: 0.5
          });
        f += pas;
      }
      reste = f - d;
    }
  }

  /* Style graphique : une place libre pour le calcul du tir. Renvoie son coin en haut à gauche.
     On essaie autour du tireur ; la place gardée la dernière fois est essayée en premier, pour que le texte ne saute pas. */
  var placeAvant = 0;
  function placeCalcul(x, y, dos, lignes, t, courbe, o, px) {
    var L =
        Math.max.apply(
          null,
          lignes.map(function (l) {
            return l.length;
          })
        ) *
        t *
        0.5,
      H = t * 1.35 * lignes.length,
      ec = Math.max(40, 34 * px),
      loin = Math.max(75, 78 * px),
      v = o.zone;
    function cote(s, e) {
      return s < 0 ? x - e - L : x + e;
    }
    var hauts = [y - 100 - H, y - H * 0.6, y - 100 - H, y + 45, y - H * 0.6, y + 45, y - 160 - H, y + 45],
      xs = [cote(dos, ec), cote(dos, loin), cote(-dos, ec), cote(dos, ec), cote(-dos, loin), cote(-dos, ec), x - L / 2, x - L / 2];
    function essai(i, borne) {
      var a = xs[i];
      if (borne && v) a = M.borne(a, v.x0 + 46 * px, Math.max(v.x0 + 46 * px, v.x1 - L - 8 * px));
      var libre =
        !o.libre ||
        (o.libre(a, hauts[i], a + L, hauts[i] + H) &&
          !courbe.some(function (p) {
            return p[0] > a - 6 && p[0] < a + L + 6 && p[1] > hauts[i] - 6 && p[1] < hauts[i] + H + 6;
          }));
      return libre ? [a, hauts[i]] : null;
    }
    var r = essai(placeAvant, false),
      i;
    for (i = 0; !r && i < xs.length; i++) if ((r = essai(i, false))) placeAvant = i;
    for (i = 0; !r && i < xs.length; i++) r = essai(i, true);
    if (r || !v) return r || [xs[0], hauts[0]];
    // petite fenêtre : on cherche partout la place libre la plus proche ; s'il n'y en a pas, rien plutôt qu'un texte coupé
    var l = [],
      a,
      h;
    if (grilleAvant) l.push([x + grilleAvant[0], y + grilleAvant[1], -1]);
    for (a = v.x0 + 46 * px; a + L < v.x1 - 8 * px; a += 24 * px)
      for (h = v.y0 + 8 * px; h + H < v.y1 - 28 * px; h += 14 * px) l.push([a, h, Math.hypot(a + L / 2 - x, h + H / 2 - y)]);
    l.sort(function (p, q) {
      return p[2] - q[2];
    });
    for (i = 0; i < l.length; i++) {
      xs = [l[i][0]];
      hauts = [l[i][1]];
      if ((r = essai(0, false))) {
        grilleAvant = [r[0] - x, r[1] - y];
        return r;
      }
    }
    grilleAvant = null;
    return null;
  }
  var grilleAvant = null;

  /* o = { maintien: 0..1 pour les armes sans jauge, t, zone vue, libre(x0, y0, x1, y1) } */
  BZ.dessinerVisee = function (c, jeu, b, o) {
    var e = jeu.etat,
      a = BZ.armeParId(b.arme),
      ctx = c.ctx;
    if (!a) return;
    var ang = jeu.angleVise(b),
      co = Math.cos(ang),
      si = Math.sin(ang),
      x = b.x,
      y = b.y - 30,
      i,
      s = c.style,
      v = b.vise || [x + b.dir * 200, y];
    var cadre = s === 'anime' ? '#ffffff' : '#c9252c';
    if (b.etat === 'cable' || b.etat === 'jet' || b.doux) return;
    if (a.charge) {
      var p = e.charge >= 0 ? e.charge : 1,
        sim = BZ.simuler(jeu, b, a, ang, p, 30),
        pts = sim.points,
        long = 0,
        garde = [pts[0]];
      for (i = 1; i < pts.length && long < 430; i++) {
        long += M.dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]);
        garde.push(pts[i]);
      }
      pointilles(c, garde, 21, e.charge >= 0);
      if (s === 'graphe') {
        var vit = BZ.vitesse(a, p),
          eq = BZ.equations(a, pts[0][0], pts[0][1], co * vit, si * vit, e.vent),
          t = Math.max(15, 13 * c.px),
          g2 = a.gravite;
        ctx.strokeStyle = '#d62728';
        ctx.lineWidth = 1.3 * c.px;
        ctx.beginPath();
        ctx.arc(x, y, 44, Math.min(0, ang), Math.max(0, ang));
        ctx.moveTo(x, y);
        ctx.lineTo(x + 58, y);
        ctx.stroke();
        var lignes = [
          'θ = ' + nb(-ang * 57.2958, 0) + '°   v₀ = ' + nb(vit),
          'portée v₀² sin 2θ / g = ' + nb(Math.abs((vit * vit * Math.sin(2 * ang)) / g2), 0),
          eq[0],
          eq[1]
        ];
        var m = placeCalcul(x, y, co < 0 ? 1 : -1, lignes, t, garde, o, c.px);
        if (!m) lignes = [];
        else if (o.noter) {
          var demi = Math.max(lignes[1].length, lignes[2].length) * t * 0.25;
          o.noter([m[0] + demi, m[1] + t * 5.4, demi, t * 5.4]);
        }
        lignes.forEach(function (l, n) {
          c.texte(l, m[0], m[1] + t * (0.6 + n * 1.3), t, { f: '#d62728', italique: true, gras: n < 2, halo: '#ffffff', al: 'left' });
        });
      }
    } else if (a.type === 'rafale' || a.type === 'ricochet') {
      var r = BZ.simuler(jeu, b, a, ang, 1, 40, { pas: 5 }).points,
        l2 = [r[0]],
        d2 = 0;
      for (i = 1; i < r.length && d2 < 420; i++) {
        d2 += M.dist(r[i][0], r[i][1], r[i - 1][0], r[i - 1][1]);
        l2.push(r[i]);
      }
      pointilles(c, l2, 24);
      if (s === 'graphe') {
        var td = Math.max(15, 13 * c.px),
          droite = 'y = ' + nb(-si / (co || 0.01), 2) + '·(x' + plus(-x, 0) + ')' + plus(1180 - y, 0),
          md = placeCalcul(x, y, co < 0 ? 1 : -1, [droite], td, l2, o, c.px);
        if (md) {
          if (o.noter) o.noter([md[0] + droite.length * td * 0.25, md[1] + td * 1.35, droite.length * td * 0.25, td * 1.35]);
          c.texte(droite, md[0], md[1] + td * 0.6, td, { f: '#d62728', italique: true, halo: '#ffffff', al: 'left' });
        }
      }
    } else if (a.type === 'poussee') {
      // le cercle devient plein quand quelqu'un est à portée
      var proies = BZ.TYPES.poussee.cibles(jeu, b, a);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.setLineDash(proies.length ? [] : [8, 6]);
      ctx.lineWidth = (proies.length ? 5 : 3) * Math.max(1, c.px * 0.7);
      ctx.strokeStyle = s === 'anime' && !proies.length ? '#221c33' : '#c9252c';
      ctx.beginPath();
      ctx.arc(0, 0, a.portee + 10, 0, Math.PI * 2);
      ctx.stroke();
      if (s === 'anime' && !proies.length) {
        ctx.lineDashOffset = 7;
        ctx.strokeStyle = '#ff8a7c';
        ctx.stroke();
      }
      ctx.restore();
    } else if (a.type === 'frappe') {
      for (i = 0; i < a.nombre; i++) {
        var fx = v[0] + (i - (a.nombre - 1) / 2) * a.ecart,
          h = 16 * Math.max(1, c.px * 0.8),
          dy = Math.sin(o.t * 5 + i) * 4;
        if (a.traverse) c.trait([fx, v[1] - h * 9 + dy, fx, v[1] - h * 3 + dy], { s: '#ff4b3e', e: 4 });
        c.forme([fx - h * 0.62, v[1] - h * 2.4 + dy, fx + h * 0.62, v[1] - h * 2.4 + dy, fx, v[1] - h * 1.3 + dy], {
          f: '#ff4b3e',
          e: 2.4,
          h: 3
        });
      }
      ctx.setLineDash([9, 7]);
      c.trait([v[0] - (a.ecart * a.nombre) / 2, v[1], v[0] + (a.ecart * a.nombre) / 2, v[1]], { s: cadre, e: 3.6 });
      ctx.setLineDash([]);
    } else if (a.type === 'pose' || a.type === 'mine') {
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -o.t * 14;
      ctx.lineWidth = 2.4 * Math.max(1, c.px * 0.8);
      ctx.strokeStyle = s === 'anime' ? 'rgba(255,255,255,.85)' : '#c9252c';
      ctx.beginPath();
      ctx.arc(b.x, b.y - 9, a.souffle, 0, 6.2832);
      ctx.stroke();
      ctx.restore();
      if (s === 'graphe')
        c.texte('danger : r < ' + a.souffle, b.x, b.y - a.souffle - 14 * c.px, Math.max(15, 13 * c.px), {
          f: '#d62728',
          italique: true,
          halo: '#ffffff'
        });
    } else if (a.type === 'apocalypse') {
      // la zone épargnée, autour de celui qui a la clé
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -o.t * 20;
      c.trait([b.x - a.epargne, b.y - 190, b.x - a.epargne, b.y + 4], { s: '#38c172', e: 4 });
      c.trait([b.x + a.epargne, b.y - 190, b.x + a.epargne, b.y + 4], { s: '#38c172', e: 4 });
      ctx.setLineDash([]);
    } else if (a.type === 'marcheur') {
      var d = co < 0 ? -1 : 1;
      for (i = 0; i < 3; i++) {
        var q = b.x + d * (46 + i * 26 + ((o.t * 40) % 26));
        c.forme([q, b.y - 26, q + d * 13, b.y - 16, q, b.y - 6], { f: '#7cc46a', e: 2, h: 3 });
      }
    }
    // jauge à côté du bonhomme
    var plein = e.charge >= 0 ? e.charge : a.charge ? -1 : o.maintien || 0;
    if (e.charge >= 0 || (!a.charge && o.maintien > 0)) {
      var k = Math.max(1, c.px * 0.85),
        gx = b.x - (co < 0 ? -1 : 1) * 34 * k,
        gh = 66 * k,
        gy = b.y - 2,
        gl = 13 * k;
      if (s === 'anime') {
        ctx.fillStyle = '#221c33';
        ctx.beginPath();
        ctx.roundRect(gx - gl / 2 - 3 * k, gy - gh - 3 * k, gl + 6 * k, gh + 6 * k, 7 * k);
        ctx.fill();
        var gr = ctx.createLinearGradient(0, gy, 0, gy - gh);
        gr.addColorStop(0, '#5fe06a');
        gr.addColorStop(0.5, '#ffd23f');
        gr.addColorStop(1, '#ff3b2f');
        ctx.fillStyle = gr;
        ctx.fillRect(gx - gl / 2, gy - gh * plein, gl, gh * plein);
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.lineWidth = 1.4 * k;
        ctx.beginPath();
        for (i = 1; i < 4; i++) {
          ctx.moveTo(gx - gl / 2, gy - (gh * i) / 4);
          ctx.lineTo(gx + gl / 2, gy - (gh * i) / 4);
        }
        ctx.stroke();
      } else {
        c.rect(gx - gl / 2, gy - gh, gl, gh, { s: '#221c33', f: '#ffffff', e: 2.4, h: 0 });
        if (plein > 0.02) c.rect(gx - gl / 2, gy - gh * plein, gl, gh * plein, { f: plein > 0.75 ? '#e2413b' : '#ffb62e', e: 1.8, h: 3.4 });
        if (s === 'graphe')
          c.texte('P = ' + nb(plein * 100, 0) + ' %', gx, gy - gh - 10 * k, 13 * k, { f: '#23304d', italique: true, halo: '#ffffff' });
      }
    }
  };
})();
