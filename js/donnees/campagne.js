/* La campagne solo : 15 puzzles, 15 cartes. Un niveau = une fiche.
     nom, but     affichés avant et pendant le niveau
     indice       montré par le bouton « Indice »
     yo           [x, y] : il est posé sur ce qu'il y a dessous
     ennemis      [x, y, points de vie]
     armes        { arme: nombre } ; les câbles et le drone de départ s'y ajoutent partout
     caisses      [x, y, arme] : une caisse d'armes, qui saute quand une explosion la touche
     carte.vue    [gauche, haut, droite, bas] : ce que montre la caméra
   Règles : les autres ne jouent jamais, pas de chrono, pas de vent, et tomber du bureau tue.
   Les solutions sont dans js/donnees/solutions.js. Après un changement ici ou dans armes.js, les vérifier avec BZ.verifierCampagne(). */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});

  function acier(x, y, l, h, texte) {
    return { type: 'acier', x: x, y: y, l: l, h: h, texte: texte };
  }
  function carton(x, y, l, h, texte, couleur) {
    return { type: 'carton', x: x, y: y, l: l, h: h, texte: texte, couleur: couleur || '#d2a56d' };
  }
  function cloison(x, y, l, h, couleur) {
    return { type: 'cloison', x: x, y: y, l: l, h: h, couleur: couleur || '#5b8dff' };
  }
  function planche(x, y, l) {
    return { type: 'etagere', x: x, y: y, l: l, h: 28 };
  }
  function livre(x, y, l, h, couleur, texte) {
    return { type: 'livre', x: x, y: y, l: l, h: h, couleur: couleur, texte: texte };
  }
  function carte(nom, vue, tables, objets) {
    return {
      nom: 'Campagne : ' + nom,
      largeur: 3200, hauteur: 1800, hauteurDecor: 1330, ySol: 1700, yTable: 1180,
      acier: true,
      vue: vue,
      tables: tables,
      table: tables[0],
      objets: objets
    };
  }
  var BOIS = '#c98548', NOIR = '#6a5a78', VERT = '#5f9c86', ROUGE = '#b8604f', BLEU = '#5f86b8', GRIS = '#8f95a8';

  BZ.NIVEAUX = [
    {
      nom: 'Premier jour',
      but: '{A} se croit à l’abri derrière l’armoire. Envoie-lui un bonjour par-dessus.',
      indice: 'Vise très haut : la roquette monte, passe l’armoire, puis retombe derrière.',
      yo: [1130, 1000], ennemis: [[2060, 1000, 60]],
      armes: { bazooka: 2 },
      carte: carte('Premier jour', [860, 300, 2340, 1330], [{ x: 940, l: 1320, couleur: BOIS }], [
        { type: 'pot', x: 975, y: 1180, l: 100, h: 130 },
        acier(1520, 1180, 170, 470, 'ARCHIVES'),
        carton(1690, 1180, 110, 90, 'Fragile'),
        { type: 'gomme', x: 2130, y: 1180, l: 96, h: 46 }
      ])
    },
    {
      nom: 'Congé vertical',
      but: 'Deux collègues, un seul coup de tampon, et un mur dans leur dos.',
      indice: 'Le mur bloque la droite. Passe derrière eux, puis refuse leur demande en visant à gauche, vers le vide.',
      yo: [1390, 1000], ennemis: [[1760, 1000, 100], [1815, 1000, 100]],
      armes: { tampon: 1 },
      carte: carte('Congé vertical', [1080, 420, 2180, 1330], [{ x: 1330, l: 640, couleur: VERT }], [
        acier(1890, 1180, 60, 620)
      ])
    },
    {
      nom: 'Patate en réunion',
      but: 'Ils sont trois dans un bunker en acier. Tu as une seule patate chaude.',
      indice: 'La fente est à droite, tout en haut. Une fois dedans, ils se passeront la patate tout seuls.',
      yo: [1130, 1000], ennemis: [[1800, 1100, 45], [1860, 1100, 45], [1920, 1100, 45]],
      armes: { souris: 1 },
      carte: carte('Patate en réunion', [860, 240, 2420, 1330], [{ x: 950, l: 1350, couleur: ROUGE }], [
        { type: 'clavier', x: 1240, y: 1180, l: 240, h: 60, touches: 5 },
        acier(1700, 1180, 40, 300),
        acier(1700, 900, 210, 36, 'SALLE 3'),
        acier(2060, 1180, 40, 470)
      ])
    },
    {
      nom: 'Réaction en chaîne',
      but: 'Trois collègues dorment au milieu des caisses d’armes. Il te reste deux roquettes.',
      indice: 'Inutile de les viser. L’explosion traverse l’acier : fais tomber la roquette au pied du tunnel, d’un côté ou de l’autre, et regarde.',
      yo: [1080, 1000], ennemis: [[1670, 1150, 60], [1790, 1150, 60], [1910, 1150, 60]],
      armes: { bazooka: 2 },
      caisses: [[1600, 1150, 'cdrom'], [1640, 1150, 'ram'], [1700, 1150, 'cle'], [1760, 1150, 'cdrom'], [1820, 1150, 'cle'], [1880, 1150, 'ram'], [1940, 1150, 'cdrom'], [1990, 1150, 'ram']],
      carte: carte('Réaction en chaîne', [840, 240, 2420, 1330], [{ x: 940, l: 1380, couleur: GRIS }], [
        carton(1230, 1180, 130, 100, 'Stock'),
        carton(1255, 1080, 90, 70, 'Vide', '#e0ba86'),
        acier(1540, 1180, 40, 190),
        acier(1540, 1020, 380, 36, 'RÉSERVE')
      ])
    },
    {
      nom: 'Chacun son tour',
      but: 'L’étudiant relou se colle au premier venu. À toi de choisir qui.',
      indice: 'Occupe-toi d’abord de celui qui barre la route : passe à sa droite et refuse sa demande vers le vide. Ensuite, lâche l’étudiant.',
      yo: [1500, 1000], ennemis: [[1700, 1000, 100], [2150, 1130, 80], [2215, 1130, 55], [2280, 1130, 20]],
      armes: { etudiant: 1, tampon: 1 },
      carte: carte('Chacun son tour', [1180, 330, 2560, 1330], [{ x: 1420, l: 1000, couleur: BLEU }], [
        acier(1950, 1000, 420, 34, 'GUICHET FERMÉ'),
        acier(2330, 1180, 40, 180)
      ])
    },
    {
      nom: 'Alignement des objectifs',
      but: 'Trois étagères, trois collègues, un seul lancer de CD-ROM.',
      indice: 'Les disques vont tout droit et traversent tout. D’en bas, les trois ne sont jamais sur la même ligne. Et d’en haut ?',
      yo: [1560, 1000], ennemis: [[1800, 950, 100], [2000, 950, 100], [2200, 950, 100]],
      armes: { cdrom: 1 },
      carte: carte('Alignement des objectifs', [940, 480, 2540, 1330], [{ x: 1040, l: 640, couleur: VERT }], [
        carton(1190, 1180, 110, 70, 'Archives'),
        carton(1060, 1180, 130, 150, 'Objectifs', '#e0ba86'),
        acier(1770, 1054, 60, 24),
        acier(1970, 1054, 60, 24),
        acier(2170, 1054, 60, 24)
      ])
    },
    {
      nom: 'Mobilité interne',
      but: 'Te voilà enfermé dans le coffre. Eux discutent au bord du bureau.',
      indice: 'Les ciseaux marchent aussi sur toi : coupe-toi, puis colle-toi à côté d’eux.',
      yo: [1300, 880], ennemis: [[2120, 1000, 100], [2190, 1000, 100]],
      armes: { copier: 1, tampon: 1 },
      carte: carte('Mobilité interne', [1020, 480, 2560, 1330], [{ x: 1120, l: 1130, couleur: NOIR }], [
        acier(1200, 960, 200, 30),
        acier(1200, 930, 30, 130),
        acier(1370, 930, 30, 130),
        acier(1200, 800, 200, 30, 'COFFRE'),
        { type: 'imprimante', x: 1480, y: 1180, l: 390, h: 292 },
        acier(1960, 1180, 50, 420)
      ])
    },
    {
      nom: 'La promotion',
      but: '{A} a pris de la hauteur, et l’ascenseur est en panne. Monte lui parler.',
      indice: 'Plante deux barrettes de RAM dans le pilier, l’une au-dessus de l’autre, à hauteur de saut : ce sont des marches.',
      yo: [1200, 1000], ennemis: [[1790, 800, 200]],
      armes: { ram: 2, tampon: 1 },
      carte: carte('La promotion', [960, 440, 2360, 1330], [{ x: 1080, l: 880, couleur: BOIS }], [
        { type: 'gomme', x: 1095, y: 1180, l: 96, h: 46 },
        acier(1650, 1180, 210, 292, 'DIRECTION'),
        { type: 'cactus', x: 1870, y: 1180, l: 84, h: 150 }
      ])
    },
    {
      nom: 'Coupe budgétaire',
      but: 'Leur passerelle ne tient qu’à une planche. Ton mot de passe a quinze caractères.',
      indice: 'Ne vise pas les collègues : balaie la planche d’un bout à l’autre, elle disparaît sous leurs pieds.',
      yo: [1330, 1000], ennemis: [[1822, 760, 100], [1878, 760, 100]],
      armes: { clavier: 1 },
      carte: carte('Coupe budgétaire', [960, 420, 2360, 1330], [{ x: 1060, l: 660, couleur: ROUGE }], [
        { type: 'tasse', x: 1080, y: 1180, l: 110, h: 130 },
        acier(1720, 842, 70, 12),
        acier(1720, 842, 16, 230),
        cloison(1790, 842, 120, 12, '#ffcf5c'),
        acier(1910, 842, 70, 12),
        acier(1964, 842, 16, 230)
      ])
    },
    {
      nom: 'Livraison express',
      but: 'Le toit de la salle serveur est en acier, sauf une dalle. Les imprimantes, elles, tombent du ciel.',
      indice: 'La roquette ouvre la dalle jaune. Les imprimantes passent ensuite par le trou.',
      yo: [1090, 1000], ennemis: [[1790, 1100, 80], [1860, 1100, 80], [1930, 1100, 80]],
      armes: { bazooka: 1, imprimantes: 1 },
      carte: carte('Livraison express', [860, 240, 2420, 1330], [{ x: 950, l: 1360, couleur: GRIS }], [
        { type: 'agrafeuse', x: 1200, y: 1180, l: 206, h: 84 },
        acier(1700, 1180, 30, 300, ''),
        acier(1600, 880, 170, 70, 'SERVEURS'),
        cloison(1770, 880, 180, 70, '#ffcf5c'),
        acier(1950, 880, 170, 70),
        acier(1990, 1180, 30, 300)
      ])
    },
    {
      nom: 'La clé du problème',
      but: 'Tu es au fond du trou, {A} te regarde d’en haut, avec deux cents points de vie.',
      indice: 'Laisse la clé USB au fond, sors avec le drone, passe à sa gauche et fais-le tomber dessus.',
      yo: [1960, 1100], ennemis: [[1830, 780, 200]],
      armes: { cle: 1, tampon: 1 },
      carte: carte('La clé du problème', [1100, 380, 2440, 1330], [{ x: 1220, l: 1040, couleur: BLEU }], [
        { type: 'ecran', x: 1250, y: 1180, l: 300, h: 330, pied: 100 },
        acier(1640, 1180, 240, 340, 'RÉUNION'),
        acier(2040, 1180, 50, 700)
      ])
    },
    {
      nom: 'Drone de livraison',
      but: 'Un puits, trois collègues au fond, une batterie qui chauffe. Cinq secondes de vol en tout.',
      indice: 'Vole au-dessus du puits, relâche le drone et pose la batterie pendant la descente. Garde du courant pour repartir.',
      yo: [1240, 1000], ennemis: [[1780, 1100, 130], [1850, 1100, 130], [1920, 1100, 130]],
      armes: { batterie: 1 },
      carte: carte('Drone de livraison', [900, 240, 2420, 1330], [{ x: 1000, l: 1300, couleur: NOIR }], [
        { type: 'dossiers', x: 1040, y: 1180, l: 150, couches: [
          { d: 0, l: 150, h: 40, c: '#f3b13c' }, { d: 8, l: 140, h: 36, c: '#4f9bd9' }, { d: -4, l: 146, h: 40, c: '#69b85a' }] },
        acier(1690, 1180, 40, 430, ''),
        acier(1970, 1180, 40, 430, '')
      ])
    },
    {
      nom: 'Le grand écart',
      but: 'Le vide au milieu, eux en face, et des câbles réseau pour passer.',
      indice: 'Accroche le câble à la poutre, balance-toi, et lâche quand tu remontes de l’autre côté.',
      yo: [1330, 1000], ennemis: [[2070, 1000, 100], [2125, 1000, 100]],
      armes: { tampon: 1 },
      carte: carte('Le grand écart', [980, 330, 2520, 1330], [{ x: 1080, l: 360, couleur: BOIS }, { x: 1960, l: 460, couleur: BOIS }], [
        { type: 'pot', x: 1110, y: 1180, l: 100, h: 130 },
        acier(1400, 640, 600, 30, 'RÉSEAU'),
        { type: 'tasse', x: 2230, y: 1180, l: 130, h: 150 }
      ])
    },
    {
      nom: 'Nacelle en grève',
      but: 'Trois grévistes dans une nacelle au-dessus du vide. Aucune passerelle.',
      indice: 'Accroche le câble juste au-dessus d’eux et remonte, curseur en haut. Maintiens le clic pour lâcher la batterie, puis remonte encore.',
      yo: [1290, 1000], ennemis: [[1740, 960, 90], [1790, 960, 90], [1840, 960, 90]],
      armes: { batterie: 1 },
      carte: carte('Nacelle en grève', [960, 240, 2620, 1330], [{ x: 1060, l: 360, couleur: VERT }, { x: 2160, l: 360, couleur: VERT }], [
        { type: 'postit', x: 1100, y: 1180, l: 118, h: 88, couleur: '#ff8fc0' },
        acier(1420, 520, 760, 30, 'EN GRÈVE'),
        acier(1680, 1090, 220, 24),
        acier(1680, 1066, 20, 60),
        acier(1880, 1066, 20, 60),
        { type: 'imprimante', x: 2260, y: 1180, l: 230, h: 170 }
      ])
    },
    {
      nom: 'Le bureau du patron',
      but: 'Dernier étage. Une secrétaire sur la réserve, un vigile au bord du vide, et le patron dans sa cage d’acier.',
      indice: 'Une arme pour chacun : la roquette pour la caisse, le tampon pour le vigile (il faut traverser), et les ciseaux pour muter le patron dans le vide.',
      yo: [1130, 1000], ennemis: [[1760, 600, 90], [2010, 1000, 120], [2420, 1100, 300]],
      armes: { bazooka: 1, tampon: 1, copier: 1 },
      caisses: [[1810, 600, 'ram']],
      carte: carte('Le bureau du patron', [820, 280, 2720, 1330], [{ x: 920, l: 400, couleur: NOIR }, { x: 1880, l: 760, couleur: ROUGE }], [
        { type: 'classeur', x: 950, y: 1180, l: 60, h: 190, couleur: '#e2574c', texte: 'SECRET' },
        acier(1330, 700, 520, 30, 'ACCUEIL'),
        acier(1690, 670, 24, 80),
        acier(2330, 1180, 30, 260),
        acier(2500, 1180, 30, 260),
        acier(2300, 920, 260, 40, 'PATRON'),
        { type: 'tasse', x: 2180, y: 1180, l: 90, h: 110 }
      ])
    }
  ];

  /* Dit après chaque niveau réussi, dans l'ordre. */
  /* Le plus petit nombre de tirs connu pour chaque niveau : celui de la solution. Une salve de RAM ou un collage compte pour un. */
  BZ.TIRS = [1, 1, 1, 1, 2, 1, 2, 2, 1, 2, 2, 1, 1, 1, 3];
  /* Étoiles : trois au plus juste, deux jusqu'au triple de tirs, une au-delà. */
  BZ.etoiles = function (n, tirs) {
    return tirs <= BZ.tirsMini(n) ? 3 : tirs <= BZ.tirsMini(n) * 3 ? 2 : 1;
  };
  BZ.BRAVOS = [
    'Ton intégration dans l’équipe se passe très bien.', 'Congés refusés, chute acceptée.', 'La patate a fait le tour du service.',
    'Le stock est à zéro. La réserve aussi.', 'L’étudiant a validé son stage.', 'Les objectifs sont alignés, les collègues aussi.',
    'Mobilité réussie : ils ont quitté le bâtiment.', 'La place est libre. Tu commences lundi.', 'Budget équilibré, collègues beaucoup moins.',
    'Livré, installé, écrasé.', 'Tu as retiré le périphérique en toute sécurité.', 'Votre colis a bien été déposé sur un voisin.',
    'Tarzan fait du réseau.', 'La grève est levée. Très haut.', ''
  ];
  BZ.RATES = { mort: 'Tu es tombé au combat. Le règlement précise que ça ne compte pas comme une pause.' };

  /* La fiche d'un niveau, ou null : 1 à 15 pour le tuto, 101 à 115 pour la campagne solo (js/donnees/puzzles.js). */
  BZ.niveau = function (n) {
    return (typeof n === 'number' && (n > 100 ? BZ.PUZZLES[n - 101] : BZ.NIVEAUX[n - 1])) || null;
  };
  /* Les réglages d'un niveau ne dépendent pas de ceux de Yo : le même coup donne toujours le même résultat. */
  BZ.optionsCampagne = function (n, style) {
    return {
      campagne: n, style: style || 'anime', mode: 'br', rythme: 'epileptique', joueurs: 8, frags: 0,
      vent: false, caisses: 'aucune', boss: false, mortSubite: 'jamais', intro: false
    };
  };
  BZ.creerNiveau = function (n, style) {
    return BZ.Jeu.creer(BZ.optionsCampagne(n, style), n);
  };
  /* Les adversaires du niveau, dans l'ordre ; {A}, {B}, {C} dans les textes sont leurs prénoms, {moi} celui du joueur. */
  var tires = {}; // niveau -> les cinq prénoms tirés au sort ; sans tirage, toujours les mêmes
  function collegue(n, i) {
    return (tires[n] && tires[n][i]) || BZ.autres()[(n * 3 + i + 1) % 16];
  }
  BZ.gensNiveau = function (n) {
    return BZ.niveau(n).ennemis.map(function (_, i) {
      return collegue(n, i);
    });
  };
  /* Tire au sort les adversaires du niveau. Les règles n'en dépendent pas : la solution reste bonne. */
  BZ.tirerGens = function (n, derniers) {
    var l = BZ.autres().filter(function (f) {
      return !f.reserve;
    });
    l = BZ.melanger({ rng: Math.floor(Math.random() * 2e9) }, l);
    tires[n] = BZ.nouveauxDabord(l, derniers).slice(0, 5);
  };
  BZ.texteNiveau = function (n, txt) {
    return txt.replace(/\{moi\}/g, BZ.nomMoi()).replace(/\{([A-E])\}/g, function (_, l) {
      return collegue(n, 'ABCDE'.indexOf(l)).nom;
    });
  };
  BZ.solution = function (n) {
    return (n > 100 ? BZ.SOLUTIONS_PUZZLES[n - 101] : BZ.SOLUTIONS[n - 1]) || [];
  };
  /* Le plus petit nombre de tirs connu. */
  BZ.tirsMini = function (n) {
    return n > 100 ? BZ.PUZZLES[n - 101].tirs : BZ.TIRS[n - 1];
  };
  /* Rejoue la solution d'un niveau : true si elle gagne encore. */
  BZ.verifierNiveau = function (n) {
    var j = BZ.creerNiveau(n),
      s = BZ.solution(n),
      i = 0,
      garde = 0;
    while (!j.etat.fini && garde++ < 9000) {
      while (i < s.length && s[i].p === j.etat.pas) if (!j.ordonner(s[i++])) return false;
      j.pas();
      j.ev.length = 0;
    }
    return !!j.etat.fini && j.etat.fini.gagnant === 0;
  };
  /* Le tuto, ou la campagne solo avec BZ.verifierCampagne(true). */
  BZ.verifierCampagne = function (solo) {
    return (solo ? BZ.PUZZLES : BZ.NIVEAUX).map(function (_, i) {
      return BZ.verifierNiveau(i + (solo ? 101 : 1));
    });
  };
})();
