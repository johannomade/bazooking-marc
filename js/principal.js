/* Le chef d'orchestre : la boucle, les tours, la sauvegarde, revoir, le café à l'heure réelle. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  BZ.horloge = {
    decalage: 0,
    maintenant: function () {
      return Date.now() + this.decalage;
    }
  };

  function App() {
    var t = this;
    this.ecran = 'titre';
    this.jeu = null;
    this.cerveau = null;
    this.revue = null;
    this.memoire = null;
    this.base = null;
    this.debut = 0;
    this.vite = false; // « Accélérer » : seul le bouton le change, il reste d'un tour et d'une partie à l'autre
    this.reste = 0;
    this.cine = null;
    this.aJoue = false;
    this.enDemo = null;
    this.fps = { t: 0, n: 0, v: 0 };
    BZ.Son.regler(BZ.Sauvegarde.sons());
    this.rendu = new BZ.Rendu(document.getElementById('scene'));
    this.comm = new BZ.Commentateur(function (txt) {
      t.ui.phrase(txt);
    });
    this.ui = new BZ.Interface(this);
    this.souris = new BZ.Souris(this.rendu.toile, this);
    this.ecrans = new BZ.Ecrans(this);
    this.campagne = new BZ.Campagne(this);
    this.rendu.quandRepare = function () {
      t.ui.cles.armes = null;
      if (t.ecran === 'menu' && t.enDemo) t.ecrans.icones();
      if (t.ecran === 'campagne') t.campagne.ecran();
    }; // les icônes aussi sont à repeindre
    window.addEventListener('resize', function () {
      t.rendu.taille();
      t.ecrans.ajuster();
    });
    window.addEventListener(
      'pointerdown',
      function (e) {
        BZ.Son.demarrer();
        if (t.cine) {
          t.cine.passer();
          t.souris.appui = null;
        } else if (t.revue && t.revue.film) t.finRevoir();
        else if (t.revue && t.revue.solution && e.target === t.rendu.toile) t.finRevoir();
        else if (
          e.target === t.rendu.toile &&
          !t.lecture &&
          t.jeu &&
          t.ecran === 'jeu' &&
          !t.revue &&
          t.jeu.narratif() &&
          t.jeu.etat.calme > 18
        )
          t.jeu.ordonner({ type: 'passer' });
      },
      true
    );
    this.style(BZ.Sauvegarde.options().style, true);
    this.ecrans.montrer('titre');
    var avant = performance.now();
    function image(m) {
      requestAnimationFrame(image);
      var dt = Math.min(0.25, (m - avant) / 1000);
      if (dt <= 0) return;
      // la partie attend Yo : une image sur deux suffit, le PC se repose
      if (t.calme() && dt < 0.028) return;
      avant = m;
      if (Math.abs(dt - 1 / 60) < 0.004) dt = 1 / 60;
      t.fps.t += dt;
      if (++t.fps.n >= 30) {
        t.fps.v = t.fps.n / t.fps.t;
        t.fps.n = t.fps.t = 0;
      }
      t.avancer(dt);
      t.rendu.dessiner();
    }
    requestAnimationFrame(image);
    // onglet caché : la partie continue, sans dessin, jusqu'au tour de Yo
    var cache = performance.now();
    setInterval(function () {
      var m = performance.now(),
        dt = (m - cache) / 1000;
      cache = m;
      if (document.hidden && t.ecran === 'jeu') {
        avant = performance.now();
        t.avancerCache(Math.min(75, dt));
      }
    }, 1000);
  }
  var P = App.prototype;

  P.calme = function () {
    return (
      this.ecran === 'jeu' &&
      !this.revue &&
      !this.cine &&
      this.jeu &&
      this.jeu.etat.phase === 'attente' &&
      this.jeu.actif().humain &&
      !this.rendu.effets.g.length
    );
  };
  /* La partie montrée à l'écran. */
  P.scene = function () {
    return this.revue ? this.revue.jeu : this.jeu;
  };
  /* La partie, seulement si Yo a la main en ce moment. */
  P.jeuDeYo = function () {
    if (this.ecran !== 'jeu' || this.revue || this.cine || !this.jeu || this.jeu.etat.fini) return null;
    var e = this.jeu.etat,
      b = this.jeu.actif();
    return b && b.humain && !b.mort && (e.phase === 'agir' || e.phase === 'action' || e.phase === 'abri') ? this.jeu : null;
  };

  /* ------------------------------------------------ débuts et fins */
  P.style = function (s, sansCharger) {
    document.body.className = s;
    this.rendu.style = s;
    if (!sansCharger && this.rendu.jeu) this.rendu.charger(this.rendu.jeu, s, true);
  };
  P.changerRythme = function () {
    var e = this.jeu.etat,
      v = e.options.rythme === 'narratif' ? 'epileptique' : 'narratif';
    if (this.revue || !this.jeu.ordonner({ type: 'rythme', v: v })) return;
    var o = BZ.Sauvegarde.options();
    o.rythme = v;
    BZ.Sauvegarde.garderOptions(o);
    this.aFilmer = null;
    if (e.phase === 'attente') this.sauver();
  };
  P.changerStyle = function () {
    var l = BZ.Options.liste.filter(function (r) {
        return r.cle === 'style';
      })[0].valeurs,
      s = this.rendu.style,
      i = l.findIndex(function (v) {
        return v[0] === s;
      }),
      n = l[(i + 1) % l.length];
    this.jeu.etat.options.style = n[0];
    if (this.revue) this.revue.jeu.etat.options.style = n[0];
    if (this.memoire) this.memoire.base.options.style = n[0];
    if (this.base) this.base.options.style = n[0];
    var o = BZ.Sauvegarde.options();
    o.style = n[0];
    BZ.Sauvegarde.garderOptions(o);
    this.style(n[0]);
    if (this.jeu.etat.phase === 'attente') this.sauver();
  };
  /* Derrière le titre, l'ordinateur se bat tout seul, en silence. */
  P.demo = function () {
    this.jeu = null;
    this.revue = null;
    this.cine = null;
    this.comm.recommencer();
    this.ui.phrase('');
    BZ.Son.musique(false);
    document.title = 'BazooKing';
    var o = BZ.Options.depart();
    o.joueurs = 8;
    o.style = this.ecrans ? this.ecrans.o.style : this.rendu.style;
    var j = BZ.Jeu.creer(o, Math.floor(Math.random() * 1e9), { ordi: true });
    this.enDemo = { jeu: j, c: new BZ.Cerveau(j) };
    this.rendu.spectacle = null;
    this.rendu.sansVisee = false;
    this.rendu.cam.cine = null;
    this.rendu.cam.table = this.rendu.cam.pres = false;
    this.rendu.cam.decale = 0.24;
    this.rendu.cam.narr = false;
    this.rendu.cam.volet = 0;
    this.rendu.cam.touche = null;
    this.style(o.style, true);
    this.rendu.charger(j, o.style);
    this.rendu.fond.panneaux = [];
  };
  P._ouvrir = function (jeu) {
    this.rancunes = {};
    this.futur = [];
    this.vus = {};
    this.film = null;
    this.beau = null;
    this.aFilmer = null;
    this.lecture = false;
    this.enDemo = null;
    this.jeu = jeu;
    this.cerveau = new BZ.Cerveau(jeu);
    this.revue = null;
    this.reste = 0;
    this.aJoue = false;
    this.ui.cles = {};
    this.comm.recommencer();
    this.ui.phrase('');
    this.rendu.cam.decale = 0;
    this.rendu.cam.cine = null;
    this.rendu.cam.table = true; // on commence de loin ; la roulette rapproche
    this.rendu.cam.pres = false;
    this.rendu.spectacle = null;
    this.rendu.sansVisee = false;
    this.style(jeu.etat.options.style, true);
    this.rendu.charger(jeu, jeu.etat.options.style);
    this.souris.recommencer();
    this.ecrans.montrer('jeu');
    BZ.Son.tension(0);
    BZ.Son.musique(true);
  };
  P.commencer = function (options, graine) {
    var j = BZ.Jeu.creer(options, graine == null ? Math.floor(Math.random() * 2e9) : graine, { derniers: BZ.Sauvegarde.derniers() });
    BZ.Sauvegarde.garderDerniers(j.etat.bonshommes.slice(1));
    this.debut = BZ.horloge.maintenant();
    this.base = null;
    this.memoire = null;
    this._ouvrir(j);
    this.bossApres = !!j.etat.options.contreBoss; // il arrive dès que l'intro est finie
    document.getElementById('passe').hidden = false;
    // réglage « Intro » : oui, la grande cinématique ; non, la partie commence tout de suite
    var intro = j.etat.options.intro;
    this.cine = intro ? new BZ.Histoire(this) : new BZ.Intro(this);
    if (!intro) this.cine.passer();
  };
  /* Le bouton de l'accueil : un match à mort où la machine à café est là dès le premier tour. Celui qui l'abat gagne. */
  P.contreLeBoss = function () {
    var o = Object.assign({}, BZ.Sauvegarde.options(), { mode: 'br', boss: true, contreBoss: true, mortSubite: 'jamais' });
    this.commencer(o);
  };
  /* L'autre bouton de l'accueil : s'entraîner avec toutes les armes. Rien n'est sauvegardé, la partie gardée reste intacte. */
  P.bacASable = function () {
    var o = Object.assign({}, BZ.Sauvegarde.options(), {
      sable: true,
      mode: 'br',
      rythme: 'epileptique',
      joueurs: 8,
      frags: 0,
      caisses: 'aucune',
      boss: false,
      mortSubite: 'jamais',
      intro: false
    });
    this.commencer(o);
  };
  P.finIntro = function () {
    this.cine = null;
    document.getElementById('passe').hidden = true;
    this.rendu.effets.vider();
    if (!this.jeu.puzzle()) this.comm.dire('debut', null, null, 3);
    if (this.bossApres) {
      this.bossApres = false;
      this.jeu.ordonner({ type: 'boss' });
      this.sauver();
    }
    this.ui.maj(true);
  };
  P.reprendre = function () {
    var p = BZ.Sauvegarde.partie();
    if (!p) {
      this.ecrans.montrer('titre');
      return;
    }
    var j = new BZ.Jeu(p.etat);
    this.debut = p.debut || BZ.horloge.maintenant();
    this.base = null;
    this.memoire = null;
    this.cine = null;
    var moi = j.actif() && j.actif().humain;
    if (p.base) {
      if (moi) this.memoire = { base: p.base, journal: p.journal, fin: j.etat.pas };
      else {
        this.base = p.base;
        j.journal = p.journal;
      }
    }
    this._ouvrir(j);
    this.comm.fil = p.fil || [];
    this.beau = p.beau || null;
    document.getElementById('passe').hidden = true;
    this.aJoue = true;
    this._heure();
    if (moi && j.etat.phase === 'attente') this._signal();
    this._tension();
    this.ui.maj(true);
  };
  P.quitter = function () {
    var puzzle = this.jeu && this.jeu.puzzle();
    if (this.revue) this.revue.apres = null;
    this.finRevoir();
    this.jeu = null;
    this.ecrans.montrer(puzzle ? 'campagne' : 'titre');
  };

  P.sauver = function () {
    if (this.jeu.solo()) return; // bac à sable et campagne : la partie gardée reste intacte
    var j = this.jeu,
      m = this.memoire,
      moi = j.actif() && j.actif().humain;
    BZ.Sauvegarde.garderPartie({
      etat: j.etat,
      base: moi ? m && m.base : this.base,
      journal: (moi ? m && m.journal : j.journal) || [],
      debut: this.debut,
      fil: this.comm.fil.filter(BZ.ligneVolet).slice(-10),
      beau: this.beau
    });
  };

  /* ------------------------------------------------ actions de Yo */
  P.accepter = function () {
    if (!this.jeu || this.revue || !this.jeu.actif().humain) return;
    if (this.jeu.ordonner({ type: 'accepter' })) {
      this.souris.recommencer();
      this.memoire = null;
      this.aJoue = true;
      document.title = 'BazooKing';
    }
  };
  P.mortSubite = function (cause) {
    if (this.jeu && !this.jeu.etat.fini) this.jeu.ordonner({ type: 'mortSubite', cause: cause });
  };
  /* Le maître du jeu appelle le boss : il arrive aussitôt, sans alarme. */
  P.faireVenirBoss = function () {
    if (this.jeu && !this.revue && !this.cine) this.jeu.ordonner({ type: 'boss' });
  };
  P.revoir = function () {
    var m = this.memoire;
    if (!m || !m.journal.length || this.revue) return;
    var j = new BZ.Jeu(JSON.parse(JSON.stringify(m.base))),
      n = m.fin - m.base.pas;
    this.revue = { jeu: j, i: 0, journal: m.journal, fin: m.fin, vitesse: Math.max(4, Math.min(40, n / 60 / 10)), garde: 0 };
    this.reste = 0;
    this.rendu.charger(j, this.rendu.style);
    this.comm.fin = 0;
    this.ui.phrase('');
  };
  P.finRevoir = function () {
    var q = this.revue;
    if (!q) return;
    this.revue = null;
    this.reste = 0;
    this.rendu.cam.loupe = this.rendu.cam.elan = 1;
    this.rendu.effets.dose = 1;
    if (q.film) this.rendu.cam.table = q.deLoin; // on retrouve la vue d'avant le replay
    this.rendu.charger(this.jeu, this.rendu.style);
    this.rendu.cam.touche = null;
    if (q.film) {
      this.ui.phrase('');
      this.souris.appui = null;
    }
    if (q.apres) q.apres();
    this.ui.maj(true);
  };

  /* ------------------------------------------------ événements */
  P._signal = function () {
    BZ.Son.aToi();
    document.title = '● À toi de jouer ! — BazooKing';
  };
  P._evenements = function (j, direct, son) {
    var l = j.ev;
    if (!l.length) return;
    j.ev = [];
    for (var i = 0; i < l.length; i++) {
      var v = l[i];
      // la machine vaincue, puis l'arme choisie : une petite cinématique (pas dans un replay, ni page cachée)
      var fete = direct && son && !document.hidden && !this.cine && (v.t === 'bossMort' || v.t === 'choix');
      if (!document.hidden && !fete) this.rendu.evenement(v);
      if (son && !document.hidden && !(fete && v.t === 'bossMort')) BZ.Son.evenement(v, j);
      if (j.narratif() && (direct || this.revue)) this._regard(v, j, direct);
      if (!direct) continue;
      if (j.narratif()) this._film(v, j);
      this.comm.evenement(v, j);
      if (v.t === 'tour') this._tour(j, v);
      if (v.t === 'finTour' && j.b(v.id).humain) this.souris.recommencer();
      if (v.t === 'mortSubite') this.ui.cafeT = 0;
      if (v.t === 'recompense' && j.b(v.id).humain) {
        this.sauver(); // quitter pendant le choix ne fait pas perdre la récompense
        this._signal();
      }
      if (v.t === 'choix') document.title = 'BazooKing';
      if (v.t === 'fin') this._fin(j);
      if (fete) {
        this.cine = v.t === 'bossMort' ? new BZ.Victoire(this, v) : new BZ.Annonce(this, v);
        document.getElementById('passe').hidden = false;
      }
    }
  };
  P._tour = function (j, v) {
    if (j.solo()) return;
    var b = j.b(v.id);
    if (b.humain) {
      if (j.journal) {
        this.memoire = { base: this.base, journal: j.journal, fin: j.etat.pas };
        j.journal = null;
      }
      if (!this.aFilmer) this._signal();
    } else if (!j.journal) {
      this.base = j.copieEtat();
      j.journal = [];
    }
    this.sauver();
    this._tension();
  };

  P._tension = function () {
    var j = this.jeu,
      e = j.etat,
      o = e.options,
      n = BZ.Options.toursMortSubite(o),
      m = BZ.Options.minutesMortSubite(o),
      k = 0;
    if (n && n - e.table < 2) k = 1;
    if (m && this.debut + m * 60000 - BZ.horloge.maintenant() < Math.min(300000, m * 6000)) k = 1;
    if (o.mode === 'eq' && o.parEquipe > 1)
      e.equipes.forEach(function (q) {
        if (
          j.vivants().filter(function (b) {
            return b.equipe === q.id;
          }).length === 1
        )
          k = Math.max(k, 1);
      });
    if (e.cafe.actif || e.msDemandee) k = 2;
    BZ.Son.tension(k);
  };
  P._fin = function (j) {
    if (j.puzzle()) {
      this.campagne.fin(j);
      return;
    }
    BZ.Sauvegarde.effacerPartie();
    document.title = 'BazooKing';
    BZ.Son.musique(false);
    var t = this;
    function fete() {
      BZ.Son.fin(j.etat.fini.gagnant === 0);
      t.cine = new BZ.Final(t);
    }
    if (j.narratif() && this.beau && !document.hidden) {
      var f = this.beau,
        b = j.b(f.id);
      this.aFilmer = {
        film: f,
        titre: '★ Le plus beau tir : ' + b.nom + ', ' + BZ.armeParId(f.arme).nom + ', ' + f.points + ' points de dégâts',
        apres: fete
      };
    } else {
      this.aFilmer = null;
      fete();
    }
    this.memoire = null;
    j.journal = null;
  };
  P.finFete = function () {
    this.cine = null;
    document.getElementById('passe').hidden = true;
    this.comm.reprendre();
    this.ui.maj(true);
  };
  P.finFinal = function () {
    this.cine = null;
    this.ui.phrase('');
    this.ecrans.fin(this.jeu);
  };

  /* La mort subite réglée en minutes suit l'heure réelle, même page fermée. */
  P._heure = function () {
    var j = this.jeu,
      m = j && BZ.Options.minutesMortSubite(j.etat.options);
    if (m && !j.etat.cafe.actif && !j.etat.msDemandee && !j.etat.fini && BZ.horloge.maintenant() - this.debut >= m * 60000)
      this.mortSubite('temps');
  };

  /* ------------------------------------------------ le temps */
  P._pas = function (j, c) {
    c.pas();
    return j.pas();
  };
  /* Vitesse d'affichage. Les attentes sans action (mèche d'une souris arrêtée, bonhomme sonné) passent plus vite ;
     les règles, elles, avancent toujours du même nombre de pas. */
  P._vitesse = function () {
    var e = this.jeu.etat,
      ordi = !this.jeu.actif().humain,
      narr = this.jeu.narratif(),
      base = ordi && !narr && !/avalanche|montee|boss|choix/.test(e.phase) ? 1.4 : 1;
    if (this.vite && ordi) return 4;
    if (e.phase === 'resolution' && e.calme > 0) return 1; // la pause après un tir : une vraie seconde
    if (e.phase !== 'resolution' || e.emission) return base;
    for (var i = 0; i < e.projectiles.length; i++) {
      var p = e.projectiles[i];
      if (p.t !== 'grenade' || p.main != null || p.mecheT < 55 || Math.abs(p.vx) + Math.abs(p.vy) > 0.9) return base;
    }
    if (
      e.bonshommes.some(function (b) {
        return b.etat === 'projete' && !b.fond && Math.abs(b.vx) + Math.abs(b.vy) > 1.6;
      })
    )
      return base;
    if (narr) return 1.6; // un peu plus vite, sans sauter d'étape
    return e.projectiles.length ? 4 : ordi ? 4 : 2;
  };

  P.avancer = function (dt) {
    var j,
      n = 0,
      r = this.rendu;
    if (this.enDemo) {
      j = this.enDemo.jeu;
      this.reste += dt * 60;
      while (this.reste >= 1 && n++ < 6) {
        this.reste--;
        this._pas(j, this.enDemo.c);
        this._evenements(j, false, false);
      }
      if (this.reste > 6) this.reste = 0;
      if (j.etat.fini || j.etat.table > 6) this.demo();
      r.avancer(dt, null);
      return;
    }
    if (!this.jeu) return;
    this.ui.avancer(dt);
    if (this.jeu.puzzle()) this.campagne.avancer(dt);
    var nar = this.jeu.narratif();
    r.cam.narr = nar;
    r.cam.volet = this.cine ? 0 : this.ui.largeurVolet();
    if (!this.cine && !this.revue) this._lecture();
    if (this.lecture && !this.revue) return;
    if (this.futur.length && !this.revue) {
      var F = this.futur;
      this.futur = [];
      F.forEach(function (q) {
        if ((q.t -= dt) <= 0) q.f();
        else this.futur.push(q);
      }, this);
    }
    this.comm.avancer(dt);
    if (this.cine) {
      this.cine.avancer(dt);
      r.avancer(dt, null);
      return;
    }
    if (this.revue) {
      var film = this.revue.film,
        vr = film ? this._lent() : this.revue.vitesse;
      if (film) this._remettre();
      this._avancerRevue(dt, vr);
      if (!this.revue) return;
      if (film) {
        this._glisser(this.revue.jeu);
        r.cam.loupe = this._loupe();
        r.cam.elan = Math.max(1, 0.8 / vr);
        r.effets.dose = Math.min(1, dt * 60 * vr); // pas dix fois plus de fumée parce que c'est dix fois plus lent
      }
      r.avancer(dt * Math.min(3, vr), null);
      return;
    }
    this._heure();
    this.souris.avancer(dt);
    var v = this._vitesse();
    this.reste += dt * 60 * v;
    var max = 16 * v;
    while (this.reste >= 1 && n++ < max) {
      this.reste--;
      this._filmer();
      var bouge = this._pas(this.jeu, this.cerveau);
      this._evenements(this.jeu, true, true);
      if (this.aFilmer && (this.jeu.etat.phase === 'attente' || this.jeu.etat.fini)) {
        this._projeter();
        if (this.revue) return;
      }
      if (this.cine || !this.jeu) {
        this.reste = 0;
        break;
      }
      if (!bouge && this.jeu.actif().humain) {
        this.reste = 0;
        break;
      }
    }
    if (n >= max) this.reste = 0;
    r.avancer(dt * Math.min(v, 2.2), this.jeuDeYo() || this.calme() ? this.souris : null);
  };
  P._avancerRevue = function (dt, vitesse) {
    var q = this.revue,
      j = q.jeu,
      n = 0;
    this.reste += dt * 60 * vitesse;
    while (this.reste >= 1 && n++ < 400) {
      this.reste--;
      while (q.i < q.journal.length && q.journal[q.i].p === j.etat.pas) j.ordonner(q.journal[q.i++]);
      if (q.film) this._noter(j);
      if (j.etat.pas >= q.fin || !j.pas()) {
        this._evenements(j, false, false);
        q.garde += q.solution ? dt * 60 : this.reste;
        if (q.solution ? q.garde > 110 : j.etat.pas >= q.fin || q.i >= q.journal.length || q.garde > 600) {
          this.finRevoir();
          return;
        }
        break;
      }
      this._evenements(j, false, !!(q.film || q.solution));
    }
  };
  /* Page cachée : mêmes pas, sans images ni bruits, jusqu'au tour de Yo. */
  P.avancerCache = function (dt) {
    if (!this.jeu) return;
    if (this.revue && this.revue.film) this.finRevoir();
    if (this.revue || this.cine) return;
    this._heure();
    var n = Math.round(dt * 60),
      moi;
    while (n-- > 0) {
      moi = this.jeu.actif().humain;
      var bouge = this._pas(this.jeu, this.cerveau);
      this._evenements(this.jeu, true, false);
      this.aFilmer = null;
      if (this.cine || (!bouge && moi)) break;
    }
  };

  BZ.App = App;
  window.addEventListener('load', function () {
    BZ.app = new App();
  });
})();
