/* Les combattants : prénom, surnom, tête, couleur. Le joueur est Yo, ou celui qu'il a choisi.
   Les seize premiers noms sont ceux dictés par Yo ; « reserve » ne sert que dans les parties de plus de 17 joueurs. */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  /* Le personnage par défaut : c'est la seule ligne à changer. */
  BZ.YO = { nom: 'Marc', surnom: 'Pièce-Jointe', tete: '🤓', couleur: '#ff5a4e' };

  BZ.COMBATTANTS = [
    { nom: 'Yo', surnom: 'le Maître du jeu', tete: '😎', couleur: '#19d3ee' },
    { nom: 'Jordane', surnom: 'Répondre-à-Tous', tete: '🤠', couleur: '#ffc233' },
    { nom: 'Jocelyn', surnom: 'Ctrl-Zède', tete: '🦊', couleur: '#ff8a2b' },
    { nom: 'Toto', surnom: 'le Stagiaire', tete: '🐸', couleur: '#6fd04a' },
    { nom: 'Titi', surnom: 'Tableau-Croisé', tete: '👻', couleur: '#e879f9' },
    { nom: 'Juju', surnom: 'Mot-de-Passe', tete: '🤖', couleur: '#9fb4c9' },
    { nom: 'Lucia', surnom: 'Bourrage-Papier', tete: '🐼', couleur: '#f4f1e6' },
    { nom: 'Joe', surnom: 'Point-Hebdo', tete: '🧐', couleur: '#b98b5e' },
    { nom: 'JJ', surnom: 'Mille-Onglets', tete: '🐙', couleur: '#ff7bb0' },
    { nom: 'Paul', surnom: 'Micro-Coupé', tete: '🦄', couleur: '#c9c4ff' },
    { nom: 'Slimane', surnom: 'Pause-Café', tete: '🐯', couleur: '#f2a03d' },
    { nom: 'Simon', surnom: 'Wifi-Instable', tete: '👽', couleur: '#a8e05f' },
    { nom: 'Roderick', surnom: 'Pense-Bête', tete: '🐔', couleur: '#ffe45c' },
    { nom: 'Sébastien', surnom: 'Dernière-Version', tete: '🐵', couleur: '#c47f4a' },
    { nom: 'Majid', surnom: 'Écran-Bleu', tete: '🐨', couleur: '#5b8dff' },
    { nom: 'Solange', surnom: 'Mise-à-Jour', tete: '🦁', couleur: '#e0b02e' },
    { nom: 'Bruno', reserve: true, surnom: 'Vieux-Modem', tete: '🎃', couleur: '#ff6b1a' },
    { nom: 'Aminata', reserve: true, surnom: 'Copie-Cachée', tete: '😈', couleur: '#a66bff' },
    { nom: 'Kévin', reserve: true, surnom: 'Barre-Espace', tete: '🐷', couleur: '#ff9fc2' },
    { nom: 'Mehdi', reserve: true, surnom: 'Clic-Droit', tete: '🤡', couleur: '#ff4f79' },
    { nom: 'Odile', reserve: true, surnom: 'Tout-Majuscules', tete: '🐰', couleur: '#d9e2ec' },
    { nom: 'Patrice', reserve: true, surnom: 'Disque-Plein', tete: '🐻', couleur: '#a9744f' },
    { nom: 'Carmen', reserve: true, surnom: 'Hors-Ligne', tete: '🐱', couleur: '#3fd6a0' },
    { nom: 'Oscar', reserve: true, surnom: 'Objet-Vide', tete: '🐶', couleur: '#8fa3ff' }
  ];

  /* Le personnage du joueur : Yo, sauf s'il en a choisi un autre. Yo devient alors un adversaire possible. */
  var moi = BZ.YO;
  BZ.moi = function () { return moi; };
  BZ.personnages = function () { return [BZ.YO].concat(BZ.COMBATTANTS.filter(function (f) { return f.nom !== BZ.YO.nom; })); };
  BZ.choisirMoi = function (nom) {
    moi = BZ.personnages().filter(function (f) { return f.nom === nom; })[0] || BZ.YO;
  };
  /* Tous les autres, ceux qui peuvent être en face. */
  BZ.autres = function () {
    return BZ.COMBATTANTS.concat(moi === BZ.YO ? [] : [BZ.YO]).filter(function (f) { return f.nom !== moi.nom; });
  };
  /* Le prénom du joueur dans la partie ouverte (une partie reprise garde le sien) ; {moi} dans les textes. */
  BZ.nomMoi = function () {
    return BZ.app && BZ.app.jeu ? BZ.app.jeu.b(0).nom : moi.nom;
  };

  /* Range une liste de fiches : ceux qui n'étaient pas dans la partie d'avant passent devant. */
  BZ.nouveauxDabord = function (fiches, derniers) {
    var vus = derniers || [];
    function vu(f) { return vus.indexOf(f.nom) >= 0; }
    return fiches.filter(function (f) { return !vu(f); }).concat(fiches.filter(vu));
  };

  BZ.EQUIPES = [
    { nom: 'les Cyan', court: 'Cyan', couleur: '#19d3ee' },
    { nom: 'les Rouges', court: 'Rouges', couleur: '#ff4b3e' },
    { nom: 'les Jaunes', court: 'Jaunes', couleur: '#ffcf2e' },
    { nom: 'les Verts', court: 'Verts', couleur: '#5fd13f' }
  ];
})();
