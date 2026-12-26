/* La campagne solo : 15 casse-têtes. Même format que le tuto (js/donnees/campagne.js), avec en plus :
     cables, drones   ce que Yo a dans ce niveau (rien si ce n'est pas écrit)
     mines            [x, y] : une clé USB déjà armée, qui saute dès que quelqu'un s'approche
     tirs, bravo      le plus petit nombre de tirs connu, et la phrase de victoire
   Chaque niveau est fait pour une seule idée : changer une distance ou des points de vie peut en ouvrir une autre.
   Dans le jeu, ces niveaux portent les numéros 101 à 115. Solutions : js/donnees/solutions-puzzles.js, à revérifier avec BZ.verifierCampagne(true). */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});

  function acier(x, y, l, h, texte) {
    return { type: 'acier', x: x, y: y, l: l, h: h, texte: texte };
  }
  function carton(x, y, l, h, texte, couleur) {
    return { type: 'carton', x: x, y: y, l: l, h: h, texte: texte, couleur: couleur || '#d2a56d' };
  }
  function cloison(x, y, l, h) {
    return { type: 'cloison', x: x, y: y, l: l, h: h, couleur: '#ffcf5c' };
  }
  function carte(nom, vue, tables, objets) {
    return {
      nom: 'Solo : ' + nom,
      largeur: 3200, hauteur: 1800, hauteurDecor: 1330, ySol: 1700, yTable: 1180,
      acier: true, vue: vue, tables: tables, table: tables[0], objets: objets
    };
  }
  /* Une pièce fermée : du plancher partout et deux murs, donc aucun vide où pousser quelqu'un. */
  function piece(nom, x0, x1, haut, couleur, objets, vue) {
    return carte(nom, vue || [x0 - 40, haut - 60, x1 + 40, 1330], [{ x: 0, l: 3200, couleur: couleur }],
      [acier(0, 1180, x0, 1180 - haut), acier(x1, 1180, 3200 - x1, 1180 - haut)].concat(objets));
  }
  var BOIS = '#c98548', NOIR = '#6a5a78', VERT = '#5f9c86', ROUGE = '#b8604f', BLEU = '#5f86b8', GRIS = '#8f95a8';

  BZ.PUZZLES = [
    {
      nom: 'Regroupement familial', tirs: 2,
      but: '{A} est en cage, {B} est dehors. Une paire de ciseaux, une seule roquette.',
      indice: 'Une roquette peut en toucher deux, à condition qu’ils soient vraiment côte à côte. La cage, elle, protège son locataire.',
      bravo: 'Le télétravail, c’est fini. Pour tous les deux.',
      yo: [1080, 1100], ennemis: [[1590, 1050, 70], [2050, 1100, 70]],
      armes: { copier: 1, bazooka: 1 },
      carte: piece('Regroupement', 960, 2260, 420, BOIS, [
        acier(1480, 1180, 220, 60), acier(1480, 1120, 70, 110), acier(1630, 1120, 70, 110), acier(1480, 1010, 220, 100, 'CAGE')
      ])
    },
    {
      nom: 'Chute de moral', tirs: 1,
      but: '{A} a le moral au plus haut. Tu n’as que des ciseaux, et pas le moindre vide.',
      indice: 'Tomber fait mal, si on tombe d’assez haut. Choisis bien ta cheminée, et colle-le tout en haut.',
      bravo: 'Son moral est au plus bas. Lui aussi.',
      yo: [1120, 1100], ennemis: [[1590, 1100, 58]],
      armes: { copier: 1 },
      carte: piece('Chute', 960, 2220, 640, VERT, [
        acier(960, 680, 340, 330), acier(1400, 680, 420, 330, 'ARCHIVES'), acier(1920, 680, 300, 330),
        acier(960, 350, 1260, 24), carton(1290, 1180, 120, 130, 'Dossiers')
      ], [920, 280, 2260, 1330])
    },
    {
      nom: 'Invité surprise', tirs: 1,
      but: 'Trois collègues, une paire de ciseaux. Et une clé USB que personne n’ose approcher.',
      indice: 'La clé attend juste que quelqu’un s’approche. {A} et {B} se tiennent à distance. Et si {C} passait dire bonjour ?',
      bravo: 'Il ne fallait vraiment pas brancher ça.',
      yo: [1120, 1100], ennemis: [[1700, 1100, 100], [1880, 1100, 100], [1370, 1100, 100]],
      armes: { copier: 1 }, mines: [[1790, 1120]],
      carte: piece('Invité', 960, 2200, 480, BLEU, [
        acier(1560, 1180, 60, 260), acier(1960, 1180, 60, 260), acier(1560, 920, 460, 60, 'SALLE DE RÉUNION')
      ])
    },
    {
      nom: 'Le jeu de quilles', tirs: 1,
      but: '{B} et {C} sont au fond d’un trou, avec une clé USB piégée entre eux. Tu n’as qu’un tampon.',
      indice: '{A} ferait une très bonne boule. Vise bien haut.',
      bravo: 'Strike !',
      yo: [1130, 1000], ennemis: [[1400, 1000, 100], [1800, 1100, 100], [1990, 1100, 100]],
      armes: { tampon: 1 }, mines: [[1895, 1120]],
      carte: piece('Quilles', 960, 2140, 480, ROUGE, [
        acier(1560, 1180, 60, 170), acier(1620, 1050, 170, 40), acier(2000, 1050, 140, 40)
      ])
    },
    {
      nom: 'Le grand tour', tirs: 1,
      but: 'Un étudiant, trois collègues. Il se colle au premier venu, et tu voudrais que ce soit le dernier.',
      indice: 'Il marche aussi sur les murs et au plafond. Qui a dit qu’il fallait l’envoyer vers eux ?',
      bravo: 'Il a fait le tour du service. Littéralement.',
      yo: [1180, 1100], ennemis: [[1840, 1100, 20], [1910, 1100, 45], [1985, 1100, 90]],
      armes: { etudiant: 1 },
      carte: piece('Grand tour', 1040, 2140, 560, GRIS, [
        acier(1040, 600, 1100, 60, 'PLAFOND'), acier(1400, 1180, 60, 330)
      ])
    },
    {
      nom: 'L’évasion', tirs: 2,
      but: 'Enfermé là-haut avec un mot de passe et un tampon. {A} garde l’étage du dessous.',
      indice: 'Le plancher jaune n’est pas en acier : tire sous tes pieds. Dès que tu tombes, vise ailleurs, sinon tu creuses ton trou. Puis passe derrière {A} avant de tamponner.',
      bravo: 'Mot de passe accepté. Sortie définitive.',
      yo: [1560, 820], ennemis: [[1470, 1100, 300]],
      armes: { clavier: 1, tampon: 1 },
      carte: carte('Évasion', [1120, 520, 2220, 1330], [{ x: 1240, l: 640, couleur: NOIR }], [
        acier(1340, 1180, 40, 520), acier(1380, 960, 120, 36), cloison(1500, 934, 120, 10), acier(1620, 960, 120, 36),
        acier(1700, 960, 40, 300), acier(1340, 700, 400, 40, 'SERVEURS')
      ])
    },
    {
      nom: 'À contre-courant', tirs: 2,
      but: 'Ils sont trois dans un tunnel d’acier. La sortie donne sur le vide, mais elle est de ton côté.',
      indice: 'Les disques traversent l’acier et poussent droit devant. Il faut donc les lancer depuis l’autre bout.',
      bravo: 'Poussés vers la sortie.',
      yo: [1130, 1000], ennemis: [[1640, 1100, 200], [1710, 1100, 200], [1780, 1100, 200]],
      armes: { copier: 1, cdrom: 1 },
      carte: carte('Contre-courant', [960, 480, 2360, 1330], [{ x: 1040, l: 170, couleur: VERT }, { x: 1540, l: 720, couleur: VERT }], [
        acier(1560, 1080, 330, 40, 'TUNNEL'), acier(1850, 1180, 40, 140)
      ])
    },
    {
      nom: 'Ne touche à rien', tirs: 1,
      but: 'Une rangée de caisses piégées relie {A} à {B}. Une seule roquette, et tu es posé dessus.',
      indice: 'Une caisse ramassée coupe la chaîne, et rester à côté fait très mal. Saute par-dessus celles de gauche, éloigne-toi, puis allume la mèche.',
      bravo: 'Tu n’as touché à rien. Enfin, presque.',
      yo: [1468, 900], ennemis: [[1330, 1080, 40], [1990, 960, 50]],
      armes: { bazooka: 1 },
      caisses: [1375, 1437, 1499, 1561, 1623, 1685, 1747, 1809, 1871, 1933, 2047].map(function (x) {
        return [x, 990, 'ram'];
      }),
      carte: piece('Rien', 960, 2200, 420, BOIS, [
        acier(960, 1180, 330, 180), acier(1290, 1030, 80, 30), acier(1290, 1180, 80, 80), acier(1370, 1180, 830, 180),
        acier(1420, 974, 96, 24), acier(1860, 920, 340, 200, 'BUNKER')
      ])
    },
    {
      nom: 'Colis suspect', tirs: 2,
      but: '{A} et {B} sont chacun dans leur coffre. Une clé USB, une paire de ciseaux.',
      indice: 'Le coffre de {B} a une cheminée : la clé y descend toute seule. Il manque juste quelqu’un pour marcher dessus.',
      bravo: 'Colis remis en main propre.',
      yo: [1060, 1000], ennemis: [[2060, 1100, 100], [1680, 1150, 100]],
      armes: { cle: 1, copier: 1 },
      carte: piece('Colis', 960, 2240, 480, BLEU, [
        acier(1240, 1180, 120, 70), acier(1360, 1180, 40, 140),
        acier(1360, 1070, 220, 40), acier(1624, 1070, 256, 40, 'COFFRE'), acier(1840, 1180, 40, 140),
        acier(1980, 1180, 30, 130), acier(2110, 1180, 30, 130), acier(1980, 1050, 160, 200, 'COFFRE')
      ])
    },
    {
      nom: 'Fin du monde', tirs: 2,
      but: 'Une apocalypse qui n’épargne que toi, et tout ce qui est à moins de trois pas de toi.',
      indice: 'Sors {A} de son abri, le plus loin possible. Puis va te mettre à l’écart : à côté de toi, on ne risque rien.',
      bravo: 'Tout est chiffré. Même leur contrat.',
      yo: [1470, 1100], ennemis: [[1240, 1100, 64], [1530, 1100, 60], [1900, 1100, 60], [2140, 1100, 60]],
      armes: { copier: 1, apocalypse: 1 },
      carte: piece('Fin du monde', 960, 2240, 420, GRIS, [
        acier(1140, 1180, 30, 110), acier(1310, 1180, 30, 110), acier(1140, 1070, 200, 260, 'ABRI')
      ])
    },
    {
      nom: 'Tu creuses, ils tombent', tirs: 2,
      but: 'Tout est fermé, et le plancher est en acier. Enfin, presque partout.',
      indice: 'La classe mobile creuse jusqu’en bas. Fais ton propre vide là où c’est du bois, puis pousse-les dedans.',
      bravo: 'Ils sont tombés de haut.',
      yo: [1060, 1100], ennemis: [[1500, 1150, 280], [1570, 1150, 280]],
      armes: { trophee: 1, cdrom: 1 },
      carte: piece('Creuser', 960, 2060, 480, GRIS, [
        acier(960, 1220, 820, 40), acier(1980, 1220, 80, 40),
        acier(1380, 1080, 400, 60, 'OPEN SPACE')
      ])
    },
    {
      nom: 'Siège éjectable', tirs: 2,
      but: 'Au fond d’un trou d’acier, avec une roquette et un tampon. {A} est là-haut, bien à l’abri.',
      indice: 'La roquette n’est pas pour {A}. Elle est pour toi : vise tes pieds.',
      bravo: 'Promotion fulgurante. Un peu douloureuse.',
      yo: [1300, 1100], ennemis: [[1920, 880, 300]],
      armes: { bazooka: 1, tampon: 1 },
      carte: carte('Siège', [1060, 440, 2260, 1330], [{ x: 1140, l: 900, couleur: NOIR }], [
        acier(1140, 1200, 900, 20), acier(1140, 1180, 60, 600), acier(1400, 1180, 640, 260, 'DIRECTION'), acier(1600, 800, 440, 40)
      ])
    },
    {
      nom: 'Le ramoneur', tirs: 2,
      but: 'Trois collègues au fond d’une cheminée bouchée. Une clé USB, un mot de passe.',
      indice: 'Pose la clé sur le bouchon jaune, recule, et retire-lui le sol sous les pieds.',
      bravo: 'Par la cheminée, comme le veut la tradition.',
      yo: [1100, 700], ennemis: [[1555, 1100, 100], [1640, 1100, 100], [1725, 1100, 100]],
      armes: { cle: 1, clavier: 1 },
      carte: piece('Ramoneur', 960, 2140, 560, VERT, [
        acier(960, 1180, 540, 420, 'TOIT'), acier(1780, 1180, 360, 420), acier(1500, 800, 110, 40), acier(1670, 800, 110, 40), cloison(1610, 772, 60, 12)
      ])
    },
    {
      nom: 'Le cheval de Troie', tirs: 2, drones: 1,
      but: 'Leur bunker est fermé de partout. On n’y entre pas, mais on peut en sortir par le haut.',
      indice: 'Entre avec les ciseaux, laisse la batterie à leurs pieds, et repars en drone par la cheminée.',
      bravo: 'Tu es entré, tu es sorti. Pas eux.',
      yo: [1060, 1100], ennemis: [[1500, 1100, 150], [1560, 1100, 150], [1620, 1100, 150]],
      armes: { copier: 1, batterie: 1 },
      carte: piece('Troie', 960, 2100, 0, ROUGE, [
        acier(1260, 1180, 140, 1180, ''), acier(1400, 1000, 330, 60, 'BUNKER'), acier(1830, 1180, 270, 420),
        acier(1610, 940, 120, 330), acier(1400, 340, 700, 340)
      ], [920, 260, 2140, 1330])
    },
    {
      nom: 'Le conseil d’administration', tirs: 3,
      but: 'Dernière réunion. {B} et {C} siègent autour d’une clé USB, {D} attend dans le couloir, et {A} bloque la sortie.',
      indice: 'Sors par le plancher. {A} finira dans le vide. Quant à la réunion, il lui manque un invité, et {A} est trop solide pour ce rôle.',
      bravo: 'La séance est levée. Le bureau est à toi.',
      yo: [1400, 820], ennemis: [[1320, 1100, 300], [1800, 1100, 100], [1980, 1100, 100], [1600, 1100, 100]],
      armes: { clavier: 1, tampon: 1, copier: 1 }, mines: [[1890, 1120]],
      carte: carte('Conseil', [980, 520, 2360, 1330], [{ x: 1100, l: 1100, couleur: NOIR }], [
        acier(1290, 960, 70, 36), cloison(1360, 934, 100, 10), acier(1460, 960, 740, 60, 'CONSEIL D’ADMINISTRATION'),
        acier(1290, 924, 36, 260), acier(1290, 664, 260, 40), acier(1514, 924, 36, 260),
        acier(1514, 1180, 36, 220), acier(1680, 1180, 40, 220), acier(2060, 1180, 140, 220)
      ])
    }
  ];
})();
