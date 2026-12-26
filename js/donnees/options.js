/* Les réglages du menu. Toute la partie tient dans une seule fiche (BZ.Options.depart()). */
(function () {
  'use strict';
  var BZ = window.BZ = window.BZ || {};

  BZ.Options = {
    /* cle, nom affiché, valeurs possibles [valeur, texte], valeur de départ */
    liste: [
      { cle: 'rythme', nom: 'Rythme', depart: 'epileptique', large: true, valeurs: [['epileptique', 'Épileptique : ça va vite'], ['narratif', 'Narratif : on a le temps de tout lire']] },
      { cle: 'mode', nom: 'Partie', accueil: true, depart: 'br', valeurs: [['br', 'Match à mort'], ['eq', 'Match en équipe']] }, // choisi sur la page d'accueil
      { cle: 'joueurs', nom: 'Joueurs', depart: 8, mode: 'br',
        valeurs: [[2, '2'], [4, '4'], [8, '8'], [12, '12'], [16, '16'], [24, '24']] },
      { cle: 'frags', nom: 'Pour gagner', depart: 10, mode: 'br', valeurs: [[5, 'Premier à 5 frags'], [10, 'Premier à 10 frags'], [15, 'Premier à 15 frags'], [20, 'Premier à 20 frags'], [0, 'Mort subite']] },
      { cle: 'fragsEq', nom: 'Pour gagner', depart: 10, mode: 'eq', valeurs: [[5, 'Équipe à 5 frags'], [10, 'Équipe à 10 frags'], [15, 'Équipe à 15 frags'], [20, 'Équipe à 20 frags'], [0, 'Dernière équipe debout']] },
      { cle: 'equipes', nom: 'Équipes', depart: 2, mode: 'eq', valeurs: [[2, '2'], [3, '3'], [4, '4']] },
      { cle: 'parEquipe', nom: 'Par équipe', depart: 3, mode: 'eq',
        valeurs: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9'], [10, '10'], [11, '11'], [12, '12']] },
      { cle: 'temps', nom: 'Temps par tour', depart: 60, valeurs: [[30, '30 secondes'], [60, '1 minute'], [120, '2 minutes']] },
      { cle: 'pv', nom: 'Points de vie', depart: 100, valeurs: [[50, '50'], [100, '100'], [150, '150'], [200, '200']] },
      { cle: 'niveau', nom: 'Ordinateur', depart: 'moyen', valeurs: [['facile', 'Facile'], ['moyen', 'Moyen'], ['fort', 'Fort']] },
      { cle: 'vent', nom: 'Vent', depart: true, valeurs: [[true, 'Oui'], [false, 'Non']] },
      { cle: 'caisses', nom: 'Caisses bonus', depart: 'souvent', valeurs: [['aucune', 'Aucune'], ['rares', 'Rares'], ['souvent', 'Souvent']] },
      { cle: 'boss', nom: 'Boss surprise', depart: true, valeurs: [[true, 'Oui'], [false, 'Non']] },
      /* les outils de chacun pour toute la partie ; -1 = à l'infini */
      { cle: 'cables', nom: 'Câbles réseau', depart: 3, valeurs: [[0, 'Aucun'], [1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [-1, 'À l’infini']] },
      { cle: 'drones', nom: 'Drones', depart: 1, valeurs: [[0, 'Aucun'], [1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [-1, 'À l’infini']] },
      { cle: 'intro', nom: 'Intro', depart: true, valeurs: [[true, 'Oui'], [false, 'Non']] }, // la cinématique avant le match
      /* t = tours de table, m = minutes réelles */
      { cle: 'mortSubite', nom: 'Mort subite', depart: 't15',
        valeurs: [['t5', 'Après 5 tours'], ['t10', 'Après 10 tours'], ['t15', 'Après 15 tours'], ['t20', 'Après 20 tours'], ['t30', 'Après 30 tours'],
          ['m20', 'Après 20 min'], ['m60', 'Après 1 heure'], ['m240', 'Après 4 heures'], ['m480', 'Après 8 heures'], ['jamais', 'Jamais']] },
      { cle: 'style', nom: 'Dessin', depart: 'anime',
        valeurs: [['anime', 'Dessin animé'], ['cahier', 'Cahier gribouillé'], ['graphe', 'Graphique scientifique']] }
    ],

    depart: function () {
      var o = {};
      this.liste.forEach(function (r) { o[r.cle] = r.depart; });
      o.armes = {};
      this.armesChoix().forEach(function (a) { o.armes[a.id] = !a.bonus; });
      return o;
    },

    /* Toutes celles qu'on peut cocher pour le départ : les armes de départ le sont d'office, les bonus et les spéciales non. */
    armesChoix: function () { return BZ.ARMES.filter(function (a) { return !a.interne; }); },
    armesDepart: function () { return BZ.ARMES.filter(function (a) { return !a.bonus; }); },

    /* Répare une fiche venue d'une ancienne sauvegarde ou d'un fichier d'armes modifié. */
    verifier: function (o) {
      var d = this.depart(), r = {};
      o = o || {};
      this.liste.forEach(function (x) {
        var ok = x.valeurs.some(function (v) { return v[0] === o[x.cle]; });
        r[x.cle] = ok ? o[x.cle] : d[x.cle];
      });
      if (BZ.niveau && BZ.niveau(o.campagne)) r.campagne = o.campagne; // le numéro du niveau de la campagne solo
      if (o.contreBoss) r.contreBoss = true; // « Contre le boss » : celui qui abat la machine à café gagne la partie
      if (o.sable) r.sable = true; // le bac à sable de la page d'accueil
      r.parEquipe = Math.min(r.parEquipe, Math.floor(24 / r.equipes));
      r.armes = {};
      var n = 0;
      this.armesChoix().forEach(function (a) {
        var v = o.armes && o.armes[a.id];
        r.armes[a.id] = a.bonus ? v === true : v !== false;
        if (r.armes[a.id]) n++;
      });
      if (!n) this.armesDepart().forEach(function (a) { r.armes[a.id] = true; });
      return r;
    },

    toursMortSubite: function (o) { return /^t\d+$/.test(o.mortSubite) ? +o.mortSubite.slice(1) : 0; },
    minutesMortSubite: function (o) { return /^m\d+$/.test(o.mortSubite) ? +o.mortSubite.slice(1) : 0; }
  };
})();
