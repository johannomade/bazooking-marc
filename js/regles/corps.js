/* Les corps : marcher, sauter, tomber, être projeté, se balancer au câble réseau. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    R = BZ.REGLAGES,
    P = BZ.Jeu.prototype;
  var G = 0.3,
    T = BZ.TAILLE;

  /* Y a-t-il du sol sous les pieds, à cette hauteur ? */
  P.pieds = function (x, y) {
    var t = this.terrain;
    return !!(t.solide(x, y) || t.solide(x - 5, y) || t.solide(x + 5, y));
  };
  /* Le corps passe-t-il ici ? Les dix derniers points près des pieds sont tolérés.
     Les barrettes plantées (valeur 2) portent les pieds mais laissent passer le corps :
     on peut donc sauter de l'une à celle du dessus, comme sur une échelle. */
  P.libre = function (x, y) {
    var t = this.terrain;
    for (var d = 11; d <= 47; d += 6) if (t.solide(x - 7, y - d) === 1 || t.solide(x + 7, y - d) === 1) return false;
    return t.solide(x, y - 14) !== 1 && t.solide(x, y - 30) !== 1 && t.solide(x, y - 50) !== 1;
  };

  /* Avance d'un petit pas. Renvoie 'ok', 'mur' ou 'vide'. « m » a x, y, grimpe. */
  P.avancer = function (m, dx, petit) {
    var nx = m.x + dx,
      y0 = Math.floor(m.y),
      haut = petit ? 12 : 14,
      yy,
      trouve = null;
    for (yy = y0 - haut; yy <= y0 + 10; yy++) {
      if (this.pieds(nx, yy + 1)) {
        trouve = yy;
        break;
      }
    }
    if (trouve === null) {
      if (petit || this.libre(nx, y0)) {
        m.x = nx;
        return 'vide';
      }
      return 'mur';
    }
    if (trouve === y0 - haut && this.pieds(nx, trouve)) return 'mur';
    if (petit ? this.terrain.solide(nx, trouve - 16) : !this.libre(nx, trouve)) return 'mur';
    m.grimpe = Math.max(0, m.grimpe + (y0 - trouve) - 2.2 * Math.abs(dx));
    if (m.grimpe > 30) {
      m.grimpe = 0;
      return 'mur';
    }
    m.x = nx;
    m.y = trouve;
    return 'ok';
  };
  /* Hauteur du vide juste devant. */
  P.profondeur = function (x, y) {
    var t = this.terrain;
    for (var yy = Math.floor(y); yy < t.h; yy++) if (this.pieds(x, yy + 1)) return yy - y;
    return this.carte.ySol - y;
  };

  P.pasCorps = function (b) {
    switch (b.etat) {
      case 'debout':
        this._pasDebout(b);
        break;
      case 'air':
        this._pasAir(b);
        break;
      case 'projete':
        this._pasProjete(b);
        break;
      case 'cable':
        this._pasCable(b);
        break;
      case 'jet':
        this._pasJet(b);
        break;
      case 'assomme':
        if (!this._soutenu(b)) {
          b.etat = 'projete';
          b.hautY = b.y;
          b.contact = 0;
          b.tEtat = 0;
          break;
        }
        if (--b.tEtat <= 0) this._relever(b);
        break;
      case 'parti':
        break; // mort : il a disparu, il attend son retour
      case 'gisant':
        if (b.y < this.carte.ySol && !this._soutenu(b) && !b.fond) {
          b.etat = 'projete';
          b.contact = 0;
          b.vx = 0;
          b.vy = 0;
          b.tEtat = 0;
        }
        break;
      case 'absent': // tombé de la table, il revient par le haut
        if (--b.tEtat <= 0) this._parLeHaut(b);
        break;
      case 'parachute':
        b.x += b.vx;
        for (var k = 0; k < 6; k++) {
          b.y++;
          if (this.pieds(b.x, b.y + 1)) {
            b.etat = 'debout';
            b.hautY = b.y;
            b.vx = 0;
            this.dire('atterrit', { id: b.id, h: 0, x: b.x, y: b.y });
            break;
          }
        }
        if (b.y > this.carte.ySol) this._parLeHaut(b);
        break;
    }
  };

  P._pasDebout = function (b) {
    var k;
    if (this.pieds(b.x, b.y)) {
      // le sol a poussé sous ses pieds (barrette)
      for (k = 0; k < 14 && this.pieds(b.x, b.y); k++) b.y--;
    }
    if (b.coinceA !== this.terrain.ops.length + ':' + b.x + ':' + b.y) {
      // on ne vérifie qu'une fois par endroit
      if (this._desserrer(b)) b.cibleX = null;
      b.coinceA = this.terrain.ops.length + ':' + b.x + ':' + b.y;
    }
    if (!this.pieds(b.x, b.y + 1)) {
      for (k = 1; k <= 5; k++)
        if (this.pieds(b.x, b.y + 1 + k)) {
          b.y += k;
          return;
        }
      b.etat = 'air';
      b.saut = false;
      b.vx = 0;
      b.vy = 0;
      b.hautY = b.y;
      b.cibleX = null;
      return;
    }
    if (b.cibleX == null) return;
    var d = b.cibleX - b.x;
    if (Math.abs(d) < 1.6) {
      b.cibleX = null;
      return;
    }
    b.dir = d > 0 ? 1 : -1;
    if (b.bord && b.bord !== b.dir) b.bord = 0;
    for (k = 0; k < 2; k++) {
      var devant = b.x + b.dir * 7,
        prof = this.pieds(devant, b.y + 1) ? 0 : this.profondeur(devant, b.y);
      if (prof > R.chute.sansMal * T && b.bord !== b.dir) {
        // il hésite au bord ; un nouveau clic le fait sauter
        b.cibleX = null;
        b.bord = b.dir;
        this.dire('bord', { id: b.id, x: b.x, y: b.y });
        return;
      }
      var res = this.avancer(b, b.dir * 1.15);
      if (res === 'ok') b.stats.marche += 1.15;
      if (res === 'mur') {
        b.cibleX = null;
        this.dire('mur', { id: b.id });
        return;
      }
      if (res === 'vide') {
        b.etat = 'air';
        b.saut = false;
        b.vx = b.dir * 1.7;
        b.vy = 0;
        b.hautY = b.y;
        b.cibleX = null;
        b.pousseur = null;
        b.bord = 0;
        return;
      }
    }
    if (b.contact++ > 60 * 40) b.cibleX = null;
  };

  /* Un saut vers un endroit : on essaie plusieurs élans sur un double du bonhomme, et on garde
     celui qui arrive le plus près, en évitant de se faire mal (Marc est obéi, l'ordinateur est prudent). Même départ et même ordre : même saut. */
  P.choisirSaut = function (b, x, y) {
    var s = Object.create(this),
      mieux = null,
      H = R.saut.haut,
      V = R.saut.vitesse,
      vus = {};
    s.dire = function () {};
    s._atterrir = function (m) {
      m.pose = true;
      m.mal = BZ.degatsChute(m.y - m.hautY);
    };
    s._tomberAuSol = function (m) {
      m.pose = true;
      m.perdu = true;
    };
    [0.32, 0.5, 0.68, 0.84, 1].forEach(function (part) {
      var h = H * part,
        vy = -(G / 2 + Math.sqrt((G * G) / 4 + 2 * G * h)),
        monte = y == null ? 0 : M.borne(b.y - y, -400, h - 4);
      var t = -vy / G + Math.sqrt((2 * (h - monte)) / G),
        v0 = (x - b.x) / t;
      [1, 0.8, 1.25].forEach(function (k) {
        var vx = Math.round(M.borne(v0 * k, -V, V) * 100) / 100,
          cle = part + '/' + vx;
        if (vus[cle]) return;
        vus[cle] = 1;
        var m = Object.create(b),
          n = 0;
        m.vx = vx;
        m.vy = Math.round(vy * 100) / 100;
        m.x = b.x;
        m.y = b.y;
        m.hautY = b.y;
        m.etat = 'air';
        m.saut = 2;
        m.pose = false;
        m.mal = 0;
        m.elan = { t: 0 };
        var vy0 = m.vy;
        while (!m.pose && n++ < 260) s._pasAir(m);
        var note =
          Math.abs(m.x - x) +
          (y == null ? 0 : 0.7 * Math.abs(m.y - y)) +
          m.mal * (y == null ? 5 : 1.2) +
          h * 0.12 +
          (m.perdu || !m.pose ? 5000 : 0);
        if (!mieux || note < mieux.note) mieux = { note: note, vx: vx, vy: vy0, x: m.x, y: m.y, duree: n };
      });
    });
    return mieux;
  };
  /* Au fond d'un trou dont ni la marche ni aucun saut ne le sort, il grimpe jusqu'au premier endroit libre au-dessus.
     Partout ailleurs, renvoie null : une paroi haute se passe toujours au câble. */
  P._sortieDuTrou = function (b, dir) {
    var t = this,
      x0 = Math.round(b.x),
      y0 = Math.floor(b.y),
      mieux = null,
      md = 1e9;
    var libre = [-1, 1].some(function (s) {
      var m = { x: b.x, y: b.y, grimpe: 0 };
      for (var i = 0; i < 40; i++) {
        var r = t.avancer(m, s * 2);
        if (r === 'vide') return true;
        if (r === 'mur') break;
      }
      if (Math.abs(m.x - b.x) > 45) return true;
      return [130, 60].some(function (d) {
        return Math.abs(t.choisirSaut(b, b.x + s * d, b.y - 60).x - b.x) > 45;
      });
    });
    if (libre) return null;
    for (var d = 20; d <= 260; d += 4)
      for (var s = -1; s <= 1; s += 2)
        for (var y = y0 - 300; y < y0 - 20; y++) {
          var q = d + 0.6 * (y0 - y) + (s === dir ? 0 : 160),
            x = x0 + s * d;
          if (q < md && x > 160 && x < this.carte.largeur - 160 && this.pieds(x, y + 1) && !this.pieds(x, y) && this.libre(x, y)) {
            md = q;
            mieux = [x, y];
          }
        }
    return mieux;
  };
  /* Il ne manque presque rien : il attrape le rebord et se hisse dessus. */
  P._rebord = function (b) {
    if (b.vy < -2.5) return false;
    var nx = b.x + (b.vx < 0 ? -6 : 6),
      y0 = Math.floor(b.y);
    for (var yy = y0 - 1; yy >= y0 - R.saut.rebord; yy--)
      if (this.pieds(nx, yy + 1) && !this.pieds(nx, yy) && this.libre(nx, yy)) {
        b.x = nx;
        b.y = yy;
        b.hautY = Math.min(b.hautY, yy);
        return true;
      }
    return false;
  };

  P._pasAir = function (b) {
    if (b.saut === 2 && b.elan.vers) {
      // il sort d'un trou : une courbe par-dessus le bord
      var o = b.elan,
        f = ++o.t / o.duree,
        haut = Math.min(o.y, o.vers[1]) - 46;
      b.x = o.x + (o.vers[0] - o.x) * f * f;
      b.y = (1 - f) * (1 - f) * o.y + 2 * f * (1 - f) * haut + f * f * o.vers[1];
      b.hautY = b.y;
      if (f >= 1) {
        b.x = o.vers[0];
        b.y = o.vers[1];
        b.hautY = b.y;
        this._atterrir(b);
      }
      return;
    }
    b.vy = Math.min(b.vy + G, 18);
    if (b.saut === 2) b.elan.t++;
    if (b.doux) {
      b.vy = Math.min(b.vy, 3);
      b.vx *= 0.97;
      b.hautY = b.y;
    } // le drone freine la descente
    var n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) / 2.5));
    for (var i = 0; i < n; i++) {
      var nx = b.x + b.vx / n;
      if (this.libre(nx, b.y)) b.x = nx;
      else if (b.saut === 2) {
        // un vrai saut : il longe la paroi en montant, puis attrape le rebord
        b.elan.bute = true;
        if (this._rebord(b)) {
          this._atterrir(b);
          return;
        }
        if (b.vy >= 0) b.vx *= -0.12;
      } else if (!b.saut || b.vy >= 0 || Math.abs(b.vx) > 2.6) b.vx *= -0.12; // en montant, un petit saut garde son élan contre une paroi : il passe par-dessus le rebord
      var ny = b.y + b.vy / n;
      if (b.vy >= 0) {
        if (this.pieds(b.x, ny + 1)) {
          b.y = Math.floor(ny);
          for (var k = 0; k < 14 && this.pieds(b.x, b.y); k++) b.y--;
          for (k = 0; k < 3 && !this.pieds(b.x, b.y + 1); k++) b.y++;
          this._atterrir(b);
          return;
        }
        b.y = ny;
      } else if (
        this.terrain.solide(b.x, ny - 51) === 1 ||
        this.terrain.solide(b.x - 6, ny - 47) === 1 ||
        this.terrain.solide(b.x + 6, ny - 47) === 1
      )
        b.vy = 0;
      else b.y = ny;
    }
    b.hautY = Math.min(b.hautY, b.y);
    if (b.y >= this.carte.ySol) this._tomberAuSol(b);
  };

  P._atterrir = function (b) {
    var h = b.y - b.hautY,
      n = BZ.degatsChute(h),
      par = b.pousseur;
    this.dire('atterrit', { id: b.id, h: h, x: b.x, y: b.y });
    if (b.saut === 2 && b.elan.bute && Math.abs(b.x - b.elan.x) < 45 && b.y > b.elan.y - 12)
      this.dire('tropHaut', { id: b.id, x: b.x, y: b.y });
    b.etat = 'debout';
    b.hautY = b.y;
    b.saut = false;
    b.elan = null;
    b.doux = false;
    b.cordee = false;
    if (n > 0 && this.etat.phase === 'agir' && b.id === this.etat.actif) {
      // pendant son tour : il a mal, mais il reste debout et garde la main
      b.vx = b.vy = 0;
      b.stats.chutes++;
      this.blesser(b, n, par, 'chute');
      b.pousseur = null;
    } else if (n > 0) {
      var vx = b.vx;
      b.stats.chutes++;
      b.vx = 0;
      b.vy = 0;
      this.projeter(b, vx * 0.6, -2.4, par);
      this.blesser(b, n, par, 'chute');
    } else {
      b.vx = 0;
      b.vy = 0;
      b.pousseur = null;
    }
  };

  /* ---------- pantin : une boule qui rebondit et glisse ---------- */
  P._soutenu = function (b) {
    var t = this.terrain,
      y = b.y + 2;
    if (
      t.solide(b.x, y) ||
      t.solide(b.x - 7, y - 3) ||
      t.solide(b.x + 7, y - 3) ||
      t.solide(b.x - 10, y - 10) ||
      t.solide(b.x + 10, y - 10)
    )
      return true;
    var c = this._choc(b.x, b.y - 8.5, 10); // posé de travers sur un bord : il tient quand même
    return !!c && c.y < 0.5;
  };
  P._choc = function (x, y, r) {
    // renvoie la direction opposée au décor, ou null
    var t = this.terrain,
      nx = 0,
      ny = 0,
      n = 0;
    for (var i = 0; i < 12; i++) {
      var c = COS[i],
        s = SIN[i];
      if (t.solide(x + c * r, y + s * r)) {
        nx -= c;
        ny -= s;
        n++;
      }
    }
    if (t.solide(x, y)) n++;
    if (!n) return null;
    var d = Math.sqrt(nx * nx + ny * ny);
    return d < 0.01 ? { x: 0, y: -1 } : { x: nx / d, y: ny / d };
  };
  var COS = [],
    SIN = [];
  for (var q = 0; q < 12; q++) {
    COS.push(M.cos((q * M.PI) / 6));
    SIN.push(M.sin((q * M.PI) / 6));
  }

  P._pasProjete = function (b) {
    b.vy = Math.min(b.vy + G, 18);
    b.tEtat++;
    var v = Math.sqrt(b.vx * b.vx + b.vy * b.vy),
      n = Math.max(1, Math.ceil(v / 3)),
      touche = false;
    for (var i = 0; i < n; i++) {
      var nx = b.x + b.vx / n,
        ny = b.y + b.vy / n,
        c = this._choc(nx, ny - 10, 9);
      if (!c) {
        b.x = nx;
        b.y = ny;
        continue;
      }
      touche = true;
      var vn = b.vx * c.x + b.vy * c.y;
      if (vn < 0) {
        var e = vn < -2.2 ? 0.42 : 0,
          tx = b.vx - vn * c.x,
          ty = b.vy - vn * c.y,
          f = 0.86;
        b.vx = tx * f - e * vn * c.x;
        b.vy = ty * f - e * vn * c.y;
        if (vn < -3) this.dire('cogne', { id: b.id, x: b.x, y: b.y, force: -vn });
        if (c.y < -0.35) {
          var h = b.y - b.hautY,
            d = BZ.degatsChute(h);
          b.hautY = b.y;
          if (d > 0 && !b.mort) {
            b.stats.chutes++;
            this.blesser(b, d, b.pousseur, 'chute');
          }
        }
      }
      b.x += c.x * 0.8;
      b.y += c.y * 0.8;
      break;
    }
    b.hautY = Math.min(b.hautY, b.y);
    if (touche && b.vx * b.vx + b.vy * b.vy < 1.4) b.contact++;
    else if (!touche) b.contact = Math.max(0, b.contact - 0.5);
    if (b.y >= this.carte.ySol) {
      this._tomberAuSol(b);
      return;
    }
    if (b.tEtat % 24 === 1) {
      // coincé dans un creux, il tremble sur place : on l'arrête
      if (b.tEtat > 24 && b.ici && M.dist(b.x, b.y, b.ici[0], b.ici[1]) < 5) b.contact += 7;
      b.ici = [b.x, b.y];
    }
    if (b.contact > 12 || (b.tEtat > 700 && this._soutenu(b)) || b.tEtat > 1300) {
      b.vx = b.vy = 0;
      if (b.mort) b.etat = 'gisant';
      else {
        b.etat = 'assomme';
        b.tEtat = 46;
      }
    }
  };

  P._relever = function (b) {
    b.etat = 'debout';
    b.vx = b.vy = 0;
    b.pousseur = null;
    b.hautY = b.y;
    b.cibleX = null;
    var y0 = b.y;
    for (var k = 0; k < 40 && this.pieds(b.x, b.y); k++) b.y--;
    if (this.pieds(b.x, b.y)) b.y = y0;
    this._desserrer(b);
    this.dire('releve', { id: b.id });
  };

  /* Coincé dans le décor (sous le bord de la tasse, contre un éclat) : il ressort à l'endroit libre le plus proche. */
  P._desserrer = function (b) {
    if (this.libre(b.x, b.y)) return false;
    var x0 = Math.round(b.x),
      y0 = Math.floor(b.y),
      mieux = null,
      md = 1e9;
    for (var d = 0; d <= 110 && d < md; d++)
      for (var s = d ? -1 : 1; s <= 1; s += 2) {
        for (var yy = y0 - 60; yy <= y0 + 40; yy++) {
          var q = d + 1.5 * Math.abs(yy - y0);
          if (q < md && this.pieds(x0 + s * d, yy + 1) && !this.pieds(x0 + s * d, yy) && this.libre(x0 + s * d, yy)) {
            md = q;
            mieux = [x0 + s * d, yy];
          }
        }
      }
    if (!mieux) return false;
    b.x = mieux[0];
    b.y = mieux[1];
    b.hautY = b.y;
    b.vx = b.vy = 0;
    b.grimpe = 0;
    return true;
  };

  /* Tombé de la table : toute la hauteur jusqu'au sol du bureau compte. */
  P._tomberAuSol = function (b) {
    var h = this.carte.ySol - b.hautY,
      par = b.pousseur;
    b.y = this.carte.ySol;
    b.vx = b.vy = 0;
    if (b.mort) {
      b.etat = 'gisant';
      b.fond = true;
      return;
    }
    b.stats.chutes++;
    this.dire('solBureau', { id: b.id, x: b.x, y: b.y, par: par });
    b.etat = 'projete';
    this.blesser(b, this.puzzle() ? b.pv : BZ.degatsChute(h), par, 'chute'); // dans la campagne, le vide ne pardonne pas
    if (b.mort) {
      b.etat = 'gisant';
      b.fond = true;
      return;
    }
    b.etat = 'absent';
    b.tEtat = 55;
    b.cibleX = null;
    b.cable = null;
  };
  P._parLeHaut = function (b) {
    var e = this.etat,
      x = 1600,
      k;
    for (k = 0; k < 20; k++) {
      x = 260 + Math.floor(BZ.tirage(e) * (this.carte.largeur - 520));
      if (this.profondeur(x, 60) < this.carte.yTable - 50) break;
    }
    b.x = x;
    b.y = -50;
    b.vx = 0;
    b.vy = 0;
    b.hautY = 0;
    b.etat = 'parachute';
    b.pousseur = null;
    b.fond = false;
    this.dire('parLeHaut', { id: b.id, x: b.x });
  };

  /* ---------- drone (état « jet ») : il l'emporte vers le curseur tant que le bouton est tenu ---------- */
  P._jet = function (b, x, y) {
    if (b.etat !== 'debout' && b.etat !== 'air' && b.etat !== 'jet') return false;
    if (b.drones == null) b.drones = this.etat.options.drones; // partie gardée d'avant ce réglage
    if (!(b.carburant > 0)) {
      // batterie vide : il prend un drone neuf, s'il en reste
      if (b.drones === 0) return false;
      if (b.drones > 0) b.drones--;
      b.carburant = R.drone.secondes * BZ.PAS;
    }
    if (b.etat !== 'jet') {
      b.etat = 'jet';
      b.saut = false;
      b.elan = null;
      b.cibleX = null;
      b.bord = 0;
      b.pousseur = null;
      this.dire('jet', { id: b.id, x: b.x, y: b.y });
    }
    b.jet = [x, y];
    return true;
  };
  P._finJet = function (b) {
    if (b.etat !== 'jet') return false;
    b.etat = 'air';
    b.saut = false;
    b.elan = null;
    b.jet = null;
    b.hautY = b.y;
    b.doux = true;
    this.dire('jetFin', { id: b.id });
    return true;
  };
  P._pasJet = function (b) {
    var dx = b.jet[0] - b.x,
      dy = b.jet[1] - (b.y - 26),
      d = Math.sqrt(dx * dx + dy * dy) || 1,
      r = R.drone;
    var v = Math.min(r.vitesse, d * 0.09),
      ax = (dx / d) * v - b.vx,
      ay = (dy / d) * v - b.vy,
      a = Math.sqrt(ax * ax + ay * ay) || 1,
      k = Math.min(1, r.pousse / a);
    b.vx += ax * k;
    b.vy += ay * k;
    b.hautY = b.y;
    if (Math.abs(b.vx) > 0.5) b.dir = b.vx > 0 ? 1 : -1;
    var n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) / 2));
    for (var i = 0; i < n; i++) {
      var nx = b.x + b.vx / n,
        ny = b.y + b.vy / n;
      if (this._placeVol(nx, b.y)) b.x = nx;
      else if (this._placeVol(nx, b.y - 4)) {
        b.x = nx;
        b.y -= 4;
      } else b.vx = 0;
      if (this._placeVol(b.x, ny)) b.y = ny;
      else b.vy = 0;
    }
    b.x = M.borne(b.x, 20, this.carte.largeur - 20);
    b.y = Math.max(b.y, 60);
    if (b.y > this.carte.ySol) {
      b.jet = null;
      this._tomberAuSol(b);
      return;
    }
    if (--b.carburant <= 0) {
      this.dire('jetVide', { id: b.id, x: b.x, y: b.y });
      this._finJet(b);
    }
  };
  P._placeVol = function (x, y) {
    return this.libre(x, y) && !this.pieds(x, y);
  };

  /* ---------- câble réseau ---------- */
  P._lancerCable = function (b, x, y) {
    if (b.etat !== 'debout' && b.etat !== 'air' && b.etat !== 'cable') return false;
    var ex = b.x,
      ey = b.y - 30,
      d = M.dist(ex, ey, x, y),
      max = R.cable.portee;
    if (d < 24) return false;
    if (b.cables == null) b.cables = this.etat.options.cables;
    if (!b.cordee && b.cables === 0) return false; // tant qu'il n'a pas touché le sol, se raccrocher ne coûte rien
    var ux = (x - ex) / d,
      uy = (y - ey) / d;
    var t = this.terrain.rayon(ex + ux * 16, ey + uy * 16, ex + ux * max, ey + uy * max, 2);
    if (!t) {
      this.dire('cableRate', { id: b.id, x: ex + ux * max, y: ey + uy * max });
      return false;
    }
    var long = t.d + 16;
    if (!b.cordee) {
      if (b.cables > 0) b.cables--;
      b.cordee = true;
    }
    if (b.etat === 'debout') {
      b.vx = 0;
      b.vy = 0;
    }
    b.etat = 'cable';
    b.cibleX = null;
    b.hautY = b.y;
    b.stats.cable++;
    b.cable = { p: [[t.x, t.y, 0]], l: Math.max(30, long * (uy < -0.3 ? 0.93 : 1)), h: 0, v: 0 };
    this.dire('cable', { id: b.id, x: t.x, y: t.y });
    return true;
  };
  P._detacher = function (b) {
    if (!b.cable) return;
    b.cable = null;
    b.etat = 'air';
    b.saut = true;
    b.hautY = b.y;
    b.pousseur = null;
    this.dire('cableFin', { id: b.id });
  };

  P._pasCable = function (b) {
    var c = b.cable,
      t = this.terrain,
      piv = c.p[c.p.length - 1];
    b.vy += G; // la pesanteur, puis l'élan donné par le curseur, le long de l'arc
    var ex = b.x - piv[0],
      ey = b.y - 30 - piv[1],
      d = Math.sqrt(ex * ex + ey * ey) || 1;
    if (ey > 0) b.vx += c.h * R.cable.elan * (ey / d); // plus de force quand on pend vraiment
    b.vx *= 0.997;
    b.vy *= 0.997;
    if (c.v) c.l = M.borne(c.l + c.v * R.cable.enroule, 34, R.cable.portee);
    var v = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    if (v > 15) {
      b.vx *= 15 / v;
      b.vy *= 15 / v;
      v = 15;
    }
    var n = Math.max(1, Math.ceil(v / 3));
    for (var i = 0; i < n; i++) {
      var nx = b.x + b.vx / n,
        ny = b.y + b.vy / n;
      // le câble reste tendu
      ex = nx - piv[0];
      ey = ny - 30 - piv[1];
      d = Math.sqrt(ex * ex + ey * ey) || 1;
      if (d > c.l) {
        var ux = ex / d,
          uy = ey / d,
          tire = Math.min(d - c.l, 5);
        nx -= ux * tire;
        ny -= uy * tire;
        var vr = b.vx * ux + b.vy * uy;
        if (vr > 0) {
          b.vx -= vr * ux;
          b.vy -= vr * uy;
        }
      }
      var k = this._choc(nx, ny - 24, 15) || this._choc(nx, ny - 9, 8);
      if (k) {
        var vn = b.vx * k.x + b.vy * k.y;
        if (vn < 0) {
          b.vx -= 1.5 * vn * k.x;
          b.vy -= 1.5 * vn * k.y;
        }
        if (vn < -3) this.dire('cogne', { id: b.id, x: b.x, y: b.y, force: -vn });
        nx = b.x + k.x * 0.7;
        ny = b.y + k.y * 0.7;
        if (this._choc(nx, ny - 24, 13) && this._choc(b.x, b.y - 24, 13)) {
          nx = b.x;
          ny = b.y;
          if (c.v < 0) c.l += R.cable.enroule;
        }
        b.x = nx;
        b.y = ny;
        break;
      }
      b.x = nx;
      b.y = ny;
    }
    b.hautY = b.y; // la hauteur d'une chute se compte à partir du lâcher
    if (Math.abs(b.vx) > 0.6) b.dir = b.vx > 0 ? 1 : -1;
    this._plierCable(b);
    if (!t.solide(c.p[0][0], c.p[0][1])) {
      var a = c.p[0],
        tient = false; // le décor sous l'accroche a disparu ?
      for (i = 0; i < 12 && !tient; i++) tient = !!t.solide(a[0] + COS[i] * 5, a[1] + SIN[i] * 5);
      if (!tient) this._detacher(b);
    }
    if (b.y > this.carte.ySol) {
      this._detacher(b);
      this._tomberAuSol(b);
    }
  };

  /* Le câble se plie autour des coins du décor, et se déplie au retour. */
  P._plierCable = function (b) {
    var c = b.cable,
      t = this.terrain;
    if (!c) return;
    var piv = c.p[c.p.length - 1],
      sx = b.x,
      sy = b.y - 30;
    if (c.p.length > 1) {
      var av = c.p[c.p.length - 2],
        cote = (piv[0] - av[0]) * (sy - piv[1]) - (piv[1] - av[1]) * (sx - piv[0]);
      if (cote * piv[2] < 0) {
        c.p.pop();
        c.l += M.dist(piv[0], piv[1], av[0], av[1]);
        return;
      }
    }
    if (c.p.length > 10) return;
    var d = M.dist(sx, sy, piv[0], piv[1]);
    if (d < 26) return;
    var ux = (piv[0] - sx) / d,
      uy = (piv[1] - sy) / d;
    var hit = t.rayon(sx + ux * 10, sy + uy * 10, piv[0] - ux * 9, piv[1] - uy * 9, 2);
    if (!hit) return;
    var px = hit.x - ux * 3,
      py = hit.y - uy * 3,
      seg = M.dist(px, py, piv[0], piv[1]);
    if (seg < 9 || M.dist(px, py, sx, sy) < 14) return;
    c.l = Math.max(30, c.l - seg);
    // côté du virage : au prochain passage de l'autre côté, le pli disparaît
    var vx = b.vx,
      vy = b.vy,
      signe = (px - piv[0]) * vy - (py - piv[1]) * vx;
    c.p.push([px, py, signe >= 0 ? 1 : -1]);
  };
})();
