/* Les combattants : prénom, surnom, tête, couleur. Le premier est toujours Yo.
   Les seize premiers noms sont ceux dictés par Yo ; « reserve » ne sert que dans les parties de plus de 17 joueurs. */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  BZ.YO = { nom: 'Marc', surnom: 'Pièce-Jointe', tete: '🤓', couleur: '#ff5a4e' };

  BZ.COMBATTANTS = [
    { nom: 'Yo', surnom: 'le Maître du jeu', tete: '😎', couleur: '#19d3ee' },
    { nom: 'Jordan', surnom: 'Répondre-à-Tous', tete: '🤠', couleur: '#ffc233' },
    { nom: 'Jocelyn', surnom: 'Ctrl-Zède', tete: '🦊', couleur: '#ff8a2b' },
    { nom: 'Toto', surnom: 'le Stagiaire', tete: '🐸', couleur: '#6fd04a' },
    { nom: 'Titi', surnom: 'Tableau-Croisé', tete: '🦄', couleur: '#e879f9' },
    { nom: 'Juju', surnom: 'Mot-de-Passe', tete: '🤖', couleur: '#9fb4c9' },
    { nom: 'Lucia', surnom: 'Bourrage-Papier', tete: '🐼', couleur: '#f4f1e6' },
    { nom: 'Joe', surnom: 'Point-Hebdo', tete: '🧐', couleur: '#b98b5e' },
    { nom: 'JJ', surnom: 'Mille-Onglets', tete: '🐙', couleur: '#ff7bb0' },
    { nom: 'Paul', surnom: 'Micro-Coupé', tete: '👻', couleur: '#c9c4ff' },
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

  BZ.EQUIPES = [
    { nom: 'les Cyan', court: 'Cyan', couleur: '#19d3ee' },
    { nom: 'les Rouges', court: 'Rouges', couleur: '#ff4b3e' },
    { nom: 'les Jaunes', court: 'Jaunes', couleur: '#ffcf2e' },
    { nom: 'les Verts', court: 'Verts', couleur: '#5fd13f' }
  ];
})();
