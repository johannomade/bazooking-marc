/* =====================================================================
   LE MODE NARRATIF : tous ses textes et ses réglages sont ici.
   Le rythme se choisit au menu, et se change en cours de partie avec le bouton livre / éclair.
   ===================================================================== */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  BZ.NARRATIF = {
    plus: 2,           // secondes ajoutées à tout ce qui s'affiche un court instant : bulles, textes, annonces, fin de partie
    pause: 5,          // secondes de pause après chaque tir, pour lire le commentaire
    annonce: 3.6,      // secondes d'annonce avant chaque tour de l'ordinateur
    visee: 0.8,        // secondes que l'ordinateur met à tourner son arme vers sa cible
    ralenti: 0.1,      // vitesse à l'impact, dans les replays seulement (1 = normale ; 0.1 = dix fois plus lent)
    loupe: 1.4,        // la caméra se rapproche pendant ce ralenti
    replay: 90,        // un seul tir qui fait au moins ces dégâts se revoit
    commentaires: 10   // lignes gardées dans le volet
  };
  BZ.narratif = function (e) { return !!e && e.options.rythme === 'narratif'; };

  /* Un titre par tour de table. */
  BZ.CHAPITRES = [
    'Le café est encore chaud', 'La réunion s’envenime', 'On a perdu le compte rendu', 'Les stagiaires ont fui', 'La moquette a tout vu',
    'Personne ne prend de notes', 'Le chauffage est resté allumé', 'La pause est supprimée', 'L’assurance ne répond plus', 'Un audit est prévu',
    'Les plantes vertes sont témoins', 'Le photocopieur a craqué', 'On cherche un responsable', 'Il reste un croissant', 'Le dernier dossier',
    'Heures supplémentaires', 'Le gardien fait semblant de dormir', 'La lumière s’est éteinte toute seule', 'Demain, télétravail', 'Personne ne veut fermer'
  ];

  /* Commentaires de secours, pour que chaque tir ait le sien. Même forme que phrases.js. */
  if (BZ.PHRASES) [
    [1801, 'touche', '{B} a bien senti passer le dossier de {A}.'], [1802, 'touche', '{A} laisse un mot sur le bureau de {B}. Un mot lourd.'],
    [1803, 'touche', 'Point d’étape de {A} : {B} n’est pas d’accord.'], [1804, 'touche', '{B} prend note. Avec le front.'],
    [1805, 'touche', '{A} relance {B}. Relance reçue.'], [1806, 'touche', 'Petite remarque de {A} à {B}. Elle fait un peu mal.'],
    [1807, 'touche', '{B} demande si c’était vraiment urgent.'], [1808, 'touche', '{A} avance sur le dossier {B}. Dossier froissé.'],
    [1811, 'piege', '{A} oublie une clé USB par terre. Quel étourdissement suspect.'], [1812, 'piege', 'Une clé USB sans nom traîne. Merci {A}.'],
    [1821, 'range', '{A} travaille en silence. C’est louche.'], [1822, 'range', '{A} change la disposition du bureau. Sans prévenir.'], [1823, 'range', 'Le bureau a changé de forme. {A} siffle en regardant ailleurs.'],
    [1831, 'surnom', 'Promotion : {A} devient « {B} ».'], [1832, 'surnom', 'Nouvelle carte de visite pour {A} : « {B} ».'], [1833, 'surnom', 'Tout l’étage appelle désormais {A} « {B} ».']
  ].forEach(function (p) { BZ.PHRASES.push([p[0], p[1], p[2], p[2]]); });

  /* Une phrase de quelques mots pour celui qui tire et pour celui qui est touché. */
  BZ.PUNCHLINES = {
    tir: ['Ça va faire mal.', 'Tu vas morfler.', 'Cadeau !', 'Attrape !', 'Souriez !', 'Regarde et apprends.', 'C’est pour toi, ça.', 'Oups, ça glisse !', 'Allez, au suivant !', 'Je ferme un œil…', 'Trois, deux, un…', 'Bisous !', 'Tu l’as cherché.', 'Même pas besoin de viser.', 'Baisse la tête. Ou pas.'],
    touche: ['Non, pas moi !', 'Pourquoi lui ? Toujours lui !', 'Aïe. Aïe. Aïe.', 'Mais j’ai rien fait !', 'T’es sérieux ?', 'Mon plus beau profil !', 'Même pas mal. Si, un peu.', 'Je l’avais pas vu venir.', 'Tu vas le regretter.', 'Ouille, mon dos !', 'C’est noté. En rouge.', 'Encore ?!', 'Eh oh, ça va pas ?'],
    mort: ['Dites à maman…', 'Je l’ai mal vécu.', 'Bon, bah… salut.', 'J’étais jeune !', 'Pas la tête !', 'Je reviens. Méfie-toi.', 'Ça, c’est petit.', 'Je vois une lumière !', 'Et voilà. Super.'],
    auto: ['C’était fait exprès.', 'Personne n’a vu ?', 'J’ai glissé.', 'Mauvais bouton.', 'Je suis mon pire ennemi.', 'Bien joué, moi.']
  };
  /* Les bulles de ceux qui regardent : seulement des emojis, un au hasard selon la situation. */
  BZ.EMOTIONS = {
    colere: ['😡', '🤬', '😤'], peur: ['😨', '😰', '😱'], moque: ['😂', '🤣', '😏', '😜'], joie: ['👏', '🥳', '😈'], choc: ['😱', '😮', '🫣'], ennui: ['🥱', '😴', '🙄']
  };

  /* Surnoms gagnés en jouant : le premier qui remplit la condition le prend. Un seul par tour. */
  function avec(arme, n) { return function (b) { return ((b.exploits || {})[arme] || 0) >= n; }; }
  BZ.SURNOMS = [
    { cle: 'souris', nom: 'Roi de la patate chaude', si: avec('souris', 2) },
    { cle: 'bazooka', nom: 'Bazooka Facile', si: avec('bazooka', 3) },
    { cle: 'clavier', nom: 'Mot de passe oublié', si: avec('clavier', 2) },
    { cle: 'batterie', nom: 'Court-Circuit', si: avec('batterie', 2) },
    { cle: 'imprimantes', nom: 'Bourrage Papier', si: avec('imprimantes', 1) },
    { cle: 'tampon', nom: 'Dossier Refusé', si: avec('tampon', 2) },
    { cle: 'cdrom', nom: 'Disque Rayé', si: avec('cdrom', 1) },
    { cle: 'etudiant', nom: 'Maître de stage', si: avec('etudiant', 1) },
    { cle: 'cle', nom: 'Clé sous la porte', si: avec('cle', 1) },
    { cle: 'apocalypse', nom: 'Pièce Jointe Suspecte', si: avec('apocalypse', 1) },
    { cle: 'trophee', nom: 'Référent Numérique', si: avec('trophee', 1) },
    { cle: 'tickets', nom: 'Support Niveau 3', si: avec('tickets', 1) },
    { cle: 'frags', nom: 'Terreur de l’open space', si: function (b) { return b.stats.frags >= 4; } },
    { cle: 'morts', nom: 'Aller-Retour Corbeille', si: function (b) { return b.stats.morts >= 3; } },
    { cle: 'auto', nom: 'Danger pour soi-même', si: function (b) { return b.stats.autoDegats >= 150; } },
    { cle: 'rates', nom: 'Ennemi du mobilier', si: function (b) { return b.stats.rates >= 4; } },
    { cle: 'encaisse', nom: 'Punching-Ball', si: function (b) { return b.stats.encaisses >= 350; } },
    { cle: 'caisses', nom: 'Colis Détourné', si: function (b) { return b.stats.caisses >= 3; } }
  ];

  /* La une du journal, à la fin. L'arme qui a fait le plus d'éliminations donne le titre. */
  BZ.UNES = {
    cafe: ['Carnage à la machine à café', 'Le café coule, l’étage aussi'],
    bazooka: ['Bazooka en réunion : la direction parle d’un malentendu', 'Pluie de roquettes sur l’open space'],
    souris: ['Patate chaude : personne ne voulait du dossier', 'La patate était chaude, l’étage est froid'],
    clavier: ['Mot de passe refusé : le service informatique riposte'],
    batterie: ['Batterie défectueuse : le rappel arrive trop tard'],
    imprimantes: ['Il pleut des imprimantes : le ciel est en panne d’encre'],
    tampon: ['Refusé ! Une demande de moins, l’administration tremble'],
    cle: ['Clé USB trouvée par terre : il ne fallait pas la brancher'],
    cdrom: ['Le CD-ROM revient, et il est en colère'],
    ram: ['Fuite de mémoire : des barrettes plein les murs'],
    etudiant: ['Un étudiant pose une question, l’étage s’effondre'],
    apocalypse: ['Tout l’étage est chiffré : la rançon est demandée en croissants'],
    trophee: ['La classe mobile traverse trois étages'],
    tickets: ['Avalanche de tickets : le support ne répond plus'],
    rien: ['Rien ne s’est passé, affirme la direction', 'Bagarre au bureau : le mobilier porte plainte']
  };
  BZ.une = function (j) {
    var e = j.etat, t = e.victimes || {}, l = Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }), k = l.length && BZ.UNES[l[0]] ? l[0] : 'rien', u = BZ.UNES[k];
    var tirs = 0, morts = 0; e.bonshommes.forEach(function (b) { tirs += b.stats.tirs; morts += b.stats.morts; });
    return { titre: u[(e.graine >>> 0) % u.length], sous: e.table + (e.table > 1 ? ' chapitres, ' : ' chapitre, ') + tirs + (tirs > 1 ? ' tirs, ' : ' tir, ') + morts + (morts > 1 ? ' postes à pourvoir.' : ' poste à pourvoir.') };
  };
})();
