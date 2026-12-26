/* Les combattants : prénom, sous-titre, tête, couleur, choisis par Yo. Le joueur est Yo, ou celui qu'il a choisi.
   Quelques têtes sont dessinées au lieu de l'emoji : voir DESSINEES dans js/affichage/tetes.js. */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  /* Le personnage par défaut : c'est la seule ligne à changer. */
  BZ.YO = { nom: 'Marc', surnom: 'Mémoire vive', tete: '🤓', couleur: '#ff5a4e' };

  BZ.COMBATTANTS = [
    { nom: 'Yo', surnom: 'Champion d’absentéisme', tete: '😎', couleur: '#19d3ee' },
    { nom: 'Jordane', surnom: 'Motivation extrême', tete: '🤠', couleur: '#ffc233' },
    { nom: 'Jocelyn', surnom: 'Champion du libre', tete: '🐧', couleur: '#ff8a2b' },
    { nom: 'Toto', surnom: 'Noob expérimenté', tete: '🐸', couleur: '#6fd04a' },
    { nom: 'Titi', surnom: 'Il est où ?', tete: '👻', couleur: '#e879f9' },
    { nom: 'Juju', surnom: 'La belle chevelure', tete: '🦁', couleur: '#9fb4c9' },
    { nom: 'Lucia', surnom: 'Sticazzi', tete: '👩🏻', couleur: '#f4f1e6' },
    { nom: 'Joe', surnom: 'Have a break', tete: '🧐', couleur: '#b98b5e' },
    { nom: 'JJ', surnom: 'Rebondis', tete: '🤡', couleur: '#ff7bb0' },
    { nom: 'Paul', surnom: 'Petit poney', tete: '🦄', couleur: '#c9c4ff' },
    { nom: 'Slimane', surnom: 'En pause café', tete: '🐯', couleur: '#f2a03d' },
    { nom: 'Simon', surnom: 'Manque une MAJ', tete: '🐻', couleur: '#a8e05f' },
    { nom: 'Roderick', surnom: 'Cuicui', tete: '🐔', couleur: '#ffe45c' },
    { nom: 'Sébastien', surnom: 'Metaaaaaal !', tete: '🧔‍♂️', couleur: '#c47f4a' },
    { nom: 'Majid', surnom: 'Alcool joyeux', tete: '🐨', couleur: '#5b8dff' },
    { nom: 'Solange', surnom: 'Sécurité renforcée', tete: '👮‍♀️', couleur: '#e0b02e' },
    { nom: 'Benoît', surnom: 'Vieux-Modem', tete: '🎃', couleur: '#ff6b1a' },
    { nom: 'Aurélien', surnom: 'En copie cachée', tete: '😈', couleur: '#a66bff' },
    { nom: 'Charly', surnom: 'Macho Man', tete: '👨‍🦲', couleur: '#ff9fc2' },
    { nom: 'Muriel', surnom: 'Big Big Boss', tete: '👱‍♀️', couleur: '#ff4f79' },
    { nom: 'Sarah', surnom: 'Chez moi, ça marche', tete: '🐰', couleur: '#d9e2ec' },
    { nom: 'Laurent', surnom: 'Cassez pas les c***', tete: '🐻‍❄️', couleur: '#a9744f' },
    { nom: 'Sandra', surnom: 'La pacifiste', tete: '🐱', couleur: '#3fd6a0' },
    { nom: 'Émilie', surnom: 'Ne jetez rien !', tete: '👸', couleur: '#8fa3ff' }
  ];

  /* Le personnage du joueur : Yo, sauf s'il en a choisi un autre. Yo devient alors un adversaire possible. */
  var moi = BZ.YO;
  BZ.PERSOS = []; // ceux créés dans l'atelier (js/atelier.js)
  BZ.moi = function () { return moi; };
  BZ.personnages = function () { return [BZ.YO].concat(BZ.COMBATTANTS.filter(function (f) { return f.nom !== BZ.YO.nom; }), BZ.PERSOS); };
  BZ.choisirMoi = function (nom) {
    moi = BZ.personnages().filter(function (f) { return f.nom === nom; })[0] || BZ.YO;
  };
  /* Tous les autres, ceux qui peuvent être en face. */
  BZ.autres = function () {
    return BZ.COMBATTANTS.concat(moi === BZ.YO ? [] : [BZ.YO], BZ.PERSOS).filter(function (f) { return f.nom !== moi.nom; });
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

  /* Prénoms et sous-titres d'avant le 26/12/2026, pour les parties et les choix déjà gardés. */
  BZ.ANCIENS_NOMS = { 'Bruno': 'Benoît', Jordan: 'Jordane', 'Aminata': 'Aurélien', 'Kévin': 'Charly', 'Mehdi': 'Muriel', 'Odile': 'Sarah', 'Patrice': 'Laurent', 'Carmen': 'Sandra', 'Oscar': 'Émilie' };
  BZ.ANCIENS_SURNOMS = ['le Maître du jeu', 'Pièce-Jointe', 'Répondre-à-Tous', 'Ctrl-Zède', 'le Stagiaire', 'Tableau-Croisé', 'Mot-de-Passe', 'Bourrage-Papier', 'Point-Hebdo', 'Mille-Onglets', 'Micro-Coupé', 'Pause-Café', 'Wifi-Instable', 'Pense-Bête', 'Dernière-Version', 'Écran-Bleu', 'Mise-à-Jour', 'Vieux-Modem', 'Copie-Cachée', 'Barre-Espace', 'Clic-Droit', 'Tout-Majuscules', 'Disque-Plein', 'Hors-Ligne', 'Objet-Vide'];

  BZ.EQUIPES = [
    { nom: 'les Cyan', court: 'Cyan', couleur: '#19d3ee' },
    { nom: 'les Rouges', court: 'Rouges', couleur: '#ff4b3e' },
    { nom: 'les Jaunes', court: 'Jaunes', couleur: '#ffcf2e' },
    { nom: 'les Verts', court: 'Verts', couleur: '#5fd13f' }
  ];
})();
