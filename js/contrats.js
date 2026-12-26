// Contrats de la taverne : trois petits objectifs a la fois, remplis en jouant, remplaces des qu'ils sont payes. Fonctions pures.
var CONTRATS = (function (D, R) {
  'use strict';

  const OUVERTS = 3;
  const miens = (e) => e.unites.filter((u) => u.camp === 'joueur'), style = (s) => (x) => (x.gagne && miens(x.etat).some((u) => u.style === s) ? 1 : 0);
  // compte(x) : ce qu'un combat ou une trouvaille ajoute. x : { gagne, etat, tresor, tournees, champions, sansPerte }
  const MODELES = {
    victoires: { nom: 'Se faire un nom', texte: (n) => `Gagne ${n} combats.`, but: 4, compte: (x) => (x.gagne ? 1 : 0) },
    poigne: { nom: 'Les poings d\'abord', texte: (n) => `Gagne ${n} combats avec quelqu'un de Poigne.`, but: 3, compte: style('poigne') },
    lame: { nom: 'Lames sorties', texte: (n) => `Gagne ${n} combats avec une Lame.`, but: 3, compte: style('lame') },
    ruse: { nom: 'À la ruse', texte: (n) => `Gagne ${n} combats avec quelqu'un de Ruse.`, but: 3, compte: style('ruse') },
    chocs: { nom: 'Contre les murs', texte: (n) => `Projette ${n} ennemis contre un obstacle.`, but: 4, compte: (x) => (x.etat ? x.etat.faits.chocs : 0) },
    retournes: { nom: 'Retour à l\'envoyeur', texte: (n) => `Retourne ${n} coups annoncés contre leur camp.`, but: 2, compte: (x) => (x.etat ? x.etat.faits.retournes : 0), annonces: true },
    poudre: { nom: 'Artificier', texte: (n) => `Fais sauter ${n} barils sous des ennemis.`, but: 2, compte: (x) => (x.etat ? x.etat.faits.barils : 0) },
    plongeons: { nom: 'Bain forcé', texte: (n) => `Jette ${n} ennemis à l'eau.`, but: 3, compte: (x) => (x.etat ? x.etat.faits.plongeons || 0 : 0) },
    prises: { nom: 'Coureurs des mers', texte: (n) => `Aborde ${n} navires et prends-les.`, but: 2, compte: (x) => (x.gagne && x.etat && x.etat.large ? 1 : 0) },
    /* cle d'avant, gardee pour les sauvegardes : */ ralliements: { nom: 'Tournée générale', texte: (n) => `Paie ${n} tournées à la taverne.`, but: 3, compte: (x) => x.tournees || 0 },
    tresors: { nom: 'Fouineurs', texte: (n) => `Ouvre ${n} coffres ou cachettes sur les îles.`, but: 3, compte: (x) => (x.tresor ? 1 : 0) },
    champions: { nom: 'Chasse au champion', texte: (n) => `Bats ${n} champions.`, but: 2, compte: (x) => (x.gagne ? x.champions : 0) },
    propre: { nom: 'Sans une égratignure', texte: (n) => `Gagne ${n} combats sans K.O. dans ton équipe.`, but: 3, compte: (x) => (x.gagne && x.sansPerte ? 1 : 0) },
  };
  const CLES = Object.keys(MODELES);

  /** Tire des contrats pour en avoir trois, sans doublon. ecartes : ceux qui viennent d'etre payes. */
  function completer(c, ecartes = []) {
    let { actifs, graine } = c;
    while (actifs.length < OUVERTS) {
      const t = R.tirage(graine), libres = CLES.filter((k) => !ecartes.includes(k) && !actifs.some((a) => a.cle === k)); graine = t.graine;
      actifs = [...actifs, { cle: libres[Math.floor(t.valeur * libres.length)], fait: 0 }];
    }
    return { ...c, actifs, graine };
  }
  const nouveaux = (graine) => completer({ actifs: [{ cle: 'victoires', fait: 0 }, { cle: 'tresors', fait: 0 }], graine, faits: 0 });

  /** Paie d'un contrat, selon le nombre deja remplis : { ecus, planches }. */
  const paie = (faits) => ({ ecus: 60 + Math.min(20, faits) * 15, planches: 3 + Math.min(4, Math.floor(faits / 5)) });

  /** Avance les contrats. Renvoie { contrats, payes: [{ cle, nom, ecus, planches }] }. */
  function avancer(c, x) {
    const suivis = c.actifs.map((a) => ({ ...a, fait: Math.min(MODELES[a.cle].but, a.fait + MODELES[a.cle].compte(x)) })), finis = suivis.filter((a) => a.fait >= MODELES[a.cle].but);
    const payes = finis.map((a, i) => ({ cle: a.cle, nom: MODELES[a.cle].nom, ...paie(c.faits + i) }));
    return { contrats: completer({ ...c, actifs: suivis.filter((a) => !finis.includes(a)), faits: c.faits + finis.length }, finis.map((a) => a.cle)), payes };
  }
  const lire = (a) => { const m = MODELES[a.cle]; return { cle: a.cle, nom: m.nom, texte: m.texte(m.but), fait: a.fait, but: m.but, annonces: Boolean(m.annonces) }; };
  const valide = (c) => c === undefined || (!!c && Array.isArray(c.actifs) && c.actifs.length === OUVERTS && c.actifs.every((a) => a && Object.hasOwn(MODELES, a.cle) && Number.isInteger(a.fait) && a.fait >= 0) && Number.isFinite(c.graine) && Number.isInteger(c.faits) && c.faits >= 0);

  return { MODELES, OUVERTS, nouveaux, avancer, paie, lire, valide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = CONTRATS;
