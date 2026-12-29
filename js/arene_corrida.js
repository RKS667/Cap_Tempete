// Le sable du Colisee Corrida, pour le tournoi (corrida.js) : un rond de sable au milieu de l'eau, des tribunes tout autour. La zone « corrida » de Dressrosa se visite ; ici, on se bat. Modeles : hd/corrida3d.js.
var ARENE_CORRIDA = (function (ILOT) {
  'use strict';

  const CX = 24, CY = 21; // le milieu du sable
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });
  const FICHE = {
    id: 'sable_corrida', nom: 'Le Colisée Corrida', sous: '', biome: 'ruines', semis: 'tournesol', taille: [48, 36], graine: 73, texte: '',
    traits: [['boite', 1, 1, 46, 34, '_'], ['eau', CX, CY, 14, 9.6, 0], ['terre', CX, CY, 7.4, 4.7, 0], ['boite', CX - 1, 13, 3, 5, '_']],
    poses: { D: [CX, 34] },
    choses: [
      decor('tribune', 'tribune_corrida', CX - 15, 4, 31, 9, { fige: false }), decor('loge', 'loge_corrida', CX - 3, 11, 7, 3),
      decor('kyros', 'colosse_corrida', CX - 5, 15, 2, 1), decor('trophee', 'trophee_corrida', CX + 3, 15, 3, 1, { fige: false }), decor('poisson_a', 'poisson_combat', CX - 9, 20, 1, 1, { fige: false }), decor('poisson_b', 'poisson_combat', CX + 9, 20, 1, 1, { fige: false, teinte: 1 }), decor('poisson_c', 'poisson_combat', CX - 7, 17, 1, 1, { fige: false, teinte: 2 }),
    ],
    hote: { cle: 'x', salut: [], rappel: [], merci: [], apres: [] }, quete: { nom: '', faire: '', retour: '', bilan: '' }, epreuve: { genre: 'fouilles', nom: '', tas: [], vrai: '', puis: [] }, titre: '', but: '', fin: '', mot: '', arrivee: [],
  };
  const PIERRE = ['#9c7450', '#c09468', '#dcb888', '#f4dcb0'], SABLE = ['sable', ['#c09458', '#d8b070', '#ecca90', '#fce6b8']], SOLS = { nu: SABLE, terre: SABLE, herbe: SABLE, dalle: ['dalle', PIERRE], crete: ['roche', PIERRE] };
  const EAU = { eau: ['#125c8c', '#2488b4', '#6cc4d8', '#f4fcff'], bord: '#fff8e8', loin: '#c8b08c', ferme: true };
  /** La meme journee, du bloc du matin a la finale sous les flambeaux. */
  const HEURES = {
    matin: { ...EAU, sols: SOLS, soleil: ['#fff0c8', 3.2, [-4, 9, 4]], ciel: ['#b8e0f8', '#a4845c', 1.6], voute: ['#3c8cd0', '#70b8e8', '#b4e0f4', '#fff4d0'], brume: ['#e8d8b0', 34, 80], air: ['#fff0c0', 'poussiere', 70] },
    soir: { ...EAU, sols: SOLS, soleil: ['#ffc078', 3.1, [-6, 7, 4]], ciel: ['#f8c89c', '#94684c', 1.5], voute: ['#4c5ca0', '#c0789c', '#f4a468', '#ffe0a0'], brume: ['#e0a878', 32, 76], air: ['#ffdc90', 'poussiere', 90] },
    finale: { ...EAU, eau: ['#0c2c54', '#1c5484', '#4c94b8', '#ffe4b0'], bord: '#ffe8c0', sols: SOLS, soleil: ['#ffcc94', 2.7, [-3, 9, 5]], ciel: ['#8c84c4', '#7c5450', 1.5], voute: ['#14143c', '#34285c', '#7c4468', '#e08858'], brume: ['#6c4c60', 30, 74], air: ['#ffd060', 'confettis', 90] },
  };
  const DU_TOUR = ['matin', 'matin', 'matin', 'soir', 'soir', 'finale'], OU = [CX + 2, CY]; // OU : la case de l'adversaire
  let plan = null;
  /** Le lieu, pret pour ARENE3D. k : le tour, de 0, le bloc, a 5, la finale. */
  function lieu(k) { plan = plan || ILOT.creer(FICHE).zones.ile; const heure = DU_TOUR[k] || 'finale', choses = plan.choses.filter((o) => o.decor); return { ile: { ...plan, cle: `corrida_${heure}`, planche: `corrida_${heure}`, palette: `corrida_${heure}`, teintes: HEURES[heure] }, objets: choses, etats: Object.fromEntries(choses.map((o) => [o.cle, { visible: true, ouvert: false, allume: true, angle: 0 }])), x: OU[0], y: OU[1] }; }
  return { lieu, HEURES, DU_TOUR };
})(typeof ILOT !== 'undefined' ? ILOT : require('./iles/ilot.js'));
if (typeof module !== 'undefined') module.exports = ARENE_CORRIDA;
