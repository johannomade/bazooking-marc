/* =====================================================================
   LES ARMES DE BAZOOKING — c'est ICI que Yo règle tout.
   ---------------------------------------------------------------------
   Changer un chiffre, retirer un bloc { ... } ou en ajouter un d'un type
   existant suffit : le menu, la barre d'armes, l'ordinateur et les
   caisses se mettent à jour tout seuls.

   Réglages communs
     id         nom court unique, sans espace ni accent
     nom        nom affiché
     type       façon de marcher (voir la liste plus bas)
     quantite   nombre par bonhomme ; ILLIMITE = sans limite.
                Pour une arme bonus : nombre gagné dans une caisse
     bonus      true = seulement dans les caisses et au retour en jeu
     apres      bloquée pendant ce nombre de tours de table (facultatif)
     degats     points perdus au maximum (impact direct). Bazooka, patate chaude et étudiant : 90, un tir parfait ne tue qu'avec une chute en plus
     boss       points perdus au maximum par la machine à café, si c'est différent
     souffle    distance où les dégâts tombent à zéro (un bonhomme mesure 52)
     creux      rayon du trou dans le décor
     force      puissance qui envoie valser
     dessin     image utilisée : bazooka, patate, motdepasse, batterie,
                imprimante, tampon, cle, ciseaux, disque, barrette, etudiant
     son        bruit du tir : mêmes noms que dessin
     aide       petite phrase affichée quand l'arme est choisie

   Les types
     roquette     part avec la jauge, explose au premier contact
                    vitesse, gravite, vent (1 = plein effet), charge (s)
     grenade      part avec la jauge, rebondit, explose après « meche » s
                    vitesse, gravite, rebond, meche, charge
                    passe (distance) et garde (s) : qui la reçoit la relance au voisin
     rafale       « nombre » projectiles en « duree » s, on balaie au curseur
                    vitesse, dispersion (degrés), portee
     pose         se pose aux pieds, explose après « meche » secondes
     frappe       « nombre » objets tombent du ciel, « ecart » entre eux
     poussee      coup de tout près : portee, force
     mine         se pose, s'arme à la fin du tour : declenche (distance)
     deplacement  coupe un bonhomme et le colle ailleurs
     ricochet     « nombre » disques en ligne droite, à travers le décor : degats, force
     plantee      « lancers » par tour, se plante dans le décor (marche)
                    vitesse, gravite, charge, longueur, epaisseur
     marcheur     suit le décor (murs et plafonds compris) jusqu'au premier bonhomme,
                    de « allure » à « course » points par pas, se colle à lui, pose ses questions pendant « meche » secondes, explose
     apocalypse   « nombre » codes tombent partout en « duree » s,
                    sauf à moins de « epargne » de celui qui la lance

   Les armes spéciales (special: true) se gagnent en abattant le boss, ou se cochent dans la préparation du match.
     eclats       (roquette) nombre de morceaux, réglés dans « petits »
     traverse     (frappe) ne s'arrête pas : rebondit et creuse jusqu'en bas
     interne      jamais donnée à un joueur (le café du boss, la caisse qui saute)
   ===================================================================== */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};
  var ILLIMITE = -1;

  BZ.ARMES = [

    /* ---------- Armes de départ ---------- */
    {
      id: 'bazooka', phrase: ['a <em>bazooké</em>', 'pour'],
      nom: 'Bazooka', type: 'roquette', quantite: ILLIMITE,
      degats: 90, boss: 150, souffle: 184, creux: 92, force: 10.5,
      vitesse: 20.5, gravite: 0.16, vent: 1, charge: 1.5,
      dessin: 'bazooka', son: 'bazooka',
      aide: 'Maintiens le clic gauche pour viser et charger, relâche pour tirer. Le vent pousse la roquette.'
    },
    {
      id: 'souris', phrase: ['a lancé une <em>patate chaude</em> à', 'prend'],
      nom: 'Patate chaude', type: 'grenade', quantite: ILLIMITE,
      degats: 90, boss: 150, souffle: 192, creux: 96, force: 11,
      vitesse: 27.5, gravite: 0.24, rebond: 0.52, meche: 5, charge: 1.5, // à fond, elle traverse toute la carte
      accroche: 28, // on l'attrape dès qu'elle passe à moins de 28 points du corps
      passe: 380, garde: 0.6, // elle brûle les doigts : gardée 0,6 s, puis relancée au voisin le plus proche (380 points au plus)
      dessin: 'patate', son: 'souris',
      aide: 'Maintiens le clic gauche pour viser et charger. Celui qui la reçoit la refile au voisin. Elle explose après 5 secondes.'
    },
    {
      id: 'clavier', phrase: ['a fait changer son <em>mot de passe</em> à', 'pour', 'dégât'], // le troisième mot remplace « point »
      nom: 'Change ton mot de passe', type: 'rafale', quantite: ILLIMITE,
      degats: 4, nombre: 15, duree: 2, creux: 10, force: 0,
      vitesse: 19, dispersion: 2.4, portee: 1300,
      signes: 'A@z3rTy!7#Kx$9%',
      // une phrase par tir, dans l'ordre, puis on recommence
      reclame: ['Il manque une majuscule !', 'Il faut un chiffre !', 'Il faut un caractère spécial !', 'Il manque un hiéroglyphe !', 'Mot de passe déjà utilisé !',
        'Trop court !', 'Trop long !', 'Trop facile à deviner !', 'Il ressemble trop à l’ancien !', 'Il manque un chiffre premier !', 'Pas ta date de naissance !',
        'Les deux ne correspondent pas !', 'Il faut un emoji !', 'Pas deux lettres pareilles !', 'Déjà pris par un collègue !', 'Il doit rimer !',
        'Ne le note pas sur un post-it !', 'Expiré. On recommence !'],
      dessin: 'motdepasse', main: 'pistolet', son: 'clavier',
      aide: 'Maintiens le clic gauche pour bombarder de caractères spéciaux, puis balaie avec le curseur.'
    },
    {
      id: 'batterie', phrase: ['a refilé une <em>batterie défectueuse</em> à', 'prend'],
      nom: 'Batterie défectueuse', type: 'pose', quantite: 2,
      degats: 210, souffle: 244, creux: 132, force: 13.5, meche: 5, abri: 5,
      dessin: 'batterie', son: 'batterie',
      aide: 'Maintiens le clic gauche pour la poser à tes pieds, puis file : 5 secondes !'
    },
    {
      id: 'imprimantes', phrase: ['a fait pleuvoir des <em>imprimantes</em> sur', 'prend'],
      nom: 'Pluie d’imprimantes', type: 'frappe', quantite: 1, apres: 3,
      degats: 90, souffle: 156, creux: 72, force: 7,
      nombre: 5, ecart: 52, vitesse: 13,
      dessin: 'imprimante', main: 'telecommande', son: 'imprimante', // main = ce que tient le tireur
      aide: 'Vise un endroit et maintiens le clic gauche : le bouton rouge y fait tomber cinq imprimantes.'
    },
    {
      id: 'tampon', phrase: ['a <em>refusé la demande</em> de', 'prend'],
      nom: 'Demande refusée', type: 'poussee', quantite: ILLIMITE,
      degats: 35, force: 11, portee: 110,
      dessin: 'tampon', son: 'tampon',
      aide: 'Approche-toi : la demande de tous ceux qui sont dans le cercle est refusée. Maintiens le clic gauche.'
    },

    /* ---------- Armes bonus ---------- */
    {
      id: 'cle', phrase: ['a piégé avec une <em>clé USB</em>', 'prend'],
      nom: 'Clé USB piégée', type: 'mine', quantite: 1, bonus: true,
      degats: 180, souffle: 216, creux: 108, force: 12, declenche: 52,
      dessin: 'cle', son: 'cle',
      aide: 'Maintiens le clic gauche pour la poser. Elle s’arme à la fin du tour, même pour toi.'
    },
    {
      id: 'copier', phrase: ['a <em>coupé-collé</em>', 'pour'],
      nom: 'Couper-coller', type: 'deplacement', quantite: 1, bonus: true,
      dessin: 'ciseaux', son: 'ciseaux',
      aide: 'Clic gauche sur un bonhomme pour le couper, puis sur un endroit libre pour le coller.'
    },
    {
      id: 'cdrom', phrase: ['a lancé des <em>CD-ROM</em> à', 'prend'],
      nom: 'Attaque CD-ROM', type: 'ricochet', quantite: 1, bonus: true,
      degats: 10, boss: 30, nombre: 3, intervalle: 0.15, force: 14, // traverse le décor : peu de mal, mais il déloge
      vitesse: 12.5, eventail: 1, // degrés d'écart entre deux disques
      dessin: 'disque', son: 'disque',
      aide: 'Vise et maintiens le clic gauche : trois disques en éventail traversent le décor et envoient valser ceux qu’ils croisent.'
    },
    {
      id: 'ram', phrase: ['a planté ses <em>barrettes de RAM</em> sur', 'prend'],
      nom: 'Barrettes de RAM', type: 'plantee', quantite: 1, bonus: true,
      degats: 40, lancers: 2, force: 4,
      vitesse: 18, gravite: 0.12, charge: 1.2, longueur: 40, epaisseur: 9,
      dessin: 'barrette', son: 'barrette',
      aide: 'Deux lancers par tour. Dans le décor, elles deviennent des marches.'
    },
    {
      id: 'etudiant', phrase: ['a envoyé l’<em>étudiant relou</em> chez', 'prend'],
      nom: 'Étudiant relou', type: 'marcheur', quantite: 1, bonus: true,
      degats: 90, boss: 150, souffle: 200, creux: 100, force: 11.5, meche: 5, allure: 1.9, course: 12,
      dessin: 'etudiant', son: 'etudiant',
      aide: 'Vise à gauche ou à droite et maintiens le clic gauche. Il se colle au premier stickman croisé, pose ses questions et explose.'
    },

    /* ---------- Armes spéciales : la récompense du boss (celui qui l'abat en choisit une) ---------- */
    {
      id: 'apocalypse', phrase: ['a déclenché l’<em>apocalypse</em> sur', 'prend'],
      annonce: 'd’une apocalypse',
      nom: 'Apocalypse', type: 'apocalypse', quantite: 1, bonus: true, special: true,
      degats: 60, souffle: 120, creux: 52, force: 7,
      nombre: 60, duree: 10, vitesse: 14, epargne: 170, abri: 5,
      signes: ['0xDEAD', 'chiffré', '404', 'payez !', 'rm -rf', '1010', '.locked', 'NULL'],
      dessin: 'virus', son: 'apocalypse',
      promesse: 'Toute la carte est chiffrée : des codes tombent partout pendant 10 secondes.',
      aide: 'Maintiens le clic gauche : pendant 10 secondes, des codes tombent partout, sauf sur toi.'
    },
    {
      id: 'trophee', phrase: ['a envoyé une <em>classe mobile piégée</em> à', 'prend'],
      annonce: 'de 2 classes mobiles piégées',
      nom: 'Classe mobile piégée', type: 'frappe', quantite: 2, bonus: true, special: true,
      degats: 170, souffle: 215, creux: 88, force: 14,
      nombre: 1, ecart: 60, vitesse: 15, traverse: true, rebond: 6,
      dessin: 'classemobile', son: 'trophee',
      promesse: 'Un chariot d’ordinateurs tombe du ciel, rebondit et explose tout jusqu’en bas.',
      aide: 'Vise un endroit et maintiens le clic gauche : elle y tombe et creuse tout jusqu’en bas.'
    },
    {
      id: 'tickets', phrase: ['a enseveli sous les <em>tickets</em>', 'pour'],
      annonce: 'de 3 avalanches de tickets',
      nom: 'Avalanche de tickets', type: 'roquette', quantite: 3, bonus: true, special: true,
      degats: 180, souffle: 150, creux: 70, force: 8,
      vitesse: 18, gravite: 0.2, vent: 0, charge: 1.5,
      eclats: 5, petits: { degats: 150, souffle: 135, creux: 60, force: 8 },
      dessin: 'ticket', son: 'tickets',
      promesse: 'Un ticket éclate en cinq autres, qui explosent à leur tour un peu partout.',
      aide: 'Maintiens le clic gauche pour viser et charger. Le ticket éclate en cinq autres tickets.'
    },
    {
      id: 'cafe', phrase: ['a servi un <em>café brûlant</em> à', 'prend'],
      nom: 'Café brûlant', type: 'jetcafe', quantite: 0, bonus: true, special: true, interne: true,
      degats: 18, souffle: 60, creux: 0, force: 3, gravite: 0.25,
      dessin: 'ticket', son: 'bazooka', aide: ''
    },
    {
      id: 'caisse', phrase: ['a fait sauter une <em>caisse d’armes</em> près de', 'prend'],
      nom: 'Caisse d’armes', type: 'jetcafe', quantite: 0, bonus: true, special: true, interne: true,
      degats: 50, souffle: 150, creux: 50, force: 6, gravite: 0.25, // elle saute quand une explosion la touche
      dessin: 'ticket', son: 'bazooka', aide: ''
    },
    {
      id: 'acide', phrase: ['a fait gicler de l’<em>acide</em> sur', 'prend'],
      nom: 'Jet d’acide', type: 'jetacide', quantite: 0, bonus: true, special: true, interne: true,
      jets: 9, vitesse: 9, attente: 30, // une caisse de soins touchée par une explosion envoie tous ces jets en éventail
      degats: 20, souffle: 60, creux: 15, force: 2.5, gravite: 0.25, // pour chaque jet
      maximum: 50, // pour un même stickman, tous jets réunis
      dessin: 'ticket', son: 'bazooka', aide: ''
    }
  ];

  /* ---------- L'outil, les caisses et les autres chiffres ---------- */
  BZ.REGLAGES = {
    enPlusPourYo: { etudiant: 2 }, // armes bonus que Yo a dès le début de la partie
    pause: 1,               // secondes de calme après chaque tir, avant le tour suivant
    cable: {
      nom: 'Câble réseau',
      portee: 720,          // longueur maximale du câble
      elan: 0.17,           // force du balancement
      enroule: 3.2          // vitesse pour raccourcir ou allonger
    },
    drone: {
      nom: 'Drone',
      secondes: 5,          // batterie d'un drone
      vitesse: 6.2,         // vitesse maximale
      pousse: 0.42          // force des hélices
    },
    trousse: { nom: 'Trousse de soins', soin: 50 },
    // chance qu'une caisse tombe au début d'un tour
    caisses: { aucune: 0, rares: 0.09, souvent: 0.24, partSoin: 0.35, maximum: 9 },
    saut: {
      haut: 96,             // hauteur maximale (un bonhomme mesure 52)
      vitesse: 5,           // vitesse maximale vers l'avant
      rebord: 22            // il se hisse sur un rebord s'il manque moins que ça
    },
    disparait: 1.2,         // secondes entre la mort et la disparition du corps
    retour: 3,              // tours joués par les autres avant qu'un mort réapparaisse
    abri: 3,                // secondes pour se mettre à l'abri
    vent: 0.032,            // force du vent le plus fort
    chute: { sansMal: 2, parTaille: 5, maximum: 60 }, // en tailles de bonhomme
    // le boss : une machine à café géante
    boss: {
      nom: 'La machine à café',
      debut: 5, fin: 9,     // il vient une fois, entre ces deux tours de table
      foule: { joueurs: 14, debut: 2, fin: 3 }, // à partir de 14 joueurs, la partie finit bien plus tôt : lui aussi vient plus tôt
      pv: 200, pvParJoueur: 40, // sa vie : une base, plus un peu par joueur
      jets: 3, ecart: 60,   // jets de café entre deux tours, et leur imprécision
      envie: 1.5,           // à quel point l'ordinateur préfère le viser
      x: 1465, y: 350       // sa place, entre l'étagère et l'écran
    },
    cafe: { debut: 24, montee: 78 } // niveau sous la table au départ, montée par tour de table
  };

  BZ.ILLIMITE = ILLIMITE;
  BZ.armeParId = function (id) {
    for (var i = 0; i < BZ.ARMES.length; i++) if (BZ.ARMES[i].id === id) return BZ.ARMES[i];
    return null;
  };
})();
