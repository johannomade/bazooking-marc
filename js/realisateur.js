/* Le réalisateur du mode narratif : regards, réactions des bonshommes, replays au ralenti, lecture du volet.
   Il complète le chef d'orchestre (js/principal.js). Ses textes et ses réglages sont dans js/donnees/narratif.js. */
(function () {
  'use strict';
  var BZ = window.BZ;
  var P = BZ.App.prototype;

  /* Caméra sur le plus touché, répliques. */
  P._regard = function (v, j, direct) {
    var a = j.etat.actif,
      r = this.rendu,
      cam = r.cam;
    if (v.t === 'retour') cam.parti = v.id; // il réapparaît ailleurs : la caméra reste sur le lieu du drame
    if (v.t === 'tour') {
      r.relou = false;
      cam.touche = null;
      cam.parti = null;
      this.touches = {};
    }
    if (v.t === 'degats' && v.par === a && v.id !== a) {
      var c = (this.touches = this.touches || {});
      c[v.id] = (c[v.id] || 0) + v.n;
      if (cam.touche == null || c[v.id] > (c[cam.touche] || 0)) cam.touche = v.id;
    }
    if (direct) this._reagir(v, j);
  };
  /* Ce que ressentent les autres : la victime, celui qui l'a touchée, et ceux qui regardent. */
  P._reagir = function (v, j) {
    var t = this,
      r = this.rendu,
      a = j.etat.actif,
      R = this.rancunes,
      peur = r.relou ? 'nonmerci' : 'cache'; // après l'étudiant relou, personne ne s'accroupit
    function plus(s, f) {
      t.futur.push({ t: s, f: f });
    }
    function humeur(id, h, duree, vers, emotion) {
      var b = j.b(id);
      if ((b.mort && emotion !== 'mort') || b.etat === 'absent') return;
      if (h && b.etat === 'debout' && b.cibleX == null && (id !== j.etat.actif || j.etat.phase === 'resolution'))
        r.acteurs[id].sentir(h, duree + BZ.NARRATIF.plus, vers == null || vers === id ? 0 : j.b(vers).x < b.x ? -1 : 1);
      if (emotion) {
        var l = BZ.EMOTIONS[emotion];
        r.repliquer(id, l[Math.floor(Math.random() * l.length)]);
      }
    }
    function phrase(id, genre) {
      var l = BZ.PUNCHLINES[genre],
        m = (t.motsVus = t.motsVus || {}),
        i = Math.floor(Math.random() * l.length);
      if (m[genre] === i) i = (i + 1) % l.length;
      m[genre] = i;
      r.parler(id, l[i]);
    }
    if (!this.aParle && ((v.t === 'accepte' && !j.b(a).humain) || ((v.t === 'charge' || v.t === 'tir' || v.t === 'colle') && v.id === a))) {
      this.aParle = true;
      phrase(a, 'tir');
    }
    function temoins(x, sauf, n) {
      return j.etat.bonshommes
        .filter(function (b) {
          return !b.mort && b.etat === 'debout' && sauf.indexOf(b.id) < 0;
        })
        .sort(function (p, q) {
          return Math.abs(p.x - x) - Math.abs(q.x - x);
        })
        .slice(0, n);
    }
    if (v.t === 'tour') {
      this.aParle = false;
      this.vus = {};
      var furieux = Object.keys(R).filter(function (i) {
          return R[i] === v.id && !j.b(+i).mort && +i !== v.id;
        }),
        c = j.b(v.id);
      if (furieux.length)
        furieux.slice(0, 2).forEach(function (i) {
          plus(0.5, function () {
            humeur(+i, Math.random() < 0.6 ? 'poing' : 'fache', 2.6, v.id, 'colere');
          });
        });
      else if (Math.random() < 0.5)
        temoins(c.x, [v.id], 1).forEach(function (b) {
          plus(0.5, function () {
            humeur(b.id, 'ennui', 2.4, null, 'ennui');
          });
        });
      return;
    }
    var vus = (this.vus = this.vus || {});
    if (v.t === 'degats' && v.cause !== 'cafe') {
      var parAutre = v.par != null && v.par !== v.id;
      if (parAutre) R[v.id] = v.par;
      if (vus[v.id] || j.b(v.id).mort) return;
      vus[v.id] = 1;
      if (j.b(v.id).pv > 0) phrase(v.id, parAutre || v.cause === 'boss' ? 'touche' : 'auto');
      if (parAutre)
        plus(2.2, function () {
          humeur(v.id, 'poing', 2.4, v.par, null);
        });
      if (!vus.public) {
        vus.public = 1;
        temoins(v.x, [v.id, a], 2).forEach(function (b, i) {
          var venge = R[b.id] === v.id;
          plus(0.7 + i * 0.4, function () {
            humeur(b.id, venge ? 'applaudit' : i ? peur : 'moque', 2, v.id, venge ? 'joie' : i ? 'peur' : 'moque');
          });
        });
      }
    } else if (v.t === 'accroche') {
      plus(1.2, function () {
        humeur(v.id, 'ennui', 2.4, null, 'ennui');
      });
    } else if (v.t === 'mort') {
      phrase(v.id, v.seul ? 'auto' : 'mort');
      delete R[v.id];
      vus.public = 1;
      temoins(v.x, [v.id, a], 2).forEach(function (b, i) {
        var venge = R[b.id] === v.id;
        plus(0.6 + i * 0.4, function () {
          humeur(b.id, venge ? 'applaudit' : peur, 2.2, v.id, venge ? 'joie' : 'choc');
        });
      });
      if (v.par != null && v.par !== v.id)
        plus(1.4, function () {
          humeur(v.par, 'danse', 1.8, null, null);
        });
    } else if (v.t === 'explosion') {
      temoins(v.x, [a], 2).forEach(function (b) {
        var d = Math.abs(b.x - v.x) + Math.abs(b.y - v.y);
        if (d < v.r * 2.2 && !vus[b.id])
          plus(0.5, function () {
            if (!vus[b.id]) {
              vus[b.id] = 1;
              humeur(b.id, peur, 1.8, null, 'peur');
            }
          });
      });
    } else if (v.t === 'bilan' && v.bilan.tir && !v.bilan.touches.length && !vus.public) {
      vus.public = 1;
      if (['mine', 'deplacement'].indexOf(BZ.armeParId(v.bilan.arme).type) < 0) {
        temoins(j.b(a).x, [a], 2).forEach(function (b, i) {
          plus(0.1 + i * 0.4, function () {
            humeur(b.id, 'moque', 2.2, a, 'moque');
          });
        });
      }
    }
  };
  /* De quoi revoir le tir : une copie de la partie prise juste avant, puis les ordres donnés. */
  P._filmer = function () {
    var j = this.jeu,
      e = j.etat,
      f = this.film;
    if (!j.narratif() || this.revue) {
      j.film = null;
      this.film = null;
      return;
    }
    if (e.phase === 'attente') {
      this.film = null;
      j.film = null;
      return;
    }
    if (e.phase !== 'agir' || (f && f.tir)) return;
    if (!f) {
      f = this.film = { vues: [] };
      j.film = [];
    }
    var d = f.vues[f.vues.length - 1];
    if (!d || e.pas - d.pas >= 60) {
      f.vues.push({ pas: e.pas, i: j.film.length, etat: j.copieEtat() });
      if (f.vues.length > 3) f.vues.shift();
    }
  };
  P._film = function (v, j) {
    var f = this.film;
    if (!f || !j.film) return;
    if (v.t === 'tir' || v.t === 'colle') {
      if (!f.tir) {
        f.tir = v.pas;
        var l = f.vues.filter(function (q) {
          return q.pas <= v.pas - 45;
        });
        f.vue = l[l.length - 1] || f.vues[0];
        f.vues = [];
      }
    }
    if (v.t !== 'bilan' || !f.vue) return;
    var q = v.bilan,
      b = j.b(v.id),
      film = {
        base: f.vue.etat,
        journal: j.film.slice(f.vue.i),
        fin: j.etat.pas + 45 + BZ.NARRATIF.plus * 60, // on laisse le temps de voir le résultat
        id: v.id,
        points: q.degats,
        arme: q.arme,
        valeur: q.degats + q.frags * 40
      };
    if (q.degats > 0 && (!this.beau || film.valeur > this.beau.valeur)) this.beau = film;
    this.aFilmer =
      q.degats >= BZ.NARRATIF.replay
        ? { film: film, titre: '↺ Replay : ' + b.nom + ', ' + BZ.armeParId(q.arme).nom + ', ' + q.degats + ' points de dégâts' }
        : null;
  };
  P._projeter = function () {
    var a = this.aFilmer;
    this.aFilmer = null;
    if (!a) return;
    // en accéléré, on garde les replays de Marc et celui de la fin, pas ceux de l'ordinateur
    if (document.hidden || (this.vite && !a.apres && !this.jeu.b(a.film.id).humain)) {
      if (a.apres) a.apres();
      return;
    }
    var j = new BZ.Jeu(JSON.parse(JSON.stringify(a.film.base)));
    this.revue = {
      forts: this._reperer(a.film),
      jeu: j,
      i: 0,
      journal: a.film.journal,
      fin: a.film.fin,
      vitesse: 0.9,
      garde: 0,
      film: true,
      apres: a.apres,
      deLoin: this.rendu.cam.table
    };
    this.reste = 0;
    this.touches = {};
    this.rendu.cam.touche = null;
    this.rendu.cam.table = false;
    this.rendu.charger(j, this.rendu.style);
    this.comm.fin = 0;
    this.ui.phrase(a.titre);
  };
  /* On rejoue le tir en coulisses pour savoir à quels moments le replay devra ralentir : [pas de début, pas de fin]. */
  P._reperer = function (film) {
    var j = new BZ.Jeu(JSON.parse(JSON.stringify(film.base))),
      i = 0,
      n = 0,
      boum = null,
      mort = null,
      pire = { n: 0, pas: null };
    while (j.etat.pas < film.fin && n++ < 4000) {
      while (i < film.journal.length && film.journal[i].p === j.etat.pas) j.ordonner(film.journal[i++]);
      j.ev = [];
      if (!j.pas()) break;
      var pas = j.etat.pas,
        d = 0;
      j.ev.forEach(function (v) {
        if (v.t === 'explosion' && v.par === film.id && boum == null) boum = pas;
        if (v.t === 'degats' && v.par === film.id && v.id !== film.id) d += v.n;
        if (v.t === 'mort' && v.par === film.id && mort == null) mort = pas;
      });
      if (d > pire.n) pire = { n: d, pas: pas };
    }
    var l = [],
      coup = pire.pas == null ? boum : pire.pas;
    if (coup != null) l.push([coup - 12, coup + 22]);
    if (mort != null) l.push([mort - 4, mort + 14]);
    return l;
  };
  /* Vitesse du replay : presque normale, puis très lente autour de l'impact, avec un passage en douceur. */
  P._lent = function () {
    var q = this.revue,
      p = q.jeu.etat.pas + this.reste,
      k = 0;
    q.forts.forEach(function (f) {
      var loin = Math.max(f[0] - p, p - f[1], 0);
      k = Math.max(k, 1 - loin / 10);
    });
    k = k * k * (3 - 2 * k);
    return q.vitesse * Math.pow(BZ.NARRATIF.ralenti / q.vitesse, k);
  };
  /* La caméra commence à se rapprocher un peu avant le ralenti. */
  P._loupe = function () {
    var q = this.revue,
      p = q.jeu.etat.pas;
    return q.forts.some(function (f) {
      return p > f[0] - 40 && p < f[1];
    })
      ? BZ.NARRATIF.loupe
      : 1;
  };
  /* Au ralenti, un pas de jeu dure plusieurs images : on dessine les corps entre deux pas, sinon ils avancent par à-coups.
     Les vraies places sont remises avant le pas suivant, le calcul du jeu n'en sait rien. */
  P._corps = function (j) {
    return j.etat.bonshommes.concat(j.etat.projectiles);
  };
  P._noter = function (j) {
    var m = (this.revue.avant = new Map());
    this._corps(j).forEach(function (o) {
      m.set(o, [o.x, o.y]);
    });
  };
  P._glisser = function (j) {
    var q = this.revue,
      f = Math.min(1, this.reste);
    if (!q.avant) return;
    q.vrai = [];
    this._corps(j).forEach(function (o) {
      var a = q.avant.get(o);
      if (!a || Math.abs(a[0] - o.x) + Math.abs(a[1] - o.y) > 150) return; // nouveau, ou réapparu ailleurs
      q.vrai.push([o, o.x, o.y]);
      o.x = a[0] + (o.x - a[0]) * f;
      o.y = a[1] + (o.y - a[1]) * f;
    });
  };
  P._remettre = function () {
    var q = this.revue;
    (q.vrai || []).forEach(function (v) {
      v[0].x = v[1];
      v[0].y = v[2];
    });
    q.vrai = null;
  };
  /* Curseur posé sur le volet pendant que les autres jouent : le jeu attend. Il faut y entrer exprès. */
  P._lecture = function () {
    var s = this.souris,
      r = this.ui.volet && this.ui.volet(),
      dans = !!(r && s.dedans && s.x > r.left && s.x < r.right && s.y > r.top && s.y < r.bottom);
    var libre = this.jeu.narratif() && !this.jeuDeYo() && !this.calme() && !this.jeu.etat.fini;
    if (!dans || !libre) this.lecture = false;
    else if (!this.dansVolet) this.lecture = true;
    this.dansVolet = dans;
  };
})();
