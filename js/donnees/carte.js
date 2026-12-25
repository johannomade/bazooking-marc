/* La carte du jeu, sous forme de simple liste d'objets.
   Un futur générateur de cartes n'aura qu'à fabriquer une fiche comme celle-ci.
   x = bord gauche, y = bas de l'objet (là où il est posé), l = largeur, h = hauteur.
   Les formes de chaque type d'objet sont dans js/regles/formes.js.
   L'ordre compte : le dernier objet est dessiné par-dessus les autres. */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  BZ.CARTE = {
    nom: 'Lundi matin, 11 heures',
    largeur: 3200, hauteur: 1800,
    hauteurDecor: 1330,   // en dessous, il n'y a que du vide
    ySol: 1700,           // le sol du bureau
    yTable: 1180,         // le dessus de la table
    table: { x: 150, l: 2900 },
    objets: [
      { type: 'etagere', x: 610, y: 622, l: 620, h: 28 },
      { type: 'classeur', x: 640, y: 594, l: 50, h: 168, couleur: '#e2574c', texte: 'URGENT 2009' },
      { type: 'classeur', x: 692, y: 594, l: 46, h: 150, couleur: '#3e8ed0', texte: 'À TRIER' },
      { type: 'classeur', x: 740, y: 594, l: 56, h: 176, couleur: '#f0b429', texte: 'NE PAS OUVRIR' },
      { type: 'livre', x: 806, y: 594, l: 128, h: 32, couleur: '#7a5bc7', texte: 'Réussir sa réunion' },
      { type: 'livre', x: 816, y: 562, l: 108, h: 26, couleur: '#2fa57a', texte: 'La rater aussi' },
      { type: 'cactus', x: 1090, y: 594, l: 84, h: 150 },

      { type: 'lampe', x: 2925, y: 1180, l: 116, h: 720, teteX: 2690, teteY: 420 },
      { type: 'imprimante', x: 2520, y: 1180, l: 390, h: 292 },
      { type: 'ecran', x: 1700, y: 1180, l: 620, h: 640, pied: 250 },
      { type: 'pot', x: 2374, y: 1180, l: 112, h: 176 },

      { type: 'dossiers', x: 196, y: 1180, l: 320, couches: [
        { d: 0, l: 330, h: 44, c: '#f3b13c' }, { d: 14, l: 306, h: 38, c: '#e8604c' },
        { d: -8, l: 318, h: 46, c: '#4f9bd9' }, { d: 26, l: 296, h: 36, c: '#69b85a' },
        { d: 6, l: 312, h: 42, c: '#f3b13c' }, { d: -10, l: 290, h: 40, c: '#b678d6' },
        { d: 22, l: 292, h: 44, c: '#e8604c' }, { d: 4, l: 270, h: 36, c: '#4f9bd9' },
        { d: 30, l: 262, h: 42, c: '#f3b13c' }, { d: 12, l: 236, h: 38, c: '#69b85a' }
      ] },
      { type: 'postit', x: 566, y: 1180, l: 118, h: 88, couleur: '#ffe14d' },
      { type: 'postit', x: 582, y: 1092, l: 92, h: 46, couleur: '#ff8fc0' },
      { type: 'clavier', x: 744, y: 1180, l: 480, h: 74, touches: 9 },
      { type: 'tasse', x: 1296, y: 1180, l: 268, h: 330 },
      { type: 'gomme', x: 1612, y: 1180, l: 96, h: 46 },
      { type: 'agrafeuse', x: 2130, y: 1180, l: 206, h: 84 }
    ]
  };
})();
