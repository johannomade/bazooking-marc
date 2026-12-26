/* Les écrans autour de la partie : titre, menu, fin. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  function $(id) {
    return document.getElementById(id);
  }

  function Ecrans(app) {
    var t = this;
    this.app = app;
    this.o = BZ.Sauvegarde.options();
    BZ.PERSOS = BZ.Sauvegarde.persos();
    BZ.choisirMoi(BZ.Sauvegarde.moi());
    this.atelier = new BZ.Atelier(this);
    $('logo').innerHTML = 'BAZOOKING'
      .split('')
      .map(function (l, i) {
        return '<span class="touche t' + i + '">' + l + '</span>';
      })
      .join('');
    function clic(id, f) {
      $(id).addEventListener('click', function () {
        BZ.Son.demarrer();
        BZ.Son.clic();
        f();
      });
    }
    clic('t-jouer', function () {
      t.choisir('mode', 'br');
      t.montrer('menu');
    });
    clic('t-boss', function () {
      app.contreLeBoss();
    });
    clic('t-equipe', function () {
      t.o.mode = 'eq';
      t.choisir('fragsEq', t.o.fragsEq || 10);
      t.montrer('menu');
    });
    clic('t-debout', function () {
      t.o.mode = 'eq';
      t.choisir('fragsEq', 0);
      t.montrer('menu');
    });
    clic('t-sable', function () {
      app.bacASable();
    });
    clic('t-reprendre', function () {
      app.reprendre();
    });
    // le même bouton sur l'accueil, dans la préparation du match et sur le tableau de chasse
    [['t', 'titre'], ['m', 'menu'], ['c', 'campagne']].forEach(function (q) {
      clic(q[0] + '-perso', function () {
        t.avant = q[1];
        t.montrer('persos');
      });
    });
    clic('p-retour', function () {
      t.montrer(t.avant || 'titre');
    });
    clic('m-retour', function () {
      t.montrer('titre');
    });
    clic('m-go', function () {
      app.commencer(t.o);
    });
    clic('f-rejouer', function () {
      app.commencer(app.jeu ? app.jeu.etat.options : t.o);
    });
    clic('f-menu', function () {
      t.montrer('menu');
    });
    clic('f-titre-b', function () {
      t.montrer('titre');
    });
  }
  BZ.Ecrans = Ecrans;
  var P = Ecrans.prototype;

  P.montrer = function (nom) {
    var app = this.app;
    app.ecran = nom;
    ['titre', 'campagne', 'menu', 'persos', 'atelier', 'fin'].forEach(function (n) {
      $(n).hidden = n !== nom;
    });
    $('hud').hidden = nom !== 'jeu';
    $('bilan').hidden = true;
    if (nom === 'titre' || nom === 'menu' || nom === 'campagne') {
      this.o = BZ.Sauvegarde.options();
      app.demo();
    }
    this.moi();
    if (nom === 'persos') this.persos();
    if (nom === 'titre') this.titre();
    if (nom === 'menu') this.menu();
    if (nom === 'campagne') app.campagne.ecran();
  };

  /* ---------------------------------------------------------------- choix du personnage */
  /* Les boutons « Ton personnage ». */
  P.moi = function () {
    var f = BZ.moi(),
      graphe = this.o.style === 'graphe';
    ['t', 'm', 'c'].forEach(function (k) {
      $(k + '-perso').innerHTML =
        '<i class="tete" style="background:' + f.couleur + '">' + (graphe ? '' : BZ.teteHtml(f.tete)) + '</i><span><small>Ton personnage</small><strong>' + f.nom + '</strong></span>';
    });
  };
  P.persos = function () {
    var t = this,
      d = $('p-liste'),
      style = this.o.style;
    d.innerHTML = '';
    BZ.personnages().forEach(function (f, i) {
      var b = document.createElement('button'),
        v = document.createElement('canvas'),
        n = document.createElement('strong'),
        s = document.createElement('small'),
        mis = f === BZ.moi();
      b.className = 'perso' + (mis ? ' mis' : '');
      b.dataset.nom = f.nom;
      b.setAttribute('aria-pressed', mis ? 'true' : 'false');
      v.width = 160;
      v.height = 176;
      BZ.portrait(v, f, style, i);
      n.textContent = f.nom;
      s.textContent = f.surnom;
      b.appendChild(v);
      b.appendChild(n);
      b.appendChild(s);
      b.addEventListener('click', function () {
        BZ.Son.clic();
        BZ.choisirMoi(f.nom);
        BZ.Sauvegarde.garderMoi(f.nom);
        t.montrer(t.avant || 'titre');
      });
      if (!f.cree) {
        d.appendChild(b);
        return;
      }
      // un personnage créé : un crayon pour le modifier ou le supprimer
      var boite = document.createElement('div'),
        crayon = document.createElement('button');
      boite.className = 'cree';
      crayon.className = 'crayon';
      crayon.textContent = '✎';
      crayon.title = 'Modifier ' + f.nom;
      crayon.setAttribute('aria-label', crayon.title);
      crayon.addEventListener('click', function () {
        BZ.Son.clic();
        t.atelier.ouvrir(f);
      });
      boite.appendChild(b);
      boite.appendChild(crayon);
      d.appendChild(boite);
    });
    if (BZ.PERSOS.length >= BZ.Atelier.MAXIMUM) return;
    var plus = document.createElement('button');
    plus.className = 'perso plus';
    plus.id = 'p-plus';
    plus.innerHTML = '<b>+</b><strong>Créer</strong><small>un nouveau stickman</small>';
    plus.addEventListener('click', function () {
      BZ.Son.clic();
      t.atelier.ouvrir();
    });
    d.insertBefore(plus, d.firstChild);
  };

  P.titre = function () {
    var n = this.o.frags;
    $('t-jouer').querySelector('small').textContent =
      'Chacun pour soi, ' + (n ? 'le premier à ' + n + ' frags gagne' : 'jusqu’à la mort subite');
    $('t-equipe').querySelector('small').textContent = 'La première équipe à ' + (this.o.fragsEq || 10) + ' frags gagne';
    var p = BZ.Sauvegarde.partie(),
      b = $('t-reprendre');
    b.hidden = !p;
    if (p) {
      var o = p.etat.options,
        q = p.etat.bonshommes[p.etat.actif];
      $('t-detail').textContent =
        (o.mode === 'br' ? 'Match à mort à ' + o.joueurs : 'Match en équipe, ' + o.equipes + ' équipes') +
        ', tour ' +
        p.etat.table +
        (q && q.humain ? ' : à toi de jouer' : '');
    }
  };

  /* ---------------------------------------------------------------- menu */
  P.menu = function () {
    var t = this,
      o = this.o,
      d = $('cartes');
    d.innerHTML = '';
    $('m-titre').textContent = o.mode === 'br' ? 'Match à mort' : 'Match en équipe';
    BZ.Options.liste.forEach(function (r) {
      if (r.accueil || (r.mode && r.mode !== o.mode)) return;
      var l = r.valeurs;
      if (r.cle === 'parEquipe')
        l = l.filter(function (v) {
          return v[0] * o.equipes <= 24;
        });
      var i = l.findIndex(function (v) {
        return v[0] === o[r.cle];
      });
      if (i < 0) i = l.length - 1;
      var c = document.createElement('div');
      c.className = 'carte' + (r.large ? ' large' : '');
      c.dataset.cle = r.cle;
      function fleche(s, sens, nom) {
        var b = document.createElement('button');
        b.className = 'fl';
        b.textContent = s;
        b.setAttribute('aria-label', r.nom + ' : ' + nom);
        b.addEventListener('click', function () {
          BZ.Son.clic();
          t.choisir(r.cle, l[(i + sens + l.length) % l.length][0]);
        });
        return b;
      }
      var m = document.createElement('button');
      m.className = 'val';
      m.innerHTML = '<span class="etiq">' + r.nom + '</span><strong>' + l[i][1] + '</strong>';
      m.addEventListener('click', function () {
        BZ.Son.clic();
        t.choisir(r.cle, l[(i + 1) % l.length][0]);
      });
      c.appendChild(fleche('‹', -1, 'avant'));
      c.appendChild(m);
      c.appendChild(fleche('›', 1, 'après'));
      d.appendChild(c);
    });
    var k = $('coches');
    k.innerHTML = '';
    var armes = BZ.Options.armesChoix(),
      n = armes.filter(function (a) {
        return o.armes[a.id];
      }).length;
    armes.forEach(function (a) {
      var b = document.createElement('button'),
        v = document.createElement('canvas'),
        s = document.createElement('span'),
        on = o.armes[a.id];
      b.className = 'coche' + (on ? ' mis' : '');
      b.dataset.arme = a.id;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      v.width = v.height = 88;
      BZ.icone(v, a.dessin, o.style);
      s.textContent = a.nom;
      b.appendChild(v);
      b.appendChild(s);
      k.appendChild(b);
      b.addEventListener('click', function () {
        BZ.Son.clic();
        if (on && n === 1) {
          t.note('Garde au moins une arme !');
          return;
        }
        o.armes[a.id] = !on;
        BZ.Sauvegarde.garderOptions(o);
        t.menu();
      });
    });
    this.note(BZ.Sauvegarde.partie() ? 'Commencer remplace la partie en cours.' : '');
  };
  /* Repeint les images du menu, sans toucher aux boutons. */
  P.icones = function () {
    var o = this.o;
    [].forEach.call($('coches').children, function (b) {
      var a = BZ.armeParId(b.dataset.arme),
        v = b.querySelector('canvas');
      v.width = v.height = 88;
      BZ.icone(v, a.dessin, o.style);
    });
  };
  P.note = function (txt) {
    $('m-note').textContent = txt;
  };
  P.choisir = function (cle, v) {
    var o = this.o;
    o[cle] = v;
    if (cle === 'equipes') o.parEquipe = Math.min(o.parEquipe, Math.floor(24 / v));
    BZ.Sauvegarde.garderOptions(o);
    if (cle === 'style') this.app.style(v);
    this.menu();
  };

  /* ---------------------------------------------------------------- fin */
  P.fin = function (j) {
    var e = j.etat,
      br = e.options.mode === 'br',
      g = e.fini.gagnant,
      gagne = br ? g === 0 : g === 0,
      l = j.classement(),
      nul = g == null;
    $('f-titre').textContent = nul ? 'Égalité !' : gagne ? 'Victoire !' : 'Défaite…';
    $('fin').className = 'ecran ' + (nul ? 'nul' : gagne ? 'gagne' : 'perdu');
    var nom = nul ? null : br ? j.b(g).nom : 'L’équipe des ' + BZ.EQUIPES[g].court.toLowerCase();
    $('f-phrase').textContent = BZ.phraseFin(nul ? 'egalite' : gagne ? 'victoire' : 'defaite', nom)
      .replace(/L’équipe des (\S+) (gagne|l’emporte|est)/, 'L’équipe des $1 $2')
      .replace('Victoire de L’', 'Victoire de l’');
    if (e.fini.boss) $('f-phrase').textContent = nom + ' a abattu la machine à café, et gagne la partie.';
    var narr = j.narratif();
    $('f-journal').hidden = !narr;
    if (narr) {
      var u = BZ.une(j);
      $('f-journal').innerHTML = '<small>L’Écho de l’open space</small><strong>' + u.titre + '</strong><span>' + u.sous + '</span>';
    }
    var h =
      '<table><thead><tr><th></th><th></th><th class="g">Nom</th>' +
      (br ? '<th>Frags</th><th>Dégâts</th>' : '<th>Dégâts</th><th>Frags</th>') +
      '<th>' +
      (br ? 'Morts' : 'PV') +
      '</th></tr></thead><tbody>';
    if (!br)
      l.sort(function (a, b) {
        return (a.equipe === g ? 0 : 1) - (b.equipe === g ? 0 : 1) || a.equipe - b.equipe || b.stats.degats - a.stats.degats;
      });
    l.forEach(function (b, i) {
      h +=
        '<tr class="' +
        (b.id === 0 ? 'moi' : '') +
        '"><td class="n">' +
        (br ? i + 1 : '') +
        '</td><td><i class="tete" style="background:' +
        b.couleur +
        '">' +
        BZ.teteHtml(b.tete) +
        '</i></td><td class="g"><b>' +
        b.nom +
        '</b> <small>' +
        b.surnom +
        '</small></td>' +
        (br
          ? '<td class="score">' + b.stats.frags + '</td><td>' + b.stats.degats + '</td>'
          : '<td>' + b.stats.degats + '</td><td>' + b.stats.frags + '</td>') +
        '<td>' +
        (br ? b.stats.morts + BZ.mortsSansFrag(b.stats) : b.pv) +
        '</td></tr>';
    });
    var sans =
      br &&
      l.some(function (b) {
        return b.stats.sansFrag;
      });
    $('f-table').innerHTML =
      h +
      '</tbody></table>' +
      (sans ? '<p class="note-frags">Un frag, c’est un adversaire tué. Mourir tout seul, dans le café ou par la machine à café n’en donne à personne.</p>' : '');
    // prix absurdes : un par personne tant que possible
    var pris = {},
      remis = [];
    BZ.PRIX.forEach(function (p) {
      var m = l
        .map(function (b) {
          return { b: b, v: p.mesure(b.stats, b) };
        })
        .filter(function (q) {
          return q.v >= p.min;
        })
        .sort(function (a, b) {
          return b.v - a.v;
        });
      if (m.length) remis.push({ p: p, m: m });
    });
    var html = '';
    remis
      .sort(function (a, b) {
        return a.m.length - b.m.length;
      })
      .forEach(function (r) {
        var q = r.m.filter(function (x) {
          return !pris[x.b.id];
        })[0];
        if (!q || q.v < r.m[0].v * 0.6) q = r.m[0];
        r.q = q;
        pris[q.b.id] = 1;
      });
    remis.slice(0, 6).forEach(function (r) {
      html +=
        '<div class="prix"><i class="tete" style="background:' +
        r.q.b.couleur +
        '">' +
        BZ.teteHtml(r.q.b.tete) +
        '</i><div><strong>' +
        r.p.nom +
        '</strong><span><b>' +
        r.q.b.nom +
        '</b> : ' +
        accord(r.p.texte, r.q.v) +
        '</span></div></div>';
    });
    $('f-prix').innerHTML = html || '<div class="prix"><div><strong>Aucun prix</strong><span>Le jury était en réunion.</span></div></div>';
    this.app.ecran = 'fin';
    ['titre', 'menu'].forEach(function (n) {
      $(n).hidden = true;
    });
    $('fin').hidden = false;
    $('hud').hidden = true;
    this.page = 0;
    this.ajuster();
  };
  /* Classement trop long pour la fenêtre : on le lit page par page, au clic. */
  P._pages = function () {
    var t = this,
      d = $('f-table'),
      l = d.querySelectorAll('tbody tr'),
      b = d.querySelector('button'),
      i;
    if (b) b.remove();
    for (i = 0; i < l.length; i++) l[i].hidden = false;
    var place = (this.place = d.clientHeight);
    if (d.scrollHeight <= place + 1) return;
    var n = Math.max(1, Math.floor((place - l[0].offsetTop - 58) / l[0].offsetHeight)),
      total = Math.ceil(l.length / n);
    this.page %= total;
    for (i = 0; i < l.length; i++) l[i].hidden = Math.floor(i / n) !== this.page;
    b = document.createElement('button');
    b.className = 'suite';
    b.textContent = (this.page + 1 < total ? 'Suite du classement' : 'Revenir au début') + ' (' + (this.page + 1) + ' / ' + total + ')';
    b.addEventListener('click', function () {
      BZ.Son.clic();
      t.page++;
      t.ajuster();
    });
    d.appendChild(b);
  };
  /* Petite fenêtre : on ne montre que les prix qui tiennent en entier. */
  P.ajuster = function () {
    var d = $('f-prix'),
      l = d.children,
      i;
    if ($('fin').hidden) return;
    var r = $('f-table').querySelectorAll('tr');
    for (i = 0; i < r.length; i++) r[i].hidden = false;
    for (i = 0; i < l.length; i++) l[i].hidden = false;
    for (i = l.length - 1; i > 0 && d.scrollHeight > d.clientHeight + 1; i--) l[i].hidden = true;
    this._pages();
  };
  /* « 1 caisses » devient « 1 caisse ». */
  function accord(txt, v) {
    txt = txt.replace('{V}', v);
    return v > 1
      ? txt
      : txt.replace(/^(\d+) (grosses )?(\S+)s(?=[ ,.])( ouvertes| encaissés| perdus| mis)?/, function (_, n, g, mot, p) {
          return (
            n +
            ' ' +
            (g ? 'grosse ' : '') +
            (mot === 'pa' || (mot === 'tir' && 0) ? mot + 's' : mot) +
            (p ? p.replace(/s$/, p === ' mis' ? 's' : '') : '')
          );
        });
  }
})();
