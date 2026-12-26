/* Le boss : une machine à café géante qui flotte au milieu de la carte, et la récompense de celui qui l'abat.
   Il complète le moteur (js/regles/moteur.js). Ses chiffres sont dans BZ.REGLAGES.boss (js/donnees/armes.js). */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    R = BZ.REGLAGES;
  var P = BZ.Jeu.prototype;
  var DEMI = 74, // demi-largeur, puis hauteur au-dessus et en dessous du centre
    HAUT = 104,
    BAS = 92;

  /* Le tour de table de sa venue, tiré au sort au début de la partie, toujours avant la mort subite. */
  P._prevoirBoss = function () {
    var e = this.etat,
      n = BZ.Options.toursMortSubite(e.options),
      q = e.bonshommes.length >= R.boss.foule.joueurs ? R.boss.foule : R.boss,
      fin = n ? Math.min(q.fin, n - 1) : q.fin,
      debut = Math.min(q.debut, fin - 1);
    if (e.options.boss) e.bossTable = debut + Math.floor(BZ.tirage(e) * (fin - debut + 1));
  };
  /* Début d'un tour de table : l'alarme sonne, il arrive après le tour suivant. */
  P._alarmeBoss = function () {
    var e = this.etat;
    if (!e.bossTable || e.table < e.bossTable) return;
    e.bossTable = 0;
    if (e.boss || e.cafe.actif) return;
    e.bossAlarme = true;
    this.dire('bossAlarme');
  };
  /* Le mode « Contre le boss » : la partie finit quand la machine meurt, et celui qui l'a abattue gagne. */
  P.contreBoss = function () {
    return !!this.etat.options.contreBoss;
  };
  P.peutVenirBoss = function () {
    var e = this.etat;
    return !!e.options.boss && !e.boss && !e.cafe.actif && !e.msDemandee && !e.fini && e.phase !== 'choix';
  };
  P._venirBoss = function (cause) {
    var e = this.etat,
      pv = R.boss.pv + R.boss.pvParJoueur * e.bonshommes.length;
    e.bossTable = 0;
    e.bossAlarme = false;
    e.boss = { x: R.boss.x, y: -260, vers: [R.boss.x, R.boss.y], entre: true, pv: pv, max: pv };
    this.dire('bossArrive', { cause: cause || 'surprise' });
  };
  P._partirBoss = function () {
    var e = this.etat;
    e.bossAlarme = false;
    e.bossTable = 0;
    if (!e.boss) return;
    this.dire('bossPart', { x: e.boss.x, y: e.boss.y });
    e.boss = null;
  };

  /* Il glisse vers sa place ; à l'arrivée, il descend vite puis freine. */
  P._pasBoss = function () {
    var q = this.etat.boss;
    if (!q) return;
    var dx = q.vers[0] - q.x,
      dy = q.vers[1] - q.y;
    q.x += dx * 0.05;
    q.y += dy * 0.05;
    if (Math.abs(dx) + Math.abs(dy) < 2) q.entre = false;
  };

  /* Entre deux tours : quelques jets de café brûlant, au hasard parmi les présents. */
  P._pasAttaque = function () {
    var e = this.etat,
      q = e.boss;
    if (q && !q.entre && e.tPhase === 30 && !q.repos) {
      var a = BZ.armeParId('cafe'),
        l = BZ.melanger(
          e,
          this.vivants().filter(function (b) {
            return b.etat !== 'absent';
          })
        ).slice(0, Math.min(R.boss.jets, Math.ceil(e.bonshommes.length / 2)));
      this.dire('bossAttaque', { x: q.x, y: q.y });
      l.forEach(function (b, i) {
        var n = 52 + i * 9,
          x = b.x + (BZ.tirage(e) * 2 - 1) * R.boss.ecart,
          y0 = q.y + BAS - 20;
        e.projectiles.push({
          id: e.idSuivant++,
          t: 'jetcafe',
          arme: a.id,
          par: null,
          x: q.x,
          y: y0,
          vx: (x - q.x) / n,
          vy: (b.y - 20 - y0) / n - (a.gravite * (n + 1)) / 2,
          age: 0
        });
      });
    }
    if (this.agite(false) || e.tPhase < 60 || (++e.calme < 40 && e.tPhase < 1500)) return;
    if (q) {
      q.repos = false;
      q.vers = [R.boss.x + Math.round((BZ.tirage(e) * 2 - 1) * 110), R.boss.y + Math.round((BZ.tirage(e) * 2 - 1) * 40)];
    }
    this._reprendre();
  };

  BZ.TYPES.jetcafe = {
    tirer: function () {},
    pas: function (jeu, p, a) {
      p.vy += a.gravite;
      BZ.avance(p, 5, function (x, y) {
        p.x = x;
        p.y = y;
        if (!jeu.corpsTouche(x, y, 6, null) && !jeu.terrain.solide(x, y)) return false;
        p.fini = true;
        jeu.dire('cafeBrulant', { x: x, y: y, r: a.souffle });
        jeu.etat.bonshommes.forEach(function (b) {
          var d = b.mort || b.etat === 'absent' ? 1e9 : jeu.distanceCorps(b, x, y);
          if (d >= a.souffle) return;
          jeu.blesser(b, Math.round(a.degats * (1 - d / a.souffle)), null, 'boss');
          if (d < a.souffle / 2) {
            jeu.projeter(b, b.x < x ? -a.force : a.force, -a.force, null);
            b.parBoss = true; // s'il meurt de la chute, c'est la machine à café
          }
        });
        return true;
      });
    }
  };

  /* Une caisse de soins qui casse : des jets d'acide partent en éventail. */
  P._giclerAcide = function (x, y, par) {
    var e = this.etat,
      a = BZ.armeParId('acide'),
      recu = {}; // ce que chacun a déjà pris de cette caisse
    for (var i = 0; i < a.jets; i++) {
      var angle = -Math.PI * (0.06 + (0.88 * i) / (a.jets - 1)),
        v = a.vitesse * (0.75 + 0.5 * BZ.tirage(e));
      e.projectiles.push({
        id: e.idSuivant++,
        t: 'jetacide',
        arme: a.id,
        par: par,
        x: x,
        y: y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        recu: recu,
        n: i, // le premier jet annonce les autres
        age: 0
      });
    }
  };

  BZ.TYPES.jetacide = {
    tirer: function () {},
    pas: function (jeu, p, a) {
      if (p.age < a.attente) return; // l'explosion d'abord, l'acide ensuite
      if (p.age === a.attente && !p.n) {
        p.n = 1;
        jeu.dire('acideGicle', { x: p.x, y: p.y, par: p.par });
      }
      p.vy += a.gravite;
      BZ.avance(p, 5, function (x, y) {
        p.x = x;
        p.y = y;
        if (!jeu.corpsTouche(x, y, 6, null) && !jeu.terrain.solide(x, y)) return false;
        p.fini = true;
        jeu.dire('acideBrulant', { x: x, y: y, r: a.souffle });
        jeu.etat.bonshommes.forEach(function (b) {
          var d = b.mort || b.etat === 'absent' ? 1e9 : jeu.distanceCorps(b, x, y);
          if (d >= a.souffle) return;
          var n = Math.min(Math.round(a.degats * (1 - d / a.souffle)), a.maximum - (p.recu[b.id] || 0));
          p.recu[b.id] = (p.recu[b.id] || 0) + n;
          jeu.blesser(b, n, p.par, 'acide');
          if (d < a.souffle / 2) jeu.projeter(b, b.x < x ? -a.force : a.force, -a.force, p.par);
        });
        jeu.creuser(x, y, a.creux, p.par);
        return true;
      });
    }
  };

  /* ------------------------------------------------ lui tirer dessus */
  /* Distance entre un point et la machine (0 = contact). */
  P.distanceBoss = function (x, y) {
    var q = this.etat.boss;
    if (!q) return 1e9;
    return M.dist(x, y, M.borne(x, q.x - DEMI, q.x + DEMI), M.borne(y, q.y - HAUT, q.y + BAS));
  };
  /* Appelé après chaque pas d'un projectile parti de (x0, y0). Il ne la touche qu'une fois. */
  P._contactBoss = function (p, x0, y0) {
    if (p.fini || p.vuBoss || p.par == null || p.main != null) return;
    var a = BZ.armeParId(p.arme),
      n = Math.max(1, Math.ceil(M.dist(x0, y0, p.x, p.y) / 6)),
      i,
      x,
      y;
    for (i = 1; i <= n; i++) {
      x = x0 + ((p.x - x0) * i) / n;
      y = y0 + ((p.y - y0) * i) / n;
      if (this.distanceBoss(x, y) <= 4) break;
    }
    if (i > n) return;
    p.vuBoss = true;
    if (a.souffle) {
      p.x = x;
      p.y = y;
      if (a.traverse) p.vy = -a.rebond;
      else p.fini = true;
      this.exploser(x, y, a, p.par);
      if (a.eclats && !p.enfant) BZ.eclater(this, p, a);
      return;
    }
    p.fini = true;
    this.dire('impact', { x: x, y: y, arme: a.id });
    this.blesserBoss(a.boss || a.degats, p.par, x, y);
  };
  P.blesserBoss = function (n, par, x, y) {
    var e = this.etat,
      q = e.boss;
    if (!q || par == null || n <= 0) return;
    n = Math.min(n, q.pv);
    q.pv -= n;
    var b = this.b(par);
    b.stats.boss = (b.stats.boss || 0) + n;
    if (e.bilan && par === e.actif) e.bilan.boss = (e.bilan.boss || 0) + n;
    this.dire('bossDegats', { n: n, par: par, x: x, y: y });
    if (q.pv > 0) return;
    e.boss = null;
    e.bossVaincu = par;
    if (!this.contreBoss() && (!b.mort || this.revient())) e.recompense = par;
    this.dire('bossMort', { id: par, x: q.x, y: q.y });
  };

  /* ------------------------------------------------ la récompense */
  BZ.recompenses = function () {
    return BZ.ARMES.filter(function (a) {
      return a.special && !a.interne;
    });
  };
  P._choisir = function (arme) {
    var e = this.etat,
      a = BZ.armeParId(arme);
    if (e.phase !== 'choix' || BZ.recompenses().indexOf(a) < 0) return false;
    var b = this.b(e.recompense);
    b.munitions[a.id] = (b.munitions[a.id] || 0) + a.quantite;
    e.recompense = null;
    this.dire('choix', { id: b.id, arme: a.id });
    this._enchainer();
    return true;
  };
})();
