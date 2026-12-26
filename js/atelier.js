/* L'atelier : créer son mini stickman (tête, nom, sous-titre), sans avoir besoin d'un clavier.
   On y arrive par le « + » de « Choisis ton personnage ». Les personnages créés sont gardés dans le navigateur (js/donnees/sauvegarde.js). */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var LONG = { nom: 12, surnom: 26 },
    MAXIMUM = 12, // personnages créés
    COULEURS = ['#19d3ee', '#ff5a4e', '#ffc233', '#6fd04a', '#e879f9', '#ff8a2b', '#5b8dff', '#f4f1e6', '#a66bff', '#3fd6a0', '#ff7bb0', '#c47f4a'],
    TETES = (
      '🤖 🦊 👽 🐼 🐶 🐷 🐹 🐮 🐺 🐵 🐲 🐙 🦉 🦖 🐧 👻 👸 👮‍♀️ 👨‍🦲 🧔‍♂️ 👩🏻 👱‍♀️ 👴 👵 🥷 🧑‍🚀 🧙‍♂️ 🧛 🧟 🎅 ' +
      '😎 🤓 🤠 🥸 😴 🤯 🥶 🤑 😇 🤪 🙄 😱 🤡 💀 👹 💩 🎃 🌵 🍕 🍔 🥑 🍩 🧀 🥔 ⚽ 💾'
    ).split(' '),
    IDEES = {
      nom: ['Gégé', 'Zaza', 'Momo', 'Kiki', 'Lulu', 'Dédé', 'Chouchou', 'Loulou', 'Nono', 'Bibi', 'Max', 'Fred', 'Mimi', 'Tonton'],
      surnom: [
        'Toujours en télétravail', 'Répond à tous', 'Perdu dans l’open space', 'Roi de la photocopieuse', 'Café sans sucre', 'Bientôt la retraite',
        'Expert en pauses', 'Vu à 11 h', 'Mot de passe oublié', 'Jamais dispo', 'En stage depuis 2009', 'Batterie à 3 %'
      ]
    },
    TOUCHES = '1234567890azertyuiopqsdfghjklmwxcvbnéèàç’-!?.'.split('');

  function $(id) {
    return document.getElementById(id);
  }
  /* Ce qui gênerait dans une page ou dans une phrase du commentateur est retiré. */
  function propre(s, n) {
    return Array.from(String(s || '').replace(/[<>&"{}\\$]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ')).slice(0, n).join('');
  }
  BZ.ficheCreee = function (f) {
    var nom = f && propre(f.nom, LONG.nom).trim();
    if (!nom) return null;
    return {
      nom: nom,
      surnom: propre(f.surnom, LONG.surnom).trim(),
      tete: TETES.indexOf(f.tete) >= 0 ? f.tete : TETES[0],
      couleur: COULEURS.indexOf(f.couleur) >= 0 ? f.couleur : COULEURS[0],
      cree: true
    };
  };

  function Atelier(ecrans) {
    var t = this;
    this.e = ecrans;
    this.maj = true;
    function clic(id, f) {
      $(id).addEventListener('click', function () {
        BZ.Son.demarrer();
        BZ.Son.clic();
        f();
      });
    }
    ['tete', 'nom', 'surnom'].forEach(function (k) {
      clic('a-o-' + k, function () {
        t.onglet(k);
      });
    });
    clic('a-couleur', function () {
      t.f.couleur = COULEURS[(COULEURS.indexOf(t.f.couleur) + 1) % COULEURS.length];
      t.peindre();
    });
    clic('a-hasard', function () {
      t.mettre(t.idee(t.quoi));
    });
    clic('a-vider', function () {
      t.mettre('');
    });
    clic('a-retour', function () {
      t.e.montrer('persos');
    });
    clic('a-valider', function () {
      t.valider();
    });
    clic('a-supprimer', function () {
      t.supprimer();
    });
    $('a-champ').addEventListener('input', function () {
      t.f[t.quoi] = propre(this.value, LONG[t.quoi]);
      if (this.value !== t.f[t.quoi]) this.value = t.f[t.quoi];
      t.peindre();
    });
    TETES.forEach(function (e) {
      var b = document.createElement('button');
      b.className = 'choix-tete';
      b.dataset.tete = e;
      b.innerHTML = BZ.teteHtml(e);
      b.addEventListener('click', function () {
        BZ.Son.clic();
        t.f.tete = e;
        t.peindre();
      });
      $('a-tetes').appendChild(b);
    });
    function touche(txt, nom, f) {
      var b = document.createElement('button');
      b.textContent = txt;
      if (nom) b.className = nom;
      b.addEventListener('click', function () {
        BZ.Son.clic();
        f(b);
      });
      $('a-clavier').appendChild(b);
      return b;
    }
    this.lettres = TOUCHES.map(function (l) {
      return touche(l, '', function (b) {
        t.mettre(t.f[t.quoi] + b.textContent);
      });
    });
    this.bMaj = touche('Maj', 'large', function () {
      t.maj = !t.maj;
      t.touches();
    });
    touche('Espace', 'large', function () {
      t.mettre(t.f[t.quoi] + ' ');
    });
    touche('⌫', '', function () {
      t.mettre(Array.from(t.f[t.quoi]).slice(0, -1).join(''));
    });
  }
  var P = Atelier.prototype;

  /* Une proposition au hasard, jamais un prénom déjà pris. */
  P.idee = function (quoi) {
    var t = this,
      l = IDEES[quoi].filter(function (x) {
        return x !== t.f[quoi] && (quoi !== 'nom' || !t.pris(x));
      });
    return l[Math.floor(Math.random() * l.length)] || '';
  };
  P.pris = function (nom) {
    var ancien = this.ancien;
    return BZ.personnages().some(function (f) {
      return f.nom !== ancien && f.nom.toLowerCase() === nom.toLowerCase();
    });
  };
  /* f = la fiche à modifier, ou rien pour en créer une. */
  P.ouvrir = function (f) {
    this.ancien = f ? f.nom : null;
    this.sur = false;
    this.f = f ? Object.assign({}, f) : { nom: '', surnom: '', tete: TETES[Math.floor(Math.random() * TETES.length)], couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)] };
    if (!f) {
      this.f.nom = this.idee('nom');
      this.f.surnom = this.idee('surnom');
    }
    $('a-titre').textContent = f ? 'Modifie ton stickman' : 'Crée ton stickman';
    $('a-supprimer').hidden = !f;
    $('a-supprimer').textContent = 'Supprimer';
    this.e.montrer('atelier');
    this.onglet('tete');
  };
  P.onglet = function (k) {
    this.quoi = k;
    ['tete', 'nom', 'surnom'].forEach(function (q) {
      $('a-o-' + q).classList.toggle('mis', q === k);
    });
    $('a-tetes').hidden = k !== 'tete';
    $('a-texte').hidden = k === 'tete';
    if (k === 'tete') {
      this.peindre();
      return;
    }
    var t = this,
      d = $('a-idees');
    $('a-champ').maxLength = LONG[k];
    $('a-champ').setAttribute('aria-label', k === 'nom' ? 'Nom' : 'Sous-titre');
    d.innerHTML = '';
    IDEES[k].forEach(function (x) {
      if (k === 'nom' && t.pris(x)) return;
      var b = document.createElement('button');
      b.textContent = x;
      b.addEventListener('click', function () {
        BZ.Son.clic();
        t.mettre(x);
      });
      d.appendChild(b);
    });
    this.mettre(this.f[k]);
  };
  P.mettre = function (txt) {
    var s = propre(txt, LONG[this.quoi]);
    this.f[this.quoi] = s;
    $('a-champ').value = s;
    this.maj = !s || (this.quoi === 'nom' && /[ -]$/.test(s)); // majuscule au début, et à chaque prénom composé
    this.peindre();
  };
  P.touches = function () {
    var maj = this.maj;
    this.lettres.forEach(function (b) {
      b.textContent = maj ? b.textContent.toUpperCase() : b.textContent.toLowerCase();
    });
    this.bMaj.classList.toggle('mis', maj);
  };
  P.peindre = function () {
    var f = this.f,
      nom = f.nom.trim(),
      mot = !nom ? 'Il lui faut un nom.' : this.pris(nom) ? nom + ' existe déjà : change une lettre.' : '';
    BZ.portrait($('a-image'), f, this.e.o.style, 3);
    $('a-nom').textContent = nom || '…';
    $('a-surnom').textContent = f.surnom;
    $('a-note').textContent = mot;
    $('a-valider').disabled = !!mot;
    $('a-couleur').querySelector('i').style.background = f.couleur;
    [].forEach.call($('a-tetes').children, function (b) {
      b.classList.toggle('mis', b.dataset.tete === f.tete);
    });
    this.touches();
  };
  P.valider = function () {
    var f = BZ.ficheCreee(this.f),
      ancien = this.ancien,
      l = BZ.PERSOS;
    if (!f || this.pris(f.nom)) return;
    BZ.PERSOS = ancien
      ? l.map(function (q) {
          return q.nom === ancien ? f : q;
        })
      : l.concat(f);
    BZ.Sauvegarde.garderPersos(BZ.PERSOS);
    BZ.choisirMoi(f.nom);
    BZ.Sauvegarde.garderMoi(f.nom);
    this.e.montrer(this.e.avant || 'titre');
  };
  /* Deux clics : le premier demande confirmation. */
  P.supprimer = function () {
    var ancien = this.ancien;
    if (!this.sur) {
      this.sur = true;
      $('a-supprimer').textContent = 'Vraiment supprimer ?';
      return;
    }
    var moi = BZ.moi().nom;
    BZ.PERSOS = BZ.PERSOS.filter(function (q) {
      return q.nom !== ancien;
    });
    BZ.Sauvegarde.garderPersos(BZ.PERSOS);
    BZ.choisirMoi(moi); // s'il était choisi, Yo reprend sa place
    BZ.Sauvegarde.garderMoi(BZ.moi().nom);
    this.e.montrer('persos');
  };
  Atelier.MAXIMUM = MAXIMUM;
  BZ.Atelier = Atelier;
})();
