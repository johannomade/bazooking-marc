/* Les cinématiques de la campagne : une petite scène par niveau, puis la carte et le titre du niveau. Un clic les passe.
   Elles reprennent les personnages, les effets et les bulles de la grande intro (js/histoire.js). Affichage seulement.
   Une scène = { d: secondes, mur, sol: couleurs, textes: [[début, fin, sous-titre]], actes(a): ce qui arrive une fois, dessin(k): l'image }.
   Le cadre fait 1600 sur 900 ; les bandes noires cachent le haut et le bas (108 points chacune). {A}, {B}, {C} = les adversaires. */
(function () {
  'use strict';
  var BZ = window.BZ;
  var C = BZ.cinema,
    O = BZ.Histoire.outils,
    H = BZ.Histoire.prototype,
    lisse = C.lisse,
    ZF = O.ZF;
  var CARTE = 3.2; // secondes sur la carte, avec le titre

  function borne(x) {
    return Math.max(0, Math.min(1, x));
  }

  /* ---- décors communs ---- */
  function fenetre(k, x, y, l, h, f) {
    k.c.rect(x, y, l, h, { f: f || '#bfe3f7', e: 6, h: 14 });
    k.c.trait([x + l / 2, y, x + l / 2, y + h], { e: 5 });
    k.c.trait([x, y + h / 2, x + l, y + h / 2], { e: 5 });
  }
  function plante(k, x, y) {
    k.c.trait([x, y - 80, x - 18, y - 190, x - 46, y - 250], { s: '#2f9e62', e: 12 });
    k.c.trait([x, y - 80, x + 4, y - 220, x, y - 300], { s: '#38b06e', e: 12 });
    k.c.trait([x, y - 80, x + 22, y - 190, x + 52, y - 240], { s: '#2f9e62', e: 12 });
    k.c.forme([x - 48, y - 100, x + 48, y - 100, x + 34, y, x - 34, y], { f: '#d8843f', e: 6 });
  }
  function meuble(k, x, y, l, h, f) {
    k.c.rect(x, y, l, h, { f: f || '#c98548', e: 7, h: 24 });
    k.c.rect(x - 16, y - 18, l + 32, 26, { f: BZ.couleur.ton(f || '#c98548', 0.3), e: 6, h: 0 });
  }
  function panneau(k, x, y, txt, T, a, f, s) {
    var ctx = k.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a || 0);
    ctx.font = 'bold ' + T + 'px ' + BZ.POLICES[k.c.style];
    var w = ctx.measureText(txt).width / 2 + T * 0.6;
    k.c.rect(-w, -T * 0.85, w * 2, T * 1.7, { f: f || '#ffe45c', e: 6, h: 0 });
    k.c.texte(txt, 0, 2, T, { f: s || '#221c33' });
    ctx.restore();
  }
  function casier(k, x, y, l, h) {
    k.c.rect(x, y - h, l, h, { f: '#8d9ab5', e: 6, h: 18 });
    for (var i = 0; i < 4; i++) {
      k.c.rect(x + 14, y - h + 14 + (i * (h - 16)) / 4, l - 28, h / 4 - 14, { f: '#aab6cf', e: 4, h: 0 });
      k.c.rect(x + l / 2 - 22, y - h + 30 + (i * (h - 16)) / 4, 44, 13, { f: '#5d6884', e: 3, h: 0 });
    }
  }
  /* Un corps envoyé en l'air : place, tour sur lui-même. */
  function vol(k, i, x, y, vx, vy, t, vr, e) {
    var ctx = k.ctx;
    ctx.save();
    ctx.translate(x + vx * t, y + vy * t + 1150 * t * t);
    ctx.rotate(vr * t);
    k.un(i, 0, 26 * e, e, 1);
    ctx.restore();
  }

  var SCENES = [
    /* 1. Premier jour : à peine arrivé, le collègue se barricade. */
    {
      d: 6.4, mur: '#7fb0c6', sol: '#4c5a78',
      textes: [[0, 2.6, 'Premier jour. {moi} vient faire connaissance.'], [2.8, 6.3, '{A} préfère le télétravail. Même sur place.']],
      actes: function (a) {
        a.humeur(0, [0], 'salue', 3);
        a.humeur(0, [1], 'regarde', 2);
        a.son(0.3, { t: 'parle' });
        [2, 2.5, 3].forEach(function (s) {
          a.son(s + 0.22, { t: 'introBonk' });
          a.secousse(s + 0.22, 0.6);
        });
        a.son(4.4, { t: 'introArme' });
        a.son(5.2, { t: 'introPouet', h: 1.2 });
      },
      dessin: function (k) {
        fenetre(k, 250, 190, 330, 260);
        panneau(k, 850, 210, 'Bienvenue !', 48, -0.04);
        plante(k, 150, 770);
        k.un(1, 1330, 780, 4.6, -1);
        [0, 1, 2].forEach(function (i) {
          var v = k.r(2 + i * 0.5, 2.22 + i * 0.5);
          if (v > 0) casier(k, 985 + i * 150, 790 - (1 - v * v) * 900, 144, 440 - i * 10);
        });
        k.un(0, 470 + 190 * k.l(k.r(0, 1.2)), 780, 4.8, 1, k.u > 4.4 ? { tir: { arme: 'bazooka', angle: -0.95 } } : null);
        if (k.u < 4) {
          k.c.rect(690, 610, 130, 90, { f: '#d9a066', e: 5 });
          k.c.texte('Affaires', 755, 655, 24, { f: '#7a4623' });
        }
        k.bulle(660, 470, 'Bonjour, moi c’est {moi} !', 40, 0.4, 2.4);
        k.bulle(1230, 330, 'Je suis en réunion !', 42, 3.3, 5);
        k.bulle(660, 440, 'J’ai apporté un cadeau.', 42, 4.6, 6.4);
      }
    },
    /* 2. La demande de congés, refusée au tampon géant. */
    {
      d: 6.2, mur: '#a7c98a', sol: '#5a6b4a',
      textes: [[0, 3, '{A} et {B} demandent trois semaines de congés.'], [3.4, 6.1, 'Demande étudiée avec bienveillance.']],
      actes: function (a) {
        a.humeur(0, [1, 2], 'salue', 3.1);
        a.humeur(0, [0], 'ennui', 2.8);
        a.son(0.5, { t: 'introCrie', h: 1.3 });
        a.son(2.5, { t: 'introSifflet', haut: false });
        a.boum(3.2, 860, 470, 150, 'SPLOTCH !', '#e2413b');
        a.son(3.2, { t: 'tampon', touches: [1, 2] });
        a.secousse(3.2, 1);
        a.son(3.7, { t: 'introSifflet', haut: true });
        a.son(4.6, { t: 'introTrombone' });
      },
      dessin: function (k) {
        var c = k.c,
          v = k.r(2.7, 3.2),
          t = k.u - 3.25;
        fenetre(k, 1230, 170, 250, 300, '#9fd8ff');
        c.cercle(1420, 230, 30, { f: '#ffe27a', e: 4 });
        // le formulaire
        c.forme([600, 190, 1120, 170, 1136, 690, 616, 710], { f: '#fffdf4', e: 6, h: 0 });
        c.texte('CONGÉS', 862, 250, 62, { f: '#2342b0' });
        c.texte('Motif : la plage', 862, 330, 36);
        c.texte('Durée : 3 semaines', 862, 385, 36);
        c.texte('Retour : peut-être', 864, 640, 32);
        if (k.u > 3.2) panneau(k, 868, 500, 'REFUSÉ', 96, -0.16, '#fff2f0', '#d8221a');
        k.un(0, 330, 780, 4.8, 1);
        if (t < 0) {
          k.un(1, 1250, 780, 4.5, -1);
          k.un(2, 1420, 780, 4.5, -1);
        } else {
          vol(k, 1, 1250, 640, 260, -900, t, 7, 4.5);
          vol(k, 2, 1420, 640, 420, -1100, t, -9, 4.5);
        }
        if (v > 0 && k.u < 3.9) {
          var haut = k.u < 3.2 ? -700 * (1 - v * v) : -500 * k.r(3.4, 3.9);
          k.obj('tampon', 868, 330 + haut, Math.PI / 2, 9);
        }
        k.bulle(1300, 440, 'S’il te plaîîît !', 44, 0.4, 2.6);
        k.bulle(360, 440, 'Laisse-moi réfléchir…', 42, 1.2, 2.9);
        k.bulle(360, 440, 'Voilà. Bonnes vacances !', 42, 4.2, 6.2);
      }
    },
    /* 3. Le dossier brûlant qui fait le tour de la table. */
    {
      d: 6.8, mur: '#c98a86', sol: '#5a3b52',
      textes: [[0, 2.4, 'Salle 3. Point sur les dossiers brûlants.'], [2.6, 5.4, 'Personne ne veut le garder.'], [5.5, 6.7, 'Dossier classé.']],
      actes: function (a) {
        a.son(0.2, { t: 'introCoucou' });
        a.humeur(0, [1, 2, 3], 'ennui', 1.8);
        a.humeur(1.8, [1, 2, 3], 'panique', 5);
        [2, 2.6, 3.1, 3.5, 3.85, 4.15, 4.4, 4.6, 4.8].forEach(function (s, i) {
          a.son(s, { t: 'introPouet', h: 0.9 + i * 0.13 });
        });
        a.boum(5.2, 800, 480, 300, 'BOUM !');
      },
      dessin: function (k) {
        var c = k.c,
          l = [330, 800, 1270],
          pas = [2, 2.6, 3.1, 3.5, 3.85, 4.15, 4.4, 4.6, 4.8, 5.2],
          ordre = [0, 1, 2, 1, 0, 1, 2, 1, 0, 1],
          i;
        c.rect(520, 150, 560, 230, { f: '#fffdf4', e: 7, h: 0 });
        c.texte('Qui prend le dossier ?', 800, 225, 42, { f: '#2342b0' });
        c.texte('(volontaires désignés)', 800, 300, 28, { f: '#59617a' });
        if (k.u < 5.2)
          l.forEach(function (x, n) {
            k.un(n + 1, x, 790, 4.7, n < 1 ? 1 : n > 1 ? -1 : k.u % 1 < 0.5 ? 1 : -1);
          });
        else
          l.forEach(function (x, n) {
            vol(k, n + 1, x, 640, (n - 1) * 520, -1100 - n * 90, k.u - 5.2, n ? 9 : -9, 4.7);
          });
        for (i = 0; i < pas.length - 1; i++)
          if (k.u >= pas[i] && k.u < pas[i + 1]) {
            var v = (k.u - pas[i]) / (pas[i + 1] - pas[i]),
              x = l[ordre[i]] + (l[ordre[i + 1]] - l[ordre[i]]) * v;
            k.obj('patate', x, 560 - Math.sin(v * Math.PI) * 190, v * 7, 5.5 + i * 0.35);
          }
        if (k.u < 2) k.obj('patate', 800, 480 + 40 * k.l(k.r(0, 1.6)), Math.sin(k.u * 9) * 0.1, 5.5);
        k.bulle(330, 470, 'Je suis déjà charrette.', 36, 2.7, 3.9);
        k.bulle(1270, 470, 'Pas mon périmètre !', 36, 3.5, 4.9);
      }
    },
    /* 4. La réserve : la pile de caisses, et la goutte d'eau. */
    {
      d: 6.6, mur: '#9a92a8', sol: '#4a4458',
      textes: [[0, 2.9, 'La réserve est parfaitement rangée.'], [3, 5.2, 'Consigne : ne rien poser dessus.'], [5.3, 6.5, 'Presque parfaitement.']],
      actes: function (a) {
        [0.2, 0.55, 0.9, 1.25, 1.6, 1.95, 2.3].forEach(function (s) {
          a.son(s + 0.15, { t: 'cogne' });
        });
        a.humeur(0, [1], 'ennui', 4.6);
        a.humeur(3, [2], 'salue', 1.8);
        a.son(3.2, { t: 'introSifflet', haut: false });
        a.son(4.5, { t: 'introRessort' });
        a.humeur(4.6, [1, 2], 'panique', 3);
        a.boum(5.1, 640, 640, 200, 'BOUM !');
        a.boum(5.4, 860, 470, 230, 'BOUM !');
        a.boum(5.7, 760, 290, 260, 'BOUM !');
      },
      dessin: function (k) {
        var c = k.c,
          t = k.r(4.5, 5.1),
          p = [[620, 0], [770, 0], [920, 0], [695, 1], [845, 1], [770, 2], [770, 3]];
        panneau(k, 300, 220, 'INTERDIT DE FUMER', 34, 0.03);
        panneau(k, 1290, 220, 'INTERDIT D’ÉTERNUER', 34, -0.03);
        if (k.u < 5.7)
          p.forEach(function (q, i) {
            var v = k.r(0.2 + i * 0.35, 0.35 + i * 0.35);
            if (v <= 0) return;
            var y = 790 - q[1] * 130 - (1 - v * v) * 700,
              pen = Math.sin(k.u * 26) * t * 14 * q[1];
            k.obj('caisse', q[0] + pen, y, pen * 0.004, 4.7, { arme: 'ram' });
          });
        // la plume qui descend
        if (k.u > 2.9 && k.u < 5.1) {
          var f = k.r(2.9, 4.5),
            x = 770 + Math.sin(f * 11) * 90 * (1 - f),
            y = 120 + f * 140;
          c.trait([x - 34, y + 8, x, y - 6, x + 36, y - 12], { s: '#ffffff', e: 13 });
          c.trait([x - 38, y + 10, x + 38, y - 12], { e: 3 });
        }
        k.un(1, 330, 780, 4.6, 1);
        k.un(2, 1270, 780, 4.6, -1);
        k.bulle(330, 440, 'Pas un geste.', 44, 2.9, 4.4);
        k.bulle(1270, 440, 'Ce n’est qu’une plume…', 38, 3.4, 4.9);
      }
    },
    /* 5. Le guichet, son numéro, sa pause, et l'étudiant qui n'attend jamais. */
    {
      d: 6.6, mur: '#8fb2dd', sol: '#46567c',
      textes: [[0, 3, 'Au guichet, chacun attend son tour.'], [3.2, 6.5, 'Sauf l’étudiant relou. Il a juste une petite question.']],
      actes: function (a) {
        a.humeur(0, [2, 3, 4], 'ennui', 3.4);
        [0.4, 1.4, 2.4].forEach(function (s) {
          a.son(s, { t: 'introCoucou' });
        });
        a.son(2.7, { t: 'introBonk' });
        a.humeur(3.5, [2, 3, 4], 'panique', 4);
        [3.4, 3.9, 4.4, 4.9, 5.4].forEach(function (s) {
          a.son(s, { t: 'introCrie', h: 1.9 });
        });
      },
      dessin: function (k) {
        var c = k.c,
          n = 4809 + Math.min(3, Math.floor((k.u + 0.6) / 1)),
          f = k.r(2.5, 2.7),
          x = -120 + k.r(3.3, 6.2) * 1150;
        c.rect(1130, 150, 400, 640, { f: '#c98548', e: 7, h: 22 });
        c.rect(1180, 270, 300, 250, { f: '#fff0a8', e: 6, h: 0 });
        if (f < 1) k.un(1, 1330, 640, 4, -1);
        if (f > 0) c.rect(1180, 270, 300, 250 * f, { f: '#8d9ab5', e: 6, h: 14 });
        c.rect(1110, 520, 440, 34, { f: '#e6aa68', e: 6, h: 0 });
        if (f === 1) panneau(k, 1330, 395, 'PAUSE', 62, -0.08, '#fff2f0', '#d8221a');
        c.rect(560, 140, 330, 120, { f: '#231d33', e: 6, h: 0 });
        c.texte('N° ' + n, 725, 204, 64, { f: k.an ? '#7dff8a' : '#c9252c' });
        [950, 780, 610].forEach(function (q, i) {
          k.un(2 + i, q, 780, 4.4, k.u > 3.5 ? -1 : 1);
        });
        if (k.u > 3.3) k.obj('marcheur', x, 780, 0, 5, { t: k.u * 60, urgence: 0.2 });
        k.bulle(780, 480, 'J’ai le 4 812 !', 40, 1.4, 2.6);
        k.bulle(Math.max(240, x), 500, 'Excusez-moi, juste une question…', 38, 3.8, 6.6);
      }
    },
    /* 6. Les objectifs doivent être alignés : photo de groupe. */
    {
      d: 6.4, mur: '#a99bd6', sol: '#524a7c',
      textes: [[0, 2.8, 'Séminaire : « Alignons nos objectifs ».'], [3, 6.3, '{moi} a pris la consigne au pied de la lettre.']],
      actes: function (a) {
        a.humeur(0, [1, 2, 3], 'salue', 3.6);
        a.son(1.4, { t: 'introPouet', h: 1.4 });
        a.eclair(1.4);
        a.son(3.2, { t: 'introArme' });
        a.son(4.3, { t: 'tir', arme: 'cdrom' });
        [4.55, 4.75, 4.95].forEach(function (s, i) {
          a.son(s, { t: 'introBonk' });
          a.mot(s, 620 + i * 340, i % 2 ? 480 : 340, 'TCHAK !');
        });
        a.son(5.2, { t: 'introTrombone' });
      },
      dessin: function (k) {
        var c = k.c,
          i,
          x = 380 + (k.u - 4.3) * 1500;
        c.rect(620, 130, 700, 150, { f: '#fffdf4', e: 6, h: 0 });
        c.texte('OBJECTIFS 100 % ALIGNÉS', 970, 206, 44, { f: '#2342b0' });
        for (i = 0; i < 3; i++) {
          var t = k.u - 4.55 - i * 0.2,
            px = 760 + i * 250;
          c.rect(px - 90, 700, 180, 100, { f: '#8d9ab5', e: 6, h: 12 });
          c.texte(String(i + 1), px, 752, 50, { f: '#221c33' });
          if (t < 0) k.un(i + 1, px, 700, 4.3, -1);
          else vol(k, i + 1, px, 570, 340, -640 - i * 90, t, 8 + i, 4.3);
        }
        if (k.u > 1.5 && k.u < 4.3 && k.u > 3.1) c.trait([400, 560, 1560, 560], { s: '#e2413b', e: 5, simple: 1 });
        k.un(0, 280, 780, 4.9, 1, k.u > 3.1 ? { tir: { arme: 'cdrom', angle: -0.05 } } : null);
        if (k.u > 4.3)
          for (i = 0; i < 3; i++) k.obj('disque', x - i * 130, 550 + (i - 1) * 22, k.u * 20, 4.2);
        k.bulle(300, 460, 'Souriez !', 46, 0.7, 2);
        k.bulle(300, 460, 'Ne bougez plus…', 44, 3, 4.3);
      }
    },
    /* 7. Le coffre, et la mobilité interne aux ciseaux. */
    {
      d: 6.8, mur: '#6d6480', sol: '#3b344c',
      textes: [[0, 2.6, '{moi} voulait un bureau fermé.'], [2.8, 5, 'Heureusement, il existe la mobilité interne.'], [5.1, 6.7, 'Une procédure simple et rapide.']],
      actes: function (a) {
        a.humeur(0, [0], 'regarde', 1);
        a.son(0.9, { t: 'introBonk' });
        a.secousse(0.9, 1);
        a.humeur(1, [0], 'panique', 1.6);
        [3, 3.4, 3.8, 4.2].forEach(function (s) {
          a.son(s, { t: 'coupe' });
        });
        a.son(4.9, { t: 'colle' });
        a.humeur(4.9, [0], 'danse', 3);
        a.humeur(4.9, [1, 2], 'panique', 3);
      },
      dessin: function (k) {
        var c = k.c,
          ctx = k.ctx,
          porte = k.l(k.r(0.6, 0.9)),
          ici = k.u < 4.7,
          i;
        c.rect(180, 170, 560, 620, { f: '#8d9ab5', e: 9, h: 20 });
        c.rect(235, 225, 450, 565, { f: '#4b4466', e: 6, h: 30 });
        if (ici) k.un(0, 460, 780, 4.8, 1);
        if (porte > 0)
          for (i = 0; i < 5; i++) c.rect(255 + i * 96, 225, 22, 565 * porte, { f: '#c4cad9', e: 5, h: 0 });
        panneau(k, 460, 205, 'BUREAU FERMÉ', 32, 0);
        [1120, 1330].forEach(function (x, n) {
          k.un(n + 1, x + (k.u > 4.9 ? 60 : 0), 780, 4.6, n ? -1 : k.u > 4.9 ? -1 : 1);
        });
        // les pointillés, puis les ciseaux qui en font le tour
        var v = k.r(2.9, 4.6);
        if (v > 0 && ici) {
          ctx.save();
          ctx.setLineDash([22, 16]);
          c.trait([335, 480, 585, 480, 585, 785, 335, 785, 335, 480], { s: '#ffffff', e: 7, simple: 1 });
          ctx.restore();
          var tour = [[335, 480], [585, 480], [585, 785], [335, 785], [335, 480]],
            q = Math.min(3, Math.floor(v * 4)),
            r = v * 4 - q;
          k.obj(
            'ciseaux',
            tour[q][0] + (tour[q + 1][0] - tour[q][0]) * r,
            tour[q][1] + (tour[q + 1][1] - tour[q][1]) * r,
            (q * Math.PI) / 2 + Math.sin(k.u * 24) * 0.12,
            5
          );
        }
        if (!ici) k.un(0, 900, 780 - Math.abs(Math.sin((k.u - 4.7) * 7)) * 50, 4.8, 1);
        k.bulle(460, 440, 'Euh… la clé ?', 44, 1.2, 2.6);
        k.bulle(1220, 430, 'Il est bien, là.', 42, 1.8, 3.4);
        k.bulle(900, 420, 'Coucou !', 54, 5, 6.8);
      }
    },
    /* 8. L'ascenseur social est en panne. */
    {
      d: 6.4, mur: '#d9b679', sol: '#6b5238',
      textes: [[0, 2.8, '{A} vient d’être promu tout en haut.'], [3, 6.3, 'L’ascenseur social est en panne. Reste l’escalade.']],
      actes: function (a) {
        a.son(0.1, { t: 'introSifflet', haut: true });
        a.humeur(0, [1], 'danse', 3);
        a.humeur(3, [1], 'moque', 4);
        a.humeur(0.4, [0], 'regarde', 2.4);
        a.son(2.4, { t: 'introPanne' });
        a.humeur(2.5, [0], 'poing', 2);
        a.son(4.6, { t: 'introArme' });
        a.son(5, { t: 'plante' });
        a.son(5.5, { t: 'plante' });
      },
      dessin: function (k) {
        var c = k.c,
          h = 90 + 230 * k.l(k.r(0.1, 1.3));
        c.rect(1010, 790 - h, 340, h + 200, { f: '#8d9ab5', e: 8, h: 18 });
        if (h > 250) panneau(k, 1180, 660, 'DIRECTION', 44, 0);
        k.un(1, 1180, 790 - h, 3.4, -1);
        // l'ascenseur
        c.rect(180, 250, 290, 540, { f: '#aab2c5', e: 8, h: 14 });
        c.rect(205, 330, 118, 460, { f: '#dfe4ee', e: 5, h: 10 });
        c.rect(327, 330, 118, 460, { f: '#dfe4ee', e: 5, h: 10 });
        c.rect(265, 270, 120, 46, { f: '#231d33', e: 4, h: 0 });
        c.texte(k.u < 2.4 ? '↑ 12' : '—', 325, 294, 34, { f: k.an ? '#ff6b57' : '#c9252c' });
        if (k.u > 2.4) panneau(k, 325, 520, 'EN PANNE', 48, -0.12, '#fff2f0', '#d8221a');
        k.un(0, 660, 780, 4.8, k.u < 2.9 && k.u > 1.4 ? -1 : 1, k.u > 4.4 ? { tir: { arme: 'ram', angle: -0.3 } } : null);
        if (k.u > 5) k.obj('barrette', 985, 680, 0, 3.4);
        if (k.u > 5.5) k.obj('barrette', 985, 580, 0, 3.4);
        k.bulle(1180, 232, 'La vue est superbe !', 40, 1.5, 3.4);
        k.bulle(660, 440, 'J’arrive.', 52, 3.3, 6.4);
      }
    },
    /* 9. Le mot de passe impossible. */
    {
      d: 6.8, mur: '#7a88b8', sol: '#3c4468',
      textes: [[0, 2.6, 'Pour couper le budget, il faut un mot de passe.'], [2.8, 5.2, 'Un mot de passe solide.'], [5.4, 6.7, 'Accès autorisé. Budget coupé.']],
      actes: function (a) {
        a.humeur(0, [0], 'regarde', 2.4);
        for (var i = 0; i < 15; i++) a.son(2.9 + i * 0.15, { t: 'coup', arme: 'clavier' });
        a.son(1.3, { t: 'introTrombone' });
        a.humeur(2.6, [0], 'poing', 2.6);
        a.boum(5.3, 1000, 420, 280, 'CLAC !', '#5b8dff');
        a.humeur(5.4, [0], 'danse', 3);
      },
      dessin: function (k) {
        var c = k.c,
          n = Math.max(0, Math.min(15, Math.floor((k.u - 2.8) / 0.15))),
          mot = 'J3veuxM0ncafé!!';
        meuble(k, 560, 700, 900, 300, '#b8604f');
        c.rect(960, 610, 100, 80, { f: '#7e869c', e: 6 });
        c.rect(620, 150, 780, 470, { f: '#2b3048', e: 9, h: 0 });
        c.rect(645, 175, 730, 420, { f: '#f7f9ff', e: 4, h: 0 });
        c.rect(645, 175, 730, 56, { f: '#e2413b', e: 4, h: 0 });
        c.texte('Mot de passe', 1010, 205, 34, { f: '#ffffff' });
        ['15 caractères', 'une majuscule', 'un chiffre', 'un hiéroglyphe'].forEach(function (q, i) {
          if (k.u > 0.4 + i * 0.35) c.texte((n >= 15 ? '✓ ' : '✕ ') + q, 1010, 268 + i * 46, 32, { f: n >= 15 ? '#17803d' : '#c9252c' });
        });
        c.rect(700, 470, 620, 72, { f: '#ffffff', e: 5, h: 0 });
        c.texte(mot.slice(0, n) + (k.u % 0.5 < 0.25 ? '|' : ''), 1010, 508, 40, { f: '#2342b0' });
        k.un(0, 380, 780, 4.9, 1);
        k.obj('pistolet', 505, 560 + Math.sin(k.u * 40) * (n && n < 15 ? 8 : 0), 0, 3);
        k.bulle(400, 440, 'Un quoi ?!', 52, 1.9, 3);
        k.bulle(400, 440, 'Tiens, prends ça !', 44, 3.4, 5.3);
      }
    },
    /* 10. La livraison d'imprimantes, entre 8 h et 2037. */
    {
      d: 6.6, mur: '#8fcdf0', sol: '#6d8a5a',
      textes: [[0, 2.8, 'Livraison prévue entre 8 h et 2037.'], [3, 6.5, 'Le livreur n’a pas trouvé la sonnette.']],
      actes: function (a) {
        a.son(0.1, { t: 'jet' });
        a.humeur(0, [1, 2, 3], 'salue', 3.6);
        a.son(1.6, { t: 'introSifflet', haut: false });
        a.son(3.4, { t: 'introSifflet', haut: false });
        a.humeur(3.6, [1, 2, 3], 'panique', 3);
        a.son(4.55, { t: 'introBonk' });
        a.boum(4.6, 690, 700, 210, 'CRAC !', '#dfe4ee');
        a.boum(5, 960, 700, 220, 'BING !', '#dfe4ee');
        a.boum(5.4, 1230, 700, 230, 'BOUM !', '#dfe4ee');
      },
      dessin: function (k) {
        var c = k.c,
          x = -350 + k.u * 420,
          i;
        [[200, 260], [720, 190], [1300, 290]].forEach(function (q, n) {
          var g = q[0] - k.u * (20 + n * 9);
          c.forme([g - 90, q[1], g - 60, q[1] - 34, g, q[1] - 56, g + 60, q[1] - 32, g + 96, q[1]], { f: '#ffffff', e: 4 });
        });
        // l'avion
        c.forme([x - 260, 240, x - 300, 160, x - 240, 165, x - 200, 215, x + 150, 205, x + 230, 250, x + 150, 295, x - 220, 295], { f: '#ffb62e', e: 7 });
        c.forme([x - 60, 262, x + 60, 262, x - 10, 350, x - 90, 350], { f: '#e8902b', e: 6 });
        c.texte('CHRONO-BOF', x - 40, 246, 38, { f: '#221c33' });
        c.cercle(x + 165, 240, 17, { f: '#bfe3f7', e: 4 });
        // le toit
        meuble(k, 480, 790, 1000, 300, '#8d9ab5');
        [690, 960, 1230].forEach(function (q, n) {
          var t = k.u - 4.6 - n * 0.4;
          if (t < 0) k.un(n + 1, q, 780, 4.2, n ? -1 : 1);
          else vol(k, n + 1, q, 660, (n - 1) * 420, -950, t, n ? 8 : -8, 4.2);
        });
        for (i = 0; i < 3; i++) {
          var u = k.u - 1.6 - i * 0.4,
            y = 330 + (u < 1.8 ? u * 80 : 144 + (u - 1.8) * (u - 1.8) * 190 + (u - 1.8) * 60);
          if (u > 0 && u < 3) {
            k.obj('imprimante', 690 + i * 270, y, Math.sin(u * 5) * 0.2, 4.6);
            if (u < 1.8) k.obj('parachute', 690 + i * 270, y + 40, 0, 2, '#ff6b57');
          }
        }
        k.un(0, 260, 780, 4.8, 1, { tir: { arme: 'imprimantes', angle: 0 } });
        k.bulle(960, 440, 'Mon imprimante !', 42, 0.6, 2.2);
        k.bulle(290, 440, 'Signez ici.', 46, 3.2, 5);
      }
    },
    /* 11. La clé USB : jamais dans le bon sens du premier coup. */
    {
      d: 6.8, mur: '#74c2b3', sol: '#3f6d68',
      textes: [[0, 3.6, 'Une clé USB se branche toujours du premier coup.'], [3.8, 6.7, 'Celle-ci fait « bip ». Ce n’est pas bon signe.']],
      actes: function (a) {
        [0.42, 1.3, 2.2].forEach(function (s) {
          a.son(s, { t: 'introBonk' });
          a.mot(s, 1010, 330, 'NON !');
        });
        a.humeur(2.8, [0], 'poing', 1);
        [3.9, 4.4, 4.8, 5.1, 5.35, 5.55, 5.7, 5.85].forEach(function (s) {
          a.son(s, { t: 'bip' });
        });
        a.humeur(4, [0], 'panique', 3);
        a.boum(6.1, 860, 520, 420, 'BOUM !');
      },
      dessin: function (k) {
        var c = k.c,
          e = Math.min(3, Math.floor(k.u / 0.9)),
          v = (k.u - e * 0.9) / 0.9,
          x = e < 3 ? 760 + 120 * Math.sin(Math.min(1, v * 1.1) * Math.PI) : 885;
        c.rect(960, 210, 420, 560, { f: '#dfe4ee', e: 9, h: 16 });
        c.rect(1010, 260, 320, 46, { f: '#59617a', e: 5, h: 0 });
        c.cercle(1290, 690, 26, { f: '#7dff8a', e: 5, h: 0 });
        c.rect(955, 480, 70, 60, { f: '#2b3048', e: 5, h: 0 });
        c.texte('USB', 1090, 512, 36, { f: '#59617a' });
        k.obj('cle', x, 510, 0, 6.5, { allume: k.u > 3.9 && Math.sin(k.u * k.u * 4) > 0 });
        k.un(0, 470, 780, 5, 1);
        k.bulle(480, 420, ['Non…', 'L’autre sens…', 'Encore l’autre ?!'][e] || '', 44, 0.6, 2.75);
        k.bulle(480, 420, 'Ah, voilà !', 48, 2.95, 4);
        k.bulle(480, 420, 'Pourquoi elle clignote ?', 42, 4.3, 6);
      }
    },
    /* 12. Le drone livre un colis pas très refroidi. */
    {
      d: 6.6, mur: '#f0b98a', sol: '#7a4f4a',
      textes: [[0, 2.8, 'Le drone de livraison a cinq secondes d’autonomie.'], [3, 6.5, 'La batterie, elle, n’en a que quatre.']],
      actes: function (a) {
        a.son(0.1, { t: 'jet' });
        a.humeur(0, [1, 2, 3], 'salue', 3);
        a.son(2.9, { t: 'jetVide' });
        a.son(3.1, { t: 'introSifflet', haut: false });
        a.humeur(3.2, [1, 2, 3], 'panique', 4);
        a.son(3.75, { t: 'introBonk' });
        [4.1, 4.5, 4.8, 5, 5.2, 5.35].forEach(function (s) {
          a.son(s, { t: 'bip' });
        });
        a.boum(5.5, 980, 600, 380, 'KABLOUM !');
      },
      dessin: function (k) {
        var c = k.c,
          v = k.l(k.r(0, 2.6)),
          chute = k.r(2.9, 3.75),
          x = -100 + v * 1080,
          y = 260 + Math.sin(k.u * 4) * 18;
        fenetre(k, 1230, 160, 260, 240);
        c.rect(640, 420, 40, 370, { f: '#8d9ab5', e: 6, h: 14 });
        c.rect(1290, 420, 40, 370, { f: '#8d9ab5', e: 6, h: 14 });
        [780, 980, 1180].forEach(function (q, n) {
          if (k.u < 5.5) k.un(n + 1, q, 780, 4, n > 1 ? -1 : 1);
          else vol(k, n + 1, q, 660, (n - 1) * 460, -1250, k.u - 5.5, n ? 9 : -9, 4);
        });
        k.obj('drone', x + chute * 260, y - chute * 60, chute * 0.7, 5.4, { t: k.u * (1 - chute) });
        if (k.u < 5.5) k.obj('batterie', x, y + 105 + chute * chute * 330, Math.sin(k.u * 5) * 0.12, 5, { rouge: k.u > 4 && Math.sin(k.u * k.u * 5) > 0 ? 1 : 0, gonfle: k.r(3.8, 5.5) });
        k.un(0, 290, 780, 4.8, 1);
        c.rect(400, 520, 150, 92, { f: '#231d33', e: 5, h: 0 });
        c.texte(Math.max(0, Math.ceil(100 - (k.u / 2.9) * 100)) + ' %', 475, 568, 46, { f: k.u > 1.9 ? '#ff6b57' : k.an ? '#7dff8a' : '#17803d' });
        k.bulle(980, 440, 'Mon colis !', 46, 1.6, 3);
        k.bulle(300, 430, 'Livré.', 54, 3.9, 6);
      }
    },
    /* 13. Tarzan du réseau. */
    {
      d: 6.4, mur: '#7fb58c', sol: '#3e5f4a',
      textes: [[0, 2.5, 'Entre les deux services, un léger fossé.'], [2.7, 6.3, '{moi} est très à l’aise avec le réseau.']],
      actes: function (a) {
        a.humeur(0, [1, 2], 'moque', 3);
        a.son(0.5, { t: 'introGrillon' });
        a.son(2.5, { t: 'cable' });
        a.son(2.8, { t: 'introCrie', h: 0.7 });
        a.son(3.2, { t: 'introCrie', h: 1 });
        a.son(3.6, { t: 'introCrie', h: 1.4 });
        a.humeur(3, [1, 2], 'panique', 4);
        a.boum(4.3, 1450, 520, 170, 'PAF !', '#ffe14d');
        a.son(4.35, { t: 'introRessort' });
        a.son(5.2, { t: 'introTrombone' });
      },
      dessin: function (k) {
        var c = k.c,
          v = k.r(2.6, 4.3),
          a = 0.92 - 1.84 * v * v * (3 - 2 * v),
          bx = 800 - Math.sin(a) * 600,
          by = 100 + Math.cos(a) * 600;
        c.rect(-200, 700, 580, 400, { f: '#c98548', e: 8, h: 22 });
        c.rect(1090, 700, 800, 400, { f: '#c98548', e: 8, h: 22 });
        if (k.an) {
          k.ctx.fillStyle = 'rgba(20, 14, 40, .55)';
          k.ctx.fillRect(384, 700, 702, 400);
        }
        c.rect(300, 90, 1000, 40, { f: '#8d9ab5', e: 6, h: 10 });
        c.texte('VIDE', 735, 762, 40, { f: k.an ? '#ffffff' : '#c9252c' });
        [1230, 1420].forEach(function (x, n) {
          var t = k.u - 4.3 - n * 0.1;
          if (t < 0) k.un(n + 1, x, 698, 4.2, -1);
          else vol(k, n + 1, x, 580, 420 + n * 160, -760, t, 9, 4.2);
        });
        if (k.u < 2.6) {
          k.un(0, 290, 698, 4.4, 1);
          c.trait([800, 110, 330, 480], { s: '#2f9bff', e: 9 });
        } else if (v < 1) {
          c.trait([800, 110, bx, by - 20], { s: '#2f9bff', e: 9 });
          k.ctx.save();
          k.ctx.translate(bx, by);
          k.ctx.rotate(a * 0.8);
          k.un(0, 0, 180, 4.4, 1);
          k.ctx.restore();
        } else {
          c.trait([800, 110, 800 + Math.sin(k.u * 3) * 90, 640], { s: '#2f9bff', e: 9 });
          k.un(0, 1240, 698, 4.4, 1);
        }
        k.bulle(1310, 380, 'Tu ne passeras jamais !', 40, 0.4, 2.4);
        if (v > 0 && v < 1) k.bulle(bx, Math.max(260, by - 130), 'AAAAIIIIAAAA !', 46, 2.7, 4.3);
        k.bulle(1230, 370, 'Qui a coupé Internet ?', 42, 4.8, 6.4);
      }
    },
    /* 14. La grève en nacelle. */
    {
      d: 6.4, mur: '#e0a5a0', sol: '#6a4a58',
      textes: [[0, 3, 'Les laveurs de vitres ont débrayé.'], [3.2, 6.3, 'La direction promet un geste fort.']],
      actes: function (a) {
        a.humeur(0, [1, 2, 3], 'poing', 9);
        [0.2, 0.8, 1.4, 2, 2.6].forEach(function (s, i) {
          a.son(s, { t: 'introCrie', h: 0.8 + (i % 3) * 0.3 });
          a.son(s + 0.3, { t: 'introPouet', h: 1.1 });
        });
        a.son(3.4, { t: 'cable' });
        a.humeur(4.2, [1, 2, 3], 'fige', 3);
        a.son(4.2, { t: 'introGrillon' });
        a.son(5, { t: 'introGrillon' });
        a.son(5.7, { t: 'bip' });
      },
      dessin: function (k) {
        var c = k.c,
          b = k.u < 4.2 ? Math.sin(k.u * 10) * 9 : 0,
          x,
          y,
          i,
          j;
        for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) c.rect(30 + i * 265, 130 + j * 235, 210, 180, { f: (i + j) % 3 ? '#8fc3ea' : '#ffe9a0', e: 5, h: 16 });
        c.trait([470, -100, 470, 560 + b], { e: 9 });
        c.trait([1330, -100, 1330, 560 + b], { e: 9 });
        ['DU CAFÉ !', 'NON', 'PLUS DE PAUSES'].forEach(function (t, n) {
          var px = 620 + n * 280,
            py = 290 + (n % 2) * 30 + b * 1.5 * (n % 2 ? -1 : 1);
          c.trait([px + 60, py, px + 60, 610], { s: '#9d602f', e: 12 });
          panneau(k, px + 60, py, t, 36, (n - 1) * 0.07);
          k.un(n + 1, px, 690 + b, 4.1, n > 1 ? -1 : 1);
        });
        c.rect(430, 690 + b, 940, 40, { f: '#8d9ab5', e: 7, h: 10 });
        c.trait([430, 590 + b, 1370, 590 + b], { s: '#ffcf4a', e: 11 });
        // Yo descend, la tête en bas
        i = k.l(k.r(3.3, 4.2));
        if (i > 0) {
          x = 230;
          y = -120 + i * 650;
          c.trait([x, -100, x, y - 30], { s: '#2f9bff', e: 9 });
          k.ctx.save();
          k.ctx.translate(x, y);
          k.ctx.rotate(Math.PI + Math.sin(k.u * 3) * 0.08);
          k.un(0, 0, 0, 4.4, -1);
          k.ctx.restore();
          k.obj('batterie', x + 90, y + 190, 0.2, 4, { rouge: k.u > 5.6 ? 1 : 0 });
          k.bulle(330, 330, 'Un petit remontant ?', 42, 4.4, 6.4);
        }
        k.bulle(900, 300, 'ON LÂCHE RIEN !', 48, 0.3, 3);
      }
    },
    /* 15. Le patron, son fauteuil, son cactus. */
    {
      d: 8, mur: '#4a3a5e', sol: '#2b2140',
      textes: [[0, 2.8, 'Dernier étage. Le bureau du patron.'], [3, 5.4, 'Il attendait ce moment depuis la réunion de 11 h.'], [5.6, 7.9, 'Dernier entretien annuel.']],
      actes: function (a) {
        a.son(0.1, { t: 'bossAlarme' });
        a.eclair(0.6);
        a.boum(0.6, -900, -900, 100, '');
        a.son(2.4, { t: 'introRessort' });
        a.humeur(2.4, [3], 'moque', 9);
        a.humeur(0, [0], 'regarde', 4);
        a.eclair(4.6);
        a.boum(4.6, -900, -900, 100, '');
        a.son(5.8, { t: 'introArme' });
        a.son(6.2, { t: 'introArme' });
        a.son(6.6, { t: 'introPouet', h: 0.7 });
      },
      dessin: function (k) {
        var c = k.c,
          t = k.r(2.2, 2.8),
          l = Math.abs(Math.cos(t * Math.PI)),
          face = t > 0.5;
        // l'orage derrière la vitre
        c.rect(620, 130, 820, 420, { f: '#39406e', e: 9, h: 14 });
        c.trait([1030, 130, 1030, 550], { e: 7 });
        if (k.u % 4 < 0.25 || Math.abs(k.u - 4.7) < 0.15) c.trait([800, 140, 760, 260, 830, 270, 780, 420], { s: '#ffe14d', e: 12 });
        for (var i = 0; i < 16; i++) {
          var px = 640 + ((i * 97) % 780),
            py = 140 + ((i * 71 + k.u * 900) % 360);
          c.trait([px, py, px - 8, py + 34], { s: '#8fb4e8', e: 4, simple: 1 });
        }
        // le fauteuil tourne
        k.ctx.save();
        k.ctx.translate(1130, 0);
        k.ctx.scale(Math.max(0.12, l), 1);
        c.forme([-140, 300, -90, 220, 90, 220, 140, 300, 130, 640, -130, 640], { f: '#8a2f3c', e: 8, h: 20 });
        if (!face) for (i = 0; i < 6; i++) c.cercle(-60 + (i % 3) * 60, 330 + Math.floor(i / 3) * 110, 9, { f: '#5e1c28', e: 3, h: 0 });
        if (face) k.un(3, 0, 660, 5.6, -1);
        k.ctx.restore();
        // Kiki, le cactus qu'il caresse
        meuble(k, 800, 650, 660, 400, '#5e3b2c');
        if (face) {
          c.forme([910, 640, 902, 500, 925, 470, 950, 470, 970, 500, 962, 640], { f: '#57ad5b', e: 6 });
          c.forme([895, 590, 978, 590, 966, 645, 907, 645], { f: '#e07a4a', e: 5 });
          c.texte('Kiki', 937, 620, 26, { f: '#fff3e2' });
        }
        k.un(0, 330, 780, 5, 1, k.u > 5.8 ? { tir: { arme: 'bazooka', angle: -0.12 } } : null);
        k.bulle(1130, 270, 'Je t’attendais, {moi}.', 46, 2.9, 4.6);
        k.bulle(1130, 270, 'Tu as dix minutes de retard.', 40, 4.8, 6.3);
        k.bulle(350, 410, 'Je viens pour l’augmentation.', 42, 5.9, 8);
      }
    }
  ];

  function Scene(app, n) {
    var t = this,
      r = app.rendu;
    this.app = app;
    this.n = n;
    this.s = n > 100 ? BZ.SCENES_PUZZLES[n - 101] : SCENES[n - 1];
    this.t = 0;
    this.fini = false;
    this.muet = true;
    this.fx = new BZ.Effets(r.style);
    this.mots = [];
    this.flash = 9;
    this.gens = this._gens();
    this.gens.forEach(function (q) {
      q.a.sentir('regarde', 99); // pas de pompes derrière le guichet
    });
    this.actes = this._actes();
    r.sansVisee = true;
    r.spectacle = function (ctx, l, h) {
      t.dessiner(ctx, l, h);
    };
    r.spectacle.plein = function () {
      return t.t < t.s.d; // tant que la scène remplit l'image, la carte derrière n'est pas dessinée
    };
    BZ.Son.musique(false);
  }
  var P = (Scene.prototype = Object.create(H));
  Scene.liste = SCENES;
  Scene.decors = { fenetre: fenetre, plante: plante, meuble: meuble, panneau: panneau, casier: casier, vol: vol };

  P._actes = function () {
    var t = this,
      l = [];
    function acte(s, f) {
      l.push([s, f]);
    }
    var a = {
      son: function (s, v) {
        acte(s, function () {
          BZ.Son.evenement(v, t.app.jeu);
        });
      },
      humeur: function (s, qui, h, duree) {
        acte(s, function () {
          qui.forEach(function (i) {
            t.gens[i].a.sentir(h, duree);
          });
        });
      },
      mot: function (s, x, y, txt) {
        acte(s, function () {
          t.mots.push({ x: x, y: y, txt: txt, t: 0, a: (t.mots.length % 2 ? 1 : -1) * 0.13 });
        });
      },
      secousse: function (s, v) {
        acte(s, function () {
          t.fx.secousse = v;
        });
      },
      eclair: function (s) {
        acte(s, function () {
          t.flash = 0;
        });
      },
      boum: function (s, x, y, r, mot, c) {
        acte(s, function () {
          t.fx.explosion(x / ZF, y / ZF, r / ZF, 0, c || '#d9a066', true);
          if (mot) t.mots.push({ x: x, y: Math.max(230, y - r * 0.7), txt: mot, t: 0, a: 0.1 });
          BZ.Son.evenement({ t: 'explosion', r: r * 0.7, arme: 'bazooka' }, t.app.jeu);
        });
      }
    };
    this.s.actes(a);
    acte(this.s.d, function () {
      t._carte();
    });
    return l.sort(function (x, y) {
      return x[0] - y[0];
    });
  };

  P.avancer = function (dt) {
    var t = this,
      j = this.app.jeu;
    this.t += dt;
    this.flash += dt;
    while (this.actes.length && this.t >= this.actes[0][0]) this.actes.shift()[1]();
    this.gens.forEach(function (q) {
      if (q.a.t + 2 * dt > q.a.fin) q.a.sentir('regarde', 99);
      q.a.avancer(j, q.b, dt, {});
    });
    this.fx.avancer(dt, null);
    if (this.fx.style === 'graphe')
      this.fx.boums = this.fx.boums.filter(function (q) {
        return q.t < 0.75;
      });
    this.mots = this.mots.filter(function (q) {
      return (q.t += dt) < 0.8;
    });
    if (t.t >= this.s.d + CARTE) this.passer();
  };

  /* Après la scène : la vraie carte, des adversaires jusqu'à Yo. */
  P._carte = function () {
    var r = this.app.rendu,
      cam = r.cam,
      l = this.app.jeu.etat.bonshommes,
      x = 0,
      y = 0;
    l.slice(1).forEach(function (b) {
      x += b.x / (l.length - 1);
      y += b.y / (l.length - 1);
    });
    var v = cam.vue,
      z = cam.zoomProche();
    cam.x = x;
    cam.y = y - 50;
    cam.z = 1.1 * z;
    cam.cine = { x: (v[0] + v[2]) / 2, y: (v[1] + v[3]) / 2, z: cam.zoomTable() / z, vite: 1.5 };
    r.acteurs.forEach(function (q) {
      if (q.id) q.sentir('moque', 2.5);
    });
    BZ.Son.evenement({ t: 'introRessort' }, this.app.jeu);
    BZ.Son.musique(true);
  };

  P.passer = function () {
    if (this.fini) return;
    this.fini = true;
    var r = this.app.rendu;
    r.cam.cine = null;
    r.spectacle = null;
    r.sansVisee = false;
    r.cam.table = true;
    r.cam.sauter(this.app.jeu);
    BZ.Son.musique(true);
    this.app.finIntro();
  };

  P.dessiner = function (ctx, l, h) {
    var s = this.app.rendu.style,
      S = this.s,
      t = this,
      u = this.t,
      c = new BZ.Crayon(ctx, s),
      n = this.n;
    this.phase = Math.floor(u * 7) % 24;
    if (u >= S.d) {
      var v = u - S.d,
        a = Math.min(1, v * 4, (CARTE - v) * 4),
        g = 1 + 0.9 * Math.max(0, 1 - v / 0.18);
      C.bandes(ctx, s, l, h, lisse((CARTE - v) / 0.4));
      C.titre(ctx, s, 'Niveau ' + (n > 100 ? n - 100 : n), l / 2, h * 0.2, Math.max(20, h * 0.06), Math.max(0, a), null, l * 0.9);
      C.titre(ctx, s, BZ.niveau(n).nom, l / 2, h * 0.31, Math.min(l * 0.075, h * 0.13) * g, Math.max(0, a), C.or(s), l * 0.92);
      if (v < 0.3) {
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (1 - v / 0.3) + ')';
        ctx.fillRect(0, 0, l, h);
      }
      return;
    }
    ctx.save();
    O.papier(ctx, l, h, s);
    this._cadre(ctx, c, l, h, 800, 450, 1 + 0.05 * lisse(u / S.d));
    if (s === 'anime') {
      ctx.fillStyle = S.mur;
      ctx.fillRect(-1200, -600, 4000, 1400);
      ctx.fillStyle = BZ.couleur.ton(S.mur, -0.1);
      for (var i = -1200; i < 2800; i += 240) ctx.fillRect(i, -600, 120, 1400);
      ctx.fillStyle = S.sol;
      ctx.fillRect(-1200, 730, 4000, 900);
    }
    c.trait([-1200, 730, 2800, 730], { e: 6 });
    S.dessin({
      c: c,
      ctx: ctx,
      u: u,
      an: s === 'anime',
      l: lisse,
      r: function (d, f) {
        return borne((u - d) / (f - d));
      },
      un: function (q, x, y, e, dir, o) {
        t._un(ctx, c, q, x, y, e, dir, o);
      },
      obj: function (nom, x, y, a, e, o) {
        var px = c.px;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.scale(e, e);
        c.px = px / e;
        BZ.dessins[nom](c, o);
        c.px = px;
        ctx.restore();
      },
      bulle: function (x, y, txt, T, d, f) {
        if (!txt || u < d || u > f) return;
        txt = txt.replace('{moi}', BZ.nomMoi());
        // la bulle reste dans l'image
        ctx.font = 'bold ' + T + 'px ' + BZ.POLICES[s];
        var w = ctx.measureText(txt).width / 2 + T;
        O.bulle(ctx, c, Math.max(w + 45, Math.min(1555 - w, x)), y, txt, T, Math.min(1, (u - d) * 8, (f - u) * 8));
      }
    });
    this._effets(ctx, c);
    ctx.restore();
    var e = Math.max(this.flash < 0.35 ? 0.9 * (1 - this.flash / 0.35) : 0, 0);
    if (e > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + e + ')';
      ctx.fillRect(0, 0, l, h);
    }
    if (u < 0.3) {
      ctx.fillStyle = 'rgba(23, 18, 42, ' + (1 - u / 0.3) + ')';
      ctx.fillRect(0, 0, l, h);
    }
    C.bandes(ctx, s, l, h, 1);
    S.textes.forEach(function (q) {
      if (u >= q[0] && u <= q[1]) O.legende(ctx, s, l, h, BZ.texteNiveau(n, q[2]), u - q[0], q[1] - u);
    });
  };
  BZ.Scene = Scene;
})();
