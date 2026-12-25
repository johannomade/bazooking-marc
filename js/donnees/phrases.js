/* =====================================================================
   LES PHRASES DU COMMENTATEUR
   Chaque ligne : [numéro, moment, phrase affichée, version sans prénom].
   {A} = celui qui agit ou à qui ça arrive. {B} = sa victime.
   Le numéro ne change jamais : il servira à nommer les futurs enregistrements
   (par exemple 104.mp3). La version sans prénom est celle à enregistrer.
   Pour ajouter une phrase : une ligne de plus, avec un numéro nouveau.
   ===================================================================== */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  BZ.PHRASES = [
    /* ---- début de partie ---- */
    [101, 'debut', 'Bonjour à tous, on attend encore deux personnes et on se bombarde.', 'Bonjour à tous, on attend encore deux personnes et on se bombarde.'],
    [102, 'debut', 'Cette bataille aurait pu être un e-mail.', 'Cette bataille aurait pu être un e-mail.'],
    [103, 'debut', 'Ordre du jour : tout casser. Questions diverses : aucune.', 'Ordre du jour : tout casser. Questions diverses : aucune.'],
    [104, 'debut', 'Pensez à couper vos micros. Et à sauver vos têtes.', 'Pensez à couper vos micros. Et à sauver vos têtes.'],

    /* ---- élimination ---- */
    [201, 'frag', '{A} a mis {B} à la corbeille. Et a vidé la corbeille.', 'Hop, à la corbeille. Et la corbeille est vidée.'],
    [202, 'frag', '{B} a cessé de fonctionner. Envoyer un rapport ?', 'Ce collègue a cessé de fonctionner. Envoyer un rapport ?'],
    [203, 'frag', '{A} vient de clôturer le dossier {B}.', 'Dossier clôturé.'],
    [204, 'frag', '{B} passe en absence prolongée.', 'Absence prolongée, sans justificatif.'],
    [205, 'frag', '{B}, as-tu essayé de redémarrer ?', 'As-tu essayé de redémarrer ?'],
    [206, 'frag', '{A} désinstalle {B}. Aucun redémarrage nécessaire.', 'Désinstallation réussie. Aucun redémarrage nécessaire.'],
    [207, 'frag', 'Le poste de {B} est à pourvoir. Avec quelques travaux.', 'Un poste est à pourvoir. Avec quelques travaux.'],
    [208, 'frag', '{A} a trouvé le bouton « Supprimer pour tout le monde ».', 'Quelqu’un a trouvé le bouton « Supprimer pour tout le monde ».'],
    [209, 'frag', '{B} a quitté la conversation.', 'Un participant a quitté la conversation.'],
    [210, 'premierFrag', 'Premier départ de la journée : {B}. Il y aura un pot.', 'Premier départ de la journée. Il y aura un pot.'],
    [211, 'premierFrag', '{A} lance la vague de licenciements.', 'La vague de licenciements est lancée.'],
    [212, 'multiFrag', '{A} optimise les effectifs. Plusieurs d’un coup !', 'On optimise les effectifs. Plusieurs d’un coup !'],
    [213, 'multiFrag', '{A} a répondu à tous. Et tous ont explosé.', 'Répondre à tous, et tous ont explosé.'],
    [214, 'multiFrag', 'Suppression groupée signée {A}. Les ressources humaines pleurent.', 'Suppression groupée. Les ressources humaines pleurent.'],

    /* ---- élimination par sa propre faute ---- */
    [301, 'autoFrag', '{A} s’est mis en copie de sa propre explosion.', 'Se mettre en copie de sa propre explosion : fait.'],
    [302, 'autoFrag', '{A} démissionne avec effet immédiat.', 'Démission avec effet immédiat.'],
    [303, 'autoFrag', 'Erreur entre la chaise et le bazooka : {A}.', 'Erreur située entre la chaise et le bazooka.'],
    [304, 'autoFrag', '{A} a confondu « Enregistrer » et « Tout détruire ».', 'Confusion entre « Enregistrer » et « Tout détruire ».'],
    [305, 'autoFrag', '{A} n’avait besoin de personne pour échouer. Bel esprit d’initiative.', 'Échouer sans l’aide de personne : bel esprit d’initiative.'],

    /* ---- tir raté ---- */
    [401, 'rate', '{A} vise comme on remplit une note de frais : au hasard.', 'Visé comme une note de frais : au hasard.'],
    [402, 'rate', 'Le tir de {A} est arrivé dans les courriers indésirables.', 'Ce tir est arrivé dans les courriers indésirables.'],
    [403, 'rate', '{A} attaque le mobilier. Le mobilier porte plainte.', 'Le mobilier est attaqué. Le mobilier porte plainte.'],
    [404, 'rate', 'Tir de {A} : destinataire introuvable.', 'Destinataire introuvable.'],
    [405, 'rate', '{A}, c’était une présentation ou un vrai tir ?', 'C’était une présentation ou un vrai tir ?'],
    [406, 'rate', '{A} a visé « quelque part ». Objectif atteint.', 'Visé « quelque part ». Objectif atteint.'],
    [407, 'rate', 'On note l’intention de {A}. On ne note que ça.', 'On note l’intention. On ne note que ça.'],
    [408, 'rate', 'Le plan de {A} était bon. Sur le papier. Loin d’ici.', 'Le plan était bon. Sur le papier. Loin d’ici.'],
    [409, 'rate', 'Bravo {A}, la moquette n’a rien vu venir.', 'Bravo, la moquette n’a rien vu venir.'],
    [410, 'rate', 'Ce tir de {A} sera évoqué à l’entretien annuel.', 'Ce tir sera évoqué à l’entretien annuel.'],
    [411, 'rate', '{A} a respecté les distances de sécurité avec sa cible.', 'Les distances de sécurité avec la cible sont respectées.'],
    [421, 'rateYo', 'Marc, la cible était de l’autre côté. De la semaine.', 'La cible était de l’autre côté. De la semaine.'],
    [422, 'rateYo', 'Encore une pièce jointe oubliée : la cible.', 'Encore une pièce jointe oubliée : la cible.'],
    [423, 'rateYo', 'Marc a tiré. L’univers a poliment décliné l’invitation.', 'Tir effectué. L’univers a poliment décliné l’invitation.'],
    [424, 'rateYo', 'Superbe tir, Marc. Personne n’a été dérangé.', 'Superbe tir. Personne n’a été dérangé.'],
    [425, 'rateYo', 'Marc, la souris fonctionne. On a vérifié. Désolé.', 'La souris fonctionne. On a vérifié. Désolé.'],
    [426, 'rateYo', 'Marc, on dira que c’était le vent. Le vent, lui, nie tout.', 'On dira que c’était le vent. Le vent, lui, nie tout.'],
    [427, 'rateYo', 'Marc vient de décorer le bureau. Sobre, mais troué.', 'Le bureau est redécoré. Sobre, mais troué.'],

    /* ---- beau coup ---- */
    [501, 'grosDegats', '{A} vient d’envoyer un message de haute importance à {B}.', 'Message envoyé avec une haute importance.'],
    [502, 'grosDegats', '{B} a bien reçu la pièce jointe.', 'La pièce jointe est bien arrivée.'],
    [503, 'grosDegats', 'Retour très constructif de {A} pour {B}.', 'Voilà un retour très constructif.'],
    [504, 'grosDegats', '{B} : 1 notification, très lourde.', 'Une notification, très lourde.'],
    [505, 'grosDegats', '{A} a planifié une réunion dans la figure de {B}.', 'Réunion planifiée, directement dans la figure.'],
    [506, 'grosDegats', 'Synergie parfaite entre {A} et le crâne de {B}.', 'Synergie parfaite entre la roquette et le crâne.'],
    [511, 'groupe', '{A} partage son écran avec tout le monde.', 'L’écran est partagé avec tout le monde.'],
    [512, 'groupe', 'Travail d’équipe : {A} explose tout le service.', 'Travail d’équipe : tout le service explose.'],
    [513, 'groupe', 'Tir groupé de {A}. Enfin une réunion utile.', 'Tir groupé. Enfin une réunion utile.'],

    /* ---- se blesser tout seul ---- */
    [601, 'autoDegats', '{A} teste ses produits sur soi. Quelle éthique.', 'Tester ses produits sur soi : quelle éthique.'],
    [602, 'autoDegats', '{A} a oublié de lire « Attention, ça pique ».', 'La notice disait pourtant : « Attention, ça pique ».'],
    [603, 'autoDegats', 'Tir ami de {A}, sur son meilleur ami : soi-même.', 'Tir ami, sur son meilleur ami : soi-même.'],
    [604, 'autoDegats', '{A} invente l’accident du travail volontaire.', 'L’accident du travail volontaire vient d’être inventé.'],

    /* ---- chutes ---- */
    [701, 'chute', '{A} descend l’organigramme par la face nord.', 'Descente de l’organigramme par la face nord.'],
    [702, 'chute', 'Courbe des ventes : regardez {A}.', 'La courbe des ventes, en image.'],
    [703, 'chute', '{A} teste la gravité. Elle est à jour.', 'La gravité est à jour. C’est vérifié.'],
    [704, 'chute', 'Atterrissage de {A} : fichier corrompu.', 'Atterrissage : fichier corrompu.'],
    [711, 'table', '{A} quitte le bureau. Par le bord.', 'Départ du bureau. Par le bord.'],
    [712, 'table', 'Porte ouverte ou bord de table, {A} a choisi.', 'Entre la porte et le bord de la table, le choix est fait.'],
    [713, 'table', '{A} passe sous la table. Classique du vendredi soir.', 'Passage sous la table. Un classique du vendredi soir.'],
    [714, 'table', '{A} prend un congé vertical.', 'Congé vertical accordé.'],

    /* ---- retour, caisses, soins ---- */
    [801, 'retour', 'Respawn de {A}. Quelques mises à jour plus tard…', 'Respawn terminé. Quelques mises à jour plus tard…'],
    [802, 'retour', '{A} revient de congés. Vengeance dans l’objet du message.', 'Retour de congés. Objet du message : vengeance.'],
    [803, 'retour', 'Restauration de {A} depuis la dernière sauvegarde.', 'Restauration depuis la dernière sauvegarde.'],
    [804, 'retour', '{A} est de retour, avec un cadeau qui explose.', 'De retour, avec un cadeau qui explose.'],
    [811, 'caisse', 'Livraison ! Personne n’a signé le bon de commande.', 'Livraison ! Personne n’a signé le bon de commande.'],
    [812, 'caisse', 'Un colis tombe du ciel. Le service achats nie tout.', 'Un colis tombe du ciel. Le service achats nie tout.'],
    [821, 'ramasse', '{A} détourne du matériel de bureau. En toute transparence.', 'Du matériel de bureau est détourné. En toute transparence.'],
    [822, 'ramasse', '{A} ouvre un colis. Ça ne ressemble pas à des agrafes.', 'Un colis est ouvert. Ça ne ressemble pas à des agrafes.'],
    [831, 'soin', '{A} passe à l’infirmerie : un pansement et une tisane.', 'Passage à l’infirmerie : un pansement et une tisane.'],
    [832, 'soin', 'Correctif appliqué sur {A}. Bogues connus : toujours là.', 'Correctif appliqué. Bogues connus : toujours là.'],

    /* ---- armes ---- */
    [901, 'tampon', 'Demande de {B} : REFUSÉE. Motif : formulaire bleu manquant.', 'Demande refusée. Motif : formulaire bleu manquant.'],
    [902, 'tampon', '{A} applique la procédure. Très fort.', 'La procédure est appliquée. Très fort.'],
    [903, 'tampon', '{B} repart avec une demande refusée et sans dignité.', 'Une demande refusée en plus, une dignité en moins.'],
    [911, 'copier', '{A} déplace {B}. Un simple changement de bureau.', 'Un simple changement de bureau.'],
    [912, 'copier', 'Couper, coller, regretter. Surtout {B}.', 'Couper, coller, regretter.'],
    [921, 'mine', 'Règle numéro un : on ne branche pas une clé trouvée par terre.', 'Règle numéro un : on ne branche pas une clé trouvée par terre.'],
    [922, 'mine', '{A} a cliqué sur « Oui, je fais confiance à cette clé ».', 'Quelqu’un a cliqué sur « Oui, je fais confiance à cette clé ».'],
    [931, 'etudiant', 'L’étudiant avait une question. Elle était explosive.', 'L’étudiant avait une question. Elle était explosive.'],
    [932, 'etudiant', 'Nuage de copies ! Rien n’est agrafé, évidemment.', 'Nuage de copies ! Rien n’est agrafé, évidemment.'],
    [941, 'temps', 'Temps écoulé, {A} ! Le coup part tout seul, comme un lundi.', 'Temps écoulé ! Le coup part tout seul, comme un lundi.'],
    [942, 'temps', '{A} réfléchit encore. Le règlement, lui, a tiré.', 'La réflexion continue. Le règlement, lui, a tiré.'],
    [951, 'perdu', 'Le tir de {A} a quitté l’entreprise.', 'Ce tir a quitté l’entreprise.'],
    [952, 'perdu', '{A} externalise ses projectiles.', 'Les projectiles sont externalisés.'],

    /* ---- le boss ---- */
    [1201, 'bossAlarme', 'Info : la machine à café est en panne. Le réparateur est prévenu depuis mars.', 'Info : la machine à café est en panne. Le réparateur est prévenu depuis mars.'],
    [1202, 'bossAlarme', 'Le sol tremble. La machine à café fait un bruit. Ce n’est pas un bruit de café.', 'Le sol tremble. La machine à café fait un bruit. Ce n’est pas un bruit de café.'],
    [1203, 'bossArrive', 'La machine à café est en panne ! Pour la réparer, une seule solution : tirez dessus.', 'La machine à café est en panne ! Pour la réparer, une seule solution : tirez dessus.'],
    [1204, 'bossArrive', 'Panne de café générale. Procédure officielle : lui taper dessus. Très fort.', 'Panne de café générale. Procédure officielle : lui taper dessus. Très fort.'],
    [1205, 'bossAttaque', 'Elle fuit de partout. Surtout sur vous.', 'Elle fuit de partout. Surtout sur vous.'],
    [1206, 'bossAttaque', 'Un allongé pour tout le monde. Allongé par terre.', 'Un allongé pour tout le monde. Allongé par terre.'],
    [1207, 'bossAttaque', 'Elle n’accepte plus les pièces, mais elle rend le café. Brûlant.', 'Elle n’accepte plus les pièces, mais elle rend le café. Brûlant.'],
    [1208, 'bossTouche', '{A} répare la machine. Sans lire le manuel.', 'La réparation avance. Sans lire le manuel.'],
    [1209, 'bossTouche', '{A} a trouvé le bouton « reset ». C’était toute la machine.', 'Le bouton « reset » est trouvé. C’était toute la machine.'],
    [1210, 'bossTouche', 'Réparation façon {A} : un grand coup dedans.', 'Réparation maison : un grand coup dedans.'],
    [1211, 'bossFrag', '{A} voulait un café. Le café voulait {A}.', 'Le café a gagné.'],
    [1212, 'bossFrag', '{A} : douche brûlante, sans sucre.', 'Ébouillanté, sans sucre.'],
    [1213, 'bossMort', 'Complètement cassée ! Grâce à {A}, on en a enfin une neuve.', 'Complètement cassée ! On en a enfin une neuve.'],
    [1214, 'bossMort', '{A} l’a réparée si fort que la direction en a acheté une autre.', 'Réparée si fort que la direction en a acheté une autre.'],
    [1215, 'bossPart', 'La machine s’enfuit, toujours en panne. Le café, lui, reste.', 'La machine s’enfuit, toujours en panne. Le café, lui, reste.'],
    [1216, 'choix', 'Attention ! Maintenant, {A} dispose {B}. Tenez-vous à carreau.', 'Attention ! Tenez-vous à carreau.'],
    [1221, 'apocalypse', '{A} a ouvert la pièce jointe. On se fait chiffrer !', 'La pièce jointe est ouverte. On se fait chiffrer !'],
    [1222, 'apocalypse', 'Vos fichiers sont chiffrés. Vos collègues aussi. Merci {A}.', 'Vos fichiers sont chiffrés. Vos collègues aussi.'],
    [1223, 'trophee', 'La classe mobile est arrivée. Trente ordinateurs, zéro chargé, tous piégés.', 'La classe mobile est arrivée. Trente ordinateurs, zéro chargé, tous piégés.'],
    [1224, 'trophee', '{A} avait réservé la classe mobile. Personne n’a vérifié les roulettes.', 'La classe mobile était réservée. Personne n’a vérifié les roulettes.'],
    [1225, 'tickets', '{A} ouvre un ticket. Il en ouvre cinq autres.', 'Un ticket ouvert. Il en ouvre cinq autres.'],
    [1226, 'tickets', 'Avalanche de tickets ! Le support est à terre.', 'Avalanche de tickets ! Le support est à terre.'],

    /* ---- mort subite ---- */
    [1001, 'mortSubite', 'Quelqu’un a renversé le café. TOUT le café.', 'Quelqu’un a renversé le café. Tout le café.'],
    [1002, 'mortSubite', 'Mort subite ! La machine à café a craqué.', 'Mort subite ! La machine à café a craqué.'],
    [1003, 'mortSubite', 'Pause-café obligatoire. Très obligatoire.', 'Pause-café obligatoire. Très obligatoire.'],
    [1011, 'montee', 'Le café monte. Comme les objectifs.', 'Le café monte. Comme les objectifs.'],
    [1012, 'montee', 'Le niveau de café est historiquement élevé.', 'Le niveau de café est historiquement élevé.'],
    [1013, 'montee', 'Encore un litre. Personne ne dormira ce trimestre.', 'Encore un litre. Personne ne dormira ce trimestre.'],
    [1021, 'noyade', '{A} ne prendra pas de deuxième tasse.', 'Pas de deuxième tasse pour cette personne.'],
    [1022, 'noyade', '{A} : un sucre, zéro survie.', 'Un sucre, zéro survie.'],
    [1023, 'noyade', '{A} est dissous. Comme la commission des fêtes.', 'Dissolution. Comme la commission des fêtes.'],
    [1031, 'dernier', '{A} porte le projet à bout de bras. Toute l’équipe est partie.', 'Un seul porte le projet. Toute l’équipe est partie.'],
    [1032, 'dernier', 'Plus que {A} dans l’équipe. Réunion très rapide.', 'Plus qu’une personne dans l’équipe. Réunion très rapide.'],

    /* ---- classement et fin ---- */
    [1101, 'leader', '{A} prend la tête. Quelqu’un prévient la direction ?', 'Nouvelle tête au classement. Quelqu’un prévient la direction ?'],
    [1102, 'leader', '{A} devient responsable du chaos par intérim.', 'Nouveau responsable du chaos, par intérim.'],
    [1111, 'victoire', '{A} gagne ! Prime de fin d’année : une agrafeuse.', 'Victoire ! Prime de fin d’année : une agrafeuse.'],
    [1112, 'victoire', '{A} est l’employé du mois. Du champ de ruines, aussi.', 'L’employé du mois. Du champ de ruines, aussi.'],
    [1121, 'defaite', '{A} l’emporte. Marc recevra un compte rendu.', 'C’est perdu. Un compte rendu suivra.'],
    [1122, 'defaite', 'Victoire de {A}. Marc était « en déplacement », on dira.', 'C’est perdu. On dira que c’était un déplacement.'],
    [1131, 'egalite', 'Égalité. On refait une réunion pour décider.', 'Égalité. On refait une réunion pour décider.'],
    [1132, 'egalite', 'Égalité : tout le monde a perdu, équitablement.', 'Égalité : tout le monde a perdu, équitablement.']
  ];

  /* Ce que râle l'étudiant relou en marchant. */
  BZ.RALE = [
    [2004, 'J’avais piscine !'], [2007, 'Mon chien a mangé le PDF !'], [2008, 'C’est pas au programme !'],
    [2009, 'J’ai une question !'], [2010, 'Attendez-moi !'], [2011, 'J’ai pas reçu le mail !']
  ];
  /* Les questions qu'il pose, dans cet ordre, à celui qu'il a trouvé. Après la dernière, il explose. */
  BZ.QUESTIONS = [
    [2001, 'C’est noté ?'], [2002, 'Ça tombe à l’examen ?'], [2005, 'C’est sur les diapos ?'], [2003, 'On finit plus tôt ?'], [2006, 'Vous pouvez répéter ?']
  ];

  /* Les prix de fin de partie. mesure(stats, bonhomme) : le plus haut gagne ;
     min = valeur minimale pour que le prix soit remis. {V} = la valeur. */
  BZ.PRIX = [
    { num: 3001, nom: 'Prix du Mobilier Souffrant', texte: '{V} tirs dans le décor. Le décor s’en souvient.', min: 3, mesure: function (s) { return s.rates; } },
    { num: 3002, nom: 'Trophée de l’Accident du Travail', texte: '{V} points perdus par ses propres moyens.', min: 5, mesure: function (s) { return s.autoDegats; } },
    { num: 3003, nom: 'Médaille du Punching-Ball', texte: '{V} points encaissés, avec le sourire.', min: 60, mesure: function (s) { return s.encaisses; } },
    { num: 3004, nom: 'Prix de la Gravité Appliquée', texte: '{V} grosses chutes. La table est haute, en fait.', min: 1, mesure: function (s) { return s.chutes; } },
    { num: 3005, nom: 'Badge du Colis Détourné', texte: '{V} caisses ouvertes sans bon de commande.', min: 1, mesure: function (s) { return s.caisses; } },
    { num: 3006, nom: 'Coupe du Podomètre', texte: '{V} pas pour aller à l’autre bout de la table.', min: 40, mesure: function (s) { return Math.round(s.marche / 14); } },
    { num: 3007, nom: 'Diplôme du Câblage Sauvage', texte: '{V} lancers de câble. L’informatique est en colère.', min: 2, mesure: function (s) { return s.cable; } },
    { num: 3008, nom: 'Abonnement à la Corbeille', texte: '{V} morts. La corbeille connaît son prénom.', min: 2, mesure: function (s) { return s.morts; } },
    { num: 3009, nom: 'Prix de la Précision Bureaucratique', texte: '{V} % de tirs utiles. C’est presque louche.', min: 40, mesure: function (s) { return s.tirs > 2 ? Math.round(s.touches / s.tirs * 100) : 0; } },
    { num: 3010, nom: 'Agrafe d’Or du Nettoyage', texte: '{V} collègues mis à la corbeille.', min: 2, mesure: function (s) { return s.frags; } },
    { num: 3012, nom: 'Clé de Douze d’Honneur', texte: '{V} points de dégâts à la machine à café.', min: 60, mesure: function (s) { return s.boss || 0; } },
    // toujours remis à quelqu'un : une partie très courte a quand même son prix
    { num: 3011, nom: 'Ruban de la Feuille de Présence', texte: 'une signature en arrivant. C’est tout, mais c’est signé.', min: 0, mesure: function () { return 0; } }
  ];

  /* L'intro : titres successifs. */
  BZ.INTRO = [
    [4001, 'Lundi, 11 h 00.'],
    [4002, 'La réunion de 11 h aurait pu être un e-mail.'],
    [4003, 'Alors, ils ont sorti les bazookas.']
  ];

  /* La grande cinématique d'intro (js/histoire.js) : tous ses textes. */
  BZ.HISTOIRE = {
    immeuble: 'Lundi, 10 h 59. Tout va bien.',
    reunion: 'La réunion de 11 h aurait pu être un e-mail.',
    diapos: [['1', 'Réunion : préparer la réunion'], ['37', 'Moral de l’équipe'], ['74', 'Rappel de la diapo 1'], ['112', 'Moral de l’équipe (suite)']], // numéro, titre
    blabla: 'Bla bla bla…',
    cafe: 'Heureusement, il y a la machine à café.',
    affiche: ['Merci de ne pas', 'taper dessus'],
    yoAvant: 'Enfin, mon café !',
    panne: 'Quelqu’un a piégé la machine à café.',
    yoApres: 'NOOON !',
    pancarte: 'EN PANNE',
    silence: 'Qui l’a cassée ?',
    accuse: ['C’est {B} !', 'Non, c’est {B} !', 'J’ai vu {B} !', 'C’est {B}, évidemment !'],   // {B} = le prénom du voisin
    armes: 'Alors, ils ont sorti les bazookas.',
    bagarre: 'Dans le respect des valeurs de l’entreprise.',
    bonk: 'BONK !',
    bruits: ['PSCHIT !', 'BOUM !', 'PATATRAS !', 'SPLOTCH !', 'KABLOUM !'],
    yoFonce: 'YAHOUUU !',
    fin: 'La réunion de 11 h a très mal tourné.'
  };

  /* Les morts qui ne donnent de frag à personne, écrites sous le nombre de morts à la fin. */
  var RAISONS = { seul: 'tout seul', machine: 'par la machine à café', noye: 'dans le café', ami: 'par son équipe' };
  BZ.mortsSansFrag = function (stats) {
    var s = stats.sansFrag || {};
    return Object.keys(RAISONS).map(function (k) { return s[k] ? '<small class="sans-frag">dont ' + s[k] + ' ' + RAISONS[k] + '</small>' : ''; }).join('');
  };
})();
