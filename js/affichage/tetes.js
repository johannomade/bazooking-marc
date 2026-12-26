/* Les têtes dessinées à la main, quand l'emoji ne convient pas (corps entier, buste, bras) ou n'existe pas.
   La clé est l'emoji écrit dans js/donnees/noms.js. Chaque dessin tient dans un carré de 112 points. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});

  function boule(x, cx, cy, r, clair, fonce) {
    var g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.15, cx, cy, r * 1.15);
    g.addColorStop(0, clair);
    g.addColorStop(1, fonce);
    return g;
  }
  function rond(x, cx, cy, rx, ry, coul) {
    x.fillStyle = coul;
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
    x.fill();
  }
  function forme(x, chemin, coul) {
    x.fillStyle = coul;
    x.fill(new Path2D(chemin));
  }
  function trait(x, chemin, coul, e) {
    x.strokeStyle = coul;
    x.lineWidth = e;
    x.lineCap = x.lineJoin = 'round';
    x.stroke(new Path2D(chemin));
  }
  var PEAU = '#ffd65a',
    OMBRE = '#f5a02c',
    NOIR = '#3b2b33';
  /* Les yeux et le sourire communs à Solange et Émilie. */
  function visage(x, y) {
    [43, 69].forEach(function (cx) {
      rond(x, cx, y, 6.5, 7, '#ffffff');
      rond(x, cx + 0.5, y + 0.5, 4, 5, NOIR);
      rond(x, cx + 2, y - 1.5, 1.4, 1.6, '#ffffff');
      trait(x, 'M' + (cx - 7) + ' ' + (y - 11) + 'q7 -5 14 0', '#a8541c', 3);
    });
    trait(x, 'M45 ' + (y + 17) + 'q11 9 22 0', '#b3175a', 4);
  }

  BZ.DESSINEES = {
    /* Titi : le fantôme, sans bras. */
    '👻': function (x) {
      forme(x, 'M56 6C32 6 19 24 19 48V94C19 106 29 106 34 98C39 91 44 91 48 99C52 107 60 107 64 99C68 91 73 91 78 98C83 106 93 106 93 94V48C93 24 80 6 56 6Z', boule(x, 56, 50, 52, '#ffffff', '#cdbfe6'));
      trait(x, 'M35 34l10 6l-10 6', NOIR, 4.5);
      rond(x, 72, 40, 7, 7.5, NOIR);
      rond(x, 74.5, 37, 2, 2, '#ffffff');
      forme(x, 'M34 56H78C78 72 69 81 56 81S34 72 34 56Z', '#8d0f8f');
      forme(x, 'M44 66C50 60 62 60 68 66V80C68 94 44 94 44 80Z', '#ff3f66');
    },
    /* Jocelyn : la tête du pingouin. */
    '🐧': function (x) {
      rond(x, 56, 56, 46, 47, boule(x, 56, 56, 46, '#6a5488', '#2b1f45'));
      forme(x, 'M56 40C48 24 20 28 20 58C20 84 36 98 56 98S92 84 92 58C92 28 64 24 56 40Z', boule(x, 56, 62, 40, '#ffffff', '#d9cdf0'));
      [40, 72].forEach(function (cx) {
        rond(x, cx, 53, 6.5, 8.5, NOIR);
        rond(x, cx + 2, 49.5, 2.2, 2.6, '#ffffff');
      });
      forme(x, 'M38 70C44 60 68 60 74 70C70 82 62 87 56 87S42 82 38 70Z', '#ff8a1f');
      trait(x, 'M40 71Q56 78 72 71', '#c4550a', 2.6);
    },
    /* Charly : chauve, lunettes carrées, il ne sourit pas. */
    '👨‍🦲': function (x) {
      rond(x, 13, 62, 8, 11, '#e8a783');
      rond(x, 99, 62, 8, 11, '#e8a783');
      forme(x, 'M56 5C30 5 15 24 15 50C15 84 32 107 56 107S97 84 97 50C97 24 82 5 56 5Z', boule(x, 56, 50, 54, '#ffe0c8', '#dd9a76'));
      forme(x, 'M34 20C40 12 52 11 56 13C48 15 41 19 37 26C34 29 31 25 34 20Z', 'rgba(255,255,255,.75)'); // le crâne brille
      trait(x, 'M24 42L46 47', '#4a2c20', 6);
      trait(x, 'M88 42L66 47', '#4a2c20', 6);
      x.fillStyle = 'rgba(255,255,255,.9)';
      x.fillRect(22, 51, 29, 20);
      x.fillRect(61, 51, 29, 20);
      rond(x, 38, 61, 4.5, 5, NOIR);
      rond(x, 74, 61, 4.5, 5, NOIR);
      trait(x, 'M22 51H51V71H22ZM61 51H90V71H61ZM51 58H61M22 57L10 55M90 57L102 55', '#1d2333', 4.5);
      trait(x, 'M54 72Q51 80 58 80', '#c07a58', 3);
      trait(x, 'M42 93H70', '#7d2f2f', 4.5);
    },
    /* Solange : la policière, seulement la tête. */
    '👮‍♀️': function (x) {
      forme(x, 'M20 42C10 66 12 92 24 102C34 108 40 98 40 90H72C72 98 78 108 88 102C100 92 102 66 92 42Z', '#d9661a');
      forme(x, 'M56 26C32 26 23 42 23 64C23 90 38 106 56 106S89 90 89 64C89 42 80 26 56 26Z', boule(x, 56, 66, 42, PEAU, OMBRE));
      visage(x, 66);
      forme(x, 'M12 24C12 10 34 3 56 3S100 10 100 24C100 32 92 36 88 38H24C20 36 12 32 12 24Z', boule(x, 56, 20, 46, '#4ea6ff', '#1d5fc4'));
      forme(x, 'M24 34H88V44H24Z', '#17408f');
      forme(x, 'M20 43Q56 34 92 43Q88 56 56 52Q24 56 20 43Z', '#0f2d68');
      forme(x, 'M56 10L66 14V22C66 28 60 31 56 33C52 31 46 28 46 22V14Z', '#ffd23f');
    },
    /* Émilie : la princesse, seulement la tête. */
    '👸': function (x) {
      forme(x, 'M56 26C24 26 14 48 14 74C14 96 22 108 34 106H78C90 108 98 96 98 74C98 48 88 26 56 26Z', '#f08a1c');
      forme(x, 'M56 34C34 34 26 48 26 68C26 92 40 107 56 107S86 92 86 68C86 48 78 34 56 34Z', boule(x, 56, 70, 40, PEAU, OMBRE));
      forme(x, 'M24 66C24 44 38 32 56 32S88 44 88 66C78 62 66 54 60 44C52 56 38 64 24 66Z', '#f7a32e');
      visage(x, 72);
      forme(x, 'M22 38L16 12L34 24L44 6L56 22L68 6L78 24L96 12L90 38Q56 28 22 38Z', boule(x, 56, 24, 42, '#ffe98a', '#f0a81c'));
      rond(x, 16, 11, 4, 4, '#ff5d7a');
      rond(x, 44, 6, 4, 4, '#4ec3ff');
      rond(x, 68, 6, 4, 4, '#4ec3ff');
      rond(x, 96, 11, 4, 4, '#ff5d7a');
      rond(x, 56, 27, 5, 5, '#e2264d');
    }
  };
})();
