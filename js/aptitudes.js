// Dons de terrain : ce que chaque membre d'equipage sait faire hors du combat, sur les iles. Fonctions pures.
// Les trois styles de combat en donnent chacun un ; certains persos ont en plus un don a eux, tire de leurs pouvoirs dans le manga.
var APTITUDES = (function (D, GENS) {
  'use strict';

  const DONS = {
    poigne: { nom: 'Poigne', texte: 'pousse les rochers', icone: '✊' },
    lame: { nom: 'Lame', texte: 'tranche les ronces', icone: '⚔' },
    ruse: { nom: 'Ruse', texte: 'crochète les grilles et embobine les gardes', icone: '🗝' },
    flair: { nom: 'Flair', texte: 'remarque les cachettes et les passages secrets', icone: '👁' },
    bond: { nom: 'Bond', texte: 'franchit les gouffres et tend une passerelle', icone: '↷' },
    feu: { nom: 'Flamme', texte: 'allume les braseros éteints', icone: '🔥' },
  };
  const PAR_PERSO = {
    luffy: { bond: 'Ses bras s\'étirent jusqu\'à l\'autre bord. Le reste suit, plus ou moins droit.' },
    zoro: { flair: 'Il se perd si bien qu\'il tombe sur des passages que personne ne cherchait.' },
    nami: { flair: 'Elle sent un trésor à travers un mur.' },
    prince: { feu: 'Sa jambe chauffe à blanc quand il s\'énerve. Pratique, pour un brasero.' },
    bellamy: { bond: 'Des ressorts à la place des jambes : aucun gouffre n\'est trop large.' },
    smoker: { bond: 'Il devient fumée et se laisse porter de l\'autre côté.' },
    crocodile: { bond: 'Il traverse en sable, et se refait une cravate à l\'arrivée.' },
    sabo: { feu: 'Il a hérité des flammes de son frère Ace. Il en prend soin.' },
    ace: { feu: 'Un doigt suffit. Le reste du brasero s\'incline.' },
    law: { bond: 'Il échange sa place avec un caillou de l\'autre rive. Le caillou ne dit rien.' },
    marco: { bond: 'Deux ailes bleues, et le vide n\'est plus un problème.' },
    katakuri: { flair: 'Il voit un peu d\'avance ce que cache le prochain mur.' },
    kuma: { bond: 'Une pression de la paume, et il est déjà en face.' },
    mihawk: { flair: 'On ne lui cache rien : ses yeux ont fait sa réputation.' },
    shanks: { flair: 'Il s\'arrête, sourit, et montre le mur du doigt.' },
    rayleigh: { flair: 'Il repère une présence derrière trois mètres de roche.' },
    akainu: { feu: 'Il allume le brasero. Et le mur derrière.' },
    big_mom: { feu: 'Prométhée, son petit soleil, adore qu\'on le lui demande.' },
    roger: { flair: 'Il entend la voix des choses, même celle des vieilles pierres.' },
    kaido: { bond: 'Un dragon n\'a pas besoin de pont.', feu: 'Son souffle allume tout ce qui dépasse.' },
    arbalete: { bond: 'Un carreau, une corde, un nœud : la passerelle est prête.' },
    revo_tireur: { bond: 'Il se défait en nuée de suie et se refait en face, sans une plume de travers.' },
    revolutionnaire: { flair: 'Il a grandi sur une île du ciel : il voit tout de suite ce qui cloche dans un mur.' },
    ...GENS.dons,
  };

  /** Dons d'un perso : [{ cle, nom, texte, icone, raison }]. raison : pourquoi lui, ou rien si c'est son style. */
  const de = (id) => [{ cle: D.PERSOS[id].style, raison: '' }, ...Object.entries(PAR_PERSO[id] || {}).map(([cle, raison]) => ({ cle, raison }))].map((x) => ({ ...x, ...DONS[x.cle] }));
  const possede = (id, cle) => D.PERSOS[id].style === cle || Boolean((PAR_PERSO[id] || {})[cle]);
  /** Membre qui a ce don : dans l'equipe d'abord, puis parmi ceux restes a bord. null si personne. */
  const porteur = (p, cle) => p.equipage.find((m) => p.equipe.includes(m.id) && possede(m.id, cle)) || p.equipage.find((m) => possede(m.id, cle)) || null;
  /** Persos qui ont ce don, pour dire au joueur qui chercher. */
  const quiPeut = (cle) => D.JOUABLES.filter((id) => possede(id, cle));

  return { DONS, PAR_PERSO, de, possede, porteur, quiPeut };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = APTITUDES;
