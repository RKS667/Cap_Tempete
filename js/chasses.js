// A ne pas confondre avec chasse.js, les vaisseaux qui te poursuivent en mer.
// Les primes du jour : deux paris a tenir dans n'importe quel combat de l'aventure, et une chasse a lancer d'ici. Trois nouvelles chaque jour, les memes pour tous les joueurs. Fonctions pures.
// p.chasses : { jour, faits: [n, n], prises: [clef des primes payees], tout }. La chasse elle-meme (qui, ou, combien) se calcule avec la partie : voir horizon.js.
var CHASSES = (function (D, R, SAISON) {
  'use strict';

  const miens = (e) => e.unites.filter((u) => u.camp === 'joueur'), eux = (e) => e.unites.filter((u) => u.camp === 'ennemi'), rang = (u) => ['recrue', 'veteran', 'elite', 'legende', 'souverain'].indexOf(R.rareteAu(u.id, u.grade || 0));
  const si = (f) => (x) => (x.gagne && x.etat && f(x.etat, miens(x.etat)) ? 1 : 0), DUR = 3; // DUR : un combat contre au moins trois ennemis ; sinon, le premier crabe venu suffirait
  /** Les paris. compte(x) : ce qu'ajoute un combat ; x comme dans contrats.js. */
  const PARIS = {
    petits: { nom: 'Sans personne de connu', texte: 'Gagne un combat sans Élite, Légende ni Souverain.', but: 1, compte: si((e, l) => eux(e).length >= DUR && l.every((u) => rang(u) < 2)) },
    duo: { nom: 'À deux contre tous', texte: 'Gagne à deux, contre trois ennemis ou plus.', but: 1, compte: si((e, l) => l.length <= 2 && eux(e).length >= DUR) },
    eclair: { nom: 'Plus vite que l\'orage', texte: 'Gagne un combat en 4 manches, contre trois ennemis ou plus.', but: 1, compte: si((e) => e.manche <= 4 && eux(e).length >= DUR) },
    intacts: { nom: 'Pas une chemise froissée', texte: 'Gagne 3 combats sans aucun K.O. chez toi.', but: 3, compte: (x) => (x.gagne && x.sansPerte ? 1 : 0) },
    lames: { nom: 'Trois lames', texte: 'Gagne un combat avec trois Lames.', but: 1, compte: si((e, l) => l.filter((u) => u.style === 'lame').length >= 3) },
    poings: { nom: 'Trois paires de poings', texte: 'Gagne un combat avec trois Poignes.', but: 1, compte: si((e, l) => l.filter((u) => u.style === 'poigne').length >= 3) },
    ruses: { nom: 'Trois idées tordues', texte: 'Gagne un combat avec trois Ruses.', but: 1, compte: si((e, l) => l.filter((u) => u.style === 'ruse').length >= 3) },
    murs: { nom: 'Refaire la façade', texte: 'Projette 5 ennemis contre un obstacle.', but: 5, compte: (x) => (x.etat ? x.etat.faits.chocs : 0) },
    plage: { nom: 'Tous à l\'eau', texte: 'Jette 4 ennemis à l\'eau.', but: 4, compte: (x) => (x.etat ? x.etat.faits.plongeons || 0 : 0) },
    abordages: { nom: 'Pavillon noir', texte: 'Aborde 3 navires et prends-les.', but: 3, compte: (x) => (x.gagne && x.etat && x.etat.large ? 1 : 0) },
    seul: { nom: 'Le dernier debout', texte: 'Gagne avec une seule personne encore debout chez toi.', but: 1, compte: si((e, l) => l.length > 1 && l.filter((u) => u.pv > 0).length === 1) },
    cinq: { nom: 'La journée est longue', texte: 'Gagne 6 combats.', but: 6, compte: (x) => (x.gagne ? 1 : 0) },
  };
  /** Les chasses : un nom connu, et un nombre de manches. */
  const PROIES = [['kaido', 9], ['jack', 6], ['mihawk', 6], ['akainu', 6], ['aokiji', 7], ['kizaru', 6], ['marco', 6], ['katakuri', 7], ['king', 6], ['doflamingo', 5], ['crocodile', 5], ['shanks', 7], ['teach', 9], ['garp', 9], ['lucci', 5], ['roger', 8], ['harald', 10], ['xebec', 7], ['oden', 8], ['john', 6], ['joyboy', 10]].filter(([id]) => D.jouable(id));
  const CLES = Object.keys(PARIS), OUVERTES = 2;
  /** Le jour de la partie : il change a minuit, heure du joueur. */
  const jourDe = (ms = Date.now()) => { const d = new Date(ms); return Math.max(0, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - SAISON.DEPART) / SAISON.JOUR)); };
  /** Ce qui reste avant demain, en ms. */
  const reste = (ms = Date.now()) => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - ms; };
  const PAS = 5; // premier avec douze : avec un ecart de quatre, deux jours de suite n'ont jamais le meme pari
  const parisDu = (jour) => [CLES[(jour * PAS) % CLES.length], CLES[(jour * PAS + 4) % CLES.length]];
  const SAUT = 8; // de combien on avance dans la liste chaque jour : sans diviseur commun avec sa longueur, sinon les memes noms reviennent toujours
  const proieDu = (jour) => { const [id, manches] = PROIES[(jour * SAUT) % PROIES.length]; return { id, manches }; };
  const entier = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  function lire(p, ms) {
    const c = p.chasses || {}, jour = jourDe(ms), ici = c.jour === jour, paris = parisDu(jour), prises = ici && Array.isArray(c.prises) ? c.prises.filter((x) => [...paris, 'chasse'].includes(x)) : [];
    return { jour, faits: paris.map((k, i) => (ici && Array.isArray(c.faits) && entier(c.faits[i], PARIS[k].but) ? c.faits[i] : 0)), prises, tout: ici && c.tout === true, total: entier(c.total, 1e6) ? c.total : 0 };
  }
  /** Ce que paie une prime. niveau : celui de l'equipage. */
  const paie = (niveau, cle) => { const n = cle === 'chasse' ? 5 : 3; return { ecus: Math.round((40 + 13 * niveau) * n / 10) * 10, pieces: cle === 'chasse' ? 14 : 6, offertes: 0 }; }, BONUS = { ecus: 0, pieces: 20, offertes: 2 };
  /** Compte un combat. Renvoie { chasses, payes: [{ cle, nom, ecus, planches, pieces, offertes }] } ; chasse : vrai si c'etait la chasse du jour, gagnee. */
  function avancer(p, x, niveau, { chasse = false, ms } = {}) {
    const l = lire(p, ms), paris = parisDu(l.jour), faits = l.faits.map((n, i) => (l.prises.includes(paris[i]) ? n : Math.min(PARIS[paris[i]].but, n + PARIS[paris[i]].compte(x)))), neuves = [...paris.filter((k, i) => !l.prises.includes(k) && faits[i] >= PARIS[k].but), ...(chasse && !l.prises.includes('chasse') ? ['chasse'] : [])], prises = [...l.prises, ...neuves], tout = prises.length > OUVERTES;
    const payes = [...neuves.map((k) => ({ cle: k, nom: k === 'chasse' ? D.PERSOS[proieDu(l.jour).id].nom : PARIS[k].nom, planches: 0, ...paie(niveau, k) })), ...(tout && !l.tout ? [{ cle: 'tout', nom: 'Les trois primes du jour', planches: 0, ...BONUS }] : [])];
    return { chasses: { jour: l.jour, faits, prises, tout: l.tout || tout, total: l.total + neuves.length }, payes };
  }
  return { PARIS, PROIES, BONUS, jourDe, reste, parisDu, proieDu, lire, paie, avancer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'));
if (typeof module !== 'undefined') module.exports = CHASSES;
