/* Les cinématiques de la campagne solo, une par casse-tête. Même format que js/scenes.js, qui les joue. */
(function () {
  'use strict';
  var BZ = window.BZ,
    D = BZ.Scene.decors,
    fenetre = D.fenetre,
    plante = D.plante,
    panneau = D.panneau,
    casier = D.casier,
    vol = D.vol;

  /* Une paroi d'acier. */
  function mur(k, x, y, l, h) {
    k.c.rect(x, y, l, h, { f: '#8d9ab5', e: 7, h: 16 });
    for (var i = 0; i < 4; i++) k.c.cercle(x + (i % 2 ? l - 14 : 14), y + (i > 1 ? h - 14 : 14), 5, { f: '#5d6884', e: 2 });
  }

  BZ.SCENES_PUZZLES = [
    /* 1. La cage, et ceux qu'on voudrait rapprocher. */
    {
      d: 5.8, mur: '#8fb7a4', sol: '#4f6358',
      textes: [[0, 2.6, '{A} travaille en cage, {B} travaille dehors.'], [2.8, 5.7, '{moi} trouve qu’ils devraient se voir plus souvent.']],
      actes: function (a) {
        a.humeur(0, [2], 'moque', 2.6);
        a.humeur(0, [1], 'ennui', 3);
        a.son(1, { t: 'introCrie', h: 1.2 });
        a.son(3, { t: 'introArme' });
        a.humeur(3.2, [1, 2], 'panique', 4);
        [3.4, 3.8, 4.2, 4.6].forEach(function (s) {
          a.son(s, { t: 'introPouet', h: 1.6 });
        });
      },
      dessin: function (k) {
        fenetre(k, 180, 180, 260, 240);
        k.un(1, 860, 770, 4.6, 1);
        for (var i = 0; i < 6; i++) k.c.trait([700 + i * 64, 420, 700 + i * 64, 780], { s: '#5d6884', e: 12 });
        mur(k, 670, 380, 380, 48);
        k.un(2, 1330, 780, 4.6, -1);
        k.un(0, 300 + 120 * k.l(k.r(2.4, 3.2)), 780, 4.7, 1);
        if (k.u > 2.9) k.obj('ciseaux', 560, 500, Math.sin(k.u * 14) * 0.25, 8);
        k.bulle(1240, 380, 'Alors, on ne sort plus ?', 40, 0.6, 2.6);
        k.bulle(420, 330, 'Je peux arranger ça.', 42, 3.2, 5.8);
      }
    },
    /* 2. Le moral en courbe. */
    {
      d: 5.6, mur: '#a9c6df', sol: '#56657e',
      textes: [[0, 2.7, 'Le moral de {A} n’a jamais été aussi haut.'], [2.9, 5.5, 'Les experts prévoient une légère correction.']],
      actes: function (a) {
        a.son(0.4, { t: 'introSifflet', haut: true });
        a.humeur(0, [1], 'salue', 2.8);
        a.son(3, { t: 'introSifflet', haut: false });
        a.humeur(2.9, [1], 'panique', 3);
        a.boum(4.3, 1150, 760, 130, 'SPLATCH !');
        a.secousse(4.3, 1);
        a.son(4.6, { t: 'introTrombone' });
      },
      dessin: function (k) {
        var c = k.c, v = k.r(0.2, 2.2), w = k.r(3, 4.3);
        c.rect(300, 170, 1000, 500, { f: '#fffdf4', e: 7, h: 0 });
        c.texte('MORAL', 420, 230, 44, { f: '#2342b0' });
        c.trait([360, 620, 360 + 700 * v, 620 - 330 * v], { s: '#2f9e62', e: 13 });
        if (w > 0) c.trait([1060, 290, 1060 + 90 * w, 290 + 470 * w * w], { s: '#d8221a', e: 13 });
        if (k.u < 4.3) k.un(1, 360 + 700 * v + 90 * w, 610 - 330 * v + 470 * w * w, 3.2, 1);
        k.un(0, 170, 780, 4.6, 1);
        k.bulle(760, 250, 'Je suis au top !', 42, 1.5, 2.9);
        k.bulle(330, 420, 'Le top, c’est loin du sol.', 38, 2.9, 5.4);
      }
    },
    /* 3. La clé USB trouvée sur le parking. */
    {
      d: 5.8, mur: '#93a6d8', sol: '#454f78',
      textes: [[0, 2.6, 'Une clé USB inconnue traîne en salle de réunion.'], [2.8, 5.7, 'La formation sécurité a porté ses fruits. Presque.']],
      actes: function (a) {
        [0.5, 1.3, 2.1, 2.9, 3.7].forEach(function (s) {
          a.son(s, { t: 'introCoucou' });
        });
        a.humeur(0, [1, 2], 'panique', 3);
        a.humeur(3, [3], 'salue', 3);
        a.son(3, { t: 'introCrie', h: 1.5 });
        a.son(4.8, { t: 'introPouet', h: 0.7 });
      },
      dessin: function (k) {
        panneau(k, 800, 220, 'NE RIEN BRANCHER', 46, 0.02);
        k.c.rect(620, 620, 360, 170, { f: '#c98548', e: 7, h: 22 });
        k.obj('cle', 800, 585, 0, 8);
        if (k.u % 0.8 < 0.3) k.c.cercle(800, 510, 13, { f: '#ff3b2f', e: 4 });
        k.un(1, 340, 780, 4.6, 1);
        k.un(2, 1270, 780, 4.6, -1);
        if (k.u > 2.8) k.un(3, 1720 - 220 * k.l(k.r(2.8, 3.8)), 780, 4.8, -1);
        k.bulle(340, 400, 'N’approche pas.', 42, 0.5, 2.5);
        k.bulle(1230, 380, 'Personne ne bouge.', 42, 1, 2.7);
        k.bulle(1300, 360, 'Oh, une clé ! Elle est à qui ?', 40, 3.6, 5.8);
      }
    },
    /* 4. Bowling d'entreprise. */
    {
      d: 5.6, mur: '#d6a273', sol: '#6b4b3a',
      textes: [[0, 2.5, 'Sortie de cohésion : bowling.'], [2.7, 5.5, 'Le comité a oublié les boules.']],
      actes: function (a) {
        a.humeur(0, [2, 3], 'moque', 2.8);
        a.son(0.5, { t: 'introPouet', h: 1.3 });
        a.humeur(2.6, [1], 'panique', 3);
        a.son(3.2, { t: 'introRessort' });
        a.son(3.3, { t: 'introSifflet', haut: false });
        a.boum(4.2, 1250, 600, 210, 'STRIKE !');
        a.secousse(4.2, 1);
      },
      dessin: function (k) {
        var t = k.u - 4.2, v = k.r(3.2, 4.2), ctx = k.ctx, x = 520 + 730 * v, y = 700 - Math.sin(v * Math.PI) * 330;
        panneau(k, 800, 200, 'BOWLING DU SERVICE', 44, -0.02);
        k.un(0, 250, 780, 4.7, 1);
        if (k.u < 3.2) k.un(1, 520, 780, 4.4, -1);
        else if (t < 0) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(v * 14);
          k.un(1, 0, 110, 4.4, 1);
          ctx.restore();
        }
        if (t < 0) {
          k.un(2, 1190, 780, 4.4, -1);
          k.un(3, 1370, 780, 4.4, -1);
        } else [1, 2, 3].forEach(function (i) {
          vol(k, i, 1130 + i * 60, 640, (i - 2) * 480, -1000 - i * 80, t, i * 5 - 9, 4.4);
        });
        k.bulle(700, 380, 'Et les boules, elles sont où ?', 40, 0.6, 2.6);
        k.bulle(330, 400, 'Tu es plutôt rond, toi.', 42, 2.3, 3.8);
      }
    },
    /* 5. L'étudiant prend le plafond. */
    {
      d: 5.8, mur: '#b3a7cf', sol: '#544b72',
      textes: [[0, 2.6, 'L’étudiant relou cherche le bureau de {C}.'], [2.8, 5.7, 'Il a demandé son chemin. À tout le monde.']],
      actes: function (a) {
        a.humeur(0, [1, 2, 3], 'ennui', 3);
        [0.6, 1.5, 2.4, 3.2, 4, 4.7].forEach(function (s, i) {
          a.son(s, { t: 'introCrie', h: 1.3 + i * 0.08 });
        });
        a.humeur(3.4, [3], 'panique', 3);
        a.son(4.9, { t: 'introBonk' });
      },
      dessin: function (k) {
        var v = k.r(0.2, 4.9), p, a;
        mur(k, 60, 130, 1480, 60);
        k.un(1, 900, 780, 4.2, -1);
        k.un(2, 1080, 780, 4.2, -1);
        k.un(3, 1290, 780, 4.4, -1);
        k.un(0, 420, 780, 4.6, 1);
        // sol, mur de gauche, plafond, mur de droite
        if (v < 0.15) (p = [330 - 1400 * v, 740]), (a = 0);
        else if (v < 0.35) (p = [120, 740 - 2500 * (v - 0.15)]), (a = Math.PI / 2);
        else if (v < 0.85) (p = [120 + 2720 * (v - 0.35), 240]), (a = Math.PI);
        else (p = [1480, 240 + 3300 * (v - 0.85)]), (a = -Math.PI / 2);
        k.obj('etudiant', p[0], p[1], a, 7);
        k.bulle(640, 400, 'Juste une petite question…', 38, 1.4, 3.4);
        k.bulle(1200, 420, 'Pas par là, pas par là !', 40, 3.6, 5.6);
      }
    },
    /* 6. Mot de passe oublié. */
    {
      d: 5.8, mur: '#7a9f94', sol: '#3f544d',
      textes: [[0, 2.8, 'La porte demande un mot de passe.'], [3, 5.7, 'Le plancher, lui, ne demande rien.']],
      actes: function (a) {
        a.humeur(0, [0], 'ennui', 3);
        [0.6, 1.3, 2].forEach(function (s) {
          a.son(s, { t: 'introBonk' });
        });
        a.son(2.7, { t: 'introTrombone' });
        a.son(3.8, { t: 'introArme' });
        a.boum(4.6, 560, 770, 120, 'CRAC !');
        a.son(4.8, { t: 'introSifflet', haut: false });
      },
      dessin: function (k) {
        var c = k.c, v = k.r(4.6, 5.3);
        mur(k, 900, 200, 360, 590);
        c.rect(960, 300, 240, 100, { f: '#1d2a22', e: 5 });
        c.texte(['MOT DE PASSE', 'TROP COURT', 'DÉJÀ PRIS', 'BLOQUÉ 24 H'][Math.min(3, Math.floor(k.u / 0.75))], 1080, 350, 28, { f: '#7dff9a' });
        if (v < 1) k.un(0, 560, 780 + 700 * v * v, 4.8, 1);
        if (k.u > 3.6 && k.u < 4.7) k.obj('motdepasse', 690, 560, 0.9, 7);
        k.bulle(560, 380, 'C’est la date de naissance du chat !', 36, 0.9, 2.8);
        k.bulle(560, 380, 'Bon. Par en dessous.', 42, 3.2, 4.7);
      }
    },
    /* 7. L'escalator à contresens. */
    {
      d: 5.6, mur: '#9ec6c2', sol: '#48625f',
      textes: [[0, 2.7, 'Ils se sont enfermés au fond du tunnel.'], [2.9, 5.5, 'Il paraît que la sortie est toujours derrière soi.']],
      actes: function (a) {
        a.humeur(0, [1, 2, 3], 'moque', 2.8);
        a.son(0.6, { t: 'introCrie', h: 1.1 });
        a.son(3, { t: 'introRessort' });
        a.humeur(3.3, [1, 2, 3], 'panique', 3);
        a.son(3.9, { t: 'introSifflet', haut: true });
        a.son(4.5, { t: 'introPouet', h: 1.4 });
      },
      dessin: function (k) {
        var v = k.r(4, 5.2);
        mur(k, 520, 330, 860, 70);
        mur(k, 1310, 400, 70, 390);
        [1, 2, 3].forEach(function (i) {
          k.un(i, 560 + i * 170 - 700 * v * v, 780, 4.3, k.u > 3.3 ? 1 : -1);
        });
        if (k.u < 3) k.un(0, 240, 780, 4.7, 1);
        else k.un(0, 1490, 780, 4.7, -1);
        if (k.u > 3.8) k.obj('disque', 1400 - 1300 * k.r(3.8, 4.7), 600, k.u * 9, 7);
        k.bulle(760, 260, 'Ici, tu ne peux rien nous faire !', 40, 0.5, 2.7);
        k.bulle(1330, 270, 'Coucou.', 46, 3.1, 4.6);
      }
    },
    /* 8. La réserve, le retour. */
    {
      d: 5.8, mur: '#c9b48a', sol: '#665739',
      textes: [[0, 2.7, 'La réserve a été rangée par quelqu’un de très joueur.'], [2.9, 5.7, 'Consigne : ne toucher à rien. Vraiment à rien.']],
      actes: function (a) {
        a.humeur(0, [0], 'panique', 3);
        [0.3, 0.6, 0.9, 1.2, 1.5, 1.8].forEach(function (s) {
          a.son(s, { t: 'cogne' });
        });
        a.son(3, { t: 'introGrillon' });
        a.son(4.6, { t: 'introBonk' });
      },
      dessin: function (k) {
        for (var i = 0; i < 7; i++) {
          var v = k.r(0.2 + i * 0.3, 0.35 + i * 0.3);
          if (v > 0) k.obj('caisse', 260 + i * 180, 790 - (1 - v * v) * 700, 0, 5, { arme: 'ram' });
        }
        k.c.rect(660, 560, 280, 30, { f: '#8d9ab5', e: 6 });
        k.un(0, 800, 560 + (k.u > 4.5 ? Math.sin(k.u * 40) * 3 : 0), 4.2, k.u % 1.2 < 0.6 ? 1 : -1);
        k.un(1, 110, 780, 4.4, 1);
        k.un(2, 1500, 780, 4.4, -1);
        k.bulle(800, 230, 'Qui m’a posé là ?', 44, 0.9, 2.8);
        k.bulle(1330, 420, 'Surtout, n’éternue pas.', 38, 3, 5.6);
      }
    },
    /* 9. Le livreur et la cheminée. */
    {
      d: 5.6, mur: '#a88fb8', sol: '#54415f',
      textes: [[0, 2.7, 'Un colis pour {B}. Signature obligatoire.'], [2.9, 5.5, 'Le destinataire refuse d’approcher.']],
      actes: function (a) {
        a.son(0.6, { t: 'introCoucou' });
        a.son(1.9, { t: 'introSifflet', haut: false });
        a.son(2.7, { t: 'introBonk' });
        a.humeur(2.8, [2], 'panique', 3);
        a.son(3.6, { t: 'introCrie', h: 1.5 });
      },
      dessin: function (k) {
        var v = k.r(1.8, 2.7);
        mur(k, 560, 420, 190, 60);
        mur(k, 870, 420, 480, 60);
        mur(k, 560, 480, 50, 310);
        mur(k, 1300, 480, 50, 310);
        k.un(0, 660, 418, 3.8, 1);
        k.obj('cle', 810, 300 + 460 * v * v, v * 5, 7);
        k.un(2, 1190, 780, 4.4, -1);
        k.bulle(380, 330, 'Livraison !', 46, 0.5, 2.4);
        k.bulle(1130, 400, 'Je n’ai rien commandé !', 38, 3, 5.4);
      }
    },
    /* 10. L'apocalypse, version note de service. */
    {
      d: 5.8, mur: '#7c6a92', sol: '#352b48',
      textes: [[0, 2.6, 'Note de service : fin du monde à 11 heures.'], [2.8, 5.7, 'Merci de rester loin de {moi}. Ou tout près, au choix.']],
      actes: function (a) {
        a.son(0.3, { t: 'introPanne' });
        a.humeur(0.8, [1, 2, 3, 4], 'panique', 5);
        [2.8, 3.4, 4, 4.6].forEach(function (s, i) {
          a.boum(s, 260 + ((i * 430) % 1200), 720, 130, i ? '' : 'BIP !', '#a66bff');
        });
      },
      dessin: function (k) {
        for (var i = 0; i < 12; i++) k.c.texte(['404', '0xDEAD', 'rm -rf', 'NULL'][i % 4], 120 + i * 125, 190 + ((k.u * 260 + i * 190) % 620), 34, { f: '#c9a2ff' });
        k.un(1, 230, 780, 4.4, 1);
        k.un(2, 1050, 780, 4.4, -1);
        k.un(3, 1240, 780, 4.4, -1);
        k.un(4, 1420, 780, 4.4, -1);
        k.un(0, 720, 780, 4.8, 1);
        k.obj('virus', 720, 330, Math.sin(k.u * 3) * 0.3, 8);
        k.bulle(1130, 400, 'C’est compté en heures sup ?', 38, 0.9, 3);
        k.bulle(560, 440, 'Je vous garde une place.', 40, 3.1, 5.6);
      }
    },
    /* 11. Les travaux. */
    {
      d: 5.6, mur: '#d9bd72', sol: '#6e5a32',
      textes: [[0, 2.7, 'Travaux au rez-de-chaussée.'], [2.9, 5.5, 'Le trou sera rebouché dans un délai raisonnable.']],
      actes: function (a) {
        a.humeur(0, [1, 2], 'ennui', 2.5);
        a.son(1.6, { t: 'introSifflet', haut: false });
        a.boum(2.4, 1120, 740, 260, 'BRAOUM !');
        a.secousse(2.4, 1);
        a.humeur(2.5, [1, 2], 'panique', 4);
        a.son(3.4, { t: 'introGrillon' });
      },
      dessin: function (k) {
        var v = k.r(1.5, 2.4);
        panneau(k, 380, 230, 'TRAVAUX', 58, -0.05, '#ffb52e');
        if (k.u > 2.4) k.c.forme([940, 735, 1300, 735, 1240, 900, 1000, 900], { f: '#1d1730', e: 7, h: 0 });
        else k.obj('classemobile', 1120, 60 + 640 * v * v, 0, 7);
        k.un(0, 250, 780, 4.7, 1);
        k.un(1, 640, 780, 4.4, 1);
        k.un(2, 810, 780, 4.4, 1);
        k.bulle(560, 420, 'C’était prévu, ça ?', 40, 3, 4.4);
        k.bulle(330, 430, 'C’est la nouvelle sortie.', 40, 4.1, 5.6);
      }
    },
    /* 12. Le fauteuil à réaction. */
    {
      d: 5.8, mur: '#86b3d6', sol: '#41566c',
      textes: [[0, 2.7, 'L’ascenseur social est toujours en panne.'], [2.9, 5.7, '{moi} a trouvé une alternative peu recommandée.']],
      actes: function (a) {
        a.humeur(0, [1], 'moque', 3);
        a.son(0.5, { t: 'introPanne' });
        a.son(3, { t: 'introArme' });
        a.boum(3.7, 520, 780, 200, 'WAOUH !');
        a.secousse(3.7, 1);
        a.son(3.8, { t: 'introSifflet', haut: true });
        a.humeur(3.9, [1], 'panique', 3);
      },
      dessin: function (k) {
        var t = k.u - 3.7;
        mur(k, 900, 400, 640, 390);
        k.un(1, 1300, 398, 4, -1);
        if (t < 0) k.un(0, 520, 780, 4.8, 1, k.u > 2.9 ? { tir: { arme: 'bazooka', angle: 1.5 } } : null);
        else vol(k, 0, 520, 640, 250, -1250, t, 5, 4.8);
        k.bulle(1200, 230, 'On te voit très bien d’ici !', 38, 0.5, 2.8);
        k.bulle(420, 400, 'J’arrive.', 48, 2.6, 3.8);
      }
    },
    /* 13. Le Père Noël a du retard. */
    {
      d: 5.8, mur: '#4f6f9f', sol: '#e9f1fb',
      textes: [[0, 2.8, 'Noël est passé. Il reste un cadeau dans la hotte.'], [3, 5.7, 'La cheminée est bouchée depuis l’audit.']],
      actes: function (a) {
        [0.3, 0.8, 1.3, 1.8].forEach(function (s) {
          a.son(s, { t: 'introCoucou' });
        });
        a.humeur(0, [1, 2, 3], 'salue', 4);
        a.son(3.1, { t: 'introBonk' });
        a.son(4.4, { t: 'introTrombone' });
      },
      dessin: function (k) {
        for (var i = 0; i < 26; i++) k.c.cercle((i * 137 + k.u * 40) % 1600, (i * 211 + k.u * (90 + (i % 4) * 30)) % 740, 6, { f: '#ffffff', e: 0 });
        mur(k, 640, 420, 80, 370);
        mur(k, 900, 420, 80, 370);
        k.c.rect(720, 440, 180, 34, { f: '#ffcf5c', e: 6, h: 0 });
        k.un(0, 480, 780, 4.7, 1);
        k.obj('cle', 810, k.u < 3.1 ? 170 + 220 * k.r(2.2, 3.1) : 400, 0, 8);
        [1, 2, 3].forEach(function (i) {
          k.un(i, 1010 + i * 150, 780, 4, -1);
        });
        k.bulle(1250, 440, 'On a été très sages !', 40, 0.6, 2.9);
        k.bulle(400, 400, 'Qui a mis un bouchon ?', 40, 3.3, 5.6);
      }
    },
    /* 14. Le cheval de Troie. */
    {
      d: 6, mur: '#c79a94', sol: '#5f4141',
      textes: [[0, 2.8, 'Un cadeau est arrivé au bunker. Un grand cadeau.'], [3, 5.9, 'Personne n’a lu l’étiquette.']],
      actes: function (a) {
        a.humeur(0, [1, 2, 3], 'salue', 3);
        a.son(0.6, { t: 'introPouet', h: 0.8 });
        a.son(3, { t: 'introRessort' });
        a.humeur(3.4, [1, 2, 3], 'panique', 4);
        a.son(3.6, { t: 'introCrie', h: 1.4 });
        a.son(5, { t: 'introSifflet', haut: true });
      },
      dessin: function (k) {
        var c = k.c, x = 1500 - 900 * k.l(k.r(0, 2.4)), v = k.r(3, 3.4);
        // un cheval en carton, sur roulettes
        c.rect(x - 150, 470, 330, 180, { f: '#d9a066', e: 7, h: 20 });
        c.forme([x - 150, 500, x - 250, 330, x - 180, 300, x - 60, 480], { f: '#d9a066', e: 7, h: 0 });
        c.cercle(x - 192, 352, 8, { f: '#221c33', e: 2 });
        [x - 120, x + 130].forEach(function (q) {
          c.trait([q, 650, q, 750], { e: 14 });
          c.cercle(q, 755, 30, { f: '#5d6884', e: 6 });
        });
        c.texte('CADEAU', x + 15, 560, 46, { f: '#7a4623' });
        [1, 2, 3].forEach(function (i) {
          k.un(i, 850 + i * 170 + (k.u > 4.6 ? 500 * (k.u - 4.6) : 0), 780, 4.2, k.u > 4.6 ? 1 : -1);
        });
        if (v > 0) {
          k.un(0, x, 470, 4 * v, 1);
          k.obj('batterie', x + 150, 380, 0, 6 * v);
        }
        k.bulle(1200, 380, 'Oh, un poney !', 42, 1.6, 3);
        k.bulle(1130, 280, 'Surprise. Je ne reste pas.', 40, 3.6, 5.8);
      }
    },
    /* 15. Le conseil d'administration. */
    {
      d: 6.4, mur: '#6f6285', sol: '#2f2744',
      textes: [[0, 2.8, 'Conseil d’administration. Dernier point à l’ordre du jour.'], [3, 6.3, 'Le licenciement de {moi}. Vote à main levée.']],
      actes: function (a) {
        a.son(0.4, { t: 'introPanne' });
        a.humeur(0, [1, 2, 3, 4], 'ennui', 2.8);
        a.humeur(3, [1, 2, 3, 4], 'salue', 2);
        a.son(3.1, { t: 'introCrie', h: 0.8 });
        a.boum(5.1, 1330, 300, 180, 'VOTE REJETÉ !');
        a.secousse(5.1, 1);
        a.humeur(5.2, [1, 2, 3, 4], 'panique', 3);
      },
      dessin: function (k) {
        var c = k.c;
        c.rect(1180, 180, 300, 220, { f: '#fffdf4', e: 7, h: 0 });
        if (k.u < 5.1) {
          c.texte('POUR : 4', 1330, 250, 40, { f: '#d8221a' });
          c.texte('CONTRE : 0', 1330, 320, 40, { f: '#2342b0' });
        }
        [1, 2, 3, 4].forEach(function (i) {
          k.un(i, 420 + i * 150, 690, 3.8, i > 2 ? -1 : 1);
        });
        c.rect(470, 620, 700, 150, { f: '#7a4a2a', e: 8, h: 24 });
        k.un(0, 230, 780, 4.9, 1, k.u > 4.5 ? { tir: { arme: 'bazooka', angle: -0.4 } } : null);
        k.bulle(820, 330, 'Qui est pour ?', 44, 3, 4.4);
        k.bulle(360, 380, 'Je voudrais voter aussi.', 42, 4.3, 6.4);
      }
    }
  ];
})();
