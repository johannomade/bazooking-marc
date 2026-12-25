/* Tous les bruits et la musique, fabriqués par le code. Rien n'est enregistré ni téléchargé. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var ac = null,
    sortie,
    effets,
    musique,
    bruit,
    reglages = { musique: true, tout: true },
    charge = null;
  function al(a, b) {
    return a + Math.random() * (b - a);
  }

  function demarrer() {
    if (ac) {
      if (ac.state !== 'running') ac.resume();
      return;
    }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    var comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 5;
    comp.connect(ac.destination);
    sortie = ac.createGain();
    sortie.connect(comp);
    effets = ac.createGain();
    effets.gain.value = 0.75;
    effets.connect(sortie);
    musique = ac.createGain();
    musique.connect(sortie);
    bruit = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    var d = bruit.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    appliquer();
  }
  function appliquer() {
    if (!ac) return;
    sortie.gain.setTargetAtTime(reglages.tout ? 0.9 : 0, ac.currentTime, 0.02);
    musique.gain.setTargetAtTime(reglages.musique && !document.hidden ? 0.3 : 0, ac.currentTime, 0.05);
  }

  /* ---- briques ---- */
  function enveloppe(g, t, v, a, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function note(o) {
    // { f, f2, d, v, type, quand, vers, a }
    var t = ac.currentTime + (o.quand || 0),
      s = ac.createOscillator(),
      g = ac.createGain();
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t);
    if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    enveloppe(g, t, o.v || 0.2, o.a || 0.005, o.d);
    s.connect(g);
    g.connect(o.vers || effets);
    s.start(t);
    s.stop(t + o.d + 0.1);
  }
  function souffle(o) {
    // bruit filtré { f, f2, d, v, q, type, quand }
    var t = ac.currentTime + (o.quand || 0),
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = bruit;
    s.loop = true;
    f.type = o.type || 'lowpass';
    f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    enveloppe(g, t, o.v || 0.2, o.a || 0.004, o.d);
    s.connect(f);
    f.connect(g);
    g.connect(o.vers || effets);
    s.start(t, Math.random());
    s.stop(t + o.d + 0.1);
  }

  /* ---- bruit de tir, par nom (champ « son » de armes.js) ---- */
  var TIRS = {
    bazooka: function () {
      souffle({ f: 2600, f2: 240, d: 0.42, v: 0.55 });
      note({ f: 190, f2: 46, d: 0.25, v: 0.5, type: 'triangle' });
      souffle({ f: 900, f2: 2600, d: 0.7, v: 0.12, type: 'bandpass', quand: 0.08 });
    },
    souris: function () {
      note({ f: 1500, f2: 900, d: 0.04, v: 0.25, type: 'square' });
      note({ f: 1200, f2: 700, d: 0.04, v: 0.2, type: 'square', quand: 0.08 });
      souffle({ f: 700, f2: 2200, d: 0.22, v: 0.2, type: 'bandpass' });
    },
    clavier: function () {
      note({ f: 523, d: 0.08, v: 0.12, type: 'square' });
      note({ f: 784, d: 0.1, v: 0.12, type: 'square', quand: 0.07 });
    },
    batterie: function () {
      note({ f: 90, f2: 70, d: 0.2, v: 0.4, type: 'triangle' });
      souffle({ f: 5200, f2: 3000, d: 0.9, v: 0.07, type: 'highpass' });
    },
    imprimante: function () {
      for (var i = 0; i < 6; i++)
        note({ f: i % 2 ? 340 : 420, f2: i % 2 ? 420 : 340, d: 0.09, v: 0.13, type: 'sawtooth', quand: i * 0.11 });
    },
    tampon: function () {
      souffle({ f: 500, f2: 120, d: 0.14, v: 0.5 });
    },
    cle: function () {
      [880, 1174, 880].forEach(function (f, i) {
        note({ f: f, d: 0.07, v: 0.13, type: 'triangle', quand: i * 0.09 });
      });
    },
    ciseaux: function () {
      souffle({ f: 4200, f2: 6500, d: 0.08, v: 0.25, type: 'highpass' });
      souffle({ f: 5200, f2: 7500, d: 0.09, v: 0.3, type: 'highpass', quand: 0.13 });
    },
    disque: function () {
      note({ f: 300, f2: 1300, d: 0.35, v: 0.13, type: 'sawtooth' });
    },
    barrette: function () {
      souffle({ f: 1400, f2: 3800, d: 0.16, v: 0.28, type: 'bandpass', q: 3 });
    },
    apocalypse: function () {
      for (var i = 0; i < 26; i++) note({ f: al(300, 2400), d: 0.05, v: 0.1, type: 'square', quand: i * 0.07 });
      note({ f: 70, f2: 38, d: 2.4, v: 0.5, type: 'sawtooth' });
    },
    trophee: function () {
      [392, 392, 392, 311, 262].forEach(function (f, i) {
        note({ f: f, f2: i === 4 ? 120 : f, d: i === 4 ? 0.9 : 0.14, v: 0.2, type: 'sawtooth', quand: i * 0.17 });
      });
    },
    tickets: function () {
      [1318, 1568].forEach(function (f, i) {
        note({ f: f, d: 0.16, v: 0.2, type: 'triangle', quand: i * 0.11 });
      });
      souffle({ f: 900, f2: 2600, d: 0.3, v: 0.2, type: 'bandpass' });
    },
    etudiant: function () {
      [300, 380, 330, 260].forEach(function (f, i) {
        note({ f: f, f2: f * 0.86, d: 0.09, v: 0.16, type: 'sawtooth', quand: i * 0.1 });
      });
    }
  };
  var COUPS = {
    clavier: function () {
      souffle({ f: al(1800, 3200), d: 0.035, v: 0.42, type: 'bandpass', q: 2 });
      note({ f: al(150, 230), f2: 90, d: 0.05, v: 0.2, type: 'square' });
    },
    disque: function () {
      note({ f: 900, f2: 2400, d: 0.22, v: 0.12, type: 'sawtooth' });
      souffle({ f: 5000, d: 0.16, v: 0.16, type: 'highpass' });
    }
  };
  function explosion(r) {
    var k = Math.min(1.35, r / 92);
    souffle({ f: 5200, f2: 700, d: 0.12, v: 0.5 * k, type: 'lowpass' });
    souffle({ f: 1500, f2: 55, d: 0.95 * k, v: 0.95 * k });
    note({ f: 130, f2: 27, d: 0.7 * k, v: 0.85 * k });
    for (var i = 0; i < 7; i++)
      souffle({ f: al(900, 3200), d: 0.05, v: al(0.04, 0.13), type: 'bandpass', q: 3, quand: 0.25 + i * al(0.06, 0.12) });
  }

  var parleT = 0;
  function evenement(v, jeu) {
    if (!ac || !reglages.tout) return;
    if (v.t !== 'charge' && (v.t === 'tir' || v.t === 'finTour')) finCharge();
    var b = v.id != null ? jeu.b(v.id) : null;
    switch (v.t) {
      case 'charge':
        debutCharge(BZ.armeParId(b.arme));
        break;
      case 'tir':
        var a = BZ.armeParId(v.arme);
        (TIRS[a.son] || TIRS.bazooka)();
        break;
      case 'bossAlarme':
        for (i = 0; i < 6; i++) note({ f: i % 2 ? 460 : 620, f2: i % 2 ? 620 : 460, d: 0.5, v: 0.17, type: 'sawtooth', quand: i * 0.52 });
        break;
      case 'bossArrive':
        note({ f: 60, f2: 130, d: 2, v: 0.6, type: 'sawtooth' });
        souffle({ f: 300, f2: 2400, d: 1.8, v: 0.4, a: 0.4 });
        break;
      case 'bossAttaque':
        souffle({ f: 1200, f2: 4200, d: 0.8, v: 0.35, type: 'bandpass' });
        note({ f: 110, f2: 82, d: 0.6, v: 0.35, type: 'sawtooth' });
        break;
      case 'bossDegats':
        note({ f: 520, f2: 180, d: 0.18, v: 0.25, type: 'square' });
        note({ f: 1380, f2: 900, d: 0.22, v: 0.12, type: 'triangle' });
        break;
      case 'bossMort':
        explosion(230);
        break;
      case 'surchauffe':
        // elle siffle de plus en plus aigu, jusqu'à l'explosion
        note({ f: 240, f2: 1900, d: v.d, v: 0.13, type: 'sawtooth', a: 0.3 });
        souffle({ f: 500, f2: 6500, d: v.d, v: 0.22 });
        break;
      case 'ovation':
        for (var q = 0; q < 90; q++)
          souffle({ f: al(900, 2600), d: 0.05, v: al(0.05, 0.16), type: 'bandpass', q: 1.5, quand: (q / 90) * v.d + al(0, 0.05) });
        [523, 659, 784, 1046, 784, 1046, 1318].forEach(function (f, i) {
          note({ f: f, d: i > 5 ? 0.7 : 0.2, v: 0.17, type: 'triangle', quand: [0, 0.14, 0.28, 0.42, 0.7, 0.84, 0.98][i] });
        });
        break;
      case 'bossPart':
        souffle({ f: 2600, f2: 300, d: 1.2, v: 0.35 });
        break;
      case 'acideGicle':
        souffle({ f: 900, f2: 3800, d: 0.45, v: 0.4, type: 'bandpass' });
        souffle({ f: 5200, d: 1.1, v: 0.12, type: 'highpass', quand: 0.1 });
        break;
      case 'acideBrulant':
      case 'cafeBrulant':
        souffle({ f: 1500, f2: 300, d: 0.35, v: 0.35 });
        souffle({ f: 6200, d: 0.5, v: 0.1, type: 'highpass', quand: 0.05 });
        break;
      case 'choix':
        [784, 988, 1175, 1568].forEach(function (f, i) {
          note({ f: f, d: 0.16, v: 0.16, type: 'triangle', quand: i * 0.07 });
        });
        break;
      case 'coup':
        a = BZ.armeParId(v.arme);
        (COUPS[a.son] || COUPS.clavier)();
        break;
      case 'explosion':
        explosion(v.r);
        if (BZ.armeParId(v.arme).type === 'marcheur')
          for (var i = 0; i < 9; i++) souffle({ f: al(2500, 6000), d: 0.09, v: 0.1, type: 'bandpass', q: 2, quand: 0.15 + i * 0.07 });
        break;
      case 'rebond':
        if (v.force > 1.8) {
          note({
            f: BZ.armeParId(v.arme).type === 'ricochet' ? al(1700, 2300) : al(260, 340),
            f2: BZ.armeParId(v.arme).type === 'ricochet' ? 1200 : 120,
            d: 0.09,
            v: Math.min(0.26, v.force * 0.04),
            type: 'triangle'
          });
        }
        break;
      case 'saut':
        var hs = Math.abs(v.vy) / 7.6;
        note({ f: 240, f2: 380 + 420 * hs, d: 0.1 + 0.12 * hs, v: 0.17, type: 'triangle' });
        souffle({ f: 500, f2: 1500, d: 0.16 * hs, v: 0.13, type: 'bandpass' });
        break;
      case 'atterrit':
        if (v.h > 26) souffle({ f: 420, f2: 100, d: 0.12, v: Math.min(0.5, 0.12 + v.h / 500) });
        break;
      case 'cogne':
        souffle({ f: 620, f2: 110, d: 0.13, v: Math.min(0.5, v.force * 0.05) });
        note({ f: 150, f2: 60, d: 0.1, v: Math.min(0.4, v.force * 0.04), type: 'triangle' });
        break;
      case 'solBureau':
        souffle({ f: 320, f2: 50, d: 0.45, v: 0.8 });
        note({ f: 95, f2: 34, d: 0.4, v: 0.7 });
        break;
      case 'attrape':
        souffle({ f: 5200, f2: 2600, d: 0.4, v: 0.16, type: 'highpass' });
        note({ f: 520, f2: 980, d: 0.14, v: 0.2, type: 'triangle' });
        break;
      case 'refile':
        souffle({ f: 600, f2: 2000, d: 0.18, v: 0.2, type: 'bandpass' });
        break;
      case 'touche':
        note({ f: 700, f2: 260, d: 0.07, v: 0.2, type: 'square' });
        break;
      case 'impact':
        souffle({ f: 1300, d: 0.04, v: 0.12, type: 'bandpass' });
        break;
      case 'plante':
        note({ f: 420, f2: 160, d: 0.1, v: 0.3, type: 'triangle' });
        souffle({ f: 2400, d: 0.05, v: 0.25, type: 'bandpass' });
        break;
      case 'brise':
        for (i = 0; i < 6; i++) note({ f: al(1800, 4600), d: 0.1, v: 0.07, type: 'triangle', quand: i * 0.025 });
        break;
      case 'tampon':
        if (v.touches.length) {
          souffle({ f: 900, f2: 90, d: 0.25, v: 0.95 });
          note({ f: 170, f2: 44, d: 0.25, v: 0.7 });
        }
        break;
      case 'mort':
        [440, 392, 330, 220].forEach(function (f, i) {
          note({ f: f, f2: f * 0.94, d: 0.13, v: 0.12, type: 'square', quand: 0.25 + i * 0.12 });
        });
        break;
      case 'bip':
        [0, 0.13, 0.26].forEach(function (q) {
          note({ f: 1900, d: 0.06, v: 0.22, type: 'square', quand: q });
        });
        break;
      case 'jet':
        note({ f: 90, f2: 210, d: 0.9, v: 0.2, type: 'sawtooth' });
        souffle({ f: 900, f2: 1900, d: 0.9, v: 0.25, type: 'bandpass' });
        break;
      case 'jetFin':
        souffle({ f: 1800, f2: 300, d: 0.35, v: 0.2, type: 'bandpass' });
        break;
      case 'jetVide':
        note({ f: 240, f2: 90, d: 0.3, v: 0.2, type: 'sawtooth' });
        break;
      case 'cable':
        note({ f: 300, f2: 1100, d: 0.09, v: 0.16, type: 'sawtooth' });
        note({ f: 1500, d: 0.03, v: 0.22, type: 'square', quand: 0.09 });
        break;
      case 'cableFin':
        note({ f: 900, f2: 400, d: 0.08, v: 0.13, type: 'triangle' });
        break;
      case 'cableRate':
        note({ f: 220, f2: 150, d: 0.15, v: 0.14, type: 'square' });
        break;
      case 'caisse':
        note({ f: 660, d: 0.1, v: 0.09 });
        note({ f: 990, d: 0.18, v: 0.09, quand: 0.1 });
        break;
      case 'ramasse':
        [523, 659, 784, 1046].forEach(function (f, i) {
          note({ f: f, d: 0.09, v: 0.14, type: 'triangle', quand: i * 0.06 });
        });
        break;
      case 'soin':
        [523, 784, 659, 1046].forEach(function (f, i) {
          note({ f: f, d: 0.16, v: 0.14, quand: i * 0.09 });
        });
        break;
      case 'retour':
        [262, 392, 523].forEach(function (f, i) {
          note({ f: f, d: 0.2, v: 0.12, type: 'triangle', quand: i * 0.08 });
        });
        break;
      case 'coupe':
        TIRS.ciseaux();
        break;
      case 'colle':
        note({ f: 200, f2: 90, d: 0.12, v: 0.3, type: 'triangle' });
        souffle({ f: 900, f2: 200, d: 0.16, v: 0.3, quand: 0.02 });
        break;
      case 'plouf':
        souffle({ f: 1100, f2: 240, d: 0.5, v: 0.45 });
        note({ f: 480, f2: 120, d: 0.3, v: 0.2 });
        break;
      case 'mortSubite':
        souffle({ f: 160, f2: 900, d: 3.6, v: 0.7, a: 0.6 });
        [0, 0.45, 0.9, 1.35].forEach(function (q) {
          note({ f: 392, f2: 587, d: 0.36, v: 0.16, type: 'sawtooth', quand: q });
        });
        break;
      case 'montee':
        souffle({ f: 240, f2: 620, d: 1.4, v: 0.3, a: 0.3 });
        for (i = 0; i < 6; i++) note({ f: al(180, 320), f2: al(420, 700), d: 0.09, v: 0.1, quand: i * 0.2 });
        break;
      // la grande intro (js/histoire.js)
      case 'introMatin':
        for (i = 0; i < 9; i++) note({ f: al(2300, 2900), f2: al(3000, 3900), d: 0.07, v: 0.07, quand: Math.floor(i / 3) * 0.62 + (i % 3) * 0.1 });
        break;
      case 'introCoucou': // l'horloge fait coucou
        [784, 622].forEach(function (f, i) {
          note({ f: f, f2: f * 0.97, d: 0.16, v: 0.24, quand: i * 0.2, a: 0.02 });
          note({ f: f * 2, d: 0.12, v: 0.05, quand: i * 0.2, a: 0.02 });
        });
        break;
      case 'introRonfle':
        souffle({ f: 260, f2: 520, d: 0.75, v: 0.3, a: 0.3, type: 'bandpass', q: 2 });
        note({ f: 62, f2: 84, d: 0.7, v: 0.16, type: 'sawtooth', a: 0.25 });
        note({ f: 900, f2: 520, d: 0.5, v: 0.05, quand: 0.95, a: 0.1 });
        break;
      case 'introPanne':
        souffle({ f: 3800, f2: 300, d: 0.5, v: 0.5 });
        note({ f: 620, f2: 38, d: 1.5, v: 0.3, type: 'sawtooth' });
        note({ f: 130, f2: 40, d: 0.4, v: 0.5 });
        break;
      case 'introGrillon':
        for (i = 0; i < 4; i++) note({ f: 4300, f2: 4500, d: 0.03, v: 0.09, type: 'triangle', quand: i * 0.05 });
        break;
      case 'introPouet': // un klaxon de clown ; h = hauteur
        note({ f: 240 * v.h, f2: 300 * v.h, d: 0.11, v: 0.17, type: 'sawtooth', a: 0.02 });
        note({ f: 300 * v.h, f2: 205 * v.h, d: 0.2, v: 0.17, type: 'sawtooth', quand: 0.11, a: 0.01 });
        souffle({ f: 900 * v.h, d: 0.24, v: 0.12, type: 'bandpass', q: 5 });
        break;
      case 'introRessort': // boïng
        for (i = 0; i < 8; i++)
          note({ f: i % 2 ? 210 + i * 26 : 430 + i * 26, f2: i % 2 ? 430 + i * 26 : 210 + i * 26, d: 0.055, v: 0.27 * (1 - i / 9), type: 'triangle', quand: i * 0.055 });
        break;
      case 'introSifflet': // un sifflet à coulisse, qui monte ou qui descend
        note({ f: v.haut ? 420 : 2100, f2: v.haut ? 2300 : 380, d: 0.45, v: 0.2, a: 0.03 });
        break;
      case 'introBonk':
        note({ f: 420, f2: 150, d: 0.14, v: 0.55, type: 'triangle' });
        note({ f: 1130, f2: 900, d: 0.3, v: 0.14, type: 'triangle' });
        souffle({ f: 700, f2: 120, d: 0.1, v: 0.5 });
        break;
      case 'introTrombone': // pouêt, pouêt, pouêêêt
        [311, 294, 262].forEach(function (f, i) {
          note({ f: f, f2: i === 2 ? 210 : f * 0.97, d: i === 2 ? 0.5 : 0.15, v: 0.17, type: 'sawtooth', quand: i * 0.19, a: 0.02 });
        });
        break;
      case 'introCrie': // il râle dans une langue inconnue ; h = hauteur de sa voix
        for (i = 0; i < 6; i++) {
          var fc = al(210, 420) * v.h;
          note({ f: fc, f2: fc * al(0.7, 1.4), d: 0.05, v: 0.16, type: i % 2 ? 'square' : 'sawtooth', quand: i * 0.06 });
        }
        break;
      case 'introArme':
        souffle({ f: 2600, d: 0.05, v: 0.5, type: 'bandpass', q: 3 });
        note({ f: 190, f2: 70, d: 0.14, v: 0.5, type: 'triangle' });
        souffle({ f: 4200, d: 0.06, v: 0.4, type: 'bandpass', q: 3, quand: 0.13 });
        break;
      case 'tempsEcoule':
        [0, 0.12].forEach(function (q) {
          note({ f: 220, d: 0.09, v: 0.2, type: 'square', quand: q });
        });
        break;
      case 'parle':
        if (ac.currentTime - parleT > 0.6) {
          parleT = ac.currentTime;
          for (i = 0; i < 5; i++) {
            var f = al(190, 330);
            note({ f: f, f2: f * al(0.8, 1.25), d: 0.08, v: 0.13, type: 'sawtooth', quand: i * 0.1 });
          }
        }
        break;
    }
  }

  function debutCharge(a) {
    finCharge();
    if (!a || !a.charge) return;
    var s = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime;
    s.type = 'triangle';
    s.frequency.setValueAtTime(150, t);
    s.frequency.exponentialRampToValueAtTime(820, t + a.charge);
    g.gain.setValueAtTime(0.02, t);
    g.gain.linearRampToValueAtTime(0.15, t + a.charge);
    s.connect(g);
    g.connect(effets);
    s.start(t);
    s.stop(t + a.charge + 0.3);
    charge = { s: s, g: g };
  }
  function finCharge() {
    if (!charge) return;
    try {
      charge.g.gain.setTargetAtTime(0, ac.currentTime, 0.015);
      charge.s.stop(ac.currentTime + 0.1);
    } catch (e) {
      /* déjà arrêté */
    }
    charge = null;
  }

  /* ---------------------------------------------------------------- musique
     Morceau original en ré mineur : basse nerveuse, caisse « agrafeuse »,
     clochettes d'open space. Quatre parties de quatre mesures, en boucle. */
  var RE = 146.83;
  function hz(n) {
    return RE * Math.pow(2, n / 12);
  }
  var ACCORDS = [0, 0, -4, -2, 0, 3, -4, -5, 5, 5, 0, 0, -4, -2, 0, -5];
  var BASSE = [0, null, 0, 12, null, 0, 7, null, 0, null, 12, 0, null, 10, 7, null];
  var CHANT = [
    [12, null, 15, null, 14, null, null, 10, 12, null, null, null, 7, null, 10, null],
    [12, null, 15, null, 19, null, null, 17, 15, null, 14, null, 10, null, null, null],
    [8, null, 12, null, 15, null, 12, null, 20, null, 19, null, 15, null, 12, null],
    [10, null, 14, null, 17, null, 14, null, 22, null, 21, null, 17, null, null, null],
    [24, null, null, 22, null, null, 19, null, 24, null, null, 26, null, null, 27, null],
    [27, null, null, 26, null, null, 22, null, 19, null, null, null, 15, null, 17, null],
    [20, null, null, 19, null, null, 15, null, 20, null, 22, null, 24, null, null, null],
    [19, null, 21, null, 19, null, 14, null, 13, null, 14, null, 16, null, 19, null]
  ];
  var mus = { pas: 0, quand: 0, tension: 0, tempo: 118, joue: false };
  function planifier() {
    if (!ac || !mus.joue || ac.state !== 'running') return;
    if (document.hidden || !reglages.musique || !reglages.tout) {
      mus.quand = 0;
      return;
    }
    if (mus.quand < ac.currentTime) mus.quand = ac.currentTime + 0.06;
    var but = [118, 138, 158][mus.tension];
    mus.tempo += (but - mus.tempo) * 0.06;
    while (mus.quand < ac.currentTime + 0.22) {
      unPas(mus.pas, mus.quand - ac.currentTime);
      mus.quand += 60 / mus.tempo / 4;
      mus.pas = (mus.pas + 1) % 256;
    }
  }
  function unPas(n, q) {
    var s = n % 16,
      m = Math.floor(n / 16),
      acc = ACCORDS[m],
      part = Math.floor(m / 4),
      T = mus.tension,
      v;
    if (s === 0 || s === 8 || (s === 10 && m % 2) || (T && s % 4 === 0)) {
      note({ f: 150, f2: 42, d: 0.16, v: 0.75, quand: q, vers: musique });
    }
    if (s === 4 || s === 12) {
      souffle({ f: 1900, d: 0.11, v: 0.5, type: 'bandpass', q: 0.9, quand: q, vers: musique });
      note({ f: 210, f2: 120, d: 0.07, v: 0.3, type: 'triangle', quand: q, vers: musique });
    }
    if (s % 2 === 0 || T)
      souffle({ f: 7600, d: s % 4 === 2 ? 0.07 : 0.025, v: s % 4 === 2 ? 0.17 : 0.1, type: 'highpass', quand: q, vers: musique });
    if (m % 4 === 3 && s > 11) souffle({ f: 900 + s * 90, d: 0.06, v: 0.3, type: 'bandpass', quand: q, vers: musique });
    v = BASSE[(s + (part === 2 ? 2 : 0)) % 16];
    if (v != null) {
      note({ f: hz(acc + v - 12), d: 0.13, v: 0.34, type: 'sawtooth', quand: q, vers: musique });
      note({ f: hz(acc + v - 24), d: 0.15, v: 0.42, quand: q, vers: musique });
    }
    if (s === 2 || s === 6 || s === 11)
      [0, 3, 7].forEach(function (k) {
        note({
          f: hz(acc + 12 + (k === 3 && (acc === -4 || acc === -2 || acc === 3) ? 4 : k)),
          d: 0.07,
          v: 0.085,
          type: 'square',
          quand: q,
          vers: musique
        });
      });
    if (part > 0) {
      v = CHANT[(part === 1 ? m % 4 : part === 2 ? 4 + (m % 4) : (m % 2 ? 5 : 2) - (m % 4 > 1 ? 1 : 0)) % 8][s];
      if (v != null) {
        note({ f: hz(v + 12), d: 0.17, v: 0.13, type: part === 2 ? 'square' : 'triangle', quand: q, vers: musique, a: 0.008 });
        note({ f: hz(v + 24.06), d: 0.1, v: 0.045, type: 'triangle', quand: q, vers: musique });
      }
    }
    if (T === 2 && s % 2) note({ f: hz(acc + 24 + (s % 4 === 1 ? 0 : 7)), d: 0.05, v: 0.06, type: 'square', quand: q, vers: musique });
  }
  setInterval(planifier, 60);
  document.addEventListener('visibilitychange', appliquer);

  BZ.Son = {
    demarrer: demarrer,
    evenement: evenement,
    finCharge: finCharge,
    reglages: function () {
      return reglages;
    },
    regler: function (r) {
      reglages = r;
      appliquer();
      if (!r.tout) finCharge();
    },
    musique: function (oui) {
      mus.joue = oui;
      if (oui && !mus.quand) mus.pas = 0;
    },
    tension: function (n) {
      mus.tension = n;
    },
    /* « À toi de jouer » : trois petites notes douces. */
    aToi: function () {
      if (ac && reglages.tout)
        [
          [587, 0],
          [880, 0.12],
          [1174, 0.24]
        ].forEach(function (q) {
          note({ f: q[0], d: 0.26, v: 0.13, quand: q[1], type: 'triangle' });
        });
    },
    clic: function () {
      if (ac && reglages.tout) note({ f: 880, f2: 620, d: 0.04, v: 0.09, type: 'triangle' });
    },
    tic: function () {
      if (ac && reglages.tout) note({ f: 1250, d: 0.03, v: 0.1, type: 'square' });
    },
    fin: function (gagne) {
      if (!ac || !reglages.tout) return;
      (gagne ? [294, 370, 440, 587, 740, 880] : [440, 415, 392, 370, 349, 294]).forEach(function (f, i) {
        note({ f: f, d: gagne ? 0.24 : 0.3, v: 0.2, type: 'triangle', quand: i * 0.14 });
        note({ f: f / 2, d: 0.24, v: 0.14, type: 'square', quand: i * 0.14 });
      });
    },
    etat: function () {
      return {
        pret: !!ac,
        etat: ac && ac.state,
        sortie: ac ? sortie.gain.value : 0,
        musique: ac ? musique.gain.value : 0,
        joue: mus.joue,
        tension: mus.tension,
        tempo: mus.tempo,
        pas: mus.pas
      };
    },
    /* Pour les essais : niveau sonore réel à la sortie. */
    sonde: function () {
      if (!ac) return null;
      var a = ac.createAnalyser();
      a.fftSize = 2048;
      sortie.connect(a);
      return function () {
        var d = new Float32Array(2048),
          m = 0;
        a.getFloatTimeDomainData(d);
        for (var i = 0; i < 2048; i++) m = Math.max(m, Math.abs(d[i]));
        return m;
      };
    }
  };
})();
