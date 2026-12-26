/* La version en ligne : mode mobile (au doigt) ou mode PC (à la souris), au choix avec un bouton.
   En mode PC, tout ce fichier s'efface. En mode mobile : les gestes du doigt, le bouton TIRER, l'écran couché.
   Ce fichier s'ajoute par-dessus le jeu du PC, sans rien changer à ses règles.
   Toucher = marcher. Toucher deux fois = sauter. Glisser = viser. Bouton TIRER maintenu = charger. Deux doigts = bouger la vue, et zoomer en les écartant. */
(function () {
  'use strict';
  var BZ = window.BZ;
  var GLISSE = 14, // points d'écran : au-delà, le doigt vise au lieu de toucher
    POSE = 260, // ms : un doigt posé plus longtemps vise aussi
    DEUXIEME = 60; // distance permise entre les deux touches d'un saut
  function $(id) {
    return document.getElementById(id);
  }

  /* ------------------------------------------------ le mode : retenu, sinon deviné */
  var CLE = 'bazooking-marc.commandes',
    garde = null;
  try {
    garde = localStorage.getItem(CLE);
  } catch (x) {
    /* stockage refusé */
  }
  var mobile = garde ? garde === 'mobile' : window.matchMedia('(pointer: coarse)').matches;
  function mots(txt) {
    if (mobile && typeof txt === 'string')
      window.BZ_MOTS.forEach(function (m) {
        txt = txt.split(m[0]).join(m[1]);
      });
    return txt;
  }

  /* ------------------------------------------------ le doigt sur le décor */
  var Ancienne = BZ.Souris,
    P = Ancienne.prototype,
    vieux = { recommencer: P.recommencer, abandon: P.abandon, viser: P._viser, avancer: P.avancer };

  function Souris(toile, app) {
    var t = this;
    this.tactile = mobile;
    this.doigts = {};
    this.doigt = null; // { id, sx, sy, t, vise, fini, genre }
    this.visee = null; // { dx, dy } autour du bonhomme, et { x, y } dans le monde
    function poser(nom, f) {
      toile.addEventListener(nom, function (e) {
        if (!t.tactile) return; // mode PC : la souris d'origine
        e.stopImmediatePropagation(); // les gestes de la souris ne s'en mêlent pas
        f(e);
      });
    }
    poser('pointerdown', function (e) {
      if (e.button) return; // en mode mobile, la souris compte comme un doigt : bouton gauche seulement
      try {
        toile.setPointerCapture(e.pointerId);
      } catch (x) {
        /* pas grave */
      }
      t.doigts[e.pointerId] = { x: e.clientX, y: e.clientY };
      $('haut').classList.remove('ouvert');
      if (t.passait) return; // ce toucher a passé une scène : il ne fait rien d'autre
      var l = Object.keys(t.doigts);
      if (l.length === 2) return t._pincer(true);
      if (l.length === 1) t._poser(e);
    });
    poser('pointermove', function (e) {
      if (!t.doigts[e.pointerId]) return;
      t.doigts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (t.pince) return t._pincer(false);
      t._glisser(e);
    });
    poser('pointerup', function (e) {
      delete t.doigts[e.pointerId];
      if (t.pince) {
        t._finPince();
        return;
      }
      t._lever(e);
    });
    poser('pointercancel', function (e) {
      delete t.doigts[e.pointerId];
      t._finPince();
      t._oublier();
    });
    poser('pointerleave', function () {});
    // posé avant l'écouteur du jeu, qui passe la scène : on note qu'il y en avait une
    window.addEventListener(
      'pointerdown',
      function () {
        t.passait = !!(app.cine || app.revue);
      },
      true
    );
    Ancienne.call(this, toile, app);
  }
  Souris.prototype = P;
  BZ.Souris = Souris;

  P._poser = function (e) {
    var J = this.app.jeu,
      j = this.app.jeuDeYo();
    this.x = e.clientX;
    this.y = e.clientY;
    this.doigt = null;
    if (!j) {
      if (J) this.doigt = { id: e.pointerId, genre: 'prendre' }; // « à toi de jouer » : le doigt qui se lève prend le tour
      return;
    }
    this.avantVisee = this.visee;
    var b = j.actif(),
      d = (this.doigt = { id: e.pointerId, sx: this.x, sy: this.y, t: performance.now(), vise: false, fini: false, genre: 'toucher' });
    if (this.jet) {
      if (this.appui) return;
      this.dedans = true;
      d.genre = 'drone';
      this.enfoncer(0);
      if (this.appui) this.appui.bouton = 'doigt';
    } else if (b.etat === 'cable') {
      this.dedans = true;
      d.genre = 'cable';
    } else if (this.cable) d.genre = 'accrocher';
    else if (j.etat.phase === 'action' || this.appui) this._commencerVisee(d); // il balaie, ou TIRER est déjà tenu
    else if (this.dernier && Math.hypot(this.x - this.dernier.x, this.y - this.dernier.y) < DEUXIEME)
      d.fini = this._double(j, b, { sx: this.dernier.x, sy: this.dernier.y });
  };
  P._commencerVisee = function (d) {
    d.vise = true;
    this.dedans = true;
  };
  P._glisser = function (e) {
    var d = this.doigt;
    if (!d || d.id !== e.pointerId) return;
    this.x = e.clientX;
    this.y = e.clientY;
    if (d.genre === 'toucher' && !d.vise && !d.fini && Math.hypot(this.x - d.sx, this.y - d.sy) > GLISSE) this._commencerVisee(d);
  };
  P._lever = function (e) {
    var d = this.doigt,
      j = this.app.jeuDeYo();
    if (!d || d.id !== e.pointerId) return;
    this.x = e.clientX;
    this.y = e.clientY;
    if (d.genre === 'prendre') {
      if (!j) this.enfoncer(0);
    } else if (d.genre === 'drone') this.relacher('doigt');
    else if (j && !d.fini) {
      var b = j.actif(),
        bref = performance.now() - d.t < 300 && Math.hypot(this.x - d.sx, this.y - d.sy) < 24,
        a = { tir: false, m: this.monde(), sx: this.x, sy: this.y };
      if (d.genre === 'cable') {
        if (bref && b.etat === 'cable') this.clic(j, b, a);
      } else if (d.genre === 'accrocher') {
        if (this.cable && b.etat !== 'cable') this.clic(j, b, a);
      } else if (d.vise) this._retenir(b);
      else if (!this.appui) this._toucher(j, b, a);
    }
    this.doigt = null;
    this.dedans = false;
  };
  P._toucher = function (j, b, a) {
    var arme = BZ.armeParId(b.arme),
      e = j.etat;
    // couper-coller : toucher un bonhomme le coupe, toucher ailleurs le colle ; sinon on marche
    if (e.phase === 'agir' && arme && arme.type === 'deplacement' && (e.coupe >= 0 || this.bonhommeIci(j, a.m))) this.decouper(j, b, a.m);
    else this.clic(j, b, a);
  };
  P._oublier = function () {
    if (this.appui && this.appui.bouton === 'doigt') this.relacher('doigt');
    this.doigt = null;
    this.dedans = false;
  };
  /* Deux doigts : le décor suit les doigts, et grandit quand ils s'écartent. */
  P._pincer = function (debut) {
    var t = this,
      cam = this.app.rendu.cam,
      p = Object.keys(this.doigts).map(function (k) {
        return t.doigts[k];
      });
    if (p.length < 2) return;
    var d = Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)),
      mx = (p[0].x + p[1].x) / 2,
      my = (p[0].y + p[1].y) / 2,
      q = this.pince;
    if (debut) {
      if (this.doigt && this.doigt.genre === 'toucher') this.visee = this.avantVisee; // le premier doigt n'a pas visé
      this._oublier();
      this.pince = { d: d, z: cam.z, m: cam.versMonde(mx, my), zoom: false };
      return;
    }
    if (this.app.ecran !== 'jeu' || !this.app.jeu || this.app.cine || this.app.revue) return;
    if (!q.zoom && (d > q.d * 1.12 || d < q.d / 1.12)) {
      q.zoom = true; // en dessous, les doigts ne font que glisser : l'image ne tremble pas
      q.d = d;
    }
    cam.tenir(this.app.jeu, q.m, mx, my, q.zoom ? (q.z * d) / q.d : q.z);
  };
  P._finPince = function () {
    var q = this.pince,
      cam = this.app.rendu.cam;
    if (!q || Object.keys(this.doigts).length) return;
    this.pince = 0;
    if (!cam.libre) return;
    cam.libre.tenu = false;
    if (q.zoom) {
      // quand la vue reviendra d'elle-même, ce sera avec le zoom le plus proche de celui choisi
      cam.table = cam.z < Math.sqrt(cam.zoomTable() * cam.zoomProche() * 0.8);
      cam.pres = !cam.table && cam.z > cam.zoomProche() * 1.25;
    }
  };

  /* La visée reste où le doigt l'a laissée : elle suit le bonhomme quand il marche. */
  P._retenir = function (b) {
    var m = this.monde();
    this.visee = { dx: m.x - b.x, dy: m.y - b.y, x: m.x, y: m.y };
  };
  P._cible = function (b) {
    var v = this.visee,
      a = BZ.armeParId(b.arme);
    if (!v) return null;
    return a && a.type === 'frappe' ? { x: v.x, y: v.y } : { x: b.x + v.dx, y: b.y + v.dy };
  };
  P._viser = function (j, b) {
    if (!this.tactile) return vieux.viser.call(this, j, b);
    if (this.doigt && this.doigt.vise) this._retenir(b);
    var c = this._cible(b) || { x: b.x + b.dir * 200, y: b.y - 90 },
      x = Math.round(c.x),
      y = Math.round(c.y),
      k = x + ',' + y;
    if ((k !== this.vise || !b.vise) && j.ordonner({ type: 'viser', x: x, y: y })) this.vise = k;
  };
  P.recommencer = function () {
    vieux.recommencer.call(this);
    this.visee = null;
    this.doigt = null;
    if (this.tactile) this.dedans = false;
  };
  P.abandon = function () {
    vieux.abandon.call(this);
    this.doigt = null;
    this.doigts = {};
    this.pince = 0;
    this.app.rendu.cam.libre = null;
    if (this.tactile) this.dedans = false;
  };
  P.avancer = function (dt) {
    var j = this.app.jeuDeYo(),
      d = this.doigt,
      a = this.appui;
    if (a && a.bouton === 'feu' && j && j.etat.phase !== 'agir') this.appui = null; // le coup est parti
    if (d && !d.vise && !d.fini && d.genre === 'toucher' && performance.now() - d.t > POSE) this._commencerVisee(d);
    vieux.avancer.call(this, dt);
    if (this.tactile && j && !d) {
      var c = this._cible(j.actif());
      if (c) this.app.rendu.curseur = c;
    }
    var plein = j ? Math.max(0, j.etat.charge, Math.min(1, this.app.rendu.maintien || 0)) : 0;
    if (plein !== this.pleinVu) {
      this.pleinVu = plein;
      $('b-feu').style.setProperty('--plein', Math.round(plein * 100) + '%');
    }
  };

  /* ------------------------------------------------ le bouton TIRER */
  P.feuBas = function () {
    var j = this.app.jeuDeYo();
    if (!j || this.appui || !this.tactile) return;
    var b = j.actif(),
      a = BZ.armeParId(b.arme);
    if (a && a.type === 'frappe' && !this.visee && !(this.doigt && this.doigt.vise)) {
      this.message('Glisse d’abord le doigt pour viser');
      return;
    }
    if (this.doigt && this.doigt.genre === 'toucher') this._commencerVisee(this.doigt);
    this.enfoncer(0);
    if (this.appui) this.appui.bouton = 'feu';
  };
  P.feuHaut = function () {
    var a = this.appui;
    if (!a || a.bouton !== 'feu') return;
    if (a.charge) {
      this.relacher('feu');
      return;
    }
    this.appui = null;
    this.app.rendu.maintien = 0;
    if (!a.fini && this.app.jeuDeYo() && this.app.jeu.etat.phase === 'agir') this.message('Maintiens TIRER');
  };

  /* ------------------------------------------------ l'écran */
  var I = BZ.Interface.prototype,
    vieuxMaj = I.maj;
  I.maj = function (force) {
    vieuxMaj.call(this, force);
    var J = this.app.scene();
    this.classe('hud', 'puzzle', J && J.puzzle());
    var app = this.app,
      s = app.souris,
      j = app.jeuDeYo(),
      b = j && j.actif(),
      a = b && BZ.armeParId(b.arme);
    this.montrer(
      'b-feu',
      !!(mobile && a && j.etat.phase === 'agir' && a.type !== 'deplacement' && !s.jet && (b.etat === 'cable' ? a.type === 'pose' : !s.cable))
    );
  };

  /* Campagne, téléphone couché : toute la carte du niveau tient entre le panneau d'objectif et TIRER. */
  var K = BZ.Camera.prototype,
    vieuxBut = K.but,
    PANNEAU = 226, // points d'écran, à gauche
    FEU = 116; // et TIRER, à droite
  K.but = function (jeu, dt, souris) {
    var q = vieuxBut.call(this, jeu, dt, souris),
      v = this.vue;
    if (mobile && v && this.table && !this.cine && this.l > this.h && this.h <= 560) {
      q.z = Math.min(this.h / (v[3] - v[1]), (this.l - PANNEAU - FEU) / (v[2] - v[0]));
      q.x = (v[0] + v[2]) / 2 - (PANNEAU - FEU) / 2 / q.z;
      q.y = v[3] - this.h / 2 / q.z + 22 / q.z; // le dessus du bureau reste au-dessus de la rangée d’armes
    }
    return q;
  };

  /* La vue tenue à deux doigts : elle reste où on l'a mise, jusqu'au tir, au tour suivant,
     ou jusqu'à ce que celui qui joue se déplace hors de l'image. */
  var vieuxAvancer = K.avancer,
    vieuxSauter = K.sauter,
    vieilleRoulette = K.roulette;
  function moment(jeu) {
    var b = jeu.actif();
    return jeu.etat.phase + '/' + (b ? b.id : '');
  }
  K.tenir = function (jeu, m, sx, sy, z) {
    var v = this.vue,
      b = jeu.actif();
    this.z = Math.max(Math.min(this.z, this.zoomTable() * 0.85), Math.min(this.zoomProche() * 1.9, z));
    this.x = m.x - (sx - this.l / 2) / this.z;
    this.y = m.y - (sy - this.h / 2) / this.z;
    if (v) {
      this.x = Math.max(v[0], Math.min(v[2], this.x)); // en campagne, on ne se perd pas hors de la carte
      this.y = Math.max(v[1], Math.min(v[3], this.y));
    }
    this._borner();
    this.garde = null;
    this.libre = { x: this.x, y: this.y, z: this.z, tenu: true, moment: moment(jeu), bx: b ? b.x : 0, by: b ? b.y : 0 };
  };
  K.avancer = function (jeu, dt, souris) {
    var q = this.libre,
      b = jeu.actif(),
      e;
    if (q && !this.cine && !q.tenu) {
      e = b && this.versEcran(b.x, b.y - 30);
      if (
        q.moment !== moment(jeu) ||
        (b && Math.abs(b.x - q.bx) + Math.abs(b.y - q.by) > 12 && (e.x < 40 || e.x > this.l - 40 || e.y < 40 || e.y > this.h - 40))
      )
        q = null;
    }
    if (!q || this.cine) {
      this.libre = null;
      return vieuxAvancer.call(this, jeu, dt, souris);
    }
    if (this.boum && (this.boum.t -= dt) <= 0) this.boum = null;
    this.x = q.x;
    this.y = q.y;
    this.z = q.z;
  };
  K.sauter = function (jeu) {
    this.libre = null;
    vieuxSauter.call(this, jeu);
  };
  K.roulette = function (sens) {
    this.libre = null;
    vieilleRoulette.call(this, sens);
  };

  /* Les conseils parlent de doigt ou de souris selon le mode. */
  var vieuxEcrire = I.ecrire,
    F = BZ.Effets.prototype,
    vieuxTexte = F.texte;
  I.ecrire = function (id, html) {
    vieuxEcrire.call(this, id, id === 'aide' || id === 'n-aide' ? mots(html) : html);
  };
  F.texte = function (x, y, txt) {
    return vieuxTexte.apply(this, [x, y, mots(txt)].concat([].slice.call(arguments, 3)));
  };

  /* La rangée d'armes garde sa place quand elle se redessine. */
  var vieuxArmes = I._armes;
  I._armes = function (j, b, abri) {
    var d = $('armes'),
      x = d.scrollLeft;
    vieuxArmes.call(this, j, b, abri);
    if (d.scrollLeft !== x) d.scrollLeft = x;
  };

  var A = BZ.App.prototype,
    vieuxOuvrir = A._ouvrir,
    vieuxAccepter = A.accepter;
  A._ouvrir = function (jeu) {
    this.rendu.cam.libre = null;
    vieuxOuvrir.call(this, jeu);
    $('haut').classList.remove('ouvert');
    if (!mobile) return;
    if (!jeu.puzzle()) this.rendu.cam.table = false; // petit écran : on commence de près, sauf en campagne où il faut voir tout le puzzle
    if (this.ui.plie === undefined) this.ui.plie = true; // le volet des commentaires s'ouvre avec son bouton
  };
  A.accepter = function () {
    if (mobile && !this.jeu.puzzle()) this.rendu.cam.table = false;
    vieuxAccepter.call(this);
  };

  /* Plein écran couché. Selon le téléphone, c'est permis ou non : sans permission, le jeu marche quand même. */
  function pleinEcran() {
    if (!mobile && this.id !== 'b-plein') return;
    var r = document.documentElement;
    try {
      if (!document.fullscreenElement && r.requestFullscreen) {
        var p = r.requestFullscreen({ navigationUI: 'hide' });
        if (p) p.then(coucher, function () {});
      } else coucher();
    } catch (x) {
      /* refusé */
    }
  }
  function coucher() {
    try {
      var o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape');
      if (o) o.catch(function () {});
    } catch (x) {
      /* refusé */
    }
  }

  /* Juste après un glissé rapide, le navigateur avale le premier appui sur un bouton. S'il n'a pas fait de clic, on le fait. */
  function rattraperClics() {
    var appui = null, // { q: bouton, id, x, y }
      fait = null; // { q, t } : le clic rattrapé, au cas où le vrai arriverait en retard
    window.addEventListener(
      'pointerdown',
      function (e) {
        var q = mobile && e.pointerType === 'touch' && e.target.closest && e.target.closest('button');
        if (q && q.id !== 'b-feu') appui = { q: q, id: e.pointerId, x: e.clientX, y: e.clientY };
        else if (appui && appui.id === e.pointerId) appui = null;
      },
      true
    );
    window.addEventListener(
      'pointerup',
      function (e) {
        var a = appui;
        if (!a || a.id !== e.pointerId) return;
        if (Math.hypot(e.clientX - a.x, e.clientY - a.y) > 12) appui = null;
        else
          setTimeout(function () {
            if (appui !== a) return;
            appui = null;
            if (!a.q.isConnected || a.q.disabled) return;
            a.q.click();
            fait = { q: a.q, t: Date.now() };
          }, 90);
      },
      true
    );
    window.addEventListener(
      'pointercancel',
      function () {
        appui = null;
      },
      true
    );
    window.addEventListener(
      'click',
      function (e) {
        if (!e.isTrusted) return;
        appui = null;
        if (fait && fait.q.contains(e.target) && Date.now() - fait.t < 500) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
        fait = null;
      },
      true
    );
  }

  function brancher() {
    rattraperClics();
    var feu = $('b-feu');
    feu.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      try {
        feu.setPointerCapture(e.pointerId);
      } catch (x) {
        /* pas grave */
      }
      feu.classList.add('tenu');
      BZ.app.souris.feuBas();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) {
      feu.addEventListener(n, function (e) {
        e.stopPropagation();
        feu.classList.remove('tenu');
        BZ.app.souris.feuHaut();
      });
    });
    // sur un téléphone, le son n'a le droit de démarrer qu'au moment où le doigt se lève
    window.addEventListener('pointerup', BZ.Son.demarrer, true);
    $('b-vue').addEventListener('click', function () {
      BZ.app.rendu.cam.libre = null;
    });
    $('b-plus').addEventListener('click', function () {
      $('haut').classList.toggle('ouvert');
    });
    ['m-go', 't-campagne', 'r-suivant', 't-boss', 't-reprendre', 'f-rejouer', 'b-plein', 'tourner-plein'].forEach(function (id) {
      $(id).addEventListener('click', pleinEcran);
    });
    // atelier : pendant la saisie, le champ remonte tout en haut, au-dessus du clavier du téléphone
    var champ = $('a-champ'),
      fin = 0;
    champ.enterKeyHint = 'done';
    champ.addEventListener('focus', function () {
      clearTimeout(fin);
      $('atelier').classList.add('saisie');
      $('a-texte').scrollTop = 0;
    });
    champ.addEventListener('blur', function () {
      fin = setTimeout(function () {
        $('atelier').classList.remove('saisie'); // un peu après : le bouton touché ne bouge pas sous le doigt
      }, 300);
    });
    champ.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') champ.blur();
    });
    $('tourner-non').addEventListener('click', function () {
      document.documentElement.classList.add('debout-ok');
    });
  }
  /* Le bouton : change de mode tout de suite, même en pleine partie, et s'en souvient. */
  var fixes = { passe: $('passe').textContent, confirme: $('confirme').textContent },
    TEL = '<rect x="10" y="3" width="12" height="26" rx="3"/><path d="M15 25h2"/>',
    SOURIS = '<rect x="9" y="3" width="14" height="26" rx="7"/><path d="M16 3v10M9 13h14"/>';
  function afficherMode() {
    var vers = mobile ? 'Passer en mode PC' : 'Passer en mode mobile';
    document.documentElement.className = document.documentElement.className.replace(/\b(pc|mobile)\b/g, '') + (mobile ? ' mobile' : ' pc');
    $('css-mobile').disabled = !mobile;
    $('t-mode').textContent = vers;
    $('b-mode').title = vers;
    $('b-mode').setAttribute('aria-label', vers);
    $('b-mode').innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' + (mobile ? SOURIS : TEL) + '</svg>';
    for (var id in fixes) $(id).textContent = mots(fixes[id]);
  }
  function changerMode() {
    var app = BZ.app,
      s = app.souris;
    BZ.Son.clic();
    s.abandon();
    s.jet = s.cable = false;
    mobile = !mobile;
    s.tactile = mobile;
    s.dedans = false;
    s.visee = s.vise = null;
    app.rendu.cam.libre = null;
    try {
      localStorage.setItem(CLE, mobile ? 'mobile' : 'pc');
    } catch (x) {
      /* stockage refusé */
    }
    $('haut').classList.remove('ouvert');
    app.ui.plie = mobile;
    app.ui.cles.armes = null;
    afficherMode();
    app.rendu.taille();
    app.ecrans.ajuster();
    app.ui.maj(true);
  }
  $('t-mode').addEventListener('click', changerMode);
  $('b-mode').addEventListener('click', changerMode);
  afficherMode();
  brancher();
})();
