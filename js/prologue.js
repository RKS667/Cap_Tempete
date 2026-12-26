// Le premier combat de l'histoire : Alvida barre la route a la barque, juste apres l'ouverture. La battre libere Coby, et mene a Shells Town. Fonctions pures.
var PROLOGUE = (function (P, SCENES, ARENES, N, FLOTTE) {
  'use strict';

  const MOMENT = 'partie:nouvelle', APRES = 'alvida_vaincue', PORT_ATTEINT = 'shells_arrivee', NAVIRE = 'miss_love_duck'; // MOMENT : l'ouverture, puis l'abordage. Les deux autres : la scene qui suit la victoire, et celle qui clot le prologue
  const NIVEAU = 2, GRAINE = 4, BUTIN = { ecus: 60, planches: 6, part: 0.6 }; // les six planches paient de quoi construire son navire, le premier du jeu
  const DEVANT = [1, 3]; // la place du capitaine : au premier plan, pour que rien ne cache la case ou le tutoriel l'envoie
  const BANDE = [{ id: 'alvida', plus: 0 }, { id: 'hache', surnom: 'Costaud d\'Alvida', plus: -1, coriace: 0.8 }, { id: 'pirate_recrue', surnom: 'Pirate d\'Alvida', plus: 0, case: [2, 2], coriace: 1.4 }]; // il a deja saute sur ton pont, dos a la mer : le tutoriel s'en sert, et il doit tenir debout jusqu'a la lecon « a la mer »

  /** Le prologue n'est pas fini : on n'a pas encore pose le pied a Shells Town. */
  const enCours = (p) => !SCENES.vue(p, PORT_ATTEINT);
  /** Le combat reste a livrer. Une scene promise dit qu'il est deja gagne : le jeu a ete ferme juste apres. */
  const attend = (p) => enCours(p) && !SCENES.vue(p, APRES) && !SCENES.enAttente(p).includes(APRES);

  /** Son equipage. Une ancienne partie arrive ici avec des veterans : la bande suit, comme partout. */
  function bande(p) {
    const n = P.niveauSuivi(p, NIVEAU); return BANDE.map(({ plus, ...m }) => P.marquer({ ...m, niveau: Math.max(1, n + plus) }));
  }
  /** Reglages du combat, sur le pont de son navire. */
  function combat(p) {
    return {
      joueurs: p.equipe.map((id, i) => (i ? P.combattant(p, id) : { ...P.combattant(p, id), case: DEVANT })), ennemis: bande(p), vagues: [], but: 'chef', barils: 0, faveurs: N.faveurs(p), ordre: p.ordre || null, large: true, biome: 'large',
      livrees: [N.couleurs(p), { teinte: '#e0709a', embleme: 'aucun', ...FLOTTE.NAVIRES[NAVIRE].pont }], terrain: ARENES.pont({ graine: GRAINE, canons: [0, 0] }),
    };
  }
  /** Victoire : { partie, bilan }. La scene de Coby est promise, elle se jouera meme si le jeu se ferme la. */
  function vaincre(p, { etat }) {
    const { partie, bilan } = P.escarmouche(p, bande(p), { etat, ...BUTIN }), apres = { ...partie, attente: [...new Set([...(partie.attente || []), APRES])] };
    return { partie: apres, bilan: { ...bilan, renom: [N.renom(p), N.renom(apres)] } };
  }

  return { MOMENT, APRES, NIVEAU, enCours, attend, combat, vaincre };
})(typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof SCENES !== 'undefined' ? SCENES : require('./scenes.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof FLOTTE !== 'undefined' ? FLOTTE : require('./flotte.js'));
if (typeof module !== 'undefined') module.exports = PROLOGUE;
