// Le lieu de la derniere ile, hors de la carte : une seule plage, vue a trois heures de la meme nuit. Personne n'a jamais montre Laugh Tale : tout ici est invente. Regles : rire.js.
var LAUGH_TALE = (function (ILOT) {
  'use strict';

  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });
  const FICHE = {
    id: 'rire', nom: 'Laugh Tale', sous: '', biome: 'plage', semis: 'palmeraie', taille: [44, 36], graine: 12, texte: '',
    traits: [['forme', '.', 22, 33, 13, 31, 7, 26, 4, 19, 6, 12, 12, 7, 21, 5, 31, 6, 38, 11, 41, 18, 38, 26, 32, 31], ['boite', 8, 6, 28, 3, '^'], ['pre', 9, 15, 4, 5], ['pre', 35, 15, 4, 5], ['fleurs', 11, 21, 3, 2.4], ['fleurs', 33, 21, 3, 2.4], ['bois', 7, 17, 2.6, 5, 0.4], ['bois', 37, 17, 2.6, 5, 0.4], ['terre', 22, 24, 6, 5, 0.4], ['quai', 21, 29, 3, 4]],
    poses: { D: [22, 33] }, choses: [decor('visage', 'visage_rire', 16, 11, 12, 4, { fige: false }), decor('pierre_a', 'pierre_rire', 12, 12, 2, 2), decor('pierre_b', 'pierre_rire', 30, 12, 2, 2, { teinte: 1 }), decor('fete_a', 'fete_rire', 13, 15, 2, 1), decor('fete_b', 'fete_rire', 29, 15, 2, 1, { teinte: 1 }), decor('oro', 'oro_rire', 33, 32, 8, 3, { fige: false })],
    hote: { cle: 'x', salut: [], rappel: [], merci: [], apres: [] }, quete: { nom: '', faire: '', retour: '', bilan: '' }, epreuve: { genre: 'fouilles', nom: '', tas: [], vrai: '', puis: [] }, titre: '', but: '', fin: '', mot: '', arrivee: [],
  };
  const SOLS = { nu: ['sable', ['#c49a64', '#dcb880', '#f0d4a0', '#fff0cc']], herbe: ['herbe', ['#2c6438', '#44843f', '#6cac50', '#a8d878']], terre: ['sable', ['#b08850', '#cca86c', '#e4c890', '#f8e8c0']], dalle: ['dalle', ['#8c7c6c', '#ac9c88', '#ccbca4', '#ece0c8']], crete: ['roche', ['#5a4a44', '#86705f', '#b39a7c', '#dcc8a0']] };
  /** Trois heures de la meme nuit : le soir, la nuit, l'aube. */
  const HEURES = [
    { sols: SOLS, soleil: ['#ffb068', 3.1, [-6, 5, 4]], ciel: ['#ffb890', '#5c4460', 1.4], voute: ['#4c3470', '#a8507c', '#f08858', '#ffd890'], loin: '#8c5870', brume: ['#e09078', 26, 66], eau: ['#3c2c60', '#74487c', '#d07c74', '#ffe0a8'], bord: '#ffe8c0', air: ['#ffe0a0', 'poussiere', 60] },
    { sols: SOLS, soleil: ['#9cc0ff', 2.2, [5, 8, 4]], ciel: ['#6c84c8', '#28304c', 1.5], voute: ['#080c24', '#141c44', '#283870', '#5468a4'], loin: '#18204c', brume: ['#243058', 24, 62], eau: ['#060c24', '#122048', '#24407c', '#90b8f0'], bord: '#c0dcff', air: ['#ffe890', 'lucioles', 60] },
    { sols: SOLS, soleil: ['#fff0d0', 3.3, [-4, 7, 5]], ciel: ['#fff0e0', '#8c8078', 1.7], voute: ['#4c8cd0', '#8cc0e8', '#ffd8c0', '#fff4d8'], loin: '#b0c4d8', brume: ['#fce0c8', 30, 74], eau: ['#1c70a8', '#38a0c8', '#80d0d8', '#ffffff'], bord: '#ffffff', air: ['#fff4d0', 'petales', 60] },
  ];
  const OU = [22, 17]; // la case de l'adversaire
  let plan = null;
  /** Le lieu, pret pour ARENE3D. k : l'heure, de 0 a 2. */
  function lieu(k) { plan = plan || ILOT.creer(FICHE).zones.ile; const choses = plan.choses.filter((o) => o.decor); return { ile: { ...plan, cle: `rire${k}`, planche: `rire${k}`, palette: `rire${k}`, teintes: HEURES[k] }, objets: choses, etats: Object.fromEntries(choses.map((o) => [o.cle, { visible: true, ouvert: false, allume: true, angle: 0 }])), x: OU[0], y: OU[1] }; }
  return { lieu, HEURES };
})(typeof ILOT !== 'undefined' ? ILOT : require('./iles/ilot.js'));
if (typeof module !== 'undefined') module.exports = LAUGH_TALE;
