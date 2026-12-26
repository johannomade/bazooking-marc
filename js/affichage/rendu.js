/* Le rendu : assemble fond, décor, bonshommes, projectiles, effets et visée à chaque image.
   Il lit la partie et ses événements, mais ne la modifie jamais. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var decors = {},
    fonds = {};

  function Rendu(toile) {
    this.toile = toile;
    this.ctx = toile.getContext('2d');
    this.cam = new BZ.Camera();
    this.t = 0;
    this.style = 'anime';
    this.jeu = null;
    this.acteurs = [];
    this.effets = new BZ.Effets('anime');
    this.crayon = new BZ.Crayon(this.ctx, 'anime');
    this.traces = {};
    this.bulles = {};
    this.repliques = [];
    this.tic = 0;
    this.spectacle = null;
    this.marque = null;
    this.flashBoss = 0;
    this.codes = 0; // force de la pluie de codes à l'écran
    this.epave = null; // la machine à café qui tombe, vaincue
    this.maintien = 0;
    this.curseur = null;
    this.mesure = { n: 0, ms: 0 };
    this.taille();
    // la carte graphique vient de tout perdre : on repart tout de suite d'une toile neuve, puis on repeint
    var t = this;
    function neuf() {
      t.taille();
      t.reparer();
    }
    toile.addEventListener('contextlost', function () {
      setTimeout(neuf, 30);
    });
    toile.addEventListener('contextrestored', neuf);
  }
  BZ.Rendu = Rendu;
  var P = Rendu.prototype;

  P.taille = function () {
    var l = Math.max(320, window.innerWidth),
      h = Math.max(240, window.innerHeight),
      r = Math.min(window.devicePixelRatio || 1, 2);
    r = Math.min(r, Math.sqrt(2600000 / (l * h)));
    if (r < 1 && l * h <= 2600000) r = 1;
    this.l = l;
    this.h = h;
    this.r = r;
    this.toile.width = Math.round(l * r);
    this.toile.height = Math.round(h * r);
    this.cam.taille(l, h);
  };

  P.charger = function (jeu, style, sansSaut) {
    var t = this;
    this.jeu = jeu;
    this.style = style || this.style;
    var s = this.style,
      cle = s + jeu.carte.nom;
    if (!decors[cle]) {
      decors = {};
      decors[cle] = new BZ.Decor(jeu.carte, s);
    }
    var f = s + (jeu.carte.tables ? jeu.carte.nom : '');
    if (!fonds[f]) {
      fonds = {};
      fonds[f] = new BZ.Fond(s, jeu.carte.tables);
    }
    this.decor = decors[cle];
    this.fond = fonds[f];
    this.cam.vue = jeu.carte.vue || null; // la campagne montre une zone plus petite
    this.decor.installer(jeu.etat.ops);
    this.crayon = new BZ.Crayon(this.ctx, s);
    this.effets = new BZ.Effets(s);
    this.traces = {};
    this.bulles = {};
    this.repliques = [];
    this.marque = null;
    this.relou = false; // l'étudiant relou est passé pendant ce tour
    this.epave = null;
    this.codes = 0;
    this.acteurs = jeu.etat.bonshommes.map(function (b) {
      return new BZ.Acteur(b.id);
    });
    this.cam.boum = null;
    if (!sansSaut) this.cam.sauter(jeu);
    t.spectacle = null;
  };

  /* La carte graphique peut perdre ses images (veille, autre logiciel gourmand) : on le vérifie, et on repeint. */
  P.imagesPerdues = function () {
    var n = 200,
      t = document.createElement('canvas'),
      l = [this.decor.image, this.decor.vierge];
    if (this.fond.image && this.style === 'anime') l.push(this.fond.image);
    t.width = n * l.length;
    t.height = n;
    var x = t.getContext('2d', { willReadFrequently: false });
    l.forEach(function (im, i) {
      x.drawImage(im, 0, 0, 2, 2, i * n, 0, n, n);
    });
    var d = x.getImageData(0, n / 2, t.width, 1).data; // une seule lecture pour toutes les images
    return l.some(function (_, i) {
      return d[(i * n + n / 2) * 4 + 3] === 0;
    });
  };
  P.reparer = function () {
    decors = {};
    fonds = {};
    if (this.quandRepare) this.quandRepare();
    if (this.jeu) {
      var e = this.effets,
        s = this.spectacle;
      this.charger(this.jeu, this.style, true);
      this.effets = e;
      this.spectacle = s;
    }
  };

  /* Le drone au-dessus du bonhomme, et ce qui lui reste de batterie. */
  P._drone = function (c, b, gros) {
    var ctx = c.ctx,
      r = Math.max(0, b.carburant / (BZ.REGLAGES.drone.secondes * BZ.PAS));
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(gros, gros);
    ctx.translate(0, -60);
    ctx.rotate(Math.max(-0.35, Math.min(0.35, b.vx * 0.05)));
    BZ.dessins.drone(c, { t: this.t });
    c.rect(-22, -28, 44, 7, { f: '#221c33', e: 1.6, h: 0 });
    if (r > 0.02) c.rect(-20.5, -26.5, 41 * r, 4, { f: r > 0.3 ? '#38c172' : '#ff4b3e', s: null, h: 0 });
    ctx.restore();
  };

  /* ------------------------------------------------ événements de la partie */
  P.evenement = function (v) {
    var j = this.jeu,
      f = this.effets,
      b = v.id != null ? j.b(v.id) : null,
      ac = b && this.acteurs[b.id],
      a = v.arme && BZ.armeParId(v.arme),
      i,
      t = this,
      noir = this.style === 'anime';
    switch (v.t) {
      case 'tir':
        ac.recul = 1;
        this.cam.cibleY = v.vy;
        if (a.type === 'roquette' && !a.eclats) {
          for (i = 0; i < 8; i++) f.fumer(v.x - Math.cos(v.angle) * 26, v.y - Math.sin(v.angle) * 26, 6 + Math.random() * 6, '#e8e4f2');
          f.etincelles(v.x + Math.cos(v.angle) * 26, v.y + Math.sin(v.angle) * 26, 9);
        }
        break;
      case 'bossAlarme':
        f.secousse = 1.1;
        this.alarme = 3.4;
        this.acteurs.forEach(function (q) {
          q.sentir('panique', 2.4);
        });
        break;
      case 'bossArrive':
        f.secousse = 1.2;
        this.alarme = Math.max(this.alarme || 0, 1.6);
        break;
      case 'bossAttaque':
        f.secousse = Math.max(f.secousse, 0.5);
        f.gouttes(v.x, v.y + 80, 14, 300);
        break;
      case 'bossDegats':
        this.flashBoss = 1;
        f.texte(v.x, v.y - 30, '−' + v.n, '#ff9a3c', v.n > 30 ? 36 : 25);
        if (v.n > 20) f.eclats(v.x, v.y, 9, '#e2413b', 420);
        f.gouttes(v.x, v.y, 5, 260);
        break;
      case 'bossMort':
        f.explosion(v.x, v.y, 230, 110, '#e2413b', false);
        f.gouttes(v.x, v.y, 60, 620);
        f.texte(v.x, v.y - 150, 'EN PANNE !', '#ffd23f', 54, 3);
        this.epave = { x: v.x, y: v.y, vy: -160, a: 0, t: 0 };
        this.cam.boum = { x: v.x, y: v.y, t: 1.9 };
        break;
      case 'bossPart':
        f.gouttes(v.x, v.y, 40, 520);
        this.epave = { x: v.x, y: v.y, vy: -520, a: 0, t: 0, fuit: true };
        break;
      case 'acideGicle':
        f.gouttes(v.x, v.y, 26, 480, '#5fd62b');
        f.texte(v.x, v.y - 46, 'Acide !', '#8cf25a', 30, 1.6);
        break;
      case 'acideBrulant':
        f.gouttes(v.x, v.y, 12, 300, '#5fd62b');
        for (i = 0; i < 4; i++) f.fumer(v.x + Math.random() * 30 - 15, v.y - 6, 8, '#d9f5a8', -70);
        break;
      case 'cafeBrulant':
        f.gouttes(v.x, v.y, 16, 360);
        for (i = 0; i < 5; i++) f.fumer(v.x + Math.random() * 30 - 15, v.y - 6, 8, '#efe6dc', -70);
        break;
      case 'choix':
        f.texte(v.x == null ? b.x : v.x, b.y - 128, a.nom, '#ffd23f', 28, 2.6);
        f.confettis(b.x, b.y - 120, 40);
        break;
      case 'attrape':
        f.texte(v.x, v.y - 60, 'Aïe ! C’est chaud !', '#ffb62e', 20, 1.1);
        f.fumer(v.x, v.y - 8, 6, '#ffffff');
        break;
      case 'refile':
        f.texte(v.x, v.y - 50, 'Tiens, cadeau !', '#7dff8a', 20, 1.1);
        break;
      case 'coup':
        a = BZ.armeParId(v.arme);
        if (a.reclame && !v.n) f.texte(j.b(v.id).x, j.b(v.id).y - 118, a.reclame[v.tir % a.reclame.length], '#ffd23f', 26, 2.6);
        ac.recul = 0.7;
        f.etincelles(v.x, v.y, 3);
        break;
      case 'explosion':
        f.explosion(
          v.x,
          v.y,
          v.r,
          v.creux,
          this.decor.couleurIci(v.x, v.y),
          v.x < 540 || /marcheur|frappe|apocalypse/.test(a.type) || a.eclats,
          a.traverse // la classe mobile : on doit la voir tomber
        );
        if (a.type === 'marcheur')
          for (i = 0; i < 34; i++) {
            var q = -Math.PI * Math.random(),
              d = 130 + Math.random() * 420;
            f.grain({
              type: 'papier',
              x: v.x,
              y: v.y - 10,
              vx: Math.cos(q) * d,
              vy: Math.sin(q) * d,
              vie: 2 + Math.random() * 2.2,
              r: 7 + Math.random() * 5,
              c: '#fffdf4',
              g: 150,
              frein: 1.4,
              vr: Math.random() * 8 - 4,
              f: Math.random() * 9
            });
          }
        this.cam.boum = { x: v.x, y: v.y, t: 0.85 };
        break;
      case 'degats':
        ac.flash = 1;
        if (v.cause !== 'cafe') f.texte(v.x, v.y - 124, '−' + v.n, b.humain ? '#ff6b5e' : '#ffd23f', v.n > 30 ? 34 : 25);
        break;
      case 'mort':
        if (v.par != null) f.texte(v.x, v.y - 162, '+1 KILL', '#ff4b3e', 30, 2);
        if (v.par != null) {
          var k = j.b(v.par);
          if (j.etat.options.mode === 'br') f.texte(k.x, k.y - 128, '+1 FRAG', '#7dff8a', 30, 2);
        }
        break;
      case 'saut':
        f.poussiere(v.x, v.y, 10, 1.1);
        if (b.humain) this.marque = { x: v.ax, y: v.ay, t: 0.5 };
        break;
      case 'tropHaut':
        if (b.humain) f.texte(v.x, v.y - 126, 'Trop haut ? Essaie le drone', noir ? '#ffffff' : '#c9252c', 17, 2.4);
        break;
      case 'atterrit':
        if (v.h > 20) f.poussiere(v.x, v.y, 7, Math.min(2, 0.6 + v.h / 160));
        break;
      case 'cogne':
        f.poussiere(v.x, v.y, 5, Math.min(1.6, v.force / 6));
        break;
      case 'solBureau':
        f.poussiere(v.x, v.y, 16, 2);
        f.secousse = Math.max(f.secousse, 0.5);
        break;
      case 'plouf':
        f.gouttes(v.x, v.y, 22, 420);
        break;
      case 'ebouillante':
        f.gouttes(v.x, v.y - 20, 12, 500);
        ac.sentir('panique', 1);
        break;
      case 'soin':
        f.texte(v.x, v.y - 64, v.n ? '+' + v.n + ' PV' : 'Pansement !', '#7dff8a', 26, 1.8);
        break;
      case 'ramasse':
        f.texte(v.x, v.y - 64, a.nom, '#ffffff', 24, 2.2);
        f.eclats(v.x, v.y - 14, 8, '#d9a066', 220);
        break;
      case 'caisseCassee':
        f.eclats(v.x, v.y - 14, 10, '#d9a066', 320);
        break;
      case 'disparait':
        f.poussiere(v.x, v.y, 14, 1.3);
        break;
      case 'retour':
        f.poussiere(v.x, v.y, 20, 1.6);
        f.texte(v.x, v.y - 128, 'Respawn !', '#7dff8a', 24, 2.4);
        break;
      case 'plante':
        f.eclats(v.x, v.y, 7, '#2f9e62', 200);
        break;
      case 'brise':
        f.eclats(v.x, v.y, 12, '#cfe0ff', 300);
        break;
      case 'impact':
        f.eclats(v.x, v.y, 3, '#eef1f8', 170);
        break;
      case 'touche':
        f.etincelles(v.x, v.y, 6);
        break;
      case 'tampon':
        if (v.touches.length) {
          f.secousse = Math.max(f.secousse, 0.6);
          f.etincelles(v.x, v.y, 14);
          v.touches.forEach(function (id) {
            var c = j.b(id);
            f.texte(c.x, c.y - 96, 'REFUSÉ !', '#ff3b2f', 36, 1.7);
          });
          t.cam.boum = { x: v.x, y: v.y, t: 0.15 };
        }
        break;
      case 'colle':
        f.poussiere(v.x0, v.y0, 12, 1.2);
        f.poussiere(v.x, v.y, 12, 1.2);
        this.cam.boum = { x: v.x, y: v.y, t: 0.7 };
        break;
      case 'parle':
        this.bulles[v.idp] = {
          t: v.q == null ? 1.35 : 2,
          txt: v.q == null ? BZ.RALE[(v.idp * 3 + Math.floor(v.pas / 95)) % BZ.RALE.length][1] : BZ.QUESTIONS[v.q % BZ.QUESTIONS.length][1]
        };
        break;
      case 'bord':
        if (b.humain) f.texte(v.x, v.y - 126, 'Vide ! Reclique pour sauter', noir ? '#ffffff' : '#c9252c', 17, 1.8);
        break;
      case 'cableRate':
        f.texte(b.x, b.y - 126, 'Rien où s’accrocher', noir ? '#ffffff' : '#c9252c', 17, 1.4);
        break;
      case 'jetVide':
        f.texte(b.x, b.y - 126, 'Batterie à plat !', '#ff6b5e', 20, 1.4);
        break;
      case 'cable':
        f.etincelles(v.x, v.y, 7);
        break;
      case 'mortSubite':
        f.secousse = 1.2;
        this.acteurs.forEach(function (q) {
          q.sentir('panique', 3.4);
        });
        break;
      case 'fin':
        this.acteurs.forEach(function (q) {
          var g = j.b(q.id);
          if (!g.mort && v.gagnant != null && (j.etat.options.mode === 'br' || g.equipe === v.gagnant)) q.sentir('danse', 600);
        });
        break;
    }
  };

  /* Où ce projectile va-t-il tomber ? (à peu près, pour les réactions) */
  function chute(jeu, p) {
    if (p.t === 'pose' || p.t === 'marcheur') return [p.x, p.y];
    var a = BZ.armeParId(p.arme),
      g = p.t === 'ricochet' || p.t === 'rafale' ? 0 : p.t === 'frappe' ? 0.3 : a.gravite,
      w = p.t === 'roquette' ? jeu.etat.vent * BZ.REGLAGES.vent * (a.vent || 0) : 0,
      x = p.x,
      y = p.y,
      vx = p.vx,
      vy = p.vy;
    for (var i = 0; i < 130; i++) {
      vx += w;
      vy += g;
      x += vx;
      y += vy;
      if ((p.t !== 'ricochet' && jeu.terrain.solide(x, y)) || (i > 3 && jeu.corpsTouche(x, y, 14, null))) break;
    }
    return [x, y];
  }
  P._reactions = function (dt) {
    var j = this.jeu,
      l = j.etat.projectiles,
      t = this,
      m = j.etat.mines.filter(function (q) {
        return q.bip;
      })[0];
    this.oeil = l.length ? [l[0].x, l[0].y] : m ? [m.x, m.y] : null;
    if ((this.tic -= dt) > 0) return;
    this.tic = 0.16;
    var relou = l.filter(function (p) {
      return p.t === 'marcheur';
    })[0];
    if (relou) this.relou = true; // jusqu'à la fin du tour, personne ne se met à genoux
    if (!l.length && !m) return;
    var points = m ? [[m.x, m.y]] : [];
    l.slice(0, 5).forEach(function (p) {
      points.push(chute(j, p));
    });
    var vises = j.etat.bonshommes.filter(function (b) {
      return (
        !b.mort &&
        b.etat === 'debout' &&
        points.some(function (p) {
          return Math.abs(b.x - p[0]) < 135 && Math.abs(b.y - 26 - p[1]) < 150;
        })
      );
    });
    j.etat.bonshommes.forEach(function (b) {
      if (b.mort || b.etat !== 'debout') return;
      var ac = t.acteurs[b.id];
      if (vises.indexOf(b) >= 0) {
        if (relou) {
          // pas de panique pour l'étudiant : on le repousse, ou on se bouche les oreilles s'il est déjà collé
          if (b.cibleX == null && b.id !== relou.par) ac.sentir(relou.colle === b.id ? 'oreilles' : 'nonmerci', 0.45, relou.x < b.x ? -1 : 1);
        } else if (b.cibleX == null) ac.sentir('panique', 0.45);
        return;
      }
      if (
        b.id !== j.etat.actif &&
        vises.some(function (q) {
          return j.ennemis(b.id, q.id) && Math.abs(q.x - b.x) < 1000;
        })
      )
        ac.sentir('applaudit', 0.5);
    });
  };

  /* ------------------------------------------------ une image */
  P.avancer = function (dt, souris) {
    var t = this,
      j = this.jeu,
      e = j.etat;
    this.t += dt;
    this.flashBoss = Math.max(0, this.flashBoss - dt * 4);
    this.alarme = Math.max(0, (this.alarme || 0) - dt);
    var ap =
      (e.emission && e.emission.tenace) ||
      e.projectiles.some(function (p) {
        return p.t === 'apocalypse';
      });
    this.codes = Math.max(0, Math.min(1, this.codes + (ap ? dt * 1.6 : -dt)));
    var ep = this.epave;
    if (ep && !ep.dessin) {
      // vaincue, elle tombe en tournoyant ; à la mort subite, elle file vers le haut
      ep.t += dt;
      ep.vy += (ep.fuit ? -900 : 820) * dt;
      ep.y += ep.vy * dt;
      ep.a += dt * (ep.fuit ? 0.1 : 1.5);
      if (Math.random() < 0.7) this.effets.fumer(ep.x, ep.y, 12, '#8f8aa3', -40);
      if (ep.t > 3) this.epave = null;
    }
    if (e.boss && e.boss.pv < e.boss.max * 0.5 && Math.random() < 0.25)
      this.effets.fumer(e.boss.x + Math.random() * 90 - 45, e.boss.y - 90, 9, e.boss.pv < e.boss.max * 0.25 ? '#6b6580' : '#c9cede', -70);
    if ((this.garde = (this.garde || 0.8) - dt) <= 0) {
      this.garde = 0.8;
      if (this.imagesPerdues()) {
        this.reparations = (this.reparations || 0) + 1;
        this.reparer();
      }
    }
    this.decor.suivre(e.ops);
    this._reactions(dt);
    e.bonshommes.forEach(function (b) {
      t.acteurs[b.id].avancer(j, b, dt, {});
      if (b.etat === 'air' && b.saut === 2 && t.style !== 'graphe' && Math.random() < 0.55)
        t.effets.fumer(b.x - b.vx * 2, b.y - 12, 3 + Math.random() * 3, '#f4f1ff', 0);
    });
    this.effets.avancer(dt, j.terrain);
    // traînées
    var vus = {},
      k;
    e.projectiles.forEach(function (p) {
      vus[p.id] = 1;
      var q = t.traces[p.id];
      if (!q) {
        var a = BZ.armeParId(p.arme);
        q = t.traces[p.id] = {
          p: [[p.x, p.y]],
          t: p.t,
          fin: 0,
          c: p.t === 'jetacide' ? '#5fd62b' : p.par == null ? '#8a5228' : j.b(p.par).couleur,
          n: p.n || 0,
          eq:
            t.style === 'graphe' &&
            p.t !== 'pose' &&
            p.t !== 'marcheur' &&
            p.t !== 'jetcafe' &&
            p.t !== 'jetacide' &&
            p.t !== 'apocalypse' &&
            !(p.n > 0) &&
            !(
              p.t === 'frappe' &&
              Object.keys(t.traces).some(function (o) {
                return t.traces[o].t === 'frappe' && t.traces[o].eq;
              })
            )
              ? BZ.equations(a, p.x, p.y, p.vx, p.vy, e.vent)
              : null
        };
      }
      var d = q.p[q.p.length - 1];
      if (Math.abs(d[0] - p.x) + Math.abs(d[1] - p.y) > 7) {
        q.p.push([p.x, p.y]);
        if (q.p.length > 420) q.p.shift();
      }
      if (t.style === 'graphe') return;
      if (p.t === 'jetcafe' || p.t === 'jetacide') {
        if (p.t === 'jetcafe' || p.age > BZ.armeParId(p.arme).attente)
          t.effets.gouttes(p.x, p.y, 1, 60, p.t === 'jetacide' ? '#5fd62b' : null);
        return;
      }
      if (p.t === 'roquette' && BZ.armeParId(p.arme).eclats) {
        if (Math.random() < 0.4) t.effets.fumer(p.x, p.y, 5, '#ffe9a0', -10);
        return;
      }
      if (p.t === 'roquette') {
        t.effets.fumer(p.x - p.vx * 1.1, p.y - p.vy * 1.1, 7 + Math.random() * 4, '#d9d6e6', -14);
        if (Math.random() < 0.5) t.effets.fumer(p.x - p.vx * 0.6, p.y - p.vy * 0.6, 4.5, '#ffb35a', -10);
      }
      if (p.t === 'pose' && Math.random() < 0.35 + 0.5 * (1 - p.mecheT / 300))
        t.effets.fumer(p.x, p.y - 12, 5 + Math.random() * 5, '#8f8aa3', -60);
      if (p.t === 'grenade' && Math.random() < (p.mecheT < 80 ? 0.5 : 0.14)) t.effets.fumer(p.x, p.y - 6, 4, '#d9d6e6');
    });
    var duree = this.style === 'graphe' ? 3.2 : 0.45;
    for (k in this.traces)
      if (!vus[k]) {
        this.traces[k].fin += dt;
        if (this.traces[k].fin > duree) delete this.traces[k];
      }
    this.repliques = this.repliques.filter(function (q) {
      return (q.t -= dt) > 0;
    });
    for (k in this.bulles) if ((this.bulles[k].t -= dt) <= 0) delete this.bulles[k];
    if (this.marque && (this.marque.t -= dt) <= 0) this.marque = null;
    this.cam.avancer(j, dt, souris);
  };

  P.dessiner = function () {
    var j = this.jeu,
      e = j.etat,
      t = this,
      ctx = this.ctx,
      cam = this.cam,
      c = this.crayon,
      z = cam.z,
      r = this.r,
      s = this.style;
    if (this.spectacle && this.spectacle.plein && this.spectacle.plein()) {
      ctx.setTransform(r, 0, 0, r, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      this.spectacle(ctx, this.l, this.h);
      return;
    }
    var sec = this.effets.secousse,
      am = Math.min(1, sec * sec) * 5,
      dx = Math.sin(this.t * 71) * am,
      dy = Math.cos(this.t * 83) * am;
    var k = z * r;
    ctx.setTransform(k, 0, 0, k, (this.l / 2 - cam.x * z + dx) * r, (this.h / 2 - cam.y * z + dy) * r);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    var v = cam.zone(),
      px = 1 / z,
      marge = am / z + 2;
    v = { x0: v.x0 - marge, x1: v.x1 + marge, y0: v.y0 - marge, y1: v.y1 + marge };
    c.debut(ctx, px, Math.floor(this.t * 7) % 24);
    this.fond.dessiner(ctx, v, px);
    this.decor.dessiner(ctx, v, function (x0, y0, x1, y1) {
      return t._libre(x0, y0, x1, y1, px);
    });
    var gros = Math.max(1, 31 / (52 * z)),
      a = j.actif();
    function vu(x, y, m) {
      return x > v.x0 - m && x < v.x1 + m && y > v.y0 - m && y < v.y1 + m;
    }

    e.caisses.forEach(function (q) {
      if (vu(q.x, q.y, 160)) BZ.dessinerCaisse(c, q, t.t, gros);
    });
    e.mines.forEach(function (q) {
      if (vu(q.x, q.y, 80)) BZ.dessinerMine(c, q, t.t, gros);
    });
    this._traces(c);
    var ep = this.epave;
    if (ep && ep.dessin) ep.dessin(c);
    else if (ep) {
      ctx.save();
      ctx.translate(ep.x, ep.y);
      ctx.rotate(ep.a);
      BZ.dessins.machineCafe(c, { t: this.t, vie: 0.1, mort: !ep.fuit });
      ctx.restore();
    }
    if (e.boss)
      BZ.dessinerBoss(c, j, { t: this.t, flash: this.flashBoss, regard: a ? Math.max(-1, Math.min(1, (a.x - e.boss.x) / 700)) : 0 });

    // bonshommes : les éliminés derrière, celui qui joue devant
    var joue = a && !e.fini && !/avalanche|montee|boss|choix/.test(e.phase),
      ordre = e.bonshommes.filter(function (b) {
        return b.etat !== 'absent' && b.etat !== 'parti' && vu(b.x, b.y - 30, 90 * gros);
      });
    ordre.sort(function (p, q) {
      return q.mort - p.mort || (p === a) - (q === a);
    });
    ordre.forEach(function (b) {
      var ac = t.acteurs[b.id],
        i = { gros: gros, moi: b.humain, actif: b === a, coupe: e.coupe === b.id },
        q = b;
      if (
        b === a &&
        joue &&
        !t.mainsLibres &&
        !b.mort &&
        b.etat !== 'jet' &&
        !b.doux &&
        (e.phase === 'agir' ||
          e.phase === 'attente' ||
          e.phase === 'action' ||
          (e.phase === 'abri' && /roquette|rafale/.test((BZ.armeParId(b.arme) || {}).type)))
      )
        i.tir = { arme: b.arme, angle: j.angleVise(b) };
      else if (t.oeil && b.etat === 'debout' && b.cibleX == null) {
        q = Object.create(b);
        q.dir = t.oeil[0] > b.x ? 1 : -1;
        i.regard = Math.atan2(t.oeil[1] - (b.y - 43), Math.abs(t.oeil[0] - b.x) + 30) * 0.62;
      }
      if (b.etat === 'cable' && b.cable) {
        var m = ac.poser(b, i).mg;
        BZ.dessinerCable(c, b, m);
      }
      if (b.etat === 'jet' || (b.etat === 'air' && b.doux)) t._drone(c, b, gros);
      ac.dessiner(c, q, i);
    });
    e.projectiles.forEach(function (p) {
      if (vu(p.x, p.y, 120))
        BZ.dessinerProjectile(c, p, { t: t.t, gros: Math.max(1, gros * 0.85), bulle: t.bulles[p.id] && t.bulles[p.id].txt });
    });

    this.effets.dessinerGrains(c, v);
    this.effets.dessinerBoums(c, this._cadre(px));
    BZ.dessinerCafe(c, j, v, this.t);
    this._etiquettes(c, ordre, gros, joue ? a : null);
    if (joue && a.humain && e.phase === 'agir' && !this.sansVisee)
      BZ.dessinerVisee(c, j, a, {
        t: this.t,
        maintien: this.maintien,
        zone: cam.zone(),
        noter: function (r) {
          t.fond.etiquettes.push(r);
        },
        libre: function (x0, y0, x1, y1) {
          return t._libre(x0, y0, x1, y1, px);
        }
      });
    if (this.marque) {
      var u = this.marque,
        w = (0.5 - u.t) * 34;
      c.trait([u.x - 9 - w * 0.4, u.y - 3, u.x, u.y + 4, u.x + 9 + w * 0.4, u.y - 3], { s: '#19d3ee', e: 5 });
    }
    if (s === 'graphe')
      this.effets.boums.forEach(function (e) {
        var S = Math.max(15, 12.5 * px);
        if (!e.muet && e.formule) t.fond.etiquettes.push([e.formule[0], e.formule[1] + S * 3, S * 7, S * 3]);
      }); // les équations du fond s'écartent
    this.effets.dessinerTextes(c);
    if (e.phase === 'agir' && a.humain && e.coupe >= 0 && this.curseur) this._fantome(c, a, gros);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.globalAlpha = 1;
    if (this.codes) BZ.pluieDeCodes(ctx, this.l, this.h, this.t, this.codes, s);
    if (this.alarme || e.bossAlarme) {
      // le bureau clignote en rouge tant que l'alarme sonne
      ctx.fillStyle = 'rgba(255, 40, 30, ' + (this.alarme ? 0.2 : 0.07) * (0.5 + 0.5 * Math.sin(this.t * 9)) + ')';
      ctx.fillRect(0, 0, this.l, this.h);
    }
    this.fond.axes(ctx, cam, this.l, this.h);
    this._repliques(ctx, cam);
    if (e.boss && !this.codes) BZ.indiquerBoss(ctx, cam, e.boss, this.l, this.h, this.t);
    if (this.spectacle) this.spectacle(ctx, this.l, this.h);
  };

  /* Mode narratif : l'émotion d'un bonhomme, un emoji dans une bulle au-dessus de lui. */
  P.repliquer = function (id, emoji) {
    this.repliques = this.repliques.filter(function (q) {
      return q.id !== id;
    });
    this.repliques.push({ id: id, txt: emoji, t: 2.4 + BZ.NARRATIF.plus, d: 2.4 + BZ.NARRATIF.plus });
    if (this.repliques.length > 7) this.repliques.shift();
  };
  /* La punchline de celui qui tire ou qui est touché : quelques mots, juste à côté de lui. */
  P.parler = function (id, mots) {
    this.repliquer(id, mots);
    var q = this.repliques[this.repliques.length - 1];
    q.mots = true;
    q.t = q.d = 2.8 + BZ.NARRATIF.plus;
  };
  P._parole = function (ctx, q, p, haut, droite, pris) {
    var s = this.style,
      T = Math.max(15, Math.min(23, this.h / 40)),
      k = Math.min(1, (q.d - q.t) * 7),
      a = Math.min(1, q.t * 4),
      r = s === 'graphe' ? 0 : T * 0.7;
    ctx.save();
    ctx.font = 'bold ' + T + 'px ' + BZ.POLICES[s];
    var l = ctx.measureText(q.txt).width + T * 1.4,
      h = T * 1.9,
      x = Math.max(6, Math.min(droite - l, p.x + 22)),
      y = Math.max(110, p.y - haut - h - T * 0.8);
    var rang = (this.fond.panneaux || [])[0];
    if (rang && rang[0] < 20 && y < rang[3] && x < rang[2]) x = rang[2] + 4; // pas sous le classement
    pris.forEach(function (o) {
      if (x < o[0] + o[2] && x + l > o[0] && Math.abs(y - o[1]) < h + 5) y = o[1] - h - 7;
    });
    pris.push([x, y, l]);
    var px = Math.max(x + r + 4, Math.min(x + l - r - 18, p.x + 8)),
      by = y + h;
    ctx.globalAlpha = a;
    ctx.translate(px, by);
    ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
    ctx.translate(-px, -by);
    ctx.lineWidth = s === 'graphe' ? 1.2 : 2.6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = s === 'anime' ? '#221c33' : s === 'cahier' ? '#2342b0' : '#23304d';
    ctx.fillStyle = s === 'anime' ? '#fffdf4' : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + l - r, y);
    ctx.quadraticCurveTo(x + l, y, x + l, y + r);
    ctx.lineTo(x + l, by - r);
    ctx.quadraticCurveTo(x + l, by, x + l - r, by);
    ctx.lineTo(px + 14, by);
    ctx.lineTo(px - 3, by + T * 0.8);
    ctx.lineTo(px, by);
    ctx.lineTo(x + r, by);
    ctx.quadraticCurveTo(x, by, x, by - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = s === 'anime' ? '#2b2140' : '#23304d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(q.txt, x + l / 2, y + h / 2 + 1);
    ctx.restore();
  };
  P._repliques = function (ctx, cam) {
    var t = this,
      s = this.style,
      r = Math.max(17, Math.min(28, this.h / 34)),
      droite = this.l - (cam.volet || 0) - 6,
      gros = Math.max(1, cam.z),
      pris = [];
    this.repliques.forEach(function (q) {
      var b = t.jeu.b(q.id);
      if (b.etat === 'absent' || b.etat === 'parti') return;
      var p = cam.versEcran(b.x, b.y),
        haut = (b.etat === 'debout' ? 62 : 30) * cam.z,
        k = Math.min(1, (q.d - q.t) * 6),
        a = Math.min(1, q.t * 4),
        x = p.x + 26 * gros,
        y = Math.max(r + 66, p.y - haut - r);
      if (p.x < 0 || p.x > droite || p.y < 0 || p.y > t.h) return;
      if (q.mots) {
        t._parole(ctx, q, p, haut + (b.etat === 'debout' ? 18 * cam.z : 0), droite, pris);
        return;
      }
      if (x + r > droite) x = p.x - 26 * gros;
      var c = x > p.x ? -1 : 1,
        e = r * (0.6 + 0.4 * k + 0.12 * Math.sin(k * Math.PI));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineWidth = s === 'graphe' ? 1.2 : 2.6;
      ctx.strokeStyle = s === 'anime' ? '#221c33' : s === 'cahier' ? '#2342b0' : '#23304d';
      ctx.fillStyle = s === 'anime' ? '#fffdf4' : '#ffffff';
      [
        [c * e * 1.25, e * 1.15, e * 0.13],
        [c * e * 0.9, e * 0.85, e * 0.22],
        [0, 0, e]
      ].forEach(function (o) {
        ctx.beginPath();
        ctx.arc(x + o[0], y + o[1], o[2], 0, 7);
        ctx.fill();
        ctx.stroke();
      });
      ctx.font = e * 1.2 + 'px ' + BZ.POLICE_EMOJI;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#23304d';
      ctx.fillText(q.txt, x, y + e * 0.07);
      ctx.restore();
    });
  };

  P._fantome = function (c, a, gros) {
    // où l'on va coller
    var u = this.curseur,
      ok = this.jeu.placeLibre(u.x, u.y),
      b = this.jeu.b(this.jeu.etat.coupe),
      ctx = c.ctx;
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -this.t * 22;
    ctx.lineWidth = 2.6 * Math.max(1, c.px * 0.7);
    ctx.strokeStyle = ok ? '#35d06a' : '#ff4b3e';
    ctx.strokeRect(u.x - 22 * gros, u.y - 60 * gros, 44 * gros, 62 * gros);
    ctx.setLineDash([]);
    ctx.drawImage(BZ.tete(b.tete, c.style), u.x - 14 * gros, u.y - 56 * gros, 28 * gros, 28 * gros);
    ctx.restore();
  };

  /* La zone vue, avec coupe(x0, y0, x1, y1) : ce texte sortirait-il de l'image, ou passerait-il sous un panneau ? */
  P._cadre = function (px) {
    var v = this.cam.zone(),
      pan = this.fond.panneaux || [];
    v.coupe = function (x0, y0, x1, y1) {
      return (
        x0 < v.x0 + 40 * px ||
        x1 > v.x1 ||
        y0 < v.y0 ||
        y1 > v.y1 - 24 * px ||
        pan.some(function (r) {
          return x0 < v.x0 + r[2] * px && x1 > v.x0 + r[0] * px && y0 < v.y0 + r[3] * px && y1 > v.y0 + r[1] * px;
        })
      );
    };
    return v;
  };

  /* Style graphique : ce rectangle est-il visible, sans étiquette ni panneau dessus ? */
  P._libre = function (x0, y0, x1, y1, px) {
    var etiq = this.fond.etiquettes || [],
      pan = this.fond.panneaux || [],
      v = this.cam.zone();
    var s = Math.max(15, 12.5 * px);
    if (
      this.effets.boums.some(function (e) {
        var f = !e.muet && e.formule,
          y = f ? f[1] : 0;
        return (
          (f && x0 < f[0] + s * 7 && x1 > f[0] - s * 7 && y0 < y + s * 3 && y1 > y) ||
          (x0 < e.x + e.r && x1 > e.x - e.r && y0 < e.y + e.r && y1 > e.y - e.r)
        );
      })
    )
      return false; // une explosion et sa formule
    return (
      x0 > v.x0 + 40 * px &&
      x1 < v.x1 &&
      y0 > v.y0 &&
      y1 < v.y1 - 24 * px &&
      !etiq.some(function (e) {
        return x0 < e[0] + e[2] && x1 > e[0] - e[2] && y0 < e[1] && y1 > e[1] - e[3];
      }) &&
      !pan.some(function (r) {
        return x0 < v.x0 + r[2] * px && x1 > v.x0 + r[0] * px && y0 < v.y0 + r[3] * px && y1 > v.y0 + r[1] * px;
      })
    );
  };

  /* L'équation d'un tir se place le long de sa courbe, là où elle ne cache ni étiquette ni panneau. */
  P._placeEquation = function (q, t, px) {
    var large = q.eq[1].length * t * 0.27 + 8 * px,
      r = this;
    function libre(m) {
      return r._libre(m[0] - large, m[1] - t * 3.2, m[0] + large, m[1] - t * 0.5, px);
    }
    var n = q.p.length - 1,
      l = [q.part || 0.5, 0.5, 0.36, 0.64, 0.22, 0.78, 0.92, 0.1],
      h = [0, -3.2, 4.2],
      i,
      k,
      m;
    for (k = 0; k < 3; k++)
      for (i = 0; i < l.length; i++) {
        m = q.p[Math.floor(n * l[i])];
        m = [m[0], m[1] + h[k] * t];
        if (libre(m)) {
          q.part = l[i];
          return m;
        }
      }
    return null; // pas de place : mieux vaut rien qu'un texte illisible
  };

  P._traces = function (c) {
    var ctx = c.ctx,
      s = this.style,
      k,
      q;
    for (k in this.traces) {
      q = this.traces[k];
      if (q.p.length < 2) continue;
      if (s === 'graphe') {
        ctx.globalAlpha = Math.max(0, Math.min(1, (3.2 - q.fin) / 1));
        ctx.setLineDash(q.t === 'rafale' ? [3 * c.px, 4 * c.px] : []);
        c.trait([].concat.apply([], q.p), { s: q.c, e: q.t === 'rafale' ? 2.4 : 4 });
        ctx.setLineDash([]);
        if (q.t !== 'rafale') {
          ctx.fillStyle = BZ.traitGraphe(q.c);
          for (var i = 0; i < q.p.length; i += 9) {
            ctx.beginPath();
            ctx.arc(q.p[i][0], q.p[i][1], 2.4 * c.px, 0, 6.2832);
            ctx.fill();
          }
        }
        if (q.eq) {
          var t = Math.max(15, 13.5 * c.px),
            m = this._placeEquation(q, t, c.px);
          if (m) {
            c.texte(q.eq[0], m[0], m[1] - t * 2.5, t, { f: q.c, italique: true, halo: '#ffffff' });
            c.texte(q.eq[1], m[0], m[1] - t * 1.2, t, { f: q.c, italique: true, halo: '#ffffff' });
          }
        }
        ctx.globalAlpha = 1;
      } else if (q.t === 'rafale' || q.t === 'ricochet' || q.t === 'plantee') {
        ctx.globalAlpha = Math.max(0, 1 - q.fin / 0.45) * 0.7;
        c.trait([].concat.apply([], q.p.slice(q.t === 'ricochet' ? -60 : -9)), {
          s: s === 'anime' ? '#ffffff' : q.c,
          e: q.t === 'rafale' ? 2.6 : 4,
          simple: 1
        });
        ctx.globalAlpha = 1;
      } else if (s === 'cahier' && q.t !== 'pose' && q.t !== 'marcheur') {
        ctx.setLineDash([10, 9]);
        ctx.globalAlpha = Math.max(0, 1 - q.fin / 0.45);
        c.trait([].concat.apply([], q.p), { s: q.c, e: 3, simple: 1 });
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
    }
  };

  P._etiquettes = function (c, l, g, actif) {
    this.fond.etiquettes = this._poserEtiquettes(c, l, g, actif);
  };
  P._poserEtiquettes = function (c, l, g, actif) {
    var ctx = c.ctx,
      px = c.px,
      s = this.style,
      j = this.jeu,
      max = j.etat.options.pv,
      n = l.length,
      t = this,
      k = Math.max(1, px * 0.93),
      noms = px < 1.7 || n <= 8,
      poses = [],
      zone = this.cam.zone(),
      pan = this.fond.panneaux || [];
    // celui qui joue et Yo gardent leur place ; les autres étiquettes se décalent vers le haut
    l.slice()
      .sort(function (p, q) {
        return (q === actif) - (p === actif) || q.humain - p.humain || q.y - p.y;
      })
      .forEach(function (b) {
        if (b.mort) return;
        var haut = b.etat === 'parachute' ? 152 : b.etat === 'jet' || b.doux ? 98 : t.acteurs[b.id].pantin ? 50 : 66,
          x = b.x,
          y = b.y - haut * g - 2 * k,
          taille = 13.5 * k,
          ecrit = s === 'graphe' || noms || b.humain,
          large = Math.max(23 * k, ecrit ? (b.nom.length + (s === 'graphe' && noms ? 13 : 0)) * taille * 0.29 : 0),
          hauteur = ecrit ? taille * 2.1 : 13 * k;
        if (x > zone.x0 && x < zone.x1)
          x = Math.max(zone.x0 + (s === 'graphe' ? 42 * px : 0) + large + 4 * px, Math.min(zone.x1 - large - 4 * px, x)); // jamais coupée par le bord
        var glisse = false;
        if (b === actif) {
          // celui qui joue garde toujours son nom : sous un panneau, il descend un peu, ou passe sous ses pieds
          pan.forEach(function (r) {
            var bas = zone.y0 + r[3] * px;
            if (
              glisse ||
              r[1] > t.h / 2 ||
              x - large >= zone.x0 + r[2] * px ||
              x + large <= zone.x0 + r[0] * px ||
              y - hauteur >= bas ||
              y + 3 * k <= zone.y0 + r[1] * px
            )
              return;
            glisse = true;
            y = bas + hauteur - y < 8 * k ? bas + hauteur : b.y + hauteur + 10 * k;
          });
          poses.push([x, b.y + 6, 15 * g, 60 * g]);
        }
        for (var m = 0; m < poses.length; m++)
          if (Math.abs(poses[m][0] - x) < poses[m][2] + large && y > poses[m][1] - poses[m][3] && y - hauteur < poses[m][1]) {
            y = poses[m][1] - poses[m][3] - 1;
            m = -1;
            if (b.y - y > 330 * k) break;
          }
        poses.push([x, y, large, hauteur + (b === actif ? taille * 1.4 : 0)]);
        // à moitié sous un panneau, une étiquette serait coupée : elle s'efface en douceur
        var cachee =
            b !== actif &&
            (y - hauteur < zone.y0 ||
              x - large < zone.x0 ||
              x + large > zone.x1 ||
              pan.some(function (r) {
                return (
                  x - large < zone.x0 + r[2] * px &&
                  x + large > zone.x0 + r[0] * px &&
                  y - hauteur < zone.y0 + r[3] * px &&
                  y + 3 * k > zone.y0 + r[1] * px
                );
              }) ||
              t.effets.textes.some(function (q) {
                var S = Math.max(q.s, q.s * px * 0.95),
                  qy = q.y - q.t * 34;
                return (
                  q.vie - q.t > 0.3 && Math.abs(q.x - x) < q.txt.length * S * 0.32 + large && qy + S * 0.6 > y - hauteur && qy - S * 0.6 < y
                );
              }) ||
              (s === 'cahier' &&
                t.effets.boums.some(function (e) {
                  var q = e.t < 1 && e.mot,
                    my = q && q.y - e.t * 16;
                  return q && Math.abs(e.x - x) < q.l + large && my + q.s * 0.8 > y - hauteur && my - q.s * 0.8 < y;
                }))),
          ac = t.acteurs[b.id];
        ac.etiq = Math.max(0, Math.min(1, (ac.etiq == null ? 1 : ac.etiq) + (cachee ? -0.12 : 0.12)));
        if (!ac.etiq) return;
        ctx.globalAlpha = ac.etiq;
        var part = Math.max(0, b.pv / max),
          bas = part < 0.35 ? '#ff4b3e' : part < 0.65 ? '#ffc233' : '#53d769',
          L = 40 * k,
          H = 6 * k;
        if (s === 'graphe') {
          c.texte(b.nom + (noms ? ' (' + Math.round(b.x) + ' ; ' + Math.round(1180 - b.y) + ')' : ''), x, y - taille * 1.15, taille, {
            f: b.couleur,
            halo: '#ffffff'
          });
          c.texte('PV = ' + b.pv, x, y, taille * 0.95, { f: b.pv / max < 0.35 ? '#d62728' : '#23304d', italique: true, halo: '#ffffff' });
        } else {
          if (noms || b.humain)
            c.texte(b.nom, x, y - H - taille * 0.62, taille, {
              f: s === 'anime' ? (b.humain ? '#7defff' : '#ffffff') : b.couleur,
              halo: s === 'anime' ? '#221c33' : '#fbf9ec'
            });
          if (s === 'anime') {
            ctx.fillStyle = '#221c33';
            ctx.fillRect(x - L / 2 - 2 * k, y - H - k, L + 4 * k, H + 4 * k);
            ctx.fillStyle = '#5a5470';
            ctx.fillRect(x - L / 2, y - H + k, L, H);
            ctx.fillStyle = bas;
            ctx.fillRect(x - L / 2, y - H + k, L * part, H);
          } else {
            c.rect(x - L / 2, y - H + k, L, H, { f: '#ffffff', s: '#2b2d3a', e: 1.8, h: 0, simple: 1, a: 0.5 });
            c.rect(x - L / 2, y - H + k, L * part, H, { f: bas, e: 1.4, h: 2.6, simple: 1, a: 0.3 });
          }
        }
        if (glisse) {
          /* pas de flèche : elle passerait sous le panneau */
        } else if (b === actif) {
          // flèche : c'est à lui
          var fy = y - (s === 'graphe' ? taille * 2.1 : H + taille * 1.5) - Math.abs(Math.sin(t.t * 4)) * 7 * k;
          c.forme([x - 9 * k, fy - 13 * k, x + 9 * k, fy - 13 * k, x, fy], { f: b.couleur, e: 2.6 * k, h: 3 });
        } else if (b.humain && px > 1.3) {
          fy = y - H - taille * 1.6;
          c.forme([x - 6 * k, fy - 9 * k, x + 6 * k, fy - 9 * k, x, fy], { f: b.couleur, e: 2 * k, h: 3 });
        }
        ctx.globalAlpha = 1;
      });
    return poses;
  };

  P.confettis = function (x, y) {
    this.effets.confettis(x, y, 46);
  };
})();
