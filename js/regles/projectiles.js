/* Les types d'armes : comment chacune part et avance. Les chiffres sont dans js/donnees/armes.js. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    R = BZ.REGLAGES,
    S = BZ.PAS;
  var T = (BZ.TYPES = {});

  function creer(jeu, b, a, x, y, vx, vy, plus) {
    var p = { id: jeu.etat.idSuivant++, t: a.type, arme: a.id, par: b.id, x: x, y: y, vx: vx, vy: vy, age: 0 };
    for (var k in plus || {}) p[k] = plus[k];
    jeu.etat.projectiles.push(p);
    return p;
  }
  /* La bouche de l'arme ; si elle est dans le décor ou déjà derrière un voisin collé, on part de l'épaule. */
  BZ.bouche = function (jeu, b, angle, avance) {
    var c = M.cos(angle),
      s = M.sin(angle),
      d = avance == null ? 24 : avance;
    if (jeu.terrain.rayon(b.x, b.y - 30, b.x + c * d, b.y - 30 + s * d, 2)) d = 0;
    for (var i = 0; i <= d; i += 4) if (jeu.corpsTouche(b.x + c * i, b.y - 30 + s * i, 3, b.id)) d = 0;
    return { x: b.x + c * d, y: b.y - 30 + s * d };
  };
  BZ.vitesse = function (a, puissance) {
    return 2.5 + (a.vitesse - 2.5) * puissance;
  };

  function lancer(jeu, b, a, o, plus) {
    var q = BZ.bouche(jeu, b, o.angle),
      v = BZ.vitesse(a, o.puissance);
    return creer(jeu, b, a, q.x, q.y, M.cos(o.angle) * v, M.sin(o.angle) * v, plus);
  }
  function avance(p, pasMax, f) {
    // découpe le déplacement en petits bouts ; f renvoie true pour arrêter
    var n = Math.max(1, Math.ceil(Math.sqrt(p.vx * p.vx + p.vy * p.vy) / pasMax)),
      vx = p.vx / n,
      vy = p.vy / n;
    for (var i = 0; i < n; i++) if (f(p.x + vx, p.y + vy)) return;
  }
  BZ.avance = avance;
  function rebondir(jeu, p, r, elan, frotte) {
    var c = jeu._choc(p.x, p.y, r) || jeu._choc(p.x + p.vx * 0.3, p.y + p.vy * 0.3, r) || { x: 0, y: -1 };
    var vn = p.vx * c.x + p.vy * c.y;
    if (vn < 0) {
      var tx = p.vx - vn * c.x,
        ty = p.vy - vn * c.y;
      p.vx = tx * frotte - elan * vn * c.x;
      p.vy = ty * frotte - elan * vn * c.y;
    }
    return { n: c, force: -vn };
  }

  /* ---------- roquette ---------- */
  /* Avalanche de tickets : le premier ticket éclaté en lance d'autres un peu partout. */
  BZ.eclater = function (jeu, p, a) {
    for (var i = 0; i < a.eclats; i++) {
      var k = (i - (a.eclats - 1) / 2) / a.eclats;
      creer(jeu, { id: p.par }, a, p.x, p.y - 6, k * 15 + (BZ.tirage(jeu.etat) * 2 - 1) * 2, -8 - BZ.tirage(jeu.etat) * 4, {
        enfant: true,
        n: i + 1
      });
    }
  };
  T.roquette = {
    tirer: function (jeu, b, a, o) {
      lancer(jeu, b, a, o);
    },
    pas: function (jeu, p, a) {
      p.vx += jeu.etat.vent * R.vent * (a.vent || 0);
      p.vy += a.gravite;
      avance(p, 4, function (x, y) {
        p.x = x;
        p.y = y;
        if (p.enfant && p.age < 10) return false; // le temps de sortir du trou
        var c = jeu.corpsTouche(x, y, 3, p.age < 12 ? p.par : null);
        if (c || jeu.terrain.solide(x, y)) {
          p.fini = true;
          jeu.exploser(x, y, p.enfant ? Object.assign({}, a, a.petits) : a, p.par, c);
          if (a.eclats && !p.enfant) BZ.eclater(jeu, p, a);
          return true;
        }
      });
    }
  };

  /* ---------- grenade ---------- */
  T.grenade = {
    tirer: function (jeu, b, a, o) {
      lancer(jeu, b, a, o, { mecheT: Math.round(a.meche * S) });
    },
    pas: function (jeu, p, a) {
      if (a.passe && T.grenade.refiler(jeu, p, a)) {
        /* dans les mains de quelqu'un */
      } else {
        p.vy += a.gravite;
        T.grenade.rouler(jeu, p, a, 6);
      }
      if (--p.mecheT <= 0) {
        p.fini = true;
        jeu.exploser(p.x, p.y, a, p.par);
      }
    },
    /* Le plus proche de ceux que la patate frôle, sans décor entre eux. Celui qui l'a lancée ne la reprend que si elle le touche. */
    quiAttrape: function (jeu, p, a) {
      var c = null,
        dm = 1e9;
      jeu.etat.bonshommes.forEach(function (b) {
        if (b.mort || (b.etat !== 'debout' && b.etat !== 'air') || b.id === p.dernier) return;
        var moi = p.dernier == null && b.id === p.par;
        if (moi && p.age < 14) return;
        var d = jeu.distanceCorps(b, p.x, p.y);
        if (d > (moi ? 7 : a.accroche) || d >= dm) return;
        var dx = b.x - p.x,
          dy = M.borne(p.y, b.y - 46, b.y - 9) - p.y,
          n = Math.ceil(M.dist(0, 0, dx, dy) / 4);
        for (var i = 1; i < n; i++) if (jeu.terrain.solide(p.x + (dx * i) / n, p.y + (dy * i) / n)) return;
        dm = d;
        c = b;
      });
      return c;
    },
    /* Patate chaude : le bonhomme touché l'attrape, puis la relance au plus proche. Renvoie true tant qu'il la tient. */
    refiler: function (jeu, p, a) {
      var b;
      if (p.main == null) {
        b = T.grenade.quiAttrape(jeu, p, a);
        if (!b) return false;
        p.main = b.id;
        p.tenue = Math.round(a.garde * S);
        jeu.dire('attrape', { id: b.id, idp: p.id, x: p.x, y: p.y, arme: a.id });
      }
      b = jeu.b(p.main);
      if (b.mort || (b.etat !== 'debout' && b.etat !== 'air')) {
        p.dernier = p.main;
        p.main = null;
        return false;
      }
      p.x = b.x + b.dir * 13;
      p.y = b.y - 34;
      p.vx = p.vy = 0;
      if (--p.tenue > 0) return true;
      var c = null,
        dm = a.passe; // le voisin le plus proche, ami ou ennemi
      jeu.etat.bonshommes.forEach(function (v) {
        if (v.id === b.id || v.mort || v.etat === 'absent') return;
        var d = M.dist(v.x, v.y, b.x, b.y);
        if (d < dm) {
          dm = d;
          c = v;
        }
      });
      if (!c) {
        p.tenue = 9999;
        return true;
      } // personne à qui la refiler : dommage pour lui
      var n = 26 + Math.round(dm / 14); // elle part en cloche et arrive en n pas
      b.dir = c.x < b.x ? -1 : 1;
      p.y = b.y - 52;
      p.x = b.x;
      p.vx = (c.x - p.x) / n;
      p.vy = (c.y - 28 - p.y) / n - (a.gravite * (n + 1)) / 2;
      p.dernier = b.id;
      p.main = null;
      jeu.dire('refile', { id: b.id, cible: c.id, x: p.x, y: p.y, arme: a.id });
      return true;
    },
    rouler: function (jeu, p, a, r) {
      avance(p, 3, function (x, y) {
        if (!jeu._choc(x, y, r)) {
          p.x = x;
          p.y = y;
          return false;
        }
        var c = rebondir(jeu, { x: x, y: y, vx: p.vx, vy: p.vy }, r, 0, 1),
          vn = p.vx * c.n.x + p.vy * c.n.y;
        if (vn < 0) {
          var e = vn < -0.9 ? a.rebond : 0,
            tx = p.vx - vn * c.n.x,
            ty = p.vy - vn * c.n.y;
          p.vx = tx * 0.93 - e * vn * c.n.x;
          p.vy = ty * 0.93 - e * vn * c.n.y;
          if (vn < -1.6) jeu.dire('rebond', { x: x, y: y, force: -vn, arme: a.id });
        }
        if (Math.abs(p.vx) + Math.abs(p.vy) < 0.25) p.vx = p.vy = 0;
        p.x += c.n.x * 0.5;
        p.y += c.n.y * 0.5;
        return true;
      });
    }
  };

  /* ---------- pose (batterie) ---------- */
  T.pose = {
    tirer: function (jeu, b, a) {
      var libre = b.etat !== 'debout';
      creer(jeu, b, a, b.x + (libre ? 0 : b.dir * 6), b.y - (libre ? 14 : 9), libre ? b.vx * 0.8 : 0, libre ? b.vy * 0.8 : 0, {
        mecheT: Math.round(a.meche * S),
        depuisCable: b.etat === 'cable'
      });
    },
    pas: function (jeu, p, a) {
      p.vy += 0.3;
      T.grenade.rouler(jeu, p, { rebond: 0.15, id: a.id }, 8);
      if (jeu._choc(p.x, p.y + 1, 8)) p.vx *= 0.9;
      if (--p.mecheT <= 0) {
        p.fini = true;
        jeu.exploser(p.x, p.y, a, p.par);
      }
    }
  };

  /* ---------- rafale (clavier) ---------- */
  T.rafale = {
    tirer: function (jeu, b, a) {
      var pas = Math.max(1, Math.round((a.duree * S) / a.nombre));
      jeu.etat.emission = { arme: a.id, n: 0, total: a.nombre, intervalle: pas, attente: 1 };
      jeu.etat.motsDePasse = (jeu.etat.motsDePasse || 0) + 1; // chaque tir a sa phrase
    },
    emettre: function (jeu, b, a, n) {
      var angle = jeu.angleVise(b) + ((BZ.tirage(jeu.etat) * 2 - 1) * a.dispersion * M.PI) / 180;
      b.dir = M.cos(angle) < 0 ? -1 : 1;
      var q = BZ.bouche(jeu, b, angle);
      creer(jeu, b, a, q.x, q.y, M.cos(angle) * a.vitesse, M.sin(angle) * a.vitesse, { n: n, parcouru: 0 });
      jeu.dire('coup', { id: b.id, arme: a.id, n: n, tir: jeu.etat.motsDePasse - 1, x: q.x, y: q.y, angle: angle });
    },
    pas: function (jeu, p, a) {
      avance(p, 4, function (x, y) {
        p.x = x;
        p.y = y;
        p.parcouru += 4;
        var c = jeu.corpsTouche(x, y, 2, p.par);
        if (c) {
          p.fini = true;
          jeu.dire('touche', { id: c.id, x: x, y: y, arme: a.id });
          jeu.blesser(c, a.degats, p.par, 'tir');
          return true;
        }
        if (jeu.terrain.solide(x, y)) {
          p.fini = true;
          jeu.creuser(Math.round(x), Math.round(y), a.creux, p.par);
          jeu.dire('impact', { x: x, y: y, arme: a.id });
          return true;
        }
        if (p.parcouru > a.portee) {
          p.fini = true;
          return true;
        }
      });
    }
  };

  /* ---------- frappe (imprimantes) ---------- */
  T.frappe = {
    tirer: function (jeu, b, a, o) {
      var ordre = BZ.melanger(
        jeu.etat,
        Array.apply(null, Array(a.nombre)).map(function (_, i) {
          return i;
        })
      );
      for (var i = 0; i < a.nombre; i++) {
        var x = o.x + (i - (a.nombre - 1) / 2) * a.ecart + (BZ.tirage(jeu.etat) - 0.5) * 16;
        creer(jeu, b, a, x, -120 - ordre[i] * 150, 0, a.vitesse * 0.6, { rot: BZ.tirage(jeu.etat) * 6 });
      }
    },
    pas: function (jeu, p, a) {
      p.vy = Math.min(p.vy + 0.3, a.vitesse);
      avance(p, 5, function (x, y) {
        p.x = x;
        p.y = y;
        var c = jeu.corpsTouche(x, y, 12, null);
        if (c || jeu.terrain.solide(x, y + 12) || jeu.terrain.solide(x - 12, y + 8) || jeu.terrain.solide(x + 12, y + 8)) {
          p.fini = !a.traverse;
          if (a.traverse) p.vy = -a.rebond; // classe mobile : elle rebondit, creuse et continue sa descente
          jeu.exploser(x, y + 8, a, p.par, c);
          return true;
        }
      });
    }
  };

  /* ---------- apocalypse : des codes tombent partout, sauf sur celui qui a la clé ---------- */
  T.apocalypse = {
    tirer: function (jeu, b, a) {
      jeu.etat.emission = {
        arme: a.id,
        n: 0,
        total: a.nombre,
        intervalle: Math.max(1, Math.round((a.duree * S) / a.nombre)),
        attente: 30,
        tenace: true
      };
    },
    emettre: function (jeu, b, a, n) {
      var x = 120 + BZ.tirage(jeu.etat) * (jeu.carte.largeur - 240);
      if (Math.abs(x - b.x) < a.epargne) x += x < b.x ? -2 * a.epargne : 2 * a.epargne;
      creer(jeu, b, a, x, -120, 0, a.vitesse * 0.6, { rot: BZ.tirage(jeu.etat) * 6, n: n });
    },
    pas: T.frappe.pas
  };

  /* ---------- poussee (tampon) ---------- */
  /* Inratable : tous les adversaires à portée sont tamponnés, où que soit le curseur. */
  T.poussee = {
    cibles: function (jeu, b, a) {
      return jeu.etat.bonshommes.filter(function (v) {
        return !v.mort && v.etat !== 'absent' && jeu.ennemis(b.id, v.id) && jeu.distanceCorps(v, b.x, b.y - 30) <= a.portee;
      });
    },
    tirer: function (jeu, b, a, o) {
      var c = M.cos(o.angle),
        s = M.sin(o.angle),
        touches = [];
      T.poussee.cibles(jeu, b, a).forEach(function (v) {
        var dx = v.x - b.x,
          dy = v.y - 26 - (b.y - 30),
          d = M.dist(0, 0, dx, dy) || 1,
          vise = (dx * c + dy * s) / d >= 0.35, // visé : il part dans le sens du curseur, sinon à l'opposé du tampon
          sens = dx < 0 ? -1 : 1;
        if (!touches.length) b.dir = sens;
        touches.push(v.id);
        v.tampons++;
        jeu.projeter(
          v,
          vise ? c * a.force : sens * a.force * 0.88,
          (vise ? Math.min(s * a.force, 0) : -a.force * 0.48) - a.force * 0.38,
          b.id
        );
        jeu.blesser(v, a.degats, b.id, 'tampon');
      });
      jeu.dire('tampon', { id: b.id, touches: touches, x: b.x + b.dir * 30, y: b.y - 30 });
    },
    pas: function () {}
  };

  /* ---------- mine (clé USB) ---------- */
  T.mine = {
    tirer: function (jeu, b, a) {
      jeu.etat.mines.push({
        id: jeu.etat.idSuivant++,
        arme: a.id,
        par: b.id,
        x: Math.round(b.x + b.dir * 8),
        y: Math.floor(b.y) - 2,
        vy: 0,
        armee: false,
        bip: 0,
        pose: false
      });
    },
    pas: function () {}
  };

  T.deplacement = { tirer: function () {}, pas: function () {} };

  /* ---------- ricochet (CD-ROM) ---------- */
  T.ricochet = {
    tirer: function (jeu, b, a) {
      jeu.etat.emission = { arme: a.id, n: 0, total: a.nombre, intervalle: Math.round(a.intervalle * S), attente: 1 };
    },
    emettre: function (jeu, b, a, n) {
      // en éventail serré : un disque au centre de la visée, un juste au-dessus, un juste en dessous
      var vise = jeu.angleVise(b),
        angle = vise + ([0, -1, 1][n % 3] * a.eventail * M.PI) / 180,
        q = BZ.bouche(jeu, b, vise);
      b.dir = M.cos(vise) < 0 ? -1 : 1;
      creer(jeu, b, a, q.x, q.y, M.cos(angle) * a.vitesse, M.sin(angle) * a.vitesse, { n: n, vus: [] });
      jeu.dire('coup', { id: b.id, arme: a.id, n: n, x: q.x, y: q.y, angle: angle });
    },
    // le disque ignore le décor : il file tout droit jusqu'au bord de la carte et déloge ceux qu'il croise
    pas: function (jeu, p, a) {
      avance(p, 3, function (x, y) {
        p.x = x;
        p.y = y;
        jeu.etat.bonshommes.forEach(function (c) {
          if (c.id === p.par || p.vus.indexOf(c.id) >= 0 || c.mort || c.etat === 'absent' || jeu.distanceCorps(c, x, y) > 6) return;
          p.vus.push(c.id);
          jeu.dire('touche', { id: c.id, x: x, y: y, arme: a.id });
          jeu.projeter(c, (p.vx / a.vitesse) * a.force, (Math.min(0, p.vy) / a.vitesse) * a.force * 0.5 - a.force * 0.6, p.par);
          jeu.blesser(c, a.degats, p.par, 'tir');
        });
        return false;
      });
    }
  };

  /* ---------- plantee (barrettes de RAM) ---------- */
  T.plantee = {
    tirer: function (jeu, b, a, o) {
      lancer(jeu, b, a, o);
    },
    pas: function (jeu, p, a) {
      p.vy += a.gravite;
      avance(p, 3, function (x, y) {
        var c = jeu.corpsTouche(x, y, 5, p.age < 12 ? p.par : null);
        if (c) {
          p.fini = true;
          jeu.dire('touche', { id: c.id, x: x, y: y, arme: a.id });
          jeu.projeter(c, (p.vx / a.vitesse) * a.force, -a.force * 0.7, p.par);
          jeu.blesser(c, a.degats, p.par, 'tir');
          return true;
        }
        if (!jeu.terrain.solide(x, y)) {
          p.x = x;
          p.y = y;
          return false;
        }
        p.fini = true;
        // dans une paroi, la barrette reste à plat et dépasse : c'est une marche
        var n = jeu._choc(x, y, 9) || { x: 0, y: -1 },
          l = a.longueur,
          bx,
          by,
          ang;
        if (Math.abs(n.x) > 0.5) {
          bx = p.x + (n.x > 0 ? 1 : -1) * l * 0.27;
          by = p.y;
          ang = 0;
        } else {
          bx = p.x;
          by = p.y - n.y * 1;
          ang = Math.round((M.atan2(-n.x * (n.y < 0 ? -1 : 1), Math.abs(n.y)) * 180) / M.PI);
        }
        jeu.terrain.appliquer(['r', Math.round(bx), Math.round(by), ang, l, a.epaisseur]);
        jeu.dire('plante', { x: bx, y: by, arme: a.id });
        return true;
      });
    }
  };

  /* ---------- marcheur (étudiant) ---------- */
  /* L'étudiant suit le décor comme une fourmi : sols, murs, plafonds. Son centre reste à 6 points de la surface.
     « cap » : 0 = droite, 1 = bas, 2 = gauche, 3 = haut. Parti à droite, il garde le décor à sa main droite ; à gauche, à sa main gauche. */
  var DX = [1, 0, -1, 0],
    DY = [0, 1, 0, -1],
    AUTOUR = [
      [6, 0],
      [4, 4],
      [0, 6],
      [-4, 4],
      [-6, 0],
      [-4, -4],
      [0, -6],
      [4, -4]
    ];
  function vide(jeu, x, y) {
    for (var i = 0; i < 8; i++) if (jeu.terrain.solide(x + AUTOUR[i][0], y + AUTOUR[i][1])) return false;
    return true;
  }
  /* Y a-t-il quelque chose où tomber, là-dessous ? */
  function dessous(jeu, x, y) {
    for (var yy = y + 8; yy < jeu.carte.ySol; yy += 5) if (jeu.terrain.solide(x, yy)) return true;
    return false;
  }
  function repart(p) {
    p.cap = p.dir > 0 ? 0 : 2;
    p.x0 = p.x;
    p.y0 = p.y;
    p.fait = p.tours = 0;
    p.bas = -1;
  }
  function demiTour(p) {
    p.dir = -p.dir;
    p.cap = (p.cap + 2) % 4;
    p.x0 = p.x;
    p.y0 = p.y;
    p.fait = 0;
    p.demis++;
  }
  /* Avance d'un point. Renvoie false quand aucun chemin ne mène plus loin : trou des deux côtés, ou tour complet. */
  function fourmi(jeu, p) {
    if (p.tombe) {
      if (!vide(jeu, p.x, p.y + 1)) {
        p.tombe = false;
        p.vy = 0;
        repart(p);
      } else p.y++;
      return true;
    }
    for (var k = 0; k < 4; k++) {
      var c = (p.cap + p.dir * [1, 0, -1, 2][k] + 8) % 4;
      if (vide(jeu, p.x + DX[c], p.y + DY[c])) break;
    }
    if (k === 4) return false; // coincé
    p.cap = c;
    p.x += DX[c];
    p.y += DY[c];
    p.fait++;
    var sousLesPieds = !vide(jeu, p.x, p.y + 1);
    if (!sousLesPieds && !vide(jeu, p.x, p.y - 1) && !dessous(jeu, p.x, p.y)) {
      // la tête en bas au-dessus du vide : un trou lui barre la route, il essaie de l'autre côté
      demiTour(p);
      return p.demis < 2;
    }
    // d'où se laisser tomber si cet objet est posé en l'air : le point le plus bas de son tour
    if (!sousLesPieds && p.y > p.bas && dessous(jeu, p.x, p.y)) {
      p.bas = p.y;
      p.basX = p.x;
    }
    if (p.fait > 40 && p.x === p.x0 && p.y === p.y0) {
      if (p.tours++ || p.bas < 0) return false;
    }
    if (p.tours && p.x === p.basX && p.y === p.bas) p.tombe = true;
    return true;
  }
  /* Le premier bonhomme sur son chemin. Il ne se colle jamais à celui qui l'a envoyé. */
  function rencontre(jeu, p) {
    var l = jeu.etat.bonshommes;
    for (var i = 0; i < l.length; i++) {
      var b = l[i];
      if (b.mort || b.etat === 'absent' || b.id === p.par) continue;
      if (Math.abs(b.x - p.x) < 40 && Math.abs(b.y - 26 - p.y) < 70 && jeu.distanceCorps(b, p.x, p.y) < 7) return b;
    }
    return null;
  }
  function depart(jeu, b, dir) {
    var p = { x: Math.round(b.x), y: Math.round(b.y) - 7, dir: dir, par: b.id, tombe: true, demis: 0, tours: 0, bas: -1 };
    for (var k = 0; k < 30 && !vide(jeu, p.x, p.y); k++) p.y--;
    return p;
  }
  /* Le sens « loin du décor », pour dessiner ses pieds contre le mur. */
  function redresse(jeu, p) {
    var nx = 0,
      ny = 0;
    if (!p.tombe)
      for (var i = 0; i < 16; i++) {
        var x = M.cos((i * M.PI) / 8),
          y = M.sin((i * M.PI) / 8);
        for (var d = 7; d <= 15; d += 4)
          if (jeu.terrain.solide(p.x + x * d, p.y + y * d)) {
            nx -= x;
            ny -= y;
          }
      }
    var but = Math.abs(nx) + Math.abs(ny) < 0.5 ? 0 : M.atan2(nx, -ny),
      e = but - p.penche;
    while (e > M.PI) e -= 2 * M.PI;
    while (e < -M.PI) e += 2 * M.PI;
    p.penche += e * 0.3;
  }
  T.marcheur = {
    tirer: function (jeu, b, a, o) {
      var q = depart(jeu, b, M.cos(o.angle) < 0 ? -1 : 1);
      q.mecheT = Math.round(a.meche * S);
      q.colle = null;
      q.dit = 40;
      q.penche = 0;
      q.reste = 0;
      creer(jeu, b, a, q.x, q.y, 0, 0, q);
    },
    pas: function (jeu, p, a) {
      var c = p.colle == null ? null : jeu.b(p.colle),
        perdu = false;
      if (c && (c.mort || c.etat === 'absent')) {
        // sa victime a disparu : il en cherche une autre
        p.colle = c = null;
        p.x = Math.round(p.x);
        p.y = Math.round(p.y);
        for (var k = 0; k < 40 && !vide(jeu, p.x, p.y); k++) p.y--;
        p.tombe = true;
        p.demis = 0;
      }
      if (!c) {
        // il marche, puis il court de plus en plus vite s'il ne trouve personne
        p.reste += p.tombe ? (p.vy = Math.min(p.vy + 0.3, 13)) : Math.min(a.course, a.allure + Math.max(0, p.age - 100) * 0.03);
        while (p.reste >= 1 && !c && !perdu) {
          p.reste--;
          perdu = !fourmi(jeu, p);
          c = rencontre(jeu, p);
        }
        if (p.y > jeu.carte.ySol) return; // tombé de la table
        redresse(jeu, p);
        if (c) {
          p.colle = c.id;
          p.mecheT = Math.round(a.meche * S);
          p.vy = 0;
          p.q = 0;
          p.penche = 0;
          p.cote = p.x < c.x ? -1 : 1;
          jeu.dire('accroche', { id: c.id, par: p.par, idp: p.id, x: p.x, y: p.y });
        } else if (--p.dit <= 0) {
          p.dit = 95;
          jeu.dire('parle', { idp: p.id, x: p.x, y: p.y });
        }
      }
      if (c) {
        // collé : il suit sa victime partout, et ses questions se partagent la mèche
        p.dir = -p.cote;
        p.x = c.x + p.cote * 17;
        p.y = c.y - 6;
        if (p.mecheT <= Math.round(a.meche * S * (1 - p.q / 5)) && p.q < 5) jeu.dire('parle', { idp: p.id, x: p.x, y: p.y, q: p.q++ });
        p.mecheT--;
      }
      if (perdu || p.mecheT <= 0) {
        p.fini = true;
        jeu.exploser(p.x, p.y - 12, a, p.par, c);
      }
    },
    /* Où finira-t-il ? { x, y, corps, chemin }. corps est null si personne n'est accessible. */
    prevoir: function (jeu, b, a, dir, max) {
      var p = depart(jeu, b, dir),
        c = null,
        n = 0;
      while (!c && n++ < (max || 9000) && p.y < jeu.carte.ySol) {
        if (!fourmi(jeu, p)) break;
        if (n % 3 === 0) c = rencontre(jeu, p);
      }
      return { x: p.x, y: p.y, corps: c, chemin: n };
    }
  };

  /* ---------- pointillés de visée et essais de l'ordinateur ---------- */
  /* Suit un tir sans rien changer à la partie. Renvoie { points, x, y, corps, t }. */
  BZ.simuler = function (jeu, b, a, angle, puissance, max, opt) {
    opt = opt || {};
    var q = BZ.bouche(jeu, b, angle),
      t = jeu.terrain,
      v = a.charge ? BZ.vitesse(a, puissance) : a.vitesse;
    var p = { x: q.x, y: q.y, vx: M.cos(angle) * v, vy: M.sin(angle) * v },
      pts = [[p.x, p.y]];
    var g = a.type === 'rafale' || a.type === 'ricochet' ? 0 : a.gravite,
      w = a.type === 'roquette' ? jeu.etat.vent * R.vent * (a.vent || 0) : 0;
    var pas = opt.pas || 5,
      vus = [];
    for (var i = 0; i < max; i++) {
      p.vx += w;
      p.vy += g;
      var n = Math.max(1, Math.ceil(Math.sqrt(p.vx * p.vx + p.vy * p.vy) / pas)),
        stop = false;
      for (var k = 0; k < n; k++) {
        var x = p.x + p.vx / n,
          y = p.y + p.vy / n;
        if (jeu.etat.boss && jeu.distanceBoss(x, y) <= 4) return { points: pts, x: x, y: y, corps: null, t: i, vus: vus, boss: true };
        if (a.type !== 'grenade' && !opt.sansCorps) {
          var c = jeu.corpsTouche(x, y, 4, i < 12 || a.type === 'rafale' ? b.id : null);
          if (c && a.type === 'ricochet') {
            if (c !== b && vus.indexOf(c) < 0) vus.push(c); // les disques traversent aussi les bonshommes
          } else if (c) return { points: pts, x: x, y: y, corps: c, t: i, vus: vus };
        }
        if (a.type !== 'ricochet' && t.solide(x, y)) {
          if (a.type === 'grenade' && i < a.meche * S) {
            var ch = jeu._choc(x, y, 6) || { x: 0, y: -1 },
              vn = p.vx * ch.x + p.vy * ch.y;
            if (vn < 0) {
              var tx = p.vx - vn * ch.x,
                ty = p.vy - vn * ch.y;
              p.vx = tx * 0.93 - a.rebond * vn * ch.x;
              p.vy = ty * 0.93 - a.rebond * vn * ch.y;
            }
            p.x += ch.x;
            p.y += ch.y;
            if (Math.abs(p.vx) + Math.abs(p.vy) < 0.6) stop = true;
            break;
          }
          return { points: pts, x: x, y: y, corps: null, t: i, vus: vus };
        }
        p.x = x;
        p.y = y;
      }
      pts.push([p.x, p.y]);
      if (stop || (a.type === 'grenade' && i >= a.meche * S) || p.y > jeu.carte.ySol) break;
    }
    return { points: pts, x: p.x, y: p.y, corps: null, t: i, vus: vus };
  };
})();
