/* Le commentateur : choisit une phrase au bon moment. Les phrases sont dans js/donnees/phrases.js. */
(function () {
  'use strict';
  var BZ = (window.BZ = window.BZ || {});
  var parMoment = {},
    dernieres = {};
  BZ.PHRASES.forEach(function (p) {
    (parMoment[p[1]] = parMoment[p[1]] || []).push(p);
  });

  /* « de {A} » devient « d’Émilie », « que {A} » devient « qu’Émilie ». */
  function placer(txt, cle, nom) {
    txt = txt.replace(/\{moi\}/g, BZ.nomMoi());
    if (!nom) return txt;
    if (/^L’/.test(nom)) txt = txt.replace(new RegExp(' de \\{' + cle + '\\}', 'g'), ' de l' + nom.slice(1)); // « Victoire de l’équipe des rouges »
    var voyelle = /^[aeiouyéèêhAEIOUÉÈÊH]/.test(nom) && !/^Y/.test(nom);
    if (voyelle)
      txt = txt
        .replace(new RegExp('\\b([dD])e \\{' + cle + '\\}', 'g'), '$1’' + nom)
        .replace(new RegExp('\\b([qQ])ue \\{' + cle + '\\}', 'g'), '$1u’' + nom);
    return txt.replace(new RegExp('\\{' + cle + '\\}', 'g'), nom);
  }

  /* Ce que le volet des commentaires écrit quand ce n'est pas un tir : le fait, sans la blague. Rien ici = rien dans le volet. */
  var FAITS = {
    noyade: '{A} se noie dans le café.',
    table: '{A} tombe du bureau.',
    temps: 'Temps écoulé : le coup de {A} part tout seul.',
    caisse: 'Une caisse tombe du ciel.',
    ramasse: '{A} ramasse une caisse.',
    soin: '{A} se soigne.',
    mortSubite: 'La mort subite commence.',
    montee: 'Le café monte.',
    leader: '{A} passe en tête.',
    dernier: '{A} reste seul en vie dans son équipe.',
    surnom: '{A} gagne un surnom : {B}.',
    egalite: 'Égalité.',
    victoire: '{A} gagne la partie.',
    defaite: '{A} gagne la partie.',
    bossAlarme: 'La machine à café est en panne.',
    bossArrive: 'La machine en panne arrive : il faut tirer dessus pour la réparer.',
    bossPart: 'La machine à café s’en va.',
    choix: '{A} dispose maintenant {B}.'
  };

  /* Qui a tiré, sur qui, avec quoi : toujours en tête du commentaire. */
  var DUEL =
    /^(frag|premierFrag|autoFrag|multiFrag|groupe|grosDegats|autoDegats|chute|rate|rateYo|touche|piege|range|tampon|copier|etudiant|trophee|apocalypse|tickets|bossTouche|bossMort|perdu)$/;
  function pastille(nom, couleur) {
    return '<b class="qui" style="background:' + couleur + '">' + nom + '</b>';
  }
  function points(n, mot) {
    return '<strong>' + n + ' ' + (mot || 'point') + (n > 1 ? 's' : '') + '</strong>';
  }
  /* Une vraie phrase : « Jocelyn a bazooké Joe pour 100 points », « Titi a lancé une patate chaude à Marc, qui prend 200 points ».
     vers = liste de { qui: pastille, n: dégâts } ; auto = dégâts que le tireur s'est faits. fini = tout est retombé. */
  function duel(de, vers, arme, auto, fini) {
    var p = (arme && arme.phrase) || ['a touché', 'pour'],
      nom = arme ? ' <em>' + arme.nom + '</em>' : '',
      t = de + ' ',
      reste = 0;
    if (vers.length > 4) {
      reste = vers.length - 3;
      vers = vers.slice(0, 3);
    }
    if (vers.length === 1) {
      t += p[0] + ' ' + vers[0].qui;
      if (vers[0].n) t += (p[1] === 'pour' ? ' pour ' : ', qui prend ') + points(vers[0].n, p[2]);
    } else if (vers.length)
      t +=
        p[0] +
        ' ' +
        vers
          .map(function (q) {
            return q.qui + (q.n ? ' (' + points(q.n, p[2]) + ')' : '');
          })
          .join(', ') +
        (reste ? ' et ' + reste + (reste > 1 ? ' autres' : ' autre') : '');
    else if (arme && arme.type === 'mine') t += 'a posé' + nom;
    else if (auto) return '<div class="duel">' + t + 's’est infligé ' + points(auto, p[2]) + ' avec' + nom + '</div>';
    else t += fini ? 'n’a touché personne avec' + nom : 'sort' + nom;
    if (auto) t += ' et s’est infligé ' + points(auto, p[2]);
    return '<div class="duel">' + t + '</div>';
  }
  function machine() {
    return pastille('☕ ' + BZ.REGLAGES.boss.nom, '#ff8a7a');
  }

  function Commentateur(montrer) {
    this.montrer = montrer;
    this.recommencer();
  }
  BZ.Commentateur = Commentateur;
  var P = Commentateur.prototype;
  P.recommencer = function () {
    this.fin = 0;
    this.prio = 0;
    this.t = 0;
    this.meneur = null;
    this.mort1 = false;
    this.prevenu = {};
    this.noyes = 0;
    this.fil = [];
    this.ctx = null;
    this._tour();
  };
  P._tour = function () {
    this.dit = null;
    this.coups = {};
    this.auto = 0;
    this.note = false;
    this.coupe = this.enPanne = false;
    this.arme = this.cible = null;
    this.surBoss = 0;
    this.arroses = {};
    this.tournee = null;
  };

  P.dire = function (moment, A, B, prio) {
    var l = parMoment[moment];
    if (!l) return;
    if (moment === 'rateYo' && this.j && this.j.b(0).surnom !== 'Champion d’absentéisme')
      l = l.filter(function (q) { return q[0] !== 422; }); // ce jeu de mots ne va qu'au champion d'absentéisme
    if (this.t < this.fin - 1.2 - BZ.NARRATIF.plus && prio <= this.prio) return; // on laisse finir la phrase en cours
    var i = Math.floor(Math.random() * l.length),
      p;
    if (l[i][0] === dernieres[moment]) i = (i + 1) % l.length; // jamais deux fois de suite la même
    p = l[i];
    dernieres[moment] = p[0];
    this.prio = prio;
    this.fin = this.t + 3.6 + BZ.NARRATIF.plus;
    var txt = placer(placer(p[2], 'A', A), 'B', B)
        .replace(/« /g, '«\u00a0')
        .replace(/ ([»:!?])/g, '\u00a0$1'),
      l0 = { p: txt, tete: this.ctx && this.ctx.tete, c: this.ctx && this.ctx.couleur, g: prio };
    l0.fait = FAITS[moment] ? placer(placer(FAITS[moment], 'A', A), 'B', B) : '';
    this.fil.push(l0);
    if (this.fil.length > 40) this.fil.shift();
    if (prio >= 3 && !/^boss(Arrive|Attaque|Frag|Alarme)$/.test(moment)) this.dit = l0; // le mot du tir en cours
    if (this.j && DUEL.test(moment)) {
      this._entete(l0, this.j);
      this._seule(l0, this.j);
    }
    this._ecrire(l0);
    return l0;
  };
  P.reprendre = function () {
    if (this.enCours && this.fin) this._ecrire(this.enCours);
  };
  P._ecrire = function (l) {
    this.enCours = l;
    // sans dégâts, pas de grande phrase : juste la petite blague. Le nombre de frags n'est écrit que dans le volet.
    this.montrer(l.duel ? (l.vide ? '' : l.duel) + '<div class="mot">' + l.p + '</div>' : l.p);
  };
  /* Un tir = une seule ligne dans le volet, même s'il a eu plusieurs commentaires. */
  P._seule = function (l, j) {
    l.tour = j.etat.tour;
    this.fil.forEach(function (q) {
      if (q.duel && q.tour === l.tour) q.double = q !== l;
    });
  };
  P._entete = function (l, j, fini) {
    l.duel = this._duel(j, fini);
    l.vide = !this.surBoss && !this.auto && !Object.keys(this.coups).length;
    var a = this.arme && BZ.armeParId(this.arme);
    l.rate = l.vide && !(a && /^(mine|deplacement)$/.test(a.type)); // poser une clé ou déplacer quelqu'un, ce n'est pas rater
  };
  /* Une ligne du volet : la phrase du tir sans la blague, ou juste la blague si le tir est raté. '' = rien à écrire. */
  BZ.ligneVolet = function (l) {
    return l.double ? '' : l.rate ? l.p : l.duel || l.fait || '';
  };
  /* L'en-tête du tir en cours : attaquant, attaqués avec leurs dégâts, arme. */
  P._duel = function (j, fini) {
    var a = j.actif(),
      t = this,
      arme = this.arme && BZ.armeParId(this.arme),
      l = Object.keys(this.coups)
        .sort(function (x, y) {
          return t.coups[y] - t.coups[x];
        })
        .map(function (i) {
          return { qui: pastille(j.b(+i).nom, j.b(+i).couleur), n: t.coups[i] };
        });
    if (!a) return '';
    if (this.surBoss) l.unshift({ qui: machine(), n: this.surBoss });
    if (!l.length && this.cible != null) l.push({ qui: pastille(j.b(this.cible).nom, j.b(this.cible).couleur) });
    return duel(pastille(a.nom, a.couleur), l, arme, this.auto, fini);
  };
  P.avancer = function (dt) {
    this.t += dt;
    if (this.fin && this.t > this.fin) {
      this.fin = 0;
      this.prio = 0;
      this.montrer('');
    }
  };

  P.evenement = function (v, j) {
    var e = j.etat,
      b = v.id != null ? j.b(v.id) : null,
      n = b && b.nom,
      actif = j.actif(),
      a = actif && actif.nom,
      narr = j.narratif();
    this.ctx = actif;
    this.j = j;
    if (v.t === 'tour') this._tour();
    if (v.t === 'tir' || v.t === 'colle') this.arme = v.arme || (actif && actif.arme);
    if (v.t === 'colle' && v.cible !== v.id) this.cible = v.cible;
    if (v.t === 'bossDegats' && actif && v.par === actif.id) this.surBoss += v.n;
    if (v.t === 'degats' && v.cause === 'boss') {
      this.arroses[v.id] = (this.arroses[v.id] || 0) + v.n;
      if (this.tournee) {
        this.tournee.duel = this._cafe(j);
        this.tournee.vide = false;
        if (this.enCours === this.tournee && this.fin) this._ecrire(this.tournee);
      }
      return;
    }
    if (v.t === 'mort' && v.par != null && e.bilan) {
      e.victimes = e.victimes || {};
      var kv = v.cause === 'cafe' ? 'cafe' : e.bilan.arme;
      if (kv) e.victimes[kv] = (e.victimes[kv] || 0) + 1;
    } else if (v.t === 'mort' && v.cause === 'cafe') {
      e.victimes = e.victimes || {};
      e.victimes.cafe = (e.victimes.cafe || 0) + 1;
    }
    if (v.t === 'degats' && actif) {
      if (v.par === actif.id && v.id !== actif.id) this.coups[v.id] = (this.coups[v.id] || 0) + v.n;
      else if (v.id === actif.id) this.auto += v.n;
      if (this.dit && this.dit.vide && this.enCours === this.dit && this.fin) {
        this._entete(this.dit, j);
        this._ecrire(this.dit);
      }
    }
    if (v.t === 'bilan') {
      this._bilan(v, j);
      return;
    }
    switch (v.t) {
      case 'mort':
        if (v.cause === 'cafe') {
          if (this.noyes++ % 3 === 0) this.dire('noyade', n, null, 5);
        } else if (v.par != null) {
          var lm = this.dire(this.mort1 ? 'frag' : 'premierFrag', j.b(v.par).nom, n, 6);
          if (lm && (!actif || v.par !== actif.id)) {
            // un piège posé plus tôt par quelqu'un d'autre
            lm.duel = duel(pastille(j.b(v.par).nom, j.b(v.par).couleur), [{ qui: pastille(n, b.couleur) }], BZ.armeParId('cle'));
            lm.piege = true;
            lm.vide = lm.rate = false;
            this._ecrire(lm);
          }
          this.mort1 = true;
        } else if (v.cause === 'boss') {
          this.tournee = this.dire('bossFrag', n, null, 6) || this.tournee;
          if (this.tournee) {
            this.tournee.duel = this._cafe(j);
            this.tournee.vide = false;
            this._ecrire(this.tournee);
          }
        } else this.dire('autoFrag', n, null, 6);
        if (e.options.mode === 'eq') {
          var reste = j.vivants().filter(function (q) {
            return q.equipe === b.equipe;
          });
          if (reste.length === 1 && !this.prevenu[b.equipe] && e.options.parEquipe > 1) {
            this.prevenu[b.equipe] = 1;
            this.dire('dernier', reste[0].nom, null, 7);
          }
        }
        break;
      case 'solBureau':
        this.dire('table', n, null, 4);
        break;
      case 'tampon':
        if (v.touches.length) this.dire('tampon', n, j.b(v.touches[0]).nom, 4);
        break;
      case 'colle':
        if (v.cible !== v.id) this.dire('copier', n, j.b(v.cible).nom, 4);
        break;
      case 'bip':
        var pres = e.bonshommes.filter(function (q) {
          return !q.mort && Math.abs(q.x - v.x) < 90;
        })[0];
        this.dire('mine', pres ? pres.nom : a, null, 5);
        break;
      case 'explosion':
        if (v.arme === 'trophee' && !this.coupe) {
          this.coupe = true;
          this.dire('trophee', a, null, 5);
        }
        if (BZ.armeParId(v.arme).type === 'marcheur') this.dire('etudiant', a, null, 4);
        break;
      case 'perdu':
        if (!/rafale|ricochet|apocalypse|jetcafe/.test(v.genre) && !BZ.armeParId(v.arme).special) this.dire('perdu', a, null, 3);
        break;
      case 'tir':
        if (v.arme === 'apocalypse' || v.arme === 'tickets') this.dire(v.arme, n, null, 6);
        break;
      case 'bossAlarme':
      case 'bossArrive':
      case 'bossPart':
        this.ctx = null;
        this.dire(v.t, null, null, 8);
        break;
      case 'bossAttaque':
        this.ctx = null;
        this.arroses = {};
        this.tournee = this.dire('bossAttaque', null, null, 1);
        break;
      case 'bossMort':
        this.enPanne = true;
        this.dire('bossMort', n, null, 9);
        break;
      case 'choix':
        this.dire('choix', n, BZ.armeParId(v.arme).annonce, 9);
        break;
      case 'tempsEcoule':
        this.dire('temps', n, null, 5);
        break;
      case 'caisse':
        this.dire('caisse', null, null, 1);
        break;
      case 'ramasse':
        this.dire('ramasse', n, null, 2);
        break;
      case 'soin':
        this.dire('soin', n, null, 2);
        break;
      case 'mortSubite':
        this.dire('mortSubite', null, null, 9);
        break;
      case 'montee':
        this.dire('montee', null, null, 4);
        break;
      case 'finTour':
        if (narr) {
          this.fin = Math.min(this.fin, this.t);
          this._meneur(j);
          this._surnom(j, b);
          break;
        }
        this.prio = 0;
        this._meneur(j);
        break;
      case 'fin':
        if (j.puzzle && j.puzzle()) break; // campagne : le panneau de fin suffit
        if (v.gagnant == null) this.dire('egalite', null, null, 10);
        else {
          var g = e.options.mode === 'br' ? j.b(v.gagnant).nom : null,
            eq = BZ.EQUIPES[v.gagnant];
          if (e.options.mode === 'eq') this.montrerFin(v.gagnant === 0, 'L’équipe des ' + eq.court);
          else this.montrerFin(j.b(v.gagnant).humain, g);
        }
        break;
    }
  };
  P._cafe = function (j) {
    var t = this;
    return duel(
      machine(),
      Object.keys(this.arroses).map(function (i) {
        return { qui: pastille(j.b(+i).nom, j.b(+i).couleur), n: t.arroses[i] };
      }),
      BZ.armeParId('cafe')
    );
  };
  /* Le mot du tir : raté, gros dégâts, tir groupé… */
  P._juger = function (v, j, b) {
    var q = v.bilan,
      n = b.nom,
      vict = q.touches.length ? j.b(q.touches[0]).nom : null,
      arme = q.arme && BZ.armeParId(q.arme);
    if (q.frags > 1) this.dire('multiFrag', n, null, 7);
    else if (q.frags) {
      /* déjà commenté */
    } else if (q.boss && !q.touches.length) !this.enPanne && this.dire('bossTouche', n, null, 4);
    else if (q.touches.length > 2) this.dire('groupe', n, null, 4);
    else if (q.degats >= 38) this.dire('grosDegats', n, vict, 4);
    else if (q.auto > 0 && !b.mort && q.chute < q.auto) this.dire('autoDegats', n, null, 4);
    else if (q.chute > 9 && q.auto > 0 && !b.mort) this.dire('chute', n, null, 3);
    else if (q.tir && !q.touches.length && arme && arme.type !== 'mine' && arme.type !== 'deplacement')
      this.dire(b.humain && b.id === 0 ? 'rateYo' : 'rate', n, null, 3);
  };
  P._meneur = function (j) {
    if (j.etat.options.mode !== 'br') return;
    var c = j.classement()[0];
    if (this.meneur != null && c.id !== this.meneur && c.stats.frags > 0) this.dire('leader', c.nom, null, 5);
    this.meneur = c.id;
  };

  /* Tout est retombé : chaque tir a son commentaire, avec ses chiffres, qui reste affiché pendant la pause. */
  P._bilan = function (v, j) {
    var q = v.bilan,
      b = j.b(v.id),
      arme = q.arme && BZ.armeParId(q.arme),
      ids = Object.keys(this.coups),
      f = [];
    if (!q.tir) return;
    if (!this.dit || q.frags > 1) this._juger(v, j, b);
    if (!this.dit) {
      this.fin = 0;
      if (ids.length) this.dire('touche', b.nom, j.b(+ids[0]).nom, 3);
      else this.dire(arme && arme.type === 'mine' ? 'piege' : 'range', b.nom, null, 3);
    }
    if (q.arme) this.arme = q.arme;
    if (q.frags) f.push(q.frags + (q.frags > 1 ? ' frags' : ' frag'));
    this.dit.faits = f.join(' · ');
    if (!this.dit.piege) this._entete(this.dit, j, true);
    this._seule(this.dit, j);
    this.fin = this.t + (j.narratif() ? BZ.NARRATIF.pause + 0.4 : 3.6 + BZ.NARRATIF.plus);
    this.prio = 6;
    this._ecrire(this.dit);
    if (ids.length && q.arme && !this.note) {
      this.note = true;
      b.exploits = b.exploits || {};
      b.exploits[q.arme] = (b.exploits[q.arme] || 0) + 1;
    }
  };
  P._surnom = function (j, joueur) {
    var e = j.etat,
      pris = (e.titres = e.titres || {}),
      l = [joueur].concat(
        e.bonshommes.filter(function (b) {
          return b !== joueur;
        })
      ),
      i,
      k;
    for (i = 0; i < l.length; i++)
      for (k = 0; k < BZ.SURNOMS.length; k++) {
        var s = BZ.SURNOMS[k];
        if (pris[s.cle] != null || !s.si(l[i])) continue;
        pris[s.cle] = l[i].id;
        l[i].surnom = s.nom;
        this.dire('surnom', l[i].nom, s.nom, 5);
        return;
      }
  };
  P.montrerFin = function (gagne, nom) {
    this.dire(gagne ? 'victoire' : 'defaite', nom, null, 10);
  };
  /* Une phrase de fin, pour l'écran de classement. */
  BZ.phraseFin = function (moment, nom) {
    var l = parMoment[moment],
      p = l[Math.floor(Math.random() * l.length)];
    return placer(p[2], 'A', nom);
  };
})();
