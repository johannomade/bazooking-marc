/* La barre pendant la partie : classement, tour en cours, temps, vent, armes, boutons. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  function $(id) {
    return document.getElementById(id);
  }
  function svg(d) {
    return '<svg viewBox="0 0 32 32" aria-hidden="true">' + d + '</svg>';
  }
  var ICONES = {
    vue: svg('<rect x="3" y="7" width="26" height="18" rx="2"/><path d="M8 20h16M11 20v-5h4v5M19 20v-8"/>'),
    proche: svg('<circle cx="14" cy="14" r="9"/><path d="M21 21l8 8M10 14h8M14 10v8"/>'),
    cafe: svg('<path d="M6 13h16v8a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM22 15h2a3.5 3.5 0 0 1 0 7h-2M10 9c-2-2 2-3 0-6M16 9c-2-2 2-3 0-6"/>'),
    style: svg('<path d="M5 27l2-8L21 5l6 6-14 14zM18 8l6 6"/>'),
    musique: svg('<path d="M12 23V7l14-3v16"/><circle cx="8.5" cy="23" r="3.6"/><circle cx="22.5" cy="20" r="3.6"/>'),
    son: svg('<path d="M4 12v8h5l7 6V6l-7 6zM20 12c2 2 2 6 0 8M24 8c4 4 4 12 0 16"/>'),
    boss: svg('<path d="M7 12h18v15H7zM10 5h12l-2 7h-8zM11 17l4 2M21 17l-4 2M12 23h8M3 16v6M29 16v6"/>'),
    narratif: svg('<path d="M16 8c-3-2-8-3-12-2v19c4-1 9 0 12 2 3-2 8-3 12-2V6c-4-1-9 0-12 2zM16 8v19"/>'),
    epileptique: svg('<path d="M18 3L6 18h9l-2 11 13-16h-9z"/>'),
    menu: svg('<path d="M18 5H6v22h12M13 16h15M23 10l6 6-6 6"/>')
  };

  function Interface(app) {
    var t = this;
    this.app = app;
    this.cles = {};
    this.cafeT = 0;
    this.bip = 99;
    $('b-cafe').innerHTML = ICONES.cafe;
    $('b-boss').innerHTML = ICONES.boss;
    $('b-musique').innerHTML = ICONES.musique;
    $('b-son').innerHTML = ICONES.son;
    $('b-menu').innerHTML = ICONES.menu;
    $('b-style').innerHTML = ICONES.style;
    $('b-vue').innerHTML = ICONES.vue;
    function clic(id, f) {
      $(id).addEventListener('click', function () {
        BZ.Son.clic();
        f();
        t.maj(true);
      });
    }
    clic('b-jouer', function () {
      app.accepter();
    });
    clic('b-revoir', function () {
      app.revoir();
    });
    clic('b-stop', function () {
      app.finRevoir();
    });
    clic('b-vite', function () {
      app.vite = !app.vite;
    });
    clic('b-neuf', function () {
      app.bacASable();
    });
    clic('b-vue', function () {
      app.rendu.cam.table = !app.rendu.cam.table;
    });
    clic('b-rythme', function () {
      app.changerRythme();
    });
    clic('v-plier', function () {
      t.plie = !t.plie;
    });
    clic('v-ouvrir', function () {
      t.plie = false;
    });
    clic('b-style', function () {
      app.changerStyle();
    });
    clic('b-menu', function () {
      app.quitter();
    });
    clic('b-musique', function () {
      var s = BZ.Son.reglages();
      t._sons(!s.musique, s.tout);
    });
    clic('b-son', function () {
      var s = BZ.Son.reglages();
      t._sons(s.musique, !s.tout);
    });
    clic('b-boss', function () {
      app.faireVenirBoss();
    });
    clic('b-cafe', function () {
      if (t.cafeT > 0) {
        t.cafeT = 0;
        app.mortSubite('bouton');
      } else t.cafeT = 4;
    });
  }
  BZ.Interface = Interface;
  var P = Interface.prototype;

  P._sons = function (musique, tout) {
    var s = { musique: musique, tout: tout };
    BZ.Son.regler(s);
    BZ.Sauvegarde.garderSons(s);
  };
  /* N'écrit dans la page que si quelque chose a changé. */
  P.ecrire = function (id, html) {
    if (this.cles[id] !== html) {
      this.cles[id] = html;
      $(id).innerHTML = html;
    }
  };
  P.montrer = function (id, oui) {
    var k = id + '?';
    if (this.cles[k] !== oui) {
      this.cles[k] = oui;
      $(id).hidden = !oui;
    }
  };
  P.classe = function (id, c, oui) {
    var k = id + '.' + c;
    oui = !!oui;
    if (this.cles[k] !== oui) {
      this.cles[k] = oui;
      $(id).classList.toggle(c, oui);
    }
  };

  P.phrase = function (txt) {
    this.ecrire('phrase', txt);
    this.montrer('phrase', !!txt && !(this.app.cine && this.app.cine.muet));
  };

  P.avancer = function (dt) {
    if (this.cafeT > 0) this.cafeT -= dt;
    if ((this.t = (this.t || 0) - dt) > 0) return;
    this.t = 0.08;
    this.maj();
  };

  P.maj = function (force) {
    var app = this.app,
      j = app.scene();
    if (!j || app.ecran !== 'jeu') return;
    var e = j.etat,
      o = e.options,
      b = j.actif(),
      revue = !!app.revue,
      aMoi = b && b.humain && !e.fini && !revue,
      attend = aMoi && e.phase === 'attente',
      agit = aMoi && e.phase === 'agir',
      cine = !!app.cine,
      sable = j.sable(),
      puzzle = j.puzzle(),
      solo = j.solo();
    if (force) this.t = 0.08;
    var narr = j.narratif(),
      nr = narr ? 'narratif' : 'epileptique',
      film = revue && app.revue.film;
    if (this.cles.rythme !== nr) {
      this.cles.rythme = nr;
      $('b-rythme').innerHTML = ICONES[nr];
      $('b-rythme').title = narr ? 'Mode narratif. Clique pour passer en épileptique' : 'Mode épileptique. Clique pour passer en narratif';
    }
    this._volet(j, narr && !cine);
    this._annonce(j, b, narr && !cine && !revue && !e.fini && e.phase === 'attente');
    this.montrer('rang', !cine && !film && !puzzle);
    app.campagne.maj();
    this.montrer('replay', !cine && !!film); // à la place du classement
    this.montrer('etat', !cine);
    this.montrer('haut', !cine);
    this.montrer('bas', !cine && !e.fini);
    this._rang(j);

    app.rendu.fond.panneaux = ['rang', 'replay', 'mission', 'etat', 'haut', 'phrase', 'volet', 'annonce', 'aide', 'actions', 'armes']
      .map(function (id) {
        var r = $(id).getBoundingClientRect();
        return r.width ? [r.left - 6, r.top - 6, r.right + 6, r.bottom + 6] : null;
      })
      .filter(Boolean);
    if (app.rendu.style === 'graphe') {
      app.rendu.fond.sousBarre = $('armes').offsetWidth / 2 + 16;
      app.rendu.fond.sousRang = Math.max($('rang').offsetHeight, $('replay').offsetHeight) + 16;
    } // les chiffres des axes évitent les panneaux

    // qui joue
    var qui = '';
    if (film) qui = 'Replay';
    else if (revue && app.revue.solution) qui = 'La solution';
    else if (revue) qui = 'Pendant ce temps…';
    else if (e.phase === 'avalanche') qui = 'AVALANCHE DE CAFÉ';
    else if (e.phase === 'montee') qui = 'Le café monte';
    else if (e.phase === 'boss') qui = 'LA MACHINE EN PANNE FUIT PARTOUT';
    else if (e.phase === 'choix') qui = j.b(e.recompense).nom + ' choisit sa récompense';
    else if (e.fini) qui = puzzle ? 'Niveau terminé' : 'Fin de la partie';
    else if (sable) qui = 'Bac à sable';
    else if (puzzle) qui = 'À toi, Marc';
    else if (b)
      qui = b.humain
        ? attend
          ? 'À toi de jouer !'
          : o.mode === 'eq' && b.nom !== 'Marc'
            ? b.nom + ', à toi'
            : 'À toi, Marc'
        : b.nom + ' <small>« ' + b.surnom + ' »</small>';
    this.ecrire(
      'qui',
      (b && !revue && !/avalanche|montee|boss|choix/.test(e.phase) ? '<i class="pt" style="background:' + b.couleur + '"></i>' : '') + qui
    );
    this.classe('etat', 'moi', aMoi && (attend || agit));

    // temps
    var sec = Math.ceil(e.chrono / BZ.PAS),
      abri = aMoi && e.phase === 'abri';
    this.ecrire(
      'chrono',
      agit && solo
        ? 'sans chrono'
        : agit
        ? sec >= 60
          ? Math.floor(sec / 60) + ' min ' + (sec % 60 < 10 ? '0' : '') + (sec % 60)
          : sec + ' s'
        : abri
          ? 'À l’abri ! ' + sec
          : attend
            ? o.temps >= 60
              ? o.temps / 60 + ' min'
              : o.temps + ' s'
            : ''
    );
    this.montrer('chrono', !!(agit || abri || attend));
    this.classe('chrono', 'presse', (agit && sec <= 10) || abri);
    if (agit && sec <= 10 && sec < this.bip) BZ.Son.tic();
    this.bip = agit ? sec : 99;
    // vent
    var v = Math.round(e.vent * 100),
      n = v ? Math.ceil(Math.abs(v) / 34) : 0,
      f = '';
    while (n-- > 0) f += v < 0 ? '◀' : '▶';
    this.ecrire('fleche', f);
    this.ecrire('force', o.vent ? (v ? 'vent ' + Math.abs(v) : 'pas de vent') : 'sans vent');
    this.ecrire('table', this._mortSubite(j));

    // boutons du haut
    var cam = app.rendu.cam,
      s = BZ.Son.reglages();
    if (this.cles.vue !== cam.table) {
      this.cles.vue = cam.table;
      $('b-vue').innerHTML = cam.table ? ICONES.proche : ICONES.vue;
      $('b-vue').title = cam.table ? 'Revenir à l’action' : 'Voir toute la table';
    }
    this.classe('b-vue', 'mis', cam.table);
    if (this.cles.menuP !== puzzle) {
      this.cles.menuP = puzzle;
      $('b-menu').title = puzzle ? 'Revenir aux niveaux' : 'Quitter vers le titre (la partie est gardée)';
    }
    this.classe('b-musique', 'off', !s.musique || !s.tout);
    this.classe('b-son', 'off', !s.tout);
    this.montrer('b-cafe', !e.cafe.actif && !e.msDemandee && !e.fini && !revue && !solo);
    this.classe('b-cafe', 'sur', this.cafeT > 0);
    this.montrer('b-boss', !revue && !solo && j.peutVenirBoss());
    this.montrer('vie-boss', !!e.boss);
    if (e.boss) {
      var vb = Math.ceil((e.boss.pv / e.boss.max) * 100);
      if (this.cles.vb !== vb) {
        this.cles.vb = vb;
        $('vb-plein').style.width = vb + '%';
      }
      this.ecrire('vb-pv', String(e.boss.pv));
    }
    this._choix(j, e.phase === 'choix' && !revue && !cine && j.b(e.recompense).humain);
    this.montrer('confirme', this.cafeT > 0 && !e.cafe.actif && !e.msDemandee);

    // grands boutons
    this.montrer('b-jouer', !!attend);
    this.montrer('b-revoir', !!(attend && app.memoire && app.memoire.journal.length));
    this.montrer('b-stop', revue);
    this.ecrire('b-stop', film ? 'Passer le replay' : revue && app.revue.solution ? 'À moi d’essayer' : 'Arrêter de revoir');
    this.montrer('b-rythme', !revue && !e.fini && !solo);
    this.montrer('b-neuf', sable && !!agit);
    this.montrer('b-vite', !solo && !aMoi && e.phase !== 'choix' && !revue && !e.fini);
    this.classe('b-vite', 'mis', app.vite);
    this.ecrire('b-vite', app.vite ? 'Vitesse normale' : 'Accélérer');

    // armes et conseil
    var armes = (aMoi && (attend || agit)) || abri;
    this.montrer('armes', !!armes);
    if (armes) this._armes(j, b, abri);
    var a = b && BZ.armeParId(b.arme),
      aide = '';
    if (this.survol) aide = this.survol;
    else if (agit || abri) {
      if (b.etat === 'cable')
        aide =
          'Curseur à gauche ou à droite : se balancer. En haut ou en bas : longueur du câble. Clic dans le vide : lâcher.' +
          (agit && a.type === 'pose' ? '<br>Maintiens le clic gauche : la batterie tombe.' : '');
      else if (app.souris.jet) aide = '<b>Drone</b> Maintiens le clic : il t’emporte vers le curseur. Relâche : il te repose doucement.';
      else if (app.souris.cable) aide = '<b>Câble réseau</b> Clique sur le décor pour t’accrocher.';
      else if (abri) aide = 'Clique pour courir à l’abri !';
      else if (a.type === 'deplacement' && e.coupe >= 0)
        aide = '<b>' + a.nom + '</b> Clic gauche à l’endroit où coller ' + j.b(e.coupe).nom + '.';
      else aide = '<b>' + a.nom + '</b> ' + a.aide;
    } else if (attend && e.tour < 30 && !app.aJoue)
      aide = 'Clic droit : marcher. Double-clic droit : saut avant. Clic gauche maintenu : viser et tirer.';
    if (narr && !revue && b && !e.fini) {
      if (app.lecture) aide = '<b>Le jeu t’attend.</b> Sors le curseur du volet pour continuer.';
      else if (e.phase === 'resolution' && e.calme > 18) aide = 'Clique n’importe où pour passer.';
      else if (!b.humain && (e.phase === 'agir' || e.phase === 'action')) {
        var st = app.cerveau.stade;
        aide =
          '<b>' +
          b.nom +
          '</b> ' +
          (b.etat === 'cable'
            ? 'se balance au câble réseau'
            : st === 'marche'
              ? 'cherche une meilleure place'
              : 'vise. Arme choisie : ' + a.nom);
      }
    }
    this.ecrire('aide', aide);
    this.montrer('aide', !!aide);
  };

  /* ---- mode narratif : l'annonce du tour et le volet des derniers commentaires ---- */
  P._annonce = function (j, b, oui) {
    this.montrer('annonce', !!(oui && b));
    if (oui && b)
      this.ecrire(
        'annonce',
        '<i class="tete" style="background:' +
          b.couleur +
          '">' +
          b.tete +
          '</i><span><small>' +
          (b.humain ? 'À toi de jouer' : 'Au tour de') +
          '</small><strong>' +
          b.nom +
          '</strong><em>« ' +
          b.surnom +
          ' »</em></span>'
      );
  };
  P.volet = function () {
    return this.voletVu && !this.plie ? $('volet').getBoundingClientRect() : null;
  };
  P.largeurVolet = function () {
    return this.voletVu && !this.plie ? $('volet').offsetWidth + 12 : 0;
  };
  P._volet = function (j, oui) {
    var app = this.app,
      h = '',
      l;
    this.voletVu = oui;
    this.montrer('volet', oui && !this.plie);
    this.montrer('v-ouvrir', !!(oui && this.plie));
    this.classe('hud', 'avec-volet', oui && !this.plie);
    if (!oui || this.plie) return;
    this.ecrire(
      'v-titre',
      '<small>Chapitre ' +
        app.jeu.etat.table +
        '</small>' +
        BZ.CHAPITRES[(app.jeu.etat.table - 1 + BZ.CHAPITRES.length) % BZ.CHAPITRES.length]
    );
    this.classe('volet', 'lit', app.lecture);
    l = app.comm.fil.filter(BZ.ligneVolet).slice(-BZ.NARRATIF.commentaires).reverse();
    l.forEach(function (q) {
      h +=
        '<li>' +
        (q.tete ? '<i class="tete" style="background:' + q.c + '">' + q.tete + '</i>' : '<i class="tete">🎙️</i>') +
        '<div>' +
        BZ.ligneVolet(q) +
        (q.faits ? '<small>' + q.faits + '</small>' : '') +
        '</div></li>';
    });
    h = h || '<li class="vide"><div>Les commentaires viendront s’écrire ici.</div></li>';
    var cle = h + window.innerWidth + 'x' + window.innerHeight;
    if (this.cles.volet === cle) return;
    this.cles.volet = cle;
    var d = $('v-liste'),
      k;
    d.innerHTML = h;
    for (k = 0; k < 5; k++) {
      d.className = 'k' + k;
      if (d.scrollHeight <= d.clientHeight + 1) break;
    } // on serre l'écriture pour que les dix tiennent
  };

  P._mortSubite = function (j) {
    var e = j.etat,
      o = e.options,
      n = BZ.Options.toursMortSubite(o),
      m = BZ.Options.minutesMortSubite(o);
    if (j.sable()) return 'armes à l’infini';
    if (j.puzzle()) return 'munitions comptées';
    if (e.cafe.actif) return 'mort subite !';
    if (e.msDemandee) return 'le café arrive…';
    if (e.bossAlarme) return 'ALERTE : la machine à café est en panne…';
    if (j.but()) return 'tour ' + e.table + ' · premier à ' + j.but();
    if (n) return 'tour ' + e.table + ' / ' + n;
    if (m) {
      var r = Math.max(0, Math.ceil((this.app.debut + m * 60000 - BZ.horloge.maintenant()) / 60000));
      return 'café dans ' + (r > 90 ? Math.round(r / 60) + ' h' : r + ' min');
    }
    return 'tour ' + e.table;
  };

  P._rang = function (j) {
    var e = j.etat,
      h = '',
      petit = window.innerHeight < 560,
      graphe = this.app.rendu.style === 'graphe';
    if (e.options.mode === 'br') {
      var l = j.classement(),
        max = petit ? 4 : 6,
        moi = l.findIndex(function (b) {
          return b.id === 0;
        });
      l.forEach(function (b, i) {
        if ((i >= max && i !== moi) || (i === max - 1 && moi >= max)) return;
        h +=
          '<div class="ligne' +
          (b.id === 0 ? ' moi' : '') +
          (b.mort ? ' mort' : '') +
          '"><b>' +
          (i + 1) +
          '</b><i class="tete" style="background:' +
          b.couleur +
          '">' +
          (graphe ? '' : b.tete) +
          '</i><span class="nom">' +
          b.nom +
          (b.mort && j.revient() ? ' ↻' + j.attenteRetour(b) : '') +
          '</span><span class="frags" title="Frags">💀 ' +
          b.stats.frags +
          '</span><span class="pts" title="Dégâts">' +
          b.stats.degats +
          '</span></div>';
      });
    } else
      e.equipes.forEach(function (q) {
        var m = e.bonshommes.filter(function (b) {
            return b.equipe === q.id;
          }),
          v = m.filter(function (b) {
            return !b.mort;
          }),
          pv = v.reduce(function (s, b) {
            return s + b.pv;
          }, 0);
        h +=
          '<div class="ligne' +
          (q.id === 0 ? ' moi' : '') +
          (v.length ? '' : ' mort') +
          '"><i class="tete" style="background:' +
          BZ.EQUIPES[q.id].couleur +
          '"></i><span class="nom">' +
          BZ.EQUIPES[q.id].court +
          '</span><span class="viv">' +
          v.length +
          '/' +
          m.length +
          '</span>' +
          (j.but() ? '<span class="frags" title="Frags">💀 ' + j.fragsEquipe(q.id) + '</span>' : '') +
          '<span class="pts">' +
          pv +
          ' PV</span></div>';
      });
    this.ecrire('rang', h);
  };

  /* Marc a abattu le boss : trois gros boutons, un clic suffit. */
  P._choix = function (j, oui) {
    this.montrer('choix', !!oui);
    if (oui) this.montrer('phrase', false); // le panneau prend sa place
    var st = this.app.rendu.style,
      t = this;
    if (!oui || this.cles.choixVu === st + j.etat.tour) return;
    this.cles.choixVu = st + j.etat.tour;
    var d = $('choix-armes-speciales');
    d.innerHTML = '';
    BZ.recompenses().forEach(function (a) {
      var q = document.createElement('button'),
        v = document.createElement('canvas'),
        s = document.createElement('span');
      q.className = 'recompense';
      q.dataset.arme = a.id;
      v.width = v.height = 180;
      BZ.icone(v, a.dessin, st);
      s.innerHTML = '<b>' + a.quantite + ' × ' + a.nom + '</b><small>' + a.promesse + '</small>';
      q.appendChild(v);
      q.appendChild(s);
      q.addEventListener('click', function () {
        BZ.Son.clic();
        t.app.jeu.ordonner({ type: 'choisir', arme: a.id });
        t.maj(true);
      });
      d.appendChild(q);
    });
  };

  P._armes = function (j, b, abri) {
    var app = this.app,
      t = this,
      reste = j.etat.lancers,
      l = abri ? [] : reste ? [BZ.armeParId(b.arme)] : j.armesDispo(b),
      st = app.rendu.style; // entre deux lancers, l'arme ne change plus
    var cle =
      j.etat.table +
      st +
      '|' +
      reste +
      (j.etat.phase === 'attente') +
      abri +
      '|' +
      b.arme +
      '|' +
      app.souris.cable +
      app.souris.jet +
      b.cables +
      '/' +
      b.drones +
      !!b.cordee +
      Math.ceil(b.carburant / 60) +
      '|' +
      l
        .map(function (a) {
          return a.id + b.munitions[a.id];
        })
        .join();
    if (this.cles.armes === cle) return;
    this.cles.armes = cle;
    this.survol = '';
    var d = $('armes');
    d.innerHTML = '';
    function bouton(dessin, nom, aide, badge, mis, f, c) {
      var q = document.createElement('button');
      q.className = 'arme' + (mis ? ' mis' : '') + (c || '');
      q.title = nom;
      q.setAttribute('aria-label', nom);
      q.dataset.id = dessin;
      var v = document.createElement('canvas');
      v.width = v.height = 104;
      q.appendChild(v);
      BZ.icone(v, dessin, st);
      if (badge) {
        var s = document.createElement('span');
        s.className = 'badge';
        s.textContent = badge;
        q.appendChild(s);
      }
      q.addEventListener('click', function () {
        BZ.Son.clic();
        t.survol = '';
        f();
        t.maj(true);
      });
      q.addEventListener('pointerenter', function () {
        t.survol = '<b>' + nom + '</b> ' + aide;
        t.maj(true);
      });
      q.addEventListener('pointerleave', function () {
        t.survol = '';
        t.maj(true);
      });
      d.appendChild(q);
    }
    l.forEach(function (a) {
      var n = b.munitions[a.id];
      bouton(
        a.dessin,
        a.nom,
        a.aide,
        reste ? '×' + (a.lancers - reste) : n > 0 ? '×' + n : '',
        b.arme === a.id && !app.souris.cable && !app.souris.jet,
        function () {
          app.souris.cable = app.souris.jet = false;
          j.ordonner({ type: 'arme', arme: a.id });
        },
        a.special ? ' bonus special' : a.bonus ? ' bonus' : ''
      );
    });
    if (!abri && !reste)
      BZ.ARMES.forEach(function (a) {
        // pas encore permise : on la montre grisée
        if (b.munitions[a.id] && l.indexOf(a) < 0)
          bouton(
            a.dessin,
            a.nom,
            'Bloquée jusqu’au tour ' + (a.apres + 1) + '.',
            'tour ' + (a.apres + 1),
            false,
            function () {},
            ' verrou'
          );
      });
    if (j.etat.phase === 'attente') {
      for (var iv = 0; iv < 2; iv++) {
        var vide = document.createElement('i');
        vide.className = 'arme outil place';
        d.appendChild(vide);
      }
    } // place gardée : les boutons ne bougent pas quand le tour commence
    else {
      var opt = j.etat.options,
        plein = BZ.REGLAGES.drone.secondes,
        bat = Math.ceil((b.carburant || 0) / 60), // ce qui reste dans le drone entamé
        dr = b.drones == null ? opt.drones : b.drones,
        reserve = bat || dr,
        solo = opt.campagne ? BZ.niveau(opt.campagne) : null; // en campagne, seuls les outils du niveau s'affichent
      if (!solo || solo.drones)
        bouton(
        'drone',
        BZ.REGLAGES.drone.nom,
        reserve
          ? plein + ' secondes de vol par drone. Ne termine pas le tour.' + (bat ? ' Il reste ' + bat + ' s dans celui-ci.' : '')
          : opt.drones
            ? 'Tu n’as plus de drone.'
            : 'Pas de drone dans cette partie.',
        bat ? bat + ' s' + (dr > 0 ? ' +' + dr : '') : dr < 0 ? '∞' : '×' + dr,
        app.souris.jet,
        function () {
          app.souris.jet = !app.souris.jet && !!reserve;
          app.souris.cable = false;
        },
        reserve ? ' outil' : ' outil verrou'
      );
      var cables = b.cables == null ? opt.cables : b.cables,
        lancer = cables !== 0 || !!b.cordee;
      if (!solo || solo.cables)
        bouton(
        'cable',
        BZ.REGLAGES.cable.nom,
        lancer ? 'Pour se balancer. Ne termine pas le tour.' : opt.cables ? 'Tu n’as plus de câble.' : 'Pas de câble dans cette partie.',
        cables < 0 ? '∞' : '×' + cables,
        app.souris.cable,
        function () {
          app.souris.cable = !app.souris.cable && lancer;
          app.souris.jet = false;
        },
        lancer ? ' outil' : ' outil verrou'
      );
    }
  };
})();
