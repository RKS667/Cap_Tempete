// Ce que les quatre donjons des iles ont en commun : une suite de combats, une graine fixee au depart, et tout a refaire si l'on perd. Regles de chacun : corrida.js, ombres.js, ordalies.js, justice.js. Fonctions pures.
// p.series : { souche, [cle]: { essais, reussies, record, cours, ... } }. souche : la graine de cette partie, fixee la premiere fois, pour que copier sa partie ne change aucun tirage.
// cours : { graine, niveau, equipe, fait, gens, engage, coupee, ... }. gens : ceux d'en face, un groupe par combat, decides au depart.
var SERIES = (function (D, R, P, N, E, X, DANGER, DONS, FRUITIER, SOIGNEURS, HAKI_EVEILLE, DIVINS) {
  'use strict';

  const PLACES = R.TAILLE_EQUIPE, SOINS = 1.1; // SOINS : ce qu'un soigneur dans l'equipe ajoute au danger, qui ne compte que les PV et les coups
  const NAVIRE = { ecus: (n) => 40 + 13 * n }; // les berrys se comptent en navires de ce niveau, comme au donjon
  const JEUNESSE = { mur: 60, sur: 18 }; // mesures : recherche/84-haki-eveille.md
  const enNavires = (niveau, part) => Math.round(NAVIRE.ecus(niveau) * part / 10) * 10;
  const entier = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max, liste = Array.isArray;
  const ORDRE = Object.keys(D.RANGS), cran = (id) => ORDRE.indexOf(D.PERSOS[id].rarete); // de 0, une recrue, a 4, un Souverain
  const des = (graine) => { let g = graine; const tirer = () => { const t = R.tirage(g); g = t.graine; return t.valeur; }; return { tirer, parmi: (l) => l[Math.floor(tirer() * l.length)], melanger: (l) => l.map((v) => [tirer(), v]).sort((a, b) => a[0] - b[0]).map((c) => c[1]) }; };
  const unValide = (m) => Boolean(m && Object.hasOwn(D.PERSOS, m.id) && entier(m.niveau, 99) && m.niveau > 0 && m.coriace > 0 && m.hargne > 0), gensValides = (l) => liste(l) && l.length > 0 && l.length <= PLACES && l.every(unValide);
  /** Ce qu'il faut garder d'eux dans la sauvegarde : leurs dons se recalculent. */
  const alleger = ({ id, niveau, stade, forme, grade, choix, coriace, hargne, surnom }) => ({ id, niveau, stade, forme, grade, choix, coriace: coriace || 1, hargne: hargne || 1, ...(surnom ? { surnom } : {}) }), relire = (m) => ({ ...m, dons: DONS.actifs(m) });

  /**
   * cle : son nom dans la sauvegarde. ile : la ou il s'ouvre, histoire finie. total : combien de combats. plus(s, p) : ce que ce donjon garde en plus, remis d'aplomb. valide(p, c) : ce que son cours a en plus. lequel(c) : le groupe de gens du combat en cours, d'habitude celui de son rang. eveil : le Haki qu'on eveille chez quelqu'un quand on est alle au bout (haki_eveille.js) ; `promis` compte ceux qu'on n'a pas encore donnes.
   */
  function creer({ cle, ile, total, plus = () => ({}), valide = () => true, lequel = (c) => c.fait, eveil = null, jeune = 0.3, divin = 1 }) {
    const coursValide = (p, c) => Boolean(c && entier(c.graine) && entier(c.niveau, 99) && c.niveau > 0 && liste(c.equipe) && c.equipe.length && c.equipe.length <= PLACES && new Set(c.equipe).size === c.equipe.length && c.equipe.every((id) => P.possede(p, id)) && entier(c.fait, total - 1) && liste(c.gens) && c.gens.length === total && c.gens.every(gensValides) && valide(p, c));
    function lire(p) { const s = (p.series || {})[cle] || {}, bon = (k, max) => (entier(s[k], max) ? s[k] : 0); return { essais: bon('essais'), reussies: bon('reussies'), record: bon('record', total), cours: coursValide(p, s.cours) ? s.cours : null, ...(eveil ? { promis: bon('promis', 999) } : {}), ...plus(s, p) }; }
    const garder = (p, x) => ({ ...p, series: { ...(p.series || {}), [cle]: { ...lire(p), ...x } } }), suivre = (p, x) => garder(p, { cours: { ...lire(p).cours, ...x } });
    const ouvert = (p) => E.contee(p, ile);
    /** Le niveau d'en face : celui de l'equipe, et jamais moins que celui de l'ile. */
    const niveauDe = (p) => Math.min(P.NIVEAU_MAX, Math.max(P.palier(P.ile(ile)), P.niveauMoyen(p)));
    /** L'equipe a laquelle on mesure ceux d'en face : la sienne, montee au niveau de l'ile si elle n'y est pas. Venir faible ne rend rien facile. */
    const etalon = (p) => { const n = niveauDe(p); return P.niveauMoyen(p) < n ? P.auPalier(p, n) : p; };
    /** Une equipe jeune, ou menee par un Divin, vaut bien plus que ses chiffres : ceux d'en face le savent. jeune : le danger en plus a 42, qui s'efface jusqu'a 60 ; divin : ce qu'un Divin le multiplie. */
    const carrure = (p) => (1 + jeune * Math.max(0, JEUNESSE.mur - niveauDe(p)) / JEUNESSE.sur) * (p.equipe.some(DIVINS.est) ? divin : 1);
    /** Donne a ces gens le danger voulu, face a cette equipe. */
    const dresser = (p, gens, vise) => DANGER.dresser(etalon(p), gens, vise * carrure(p) * (p.equipe.some((id) => SOIGNEURS.de(id)) ? SOINS : 1)).map(alleger);
    /** La graine de cet essai : la meme si l'on recopie sa partie, quoi qu'on ait tire a la taverne entre-temps. */
    const soucheDe = (p) => (entier((p.series || {}).souche, 4294967295) && p.series.souche ? p.series.souche : p.graine), graineDe = (p, quoi) => FRUITIER.melanger(`${soucheDe(p)}|${cle}|${quoi}`) % 1e9;
    /** On commence. cours : ce que ce donjon ajoute. La meme partie s'il est ferme, ou si l'on y est deja. */
    function entrer(p, batir) {
      const { essais, cours } = lire(p); if (cours || !ouvert(p) || !p.equipe.length) return p; const q = { ...p, series: { ...(p.series || {}), souche: soucheDe(p) } }, graine = graineDe(q, `essai${essais}`);
      return garder(q, { essais: essais + 1, cours: { graine, niveau: niveauDe(q), equipe: [...q.equipe], fait: 0, engage: false, coupee: false, ...batir(q, des(graine), niveauDe(q)) } });
    }
    const avec = (p) => ({ ...p, equipe: lire(p).cours.equipe });
    const ennemis = (p, k = lequel(lire(p).cours)) => lire(p).cours.gens[k].map(relire);
    /** De quoi lancer le combat. La force d'en face ne depend pas de la difficulte des reglages. */
    function combat(p, plusCombat = {}) { const { cours } = lire(p), q = avec(p); return { joueurs: q.equipe.map((id) => P.combattant(q, id)), ennemis: ennemis(p), boss: false, donjon: true, vagues: [], but: null, barils: 0, faveurs: N.faveurs(p), ordre: p.ordre || null, vigueur: P.vigueurDe('houle', cours.niveau), ...plusCombat }; }
    /** Le combat commence : si le jeu se ferme maintenant, on le saura. */
    const engager = (p) => suivre(p, { engage: true });
    /** Battus, ou partis : l'essai est fini, ce qu'on a deja touche reste. */
    const perdre = (p) => { const { cours, record } = lire(p); return garder(p, { cours: null, record: Math.max(record, cours ? cours.fait : 0) }); };
    /** Le jeu s'etait ferme en plein combat. La premiere fois, on le reprend ; la seconde, c'est une defaite. Renvoie { p, issue } : null, « reprise » ou « perdue ». */
    function reprendre(p) { const { cours } = lire(p); if (!cours || !cours.engage) return { p, issue: null }; return cours.coupee ? { p: perdre(p), issue: 'perdue' } : { p: suivre(p, { engage: false, coupee: true }), issue: 'reprise' }; }
    /** Un combat gagne : l'experience, et les berrys tout de suite. part : en navires. Au dernier, le cours se ferme. Renvoie { p, k, fini, ecus, montees, maitrises, payes }. */
    function gagner(p0, { etat }, { part, xp }) {
      const { cours, record, reussies } = lire(p0), k = cours.fait, ecus = Math.round(NAVIRE.ecus(cours.niveau) * part * N.partEcus(p0) / 10) * 10, { partie, bilan } = P.escarmouche(avec(p0), ennemis(p0), { etat, ecus: 0, part: xp }), v = P.trouver({ ...partie, equipe: p0.equipe }, { ecus, planches: 0 }), fini = k + 1 === total;
      const la = garder(v.partie, { cours: null, record: total, reussies: reussies + 1 }), p = fini ? promettre(la) : garder(v.partie, { record: Math.max(record, k + 1), cours: { ...cours, fait: k + 1, engage: false, coupee: false } });
      return { p, k, fini, ecus, montees: bilan.montees, maitrises: bilan.maitrises, payes: [...bilan.payes, ...v.payes], ...(fini && eveil ? { eveil: promis(p) > 0 } : {}) };
    }
    // --- le Haki a eveiller ---
    /** Ceux chez qui il dort encore. */
    const dormants = (p) => p.equipage.filter((m) => !HAKI_EVEILLE.a(m, eveil));
    /** Combien il en reste a donner. */
    const promis = (p) => (eveil ? Math.min(lire(p).promis, dormants(p).length) : 0), promettre = (p) => (eveil && dormants(p).length > lire(p).promis ? garder(p, { promis: lire(p).promis + 1 }) : p);
    /** L'eveille chez celui-la, pour toujours. La meme partie si ce n'est pas possible. */
    const eveiller = (p, id) => (promis(p) && dormants(p).some((m) => m.id === id) ? garder({ ...p, equipage: p.equipage.map((m) => (m.id === id ? HAKI_EVEILLE.eveiller(m, eveil) : m)) }, { promis: promis(p) - 1 }) : p);
    return { CLE: cle, ILE: ile, TOTAL: total, lire, garder, suivre, ouvert, niveauDe, etalon, carrure, dresser, graineDe, entrer, avec, ennemis, combat, engager, perdre, reprendre, gagner, ...(eveil ? { EVEIL: eveil, promis, dormants, eveiller } : {}) };
  }
  /** Des gens tires au sort, un par rang demande : [3, 2, 1] veut une Legende, un Elite et un Veteran. sauf : ceux qu'on ne veut pas. */
  function reunir(d, rangs, sauf = [], parmi = D.JOUABLES) {
    return rangs.reduce((l, r) => { const libres = parmi.filter((id) => !sauf.includes(id) && !l.includes(id)), au = libres.filter((id) => cran(id) === r); return [...l, d.parmi(au.length ? au : libres)]; }, []);
  }
  const monter = (ids, niveau, part = 1) => ids.map((id, k) => X.monter(id, niveau, part, k));
  return { PLACES, creer, enNavires, reunir, monter, cran, des, alleger, relire, gensValides, entier };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'), typeof HAKI_EVEILLE !== 'undefined' ? HAKI_EVEILLE : require('./haki_eveille.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'));
if (typeof module !== 'undefined') module.exports = SERIES;
