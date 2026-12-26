/* Le moteur : l'état de la partie, les ordres, les tours, les dégâts, le classement.
   Aucun dessin et aucun son ici. Tout l'état (this.etat) est du texte simple : il se sauvegarde tel quel.
   Le moteur raconte ce qui se passe dans this.ev ; l'affichage et le son lisent cette liste. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var M = BZ.M,
    R = BZ.REGLAGES;
  BZ.TAILLE = 52; // taille d'un bonhomme
  BZ.PAS = 60; // pas de temps par seconde
  var S = BZ.PAS;

  function Jeu(etat, carte) {
    this.etat = etat;
    this.niveau = BZ.niveau ? BZ.niveau(etat.options.campagne) : null; // campagne solo : la fiche du puzzle
    this.carte = carte || (this.niveau ? this.niveau.carte : BZ.CARTE);
    this.terrain = new BZ.Terrain(this.carte, etat.ops);
    etat.ops = this.terrain.ops;
    this.ev = [];
    this.journal = null; // liste d'ordres si on veut les garder
  }
  var P = Jeu.prototype;
  BZ.Jeu = Jeu;

  /* ------------------------------------------------ création */
  /* reglesTest : { ordi: true } fait jouer tout le monde par l'ordinateur ; { derniers: [noms] } évite les adversaires de la partie d'avant. */
  Jeu.creer = function (options, graine, reglesTest) {
    var o = BZ.Options.verifier(options),
      test = reglesTest || {};
    var e = {
      version: 1,
      options: o,
      graine: graine | 0,
      rng: graine | 0,
      pas: 0,
      phase: 'attente',
      tPhase: 0,
      chrono: 0,
      calme: 0,
      tour: 0,
      table: 1,
      ordre: [],
      iOrdre: -1,
      actif: -1,
      vent: 0,
      bonshommes: [],
      equipes: [],
      projectiles: [],
      mines: [],
      caisses: [],
      ops: [],
      charge: -1,
      lancers: 0,
      emission: null,
      coupe: -1,
      bilan: null,
      cafe: { actif: false, niveau: 1800, cible: 1800, vague: -400 },
      msDemandee: false,
      suite: 'avancer',
      idSuivant: 1,
      fini: null
    };
    var j = new Jeu(e),
      n,
      i,
      eq;
    // campagne : toujours le même nombre de fiches à mélanger, sinon un stickman créé change le hasard et les solutions
    var autres = e.options.campagne ? BZ.autres().slice(0, BZ.COMBATTANTS.length) : BZ.autres();
    var fiches = BZ.nouveauxDabord(BZ.melanger(e, autres), test.derniers);
    fiches = fiches
      .filter(function (f) {
        return !f.reserve;
      })
      .concat(
        fiches.filter(function (f) {
          return f.reserve;
        })
      );
    if (j.niveau) j._monterNiveau();
    else if (o.mode === 'br') {
      n = o.joueurs;
      for (i = 0; i < n; i++) j._creerBonhomme(i, i === 0 ? BZ.moi() : fiches[i - 1], i, i === 0 && !test.ordi);
      e.ordre = BZ.melanger(
        e,
        e.bonshommes.map(function (b) {
          return b.id;
        })
      );
    } else {
      n = o.equipes * o.parEquipe;
      for (eq = 0; eq < o.equipes; eq++) e.equipes.push({ id: eq, dernier: -1, arme: null });
      for (i = 0; i < n; i++) {
        eq = i % o.equipes;
        j._creerBonhomme(i, i === 0 ? BZ.moi() : fiches[i - 1], eq, eq === 0 && !test.ordi);
      }
      e.ordre = BZ.melanger(
        e,
        e.equipes.map(function (q) {
          return q.id;
        })
      );
    }
    if (o.sable) e.ordre = [0]; // bac à sable : c'est toujours à Yo
    if (!j.niveau) j._placerTous();
    j._prevoirBoss();
    j._avancer();
    return j;
  };

  P._creerBonhomme = function (id, f, equipe, humain) {
    var o = this.etat.options,
      mun = {},
      premiere = null;
    BZ.ARMES.forEach(function (a) {
      if (a.special && !o.armes[a.id]) return; // cochée au menu, ou gagnée en abattant le boss
      mun[a.id] = (a.bonus ? o.armes[a.id] === true : o.armes[a.id] !== false) ? a.quantite : 0;
      if (mun[a.id] && !premiere) premiere = a.id;
    });
    if (humain) for (var cadeau in R.enPlusPourYo) mun[cadeau] = (mun[cadeau] || 0) + R.enPlusPourYo[cadeau];
    if (humain && o.sable)
      BZ.ARMES.forEach(function (a) {
        if (!a.interne) mun[a.id] = BZ.ILLIMITE;
      });
    this.etat.bonshommes.push({
      id: id,
      nom: f.nom,
      surnom: f.surnom,
      tete: f.tete,
      couleur: o.mode === 'eq' ? BZ.EQUIPES[equipe].couleur : f.couleur,
      equipe: equipe,
      humain: humain,
      niveau: o.niveau,
      pv: o.pv,
      mort: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      dir: 1,
      etat: 'debout',
      tEtat: 0,
      hautY: 0,
      pousseur: null,
      cibleX: null,
      bord: 0,
      grimpe: 0,
      contact: 0,
      cable: null,
      vise: null,
      cables: o.sable ? BZ.ILLIMITE : o.cables,
      drones: o.sable ? BZ.ILLIMITE : o.drones, // en réserve ; celui qui a servi garde sa batterie (carburant)
      carburant: 0,
      munitions: mun,
      arme: premiere,
      tampons: 0,
      stats: {
        degats: 0,
        frags: 0,
        morts: 0,
        encaisses: 0,
        tirs: 0,
        touches: 0,
        chutes: 0,
        autoDegats: 0,
        caisses: 0,
        rates: 0,
        marche: 0,
        cable: 0
      }
    });
  };

  P._placerTous = function () {
    var e = this.etat,
      places = BZ.placesLibres(this, 18),
      pris = [];
    var t = this;
    e.bonshommes.forEach(function (b) {
      var p = t._loinDe(places, pris, 12);
      pris.push(p);
      b.x = p[0];
      b.y = p[1];
      b.hautY = b.y;
      b.dir = b.x < 1600 ? 1 : -1;
    });
  };
  /* Parmi quelques places au hasard, celle qui est la plus loin de tout le monde. */
  P._loinDe = function (places, pris, essais) {
    var mieux = places[0],
      md = -1;
    for (var i = 0; i < essais; i++) {
      var p = places[Math.floor(BZ.tirage(this.etat) * places.length)],
        d = 1e9;
      for (var k = 0; k < pris.length; k++) d = Math.min(d, M.dist(p[0], p[1], pris[k][0], pris[k][1]));
      if (d > md) {
        md = d;
        mieux = p;
      }
    }
    return mieux;
  };

  /* ------------------------------------------------ petits outils */
  P.narratif = function () {
    return !!BZ.NARRATIF && this.etat.options.rythme === 'narratif';
  };
  /* Bac à sable : Yo joue sans arrêt, toutes les armes à l'infini, sans chrono ; les autres servent de cibles. */
  P.sable = function () {
    return !!this.etat.options.sable;
  };
  /* Campagne solo : un puzzle. Yo joue seul, sans chrono, avec des armes comptées ; tomber du bureau tue. */
  P.puzzle = function () {
    return !!this.niveau;
  };
  /* Yo joue sans arrêt et les autres ne jouent jamais. */
  P.solo = function () {
    return this.sable() || this.puzzle();
  };
  P._monterNiveau = function () {
    var e = this.etat,
      t = this,
      n = this.niveau;
    [n.yo].concat(n.ennemis).forEach(function (q, i) {
      var f = i ? BZ.gensNiveau(e.options.campagne)[i - 1] : BZ.moi();
      t._creerBonhomme(i, f, i, !i);
      var b = t.b(i);
      b.x = q[0];
      b.y = q[1] + t.profondeur(q[0], q[1]);
      b.hautY = b.y;
      b.pv = b.pvMax = q[2] || 100;
      b.dir = i ? (n.yo[0] < b.x ? -1 : 1) : n.ennemis[0][0] < b.x ? -1 : 1;
      BZ.ARMES.forEach(function (a) {
        b.munitions[a.id] = i ? 0 : n.armes[a.id] || 0;
      });
      b.arme = Object.keys(n.armes)[0];
      if (i) b.cables = b.drones = 0; // dans le tuto, Yo garde les câbles et le drone de départ
      else if (e.options.campagne > 100) {
        b.cables = n.cables || 0;
        b.drones = n.drones || 0;
      }
    });
    e.ordre = [0];
    (n.caisses || []).forEach(function (c) {
      e.caisses.push({ id: e.idSuivant++, x: c[0], y: c[1] + t.profondeur(c[0], c[1]), vy: 0, pose: true, libre: true, arme: c[2] });
    });
    (n.mines || []).forEach(function (m) {
      e.mines.push({ id: e.idSuivant++, arme: 'cle', par: null, x: m[0], y: m[1] + t.profondeur(m[0], m[1]), vy: 0, armee: true, bip: 0, pose: true });
    });
  };
  P.pause = function () {
    return Math.round((this.narratif() ? BZ.NARRATIF.pause : R.pause) * S);
  };
  P.dire = function (t, d) {
    d = d || {};
    d.t = t;
    d.pas = this.etat.pas;
    this.ev.push(d);
  };
  P.b = function (id) {
    return this.etat.bonshommes[id];
  };
  P.actif = function () {
    return this.etat.actif >= 0 ? this.etat.bonshommes[this.etat.actif] : null;
  };
  P.ennemis = function (a, b) {
    // a et b sont des numéros
    if (a == null || b == null || a === b) return false;
    return this.b(a).equipe !== this.b(b).equipe;
  };
  P.vivants = function () {
    return this.etat.bonshommes.filter(function (b) {
      return !b.mort;
    });
  };
  P.angleVise = function (b) {
    var v = b.vise || [b.x + b.dir * 200, b.y - 90];
    return M.atan2(v[1] - (b.y - 30), v[0] - b.x);
  };
  P.limiteTemps = function () {
    return this.etat.options.temps * S;
  };
  P.armesDispo = function (b) {
    var l = BZ.ARMES.filter(function (a) {
        return b.munitions[a.id];
      }),
      t = this.etat.table;
    if (this.solo()) return l;
    var ok = l.filter(function (a) {
      return !a.apres || t > a.apres;
    }); // certaines armes attendent quelques tours de table
    return ok.length ? ok : l; // s'il n'a rien d'autre, il peut quand même jouer
  };

  /* ------------------------------------------------ les ordres */
  /* Yo et l'ordinateur passent tous les deux par ici. Renvoie false si l'ordre est refusé. */
  P.ordonner = function (o) {
    if (this.etat.fini) return false;
    var p = this.etat.pas,
      ok = this._appliquer(o);
    if (ok && (this.journal || this.film)) {
      var c = {};
      for (var k in o) c[k] = o[k];
      c.p = p;
      if (this.journal) this.journal.push(c);
      if (this.film) this.film.push(c);
    }
    return ok;
  };
  P.peutBouger = function () {
    var e = this.etat,
      b = this.actif();
    return !!b && !b.mort && (e.phase === 'agir' || e.phase === 'abri');
  };
  P.peutTirer = function () {
    var e = this.etat,
      b = this.actif();
    return !!b && !b.mort && e.phase === 'agir';
  };

  P._appliquer = function (o) {
    var e = this.etat,
      b = this.actif(),
      a;
    for (var cle in o) if (typeof o[cle] === 'number' && !isFinite(o[cle])) return false; // un ordre abîmé est refusé
    switch (o.type) {
      case 'accepter':
        if (e.phase !== 'attente') return false;
        this._phase('agir');
        e.chrono = this.limiteTemps();
        this.dire('accepte', { id: b.id });
        return true;

      case 'arme':
        a = BZ.armeParId(o.arme);
        if (!a || !b || this.armesDispo(b).indexOf(a) < 0 || (e.phase !== 'agir' && e.phase !== 'attente') || e.charge >= 0 || e.lancers)
          return false;
        b.arme = a.id;
        e.coupe = -1;
        if (e.equipes[b.equipe]) e.equipes[b.equipe].arme = a.id;
        this.dire('arme', { id: b.id, arme: a.id });
        return true;

      case 'viser':
        if (!b || (e.phase !== 'agir' && e.phase !== 'action')) return false;
        b.vise = [o.x, o.y];
        if (b.cibleX == null && Math.abs(o.x - b.x) > 6 && b.etat !== 'projete') b.dir = o.x > b.x ? 1 : -1;
        return true;

      case 'marcher':
        if (!this.peutBouger() || b.etat !== 'debout' || e.charge >= 0) return false;
        b.cibleX = M.borne(o.x, 0, this.carte.largeur);
        b.contact = 0;
        return true;

      case 'sauter':
        if (!this.peutBouger() || e.charge >= 0 || !(b.etat === 'debout' || (b.etat === 'air' && !b.saut && b.vy <= 2.4))) return false; // un pas dans le vide : il a encore le temps de sauter
        b.dir = (o.x == null ? o.dir < 0 : o.x < b.x) ? -1 : 1;
        a = this.choisirSaut(b, o.x == null ? b.x + b.dir * 130 : o.x, o.y);
        b.cibleX = null;
        b.bord = 0;
        b.etat = 'air';
        b.saut = 2;
        b.vx = a.vx;
        b.vy = a.vy;
        b.hautY = b.y;
        b.pousseur = null;
        b.elan = { x: b.x, y: b.y, t: 0, duree: a.duree, bute: false };
        var sortie = Math.abs(a.x - b.x) < 46 && this._sortieDuTrou(b, b.dir);
        if (sortie) {
          b.elan.vers = sortie;
          b.elan.duree = 34;
          a.x = sortie[0];
          a.y = sortie[1];
        }
        this.dire('saut', { id: b.id, x: b.x, y: b.y, vx: a.vx, vy: a.vy, ax: a.x, ay: a.y });
        return true;

      case 'charger':
        a = b && BZ.armeParId(b.arme);
        if (!this.peutTirer() || !a || !a.charge || e.charge >= 0 || !this._enMain(b, a) || this._vide(b, a)) return false;
        b.cibleX = null;
        e.charge = 0;
        this.dire('charge', { id: b.id });
        return true;

      case 'annuler': // relâché tout de suite : rien ne part
        if (e.charge < 0) return false;
        e.charge = -1;
        return true;

      case 'tirer':
        if (!this.peutTirer()) return false;
        if (o.arme && o.arme !== b.arme && !this._appliquer({ type: 'arme', arme: o.arme })) return false;
        a = BZ.armeParId(b.arme);
        if (!a || a.type === 'deplacement' || !this._enMain(b, a) || this._vide(b, a)) return false;
        if (b.humain && a.type === 'poussee' && !BZ.TYPES.poussee.cibles(this, b, a).length) return false; // personne à portée : le tour n'est pas perdu
        this._tirer(b, a, o.angle, M.borne(o.puissance == null ? 1 : o.puissance, 0.04, 1), o.x, o.y);
        return true;

      case 'couper':
        a = b && BZ.armeParId(b.arme);
        if (
          !this.peutTirer() ||
          !a ||
          a.type !== 'deplacement' ||
          this._vide(b, a) ||
          !this.b(o.cible) ||
          this.b(o.cible).mort ||
          this.b(o.cible).etat === 'absent'
        )
          return false;
        e.coupe = o.cible;
        this.dire('coupe', { id: b.id, cible: o.cible });
        return true;

      case 'coller':
        if (!this.peutTirer() || e.coupe < 0 || !this.placeLibre(o.x, o.y)) return false;
        this._coller(b, this.b(e.coupe), o.x, o.y);
        return true;

      case 'jet':
        return this.peutBouger() && e.charge < 0 && this._jet(b, o.x, o.y);
      case 'jetFin':
        return !!b && this._finJet(b);
      case 'cable':
        return this.peutBouger() && e.charge < 0 && this._lancerCable(b, o.x, o.y);
      case 'balancer':
        if (!b || !b.cable) return false;
        b.cable.h = M.borne(o.h, -1, 1);
        b.cable.v = M.borne(o.v, -1, 1);
        return true;
      case 'detacher':
        if (!b || !b.cable) return false;
        this._detacher(b);
        return true;

      case 'finAbri':
        if (e.phase !== 'abri') return false;
        e.chrono = 0;
        return true;

      case 'rythme': // change de mode en pleine partie
        if ((o.v !== 'epileptique' && o.v !== 'narratif') || o.v === e.options.rythme) return false;
        e.options.rythme = o.v;
        return true;
      case 'passer': // la pause a été lue
        if (e.phase !== 'resolution' || !e.calme) return false;
        e.calme = 1e6;
        return true;

      case 'boss': // le maître du jeu le fait venir tout de suite
        if (!this.peutVenirBoss()) return false;
        this._venirBoss('bouton');
        return true;
      case 'choisir':
        return this._choisir(o.arme);

      case 'mortSubite':
        if (e.cafe.actif || e.msDemandee) return false;
        e.msDemandee = true;
        e.msCause = o.cause || 'bouton';
        if (e.phase === 'attente') {
          e.suite = 'attente';
          this._avalanche();
        }
        return true;
    }
    return false;
  };

  /* Dans les airs, une arme tenue à la main part quand même ; au câble, seule une arme posée se lâche. */
  P._enMain = function (b, a) {
    if (b.etat === 'cable') return a.type === 'pose';
    return b.etat === 'debout' || b.etat === 'air';
  };
  /* Plus une munition de cette arme (n'arrive que dans la campagne solo). */
  P._vide = function (b, a) {
    return !b.munitions[a.id] && !this.etat.lancers;
  };
  P.placeLibre = function (x, y) {
    return x > 10 && x < this.carte.largeur - 10 && y > 60 && y < this.carte.ySol - 20 && this.libre(x, y) && !this.pieds(x, y);
  };

  P._phase = function (p) {
    var e = this.etat,
      b = this.actif();
    e.phase = p;
    e.tPhase = 0;
    e.calme = 0;
    if (p !== 'agir') e.charge = -1;
    if (p === 'resolution' && b) {
      b.cibleX = null;
      if (b.cable) this._detacher(b);
      this._finJet(b);
    }
  };

  /* ------------------------------------------------ tirer */
  P._tirer = function (b, a, angle, puissance, x, y) {
    var e = this.etat,
      v = b.vise || [b.x + b.dir * 200, b.y - 90];
    if (angle == null) angle = this.angleVise(b);
    if (x == null) {
      x = v[0];
      y = v[1];
    }
    e.charge = -1;
    b.cibleX = null;
    if (!e.lancers) {
      if (b.munitions[a.id] > 0) b.munitions[a.id]--;
      b.stats.tirs++;
      e.bilan.arme = a.id;
      e.bilan.tir = true;
    }
    if (a.type !== 'frappe') b.dir = M.cos(angle) < 0 ? -1 : 1;
    this.dire('tir', { id: b.id, arme: a.id, angle: angle, puissance: puissance, x: b.x, y: b.y - 30, vx: x, vy: y });
    e.phase = 'tir';
    BZ.TYPES[a.type].tirer(this, b, a, { angle: angle, puissance: puissance, x: x, y: y });
    if (a.lancers && ++e.lancers < a.lancers && !e.tempsEcoule) {
      e.phase = 'agir';
      return;
    }
    if (e.emission) {
      this._phase('action');
      return;
    }
    this._phase('abri');
    e.chrono = Math.round((a.abri || R.abri) * S);
  };

  P._coller = function (b, c, x, y) {
    var e = this.etat,
      a = BZ.armeParId(b.arme);
    if (b.munitions[a.id] > 0) b.munitions[a.id]--;
    b.stats.tirs++;
    e.bilan.arme = a.id;
    e.bilan.tir = true;
    this.dire('colle', { id: b.id, cible: c.id, x0: c.x, y0: c.y, x: x, y: y });
    c.x = x;
    c.y = y;
    c.vx = 0;
    c.vy = 0;
    c.hautY = y;
    c.etat = 'air';
    c.saut = false;
    c.cable = null;
    c.cibleX = null;
    c.pousseur = b.id;
    e.coupe = -1;
    this._phase('abri');
    e.chrono = R.abri * S;
  };

  /* ------------------------------------------------ explosions et dégâts */
  /* Distance entre un point et le corps d'un bonhomme (0 = contact). */
  P.distanceCorps = function (b, x, y) {
    if (b.etat === 'debout' || b.etat === 'air' || b.etat === 'cable' || b.etat === 'jet' || b.etat === 'parachute') {
      var cy = M.borne(y, b.y - 32, b.y - 9);
      return Math.max(0, Math.min(M.dist(x, y, b.x, cy) - 10, M.dist(x, y, b.x, b.y - 46) - 15)); // le corps, puis la tête, plus large
    }
    // en vol plané ou par terre, bras et jambes compris ; juste après le choc, il est encore droit
    return Math.max(0, M.dist(x, y, b.x, b.etat === 'projete' && b.tEtat < 25 ? M.borne(y, b.y - 40, b.y - 10) : b.y - 10) - 23);
  };
  /* Le bonhomme touché à cet endroit, ou null. */
  P.corpsTouche = function (x, y, rayon, sauf) {
    var l = this.etat.bonshommes;
    for (var i = 0; i < l.length; i++) {
      var b = l[i];
      if (b.mort || b.etat === 'absent' || b.id === sauf) continue;
      if (Math.abs(b.x - x) < 70 && Math.abs(b.y - 25 - y) < 90 && this.distanceCorps(b, x, y) <= rayon) return b;
    }
    return null;
  };

  P.creuser = function (x, y, r, par) {
    if (r <= 0 || y - r > this.terrain.h) return;
    this.terrain.appliquer(['c', x, y, r]);
    var reste = this.terrain.miettes(x, y, r);
    if (reste) this.terrain.appliquer(reste);
    this.etat.bonshommes.forEach(function (b) {
      if (b.etat === 'debout' && !b.mort && M.dist(b.x, b.y, x, y) < r + 14) b.pousseur = par;
    });
  };

  P.exploser = function (x, y, a, par, direct) {
    x = Math.round(x);
    y = Math.round(y);
    var e = this.etat,
      t = this,
      touches = [];
    this.dire('explosion', { x: x, y: y, r: a.souffle, creux: a.creux, arme: a.id, par: par, touches: touches, force: a.degats });
    e.bonshommes.forEach(function (b) {
      if (b.etat === 'absent') return;
      var d = direct === b ? 0 : t.distanceCorps(b, x, y);
      if (d >= a.souffle) return;
      var k = 1 - d / a.souffle,
        dx = b.x - x,
        dy = b.y - 26 - y,
        dd = M.dist(0, 0, dx, dy) || 1;
      if (!b.mort) {
        touches.push(b.id);
        t.blesser(b, Math.round(a.degats * k), par, 'explosion');
      }
      var f = a.force * (0.25 + 0.75 * k);
      if (f > 1.6) t.projeter(b, (dx / dd) * f, (dy / dd) * f - f * 0.42, par);
    });
    if (e.boss) this.blesserBoss(Math.round((a.boss || a.degats) * (1 - this.distanceBoss(x, y) / a.souffle)), par, x, y);
    this.creuser(x, y, a.creux, par);
    var sautent = [];
    e.caisses = e.caisses.filter(function (c) {
      if (M.dist(c.x, c.y - 14, x, y) > a.creux + 16) return true;
      t.dire('caisseCassee', { x: c.x, y: c.y });
      if (c.arme) sautent.push(c);
      else t._giclerAcide(c.x, c.y - 16, par);
      return false;
    });
    e.mines.forEach(function (m) {
      if (!m.bip && M.dist(m.x, m.y, x, y) < a.souffle * 0.7) m.bip = 14;
    });
    // les caisses d'armes sautent aussitôt : leurs dégâts s'ajoutent à ceux du tir
    sautent.forEach(function (c) {
      t.exploser(c.x, c.y - 14, BZ.armeParId('caisse'), par);
    });
  };

  P.blesser = function (b, n, par, cause) {
    if (b.mort || n <= 0) return 0;
    var e = this.etat;
    n = Math.min(n, b.pv);
    b.pv -= n;
    b.stats.encaisses += n;
    var compte = this.ennemis(par, b.id);
    if (compte) this.b(par).stats.degats += n;
    if (par === b.id) b.stats.autoDegats += n;
    if (e.bilan) {
      if (compte && par === e.actif) {
        e.bilan.degats += n;
        if (e.bilan.touches.indexOf(b.id) < 0) e.bilan.touches.push(b.id);
      }
      if (b.id === e.actif) e.bilan.auto += n;
      if (cause === 'chute') e.bilan.chute = Math.max(e.bilan.chute, n);
    }
    this.dire('degats', { id: b.id, n: n, par: par, cause: cause, x: b.x, y: b.y });
    if (b.pv <= 0) this._mourir(b, par, cause);
    return n;
  };

  P._mourir = function (b, par, cause) {
    var e = this.etat,
      compte = this.ennemis(par, b.id);
    b.mort = true;
    b.pv = 0;
    b.stats.morts++;
    b.tMort = 0;
    b.tourMort = e.tour;
    if (compte) {
      this.b(par).stats.frags++;
      if (e.bilan && par === e.actif) e.bilan.frags++;
    } else {
      // une mort sans frag : on garde la raison, pour l'expliquer à la fin
      var raison =
        cause === 'cafe'
          ? 'noye'
          : par != null && par !== b.id
            ? 'ami'
            : par == null && (cause === 'boss' || b.parBoss)
              ? 'machine'
              : 'seul';
      b.stats.sansFrag = b.stats.sansFrag || {};
      b.stats.sansFrag[raison] = (b.stats.sansFrag[raison] || 0) + 1;
    }
    if (b.etat !== 'projete') {
      b.etat = 'projete';
      b.contact = 0;
      b.tEtat = 0;
      b.cable = null;
    }
    b.cibleX = null;
    this.dire('mort', { id: b.id, par: compte ? par : null, seul: par === b.id, cause: cause, x: b.x, y: b.y });
  };

  P.projeter = function (b, vx, vy, par) {
    if (b.etat === 'cable') b.cable = null;
    if (b.etat !== 'projete') {
      b.vx = b.vy = 0;
      b.hautY = b.y;
      b.tEtat = 0;
    }
    b.vx = M.borne(b.vx + vx, -17, 17);
    b.vy = M.borne(b.vy + vy, -17, 17);
    b.etat = 'projete';
    b.contact = 0;
    b.cibleX = null;
    b.tEtat = 0;
    b.doux = false;
    if (!b.mort || b.pousseur == null) b.pousseur = par;
    if (par != null) b.parBoss = false;
    this.dire('projete', { id: b.id, vx: b.vx, vy: b.vy });
  };

  /* Dégâts d'une chute selon sa hauteur. */
  BZ.degatsChute = function (hauteur) {
    var c = R.chute,
      enTrop = hauteur / BZ.TAILLE - c.sansMal;
    return enTrop <= 0 ? 0 : Math.min(c.maximum, Math.round(enTrop * c.parTaille));
  };

  /* ------------------------------------------------ un pas de temps */
  /* Renvoie false quand rien ne bouge et que la partie attend un joueur. */
  P.pas = function () {
    var e = this.etat,
      t = this,
      a,
      b;
    if (e.fini) return false;
    if (e.phase === 'attente' && !this.agite(true)) return false;
    if (e.phase === 'choix' && this.b(e.recompense).humain) return false;
    e.pas++;
    e.tPhase++;
    b = this.actif();
    if (e.phase === 'agir') {
      if (b.mort) this._phase('resolution');
      else {
        a = BZ.armeParId(b.arme);
        if (e.charge >= 0) {
          if (!this._enMain(b, a)) e.charge = -1;
          else {
            e.charge += 1 / (a.charge * S);
            if (e.charge >= 1) this._tirer(b, a, null, 1);
          }
        }
        if (e.phase === 'agir' && !this.solo() && --e.chrono <= 0) this._tempsEcoule(b, a);
      }
    } else if (e.phase === 'action') this._pasEmission(b);
    else if (e.phase === 'abri') {
      if (b.mort || --e.chrono <= 0) this._phase('resolution');
    } else if (e.phase === 'avalanche') this._pasAvalanche();
    else if (e.phase === 'montee') this._pasMontee();
    else if (e.phase === 'boss') this._pasAttaque();
    this._pasBoss();

    for (var i = 0; i < e.projectiles.length; i++) {
      var p = e.projectiles[i],
        x0 = p.x,
        y0 = p.y;
      p.age++;
      BZ.TYPES[p.t].pas(this, p, BZ.armeParId(p.arme));
      if (e.boss) this._contactBoss(p, x0, y0);
      if (p.y > this.carte.ySol || p.x < -900 || p.x > this.carte.largeur + 900 || p.y < -3500 || (p.age > 1500 && p.t !== 'marcheur')) {
        if (!p.fini) this.dire('perdu', { x: p.x, y: p.y, arme: p.arme, genre: p.t });
        p.fini = true;
      }
    }
    e.projectiles = e.projectiles.filter(function (p) {
      return !p.fini;
    });
    this._pasMines();
    this._pasCaisses();
    e.bonshommes.forEach(function (q) {
      t.pasCorps(q);
    });
    if (e.cafe.actif && e.phase !== 'avalanche') this._noyer();
    e.bonshommes.forEach(function (q) {
      if (q.mort && q.etat !== 'parti' && (q.tMort = (q.tMort || 0) + 1) >= R.disparait * S) {
        q.etat = 'parti';
        q.vx = q.vy = 0;
        q.cable = null;
        t.dire('disparait', { id: q.id, x: q.x, y: q.y });
      }
    });

    if (e.phase === 'resolution') {
      if (this.agite(false)) e.calme = 0;
      else if (++e.calme === 1) this.dire('bilan', { id: e.actif, bilan: e.bilan });
      if (e.calme > this.pause() || (e.tPhase > 1500 && !this.etudiantEnRoute())) this._finTour();
    }
    return true;
  };

  P.etudiantEnRoute = function () {
    return this.etat.projectiles.some(function (p) {
      return p.t === 'marcheur';
    });
  };
  /* Est-ce que quelque chose bouge encore ? */
  P.agite = function (avecCaisses) {
    var e = this.etat,
      i;
    if (e.projectiles.length || e.emission || (e.boss && e.boss.entre)) return true;
    if (
      e.bonshommes.some(function (b) {
        return b.mort && b.etat !== 'parti';
      })
    )
      return true; // on attend que le corps disparaisse
    for (i = 0; i < e.bonshommes.length; i++) if (!this.auRepos(e.bonshommes[i])) return true;
    for (i = 0; i < e.mines.length; i++) if (e.mines[i].bip || !e.mines[i].pose) return true;
    if (avecCaisses) for (i = 0; i < e.caisses.length; i++) if (!e.caisses[i].pose) return true;
    return false;
  };
  /* Frags à atteindre pour gagner ; 0 = pas de but de ce genre. */
  P.but = function () {
    var o = this.etat.options;
    if (this.contreBoss()) return 0;
    return (o.mode === 'br' ? o.frags : o.fragsEq) || 0;
  };
  P.fragsEquipe = function (id) {
    return this.etat.bonshommes.reduce(function (s, b) {
      return s + (b.equipe === id ? b.stats.frags : 0);
    }, 0);
  };
  /* Les morts réapparaissent-ils ? Oui, sauf pendant la mort subite et en « dernière équipe debout ». */
  P.revient = function () {
    return !this.puzzle() && (this.etat.options.mode === 'br' || this.but() > 0) && !this.etat.cafe.actif;
  };
  /* Dans combien de tours un mort réapparaît. */
  P.attenteRetour = function (b) {
    return Math.max(1, (b.tourMort || 0) + R.retour + 1 - this.etat.tour);
  };
  P._retours = function (tous) {
    if (!this.revient()) return;
    var t = this,
      e = this.etat,
      morts = e.bonshommes
        .filter(function (b) {
          return b.mort;
        })
        .sort(function (a, b) {
          return (a.tourMort || 0) - (b.tourMort || 0) || a.id - b.id;
        });
    morts.forEach(function (b) {
      if (tous || e.tour >= (b.tourMort || 0) + R.retour) t._revenir(b);
    });
    // il faut toujours quelqu'un sur qui tirer : s'il ne reste qu'un bonhomme (ou une équipe vide), le plus ancien mort revient plus tôt
    if (e.options.mode === 'br')
      morts.forEach(function (b) {
        if (b.mort && t.vivants().length < 2) t._revenir(b);
      });
    else
      e.equipes.forEach(function (q) {
        if (
          !t.vivants().some(function (b) {
            return b.equipe === q.id;
          })
        ) {
          var b = morts.filter(function (x) {
            return x.mort && x.equipe === q.id;
          })[0];
          if (b) t._revenir(b);
        }
      });
  };
  P.auRepos = function (b) {
    return b.etat === 'gisant' || b.etat === 'parti' || (b.etat === 'debout' && b.cibleX == null && this.pieds(b.x, b.y + 1));
  };

  P._tempsEcoule = function (b, a) {
    var e = this.etat;
    this.dire('tempsEcoule', { id: b.id });
    e.bilan.temps = true;
    if (a && a.type === 'deplacement' && e.coupe >= 0 && b.vise && this.placeLibre(b.vise[0], b.vise[1])) {
      this._coller(b, this.b(e.coupe), b.vise[0], b.vise[1]);
      return;
    }
    if (!a || a.type === 'deplacement' || e.lancers) {
      this._phase('resolution');
      return;
    }
    e.tempsEcoule = true;
    this._tirer(b, a, null, 1);
    e.tempsEcoule = false;
  };

  P._pasEmission = function (b) {
    var e = this.etat,
      m = e.emission;
    if (!m || (!m.tenace && (b.mort || b.etat === 'projete'))) {
      e.emission = null;
      this._phase('abri');
      e.chrono = R.abri * S;
      return;
    }
    if (--m.attente > 0) return;
    var a = BZ.armeParId(m.arme);
    m.attente = m.intervalle;
    BZ.TYPES[a.type].emettre(this, b, a, m.n++);
    if (m.n >= m.total) {
      e.emission = null;
      this._phase('abri');
      e.chrono = Math.round((a.abri || R.abri) * S);
    }
  };

  P._pasMines = function () {
    var e = this.etat,
      t = this;
    e.mines.forEach(function (m) {
      m.pose = !!t.terrain.solide(m.x, m.y + 1);
      if (!m.pose) {
        m.vy = Math.min(m.vy + 0.3, 12);
        for (var k = 0; k < m.vy && !t.terrain.solide(m.x, m.y + 1); k++) m.y++;
      } else m.vy = 0;
      if (m.y > t.carte.ySol || (e.cafe.actif && m.y > e.cafe.niveau + 6)) {
        m.fini = true;
        return;
      }
      if (m.bip) {
        if (--m.bip === 0) {
          m.fini = true;
          t.exploser(m.x, m.y - 4, BZ.armeParId(m.arme), m.par);
        }
        return;
      }
      t._surveiller(m);
    });
    e.mines = e.mines.filter(function (m) {
      return !m.fini;
    });
  };
  P._surveiller = function (m) {
    if (!m.armee || m.bip) return;
    var a = BZ.armeParId(m.arme);
    if (!a) {
      m.fini = true;
      return;
    }
    if (this.corpsTouche(m.x, m.y - 6, a.declenche)) {
      m.bip = 34;
      this.dire('bip', { x: m.x, y: m.y });
    }
  };

  P._pasCaisses = function () {
    var e = this.etat,
      t = this;
    e.caisses.forEach(function (c) {
      c.pose = !!(t.terrain.solide(c.x - 9, c.y + 1) || t.terrain.solide(c.x + 9, c.y + 1) || t.terrain.solide(c.x, c.y + 1));
      if (!c.pose) {
        var v = c.libre ? Math.min((c.vy += 0.3), 11) : 3.4;
        for (var k = 0; k < v; k++) {
          if (t.terrain.solide(c.x - 9, c.y + 1) || t.terrain.solide(c.x + 9, c.y + 1) || t.terrain.solide(c.x, c.y + 1)) break;
          c.y++;
        }
      } else {
        c.libre = true;
        c.vy = 0;
      }
      if (c.y > t.carte.ySol || (e.cafe.actif && c.y > e.cafe.niveau + 14)) {
        c.fini = true;
        return;
      }
      for (var i = 0; i < e.bonshommes.length; i++) {
        var b = e.bonshommes[i];
        if (!b.mort && b.etat !== 'absent' && Math.abs(b.x - c.x) < 27 && Math.abs(b.y - 14 - (c.y - 14)) < 42) {
          c.fini = true;
          t._ramasser(b, c);
          return;
        }
      }
    });
    e.caisses = e.caisses.filter(function (c) {
      return !c.fini;
    });
  };
  P._ramasser = function (b, c) {
    b.stats.caisses++;
    if (c.arme) {
      this.donner(b, c.arme);
      this.dire('ramasse', { id: b.id, arme: c.arme, x: c.x, y: c.y });
      return;
    }
    var n = Math.min(R.trousse.soin, this.etat.options.pv - b.pv);
    if (this.etat.cafe.actif) n = 0;
    b.pv += n;
    this.dire('soin', { id: b.id, n: n, x: c.x, y: c.y });
  };
  P.donner = function (b, arme) {
    var a = BZ.armeParId(arme);
    if (a && b.munitions[arme] >= 0) b.munitions[arme] = (b.munitions[arme] || 0) + Math.max(1, a.quantite);
  };
  P._bonusAuHasard = function () {
    var l = BZ.ARMES.filter(function (a) {
      return a.bonus && !a.special;
    });
    if (!l.length) l = BZ.Options.armesDepart();
    return l[Math.floor(BZ.tirage(this.etat) * l.length)].id;
  };

  /* ------------------------------------------------ mort subite */
  P._avalanche = function () {
    var e = this.etat;
    this._partirBoss();
    this._retours(true); // personne ne rate la mort subite
    e.msDemandee = false;
    e.cafe.actif = true;
    e.cafe.vague = -300;
    e.cafe.niveau = this.carte.ySol;
    e.cafe.cible = this.carte.yTable + R.cafe.debut;
    this._phase('avalanche');
    this.dire('mortSubite', { cause: e.msCause || 'tours' });
  };
  P._pasAvalanche = function () {
    var e = this.etat,
      c = e.cafe,
      t = this,
      v0 = c.vague,
      duree = 230;
    c.vague = -300 + ((this.carte.largeur + 700) * e.tPhase) / duree;
    c.niveau = this.carte.ySol + (c.cible - this.carte.ySol) * Math.min(1, e.tPhase / duree);
    e.bonshommes.forEach(function (b) {
      if (!b.mort && b.x > v0 && b.x <= c.vague) {
        if (b.pv > 1) {
          b.pv = 1;
        }
        t.dire('ebouillante', { id: b.id, x: b.x, y: b.y });
      }
    });
    if (e.tPhase >= duree) {
      e.bonshommes.forEach(function (b) {
        if (!b.mort) b.pv = 1;
      });
      c.niveau = c.cible;
      this._reprendre();
    }
  };
  P._pasMontee = function () {
    var c = this.etat.cafe;
    c.niveau = Math.max(c.cible, c.niveau - 1.1);
    if (c.niveau <= c.cible && !this.agite(false)) this._reprendre();
    else if (this.etat.tPhase > 900) this._reprendre();
  };
  P._reprendre = function () {
    var e = this.etat;
    if (this._verifierFin()) return;
    if (e.suite === 'attente' && !this.actif().mort) {
      this._phase('attente');
      e.suite = 'avancer';
      this.dire('tour', { id: e.actif });
      return;
    }
    e.suite = 'avancer';
    this._avancer();
  };
  P._noyer = function () {
    var n = this.etat.cafe.niveau,
      t = this;
    this.etat.bonshommes.forEach(function (b) {
      if (b.mort || b.etat === 'absent') return;
      var tete = b.etat === 'projete' || b.etat === 'assomme' ? b.y - 14 : b.y - 34;
      if (tete > n) {
        t.dire('plouf', { id: b.id, x: b.x, y: n });
        t.blesser(b, b.pv, b.etat === 'debout' ? null : b.pousseur, 'cafe');
      }
    });
  };

  /* ------------------------------------------------ enchaînement des tours */
  P._finTour = function () {
    var e = this.etat,
      t = this,
      b = this.actif();
    if (b.mort && b.etat !== 'gisant' && b.etat !== 'parti') b.etat = 'gisant';
    // les clés USB s'arment maintenant : si quelqu'un est trop près, on attend l'explosion
    e.mines.forEach(function (m) {
      if (!m.armee) {
        m.armee = true;
        t._surveiller(m);
      }
    });
    if (
      e.mines.some(function (m) {
        return m.bip;
      })
    ) {
      e.phase = 'resolution';
      e.tPhase = 0;
      e.calme = 0;
      return;
    }
    if (e.bilan.tir && !e.bilan.touches.length && !e.bilan.boss) b.stats.rates++;
    if (e.bilan.touches.length || e.bilan.boss) b.stats.touches++;
    this.dire('finTour', { id: b.id, bilan: e.bilan });
    if (this._verifierFin()) return;
    this._enchainer();
  };
  /* Entre deux tours : le choix de la récompense, la mort subite demandée, ou le boss. */
  P._enchainer = function () {
    var e = this.etat;
    e.suite = 'avancer';
    if (e.recompense != null) {
      this._phase('choix');
      this.dire('recompense', { id: e.recompense });
    } else if (e.msDemandee) this._avalanche();
    else if (e.boss || e.bossAlarme) {
      if (e.bossAlarme) {
        this._venirBoss();
        e.boss.repos = true; // le temps d'arriver
      }
      this._phase('boss');
    } else this._avancer();
  };

  P._avancer = function () {
    var e = this.etat,
      b,
      t = this;
    this._retours(this.sable()); // bac à sable : tout le monde revient aussitôt
    for (;;) {
      e.iOrdre++;
      if (e.iOrdre >= e.ordre.length) {
        e.iOrdre = -1;
        e.table++;
        if (e.cafe.actif) {
          e.cafe.cible = e.cafe.cible - R.cafe.montee;
          e.suite = 'avancer';
          this._phase('montee');
          this.dire('montee', { niveau: e.cafe.cible });
          return;
        }
        var n = BZ.Options.toursMortSubite(e.options);
        if (n && e.table > n) {
          e.msCause = 'tours';
          e.suite = 'avancer';
          this._avalanche();
          return;
        }
        this._alarmeBoss();
        continue;
      }
      if (e.options.mode === 'br') {
        b = this.b(e.ordre[e.iOrdre]);
        if (b.mort) continue; // il attend son retour
        break;
      }
      var q = e.equipes[e.ordre[e.iOrdre]],
        membres = e.bonshommes.filter(function (x) {
          return x.equipe === q.id;
        });
      b = null;
      for (var k = 1; k <= membres.length && !b; k++) {
        var i = (q.dernier + k) % membres.length;
        if (!membres[i].mort) {
          b = membres[i];
          q.dernier = i;
        }
      }
      if (b) {
        if (q.arme && this.armesDispo(b).indexOf(BZ.armeParId(q.arme)) >= 0) b.arme = q.arme;
        break;
      }
    }
    e.actif = b.id;
    e.tour++;
    e.lancers = 0;
    e.coupe = -1;
    e.charge = -1;
    e.emission = null;
    e.bilan = { arme: null, tir: false, degats: 0, auto: 0, frags: 0, touches: [], chute: 0, temps: false };
    e.vent = e.options.vent ? Math.round((BZ.tirage(e) * 2 - 1) * 100) / 100 : 0;
    e.bonshommes.forEach(function (x) {
      if (x.etat === 'debout') x.pousseur = x.parBoss = null;
    });
    b.vise = null;
    b.bord = 0;
    b.jet = null;
    b.doux = false;
    b.cordee = false;
    if (b.etat === 'projete' || b.etat === 'assomme') this._relever(b); // à son tour, il est toujours debout
    var dispo = this.armesDispo(b);
    if (!dispo.length && !this.puzzle()) {
      // plus rien en stock : on lui rend une arme cochée au hasard
      var l = BZ.Options.armesChoix().filter(function (a) {
        return e.options.armes[a.id];
      });
      b.munitions[l[Math.floor(BZ.tirage(e) * l.length)].id] = 1;
      dispo = this.armesDispo(b);
      this.dire('recharge', { id: b.id, arme: dispo[0].id });
    }
    if (dispo.length && dispo.indexOf(BZ.armeParId(b.arme)) < 0) b.arme = dispo[0].id;
    if (BZ.tirage(e) < R.caisses[e.options.caisses] && e.caisses.length < R.caisses.maximum) {
      var c = {
        id: e.idSuivant++,
        x: 210 + Math.floor(BZ.tirage(e) * (t.carte.largeur - 420)),
        y: -40,
        vy: 0,
        pose: false,
        libre: false,
        arme: null
      };
      if (BZ.tirage(e) >= R.caisses.partSoin) c.arme = this._bonusAuHasard();
      e.caisses.push(c);
      this.dire('caisse', { x: c.x });
    }
    this._phase('attente');
    this.dire('tour', { id: b.id });
    if (this.solo()) this._appliquer({ type: 'accepter' }); // pas besoin de cliquer sur « Jouer mon tour »
  };

  P._revenir = function (b) {
    var e = this.etat,
      pris = this.vivants().map(function (x) {
        return [x.x, x.y];
      });
    e.mines.forEach(function (m) {
      pris.push([m.x, m.y]);
    });
    var places = BZ.placesLibres(this, 26);
    var p = places.length ? this._loinDe(places, pris, 26) : [1600, 40];
    b.mort = false;
    b.pv = e.options.pv;
    b.x = p[0];
    b.y = p[1];
    b.hautY = p[1];
    b.vx = b.vy = 0;
    b.etat = 'debout';
    b.pousseur = null;
    b.tampons = 0;
    b.cibleX = null;
    b.cable = null;
    var arme = this._bonusAuHasard();
    this.donner(b, arme);
    this.dire('retour', { id: b.id, arme: arme, x: b.x, y: b.y });
  };

  P._verifierFin = function () {
    var e = this.etat,
      v = this.vivants();
    if (this.puzzle()) {
      // gagné quand tous les autres sont éliminés et que Yo est debout ; perdu quand il n'a plus rien pour y arriver
      var yo = this.b(0),
        reste = v.length - (yo.mort ? 0 : 1);
      if (!yo.mort && reste && this.armesDispo(yo).length) return false;
      e.fini = { gagnant: !yo.mort && !reste ? 0 : null, raison: yo.mort ? 'mort' : reste ? 'munitions' : null, reste: reste };
    } else if (this.contreBoss() && e.bossVaincu != null) {
      e.fini = { gagnant: e.bossVaincu, boss: true };
    } else if (e.options.mode === 'br') {
      var c = this.classement(),
        but = this.but(),
        atteint = but && c[0].stats.frags >= but; // le premier au nombre de frags choisi gagne
      if (!atteint && (!e.cafe.actif || v.length > 1)) return false;
      var egal = c.length > 1 && this.comparer(c[0], c[1]) === 0;
      e.fini = { gagnant: egal ? null : c[0].id };
    } else {
      var reste = {},
        moi = this,
        butEq = this.but();
      v.forEach(function (b) {
        reste[b.equipe] = 1;
      });
      var k = Object.keys(reste);
      if (butEq) {
        // équipe à N frags : la meilleure équipe gagne, aussi quand la mort subite finit la partie
        var rang = e.equipes
          .map(function (q) {
            return {
              id: q.id,
              f: moi.fragsEquipe(q.id),
              d: e.bonshommes.reduce(function (s, b) {
                return s + (b.equipe === q.id ? b.stats.degats : 0);
              }, 0)
            };
          })
          .sort(function (a, b) {
            return b.f - a.f || b.d - a.d;
          });
        if (rang[0].f < butEq && (this.revient() || k.length > 1)) return false;
        k = rang[0].f === rang[1].f && rang[0].d === rang[1].d ? [] : [rang[0].id];
      }
      if (k.length > 1) return false;
      e.fini = { gagnant: k.length ? +k[0] : null };
    }
    e.phase = 'fin';
    this.dire('fin', { gagnant: e.fini.gagnant });
    return true;
  };

  /* ------------------------------------------------ classement */
  /* Les frags d'abord, puis les dégâts infligés, puis le moins de morts, puis le PLUS de dégâts encaissés (choix de Yo). */
  P.comparer = function (a, b) {
    return (
      b.stats.frags - a.stats.frags ||
      b.stats.degats - a.stats.degats ||
      a.stats.morts - b.stats.morts ||
      b.stats.encaisses - a.stats.encaisses
    );
  };
  P.classement = function () {
    var t = this,
      e = this.etat,
      roi = this.contreBoss() && e.bossVaincu != null ? e.bossVaincu : -1; // celui qui a abattu la machine est premier
    return e.bonshommes.slice().sort(function (a, b) {
      return (b.id === roi) - (a.id === roi) || t.comparer(a, b) || a.id - b.id;
    });
  };
  P.empreinte = function () {
    return BZ.empreinte(JSON.stringify(this.etat));
  };
  P.copieEtat = function () {
    return JSON.parse(JSON.stringify(this.etat));
  };
})();
