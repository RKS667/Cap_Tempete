// Fiches des personnages : surnom, camp, fruit du demon, Haki et prime, tels que la serie les donne. Rien que des faits courts ; les textes de presentation sont dans histoire.js.
// Une ligne absente veut dire « pas montre » ou « pas sur » : on ne l'invente pas. Sources et date dans recherche/6-persos.md.
var DOSSIERS = (function (GENS) {
  'use strict';

  const TOUS = 'Observation, Armement, Rois', DEUX = 'Observation, Armement';
  const FICHES = {
    marine_recrue: { camp: 'Marine' }, marine_sabreur: { camp: 'Marine' }, pirate_recrue: { camp: 'Sans pavillon' }, pirate_tireur: { camp: 'Sans pavillon' }, hache: { camp: 'Sans pavillon' }, arbalete: { camp: 'Travaille seul' },
    revolutionnaire: { surnom: 'Le Moine fou', camp: 'Équipage du Moine dépravé, Supernova', fruit: 'Nom inconnu : il rend les coups qu\'il a encaissés', prime: 108000000 },
    revo_tireur: { surnom: 'Commandant de l\'armée du Nord', camp: 'Armée révolutionnaire', fruit: 'Susu Susu no Mi', prime: 400000000 },
    luffy: { surnom: 'Chapeau de paille', camp: 'Chapeaux de paille, Empereur', fruit: 'Gomu Gomu no Mi, de son vrai nom Hito Hito no Mi, modèle Nika', haki: TOUS, prime: 3000000000 },
    zoro: { surnom: 'Le Chasseur de pirates', camp: 'Chapeaux de paille, Supernova', haki: TOUS, prime: 1111000000 },
    nami: { surnom: 'La Chatte voleuse', camp: 'Chapeaux de paille', prime: 366000000 },
    prince: { surnom: 'Sanji, la Jambe noire', camp: 'Chapeaux de paille', haki: DEUX, prime: 1032000000 },
    bellamy: { surnom: 'La Hyène', camp: 'Ancien équipage de Bellamy', fruit: 'Bane Bane no Mi', haki: 'Armement', prime: 195000000 },
    smoker: { surnom: 'Le Chasseur blanc', camp: 'Marine, vice-amiral', fruit: 'Moku Moku no Mi', haki: 'Armement' },
    crocodile: { surnom: 'Mr. 0', camp: 'Cross Guild, ancien grand corsaire', fruit: 'Suna Suna no Mi', prime: 1965000000 },
    sabo: { surnom: 'L\'Empereur des flammes', camp: 'Armée révolutionnaire, chef d\'état-major', fruit: 'Mera Mera no Mi', haki: DEUX, prime: 602000000 },
    ace: { surnom: 'Ace aux poings ardents', camp: 'Barbe Blanche, deuxième flotte', fruit: 'Mera Mera no Mi', haki: 'Rois', prime: 550000000 },
    law: { surnom: 'Le Chirurgien de la mort', camp: 'Équipage du Heart, Supernova', fruit: 'Ope Ope no Mi', haki: DEUX, prime: 3000000000 },
    marco: { surnom: 'Le Phénix', camp: 'Barbe Blanche, première flotte', fruit: 'Tori Tori no Mi, modèle phénix', prime: 1374000000 },
    ivankov: { surnom: 'Reine de Kamabakka', camp: 'Armée révolutionnaire, Grand Line', fruit: 'Horu Horu no Mi' },
    katakuri: { surnom: 'Ministre de la Farine', camp: 'Équipage de Big Mom', fruit: 'Mochi Mochi no Mi', haki: TOUS, prime: 1057000000 },
    kuma: { surnom: 'Le Tyran', camp: 'Armée révolutionnaire, ancien grand corsaire', fruit: 'Nikyu Nikyu no Mi', prime: 296000000 },
    dragon: { surnom: 'Le pire criminel du monde', camp: 'Armée révolutionnaire, chef suprême' },
    mihawk: { surnom: 'Œil de faucon', camp: 'Cross Guild, ancien grand corsaire', haki: DEUX, prime: 3590000000 },
    shanks: { surnom: 'Le Roux', camp: 'Équipage du Roux, Empereur', haki: TOUS, prime: 4048900000 },
    rayleigh: { surnom: 'Le Seigneur des ténèbres', camp: 'Ancien second de Roger', haki: TOUS },
    garp: { surnom: 'Garp au poing, le héros de la Marine', camp: 'Marine, vice-amiral', haki: TOUS },
    sengoku: { surnom: 'Sengoku le Bouddha', camp: 'Marine, ancien amiral en chef', fruit: 'Hito Hito no Mi, modèle Daibutsu', haki: TOUS },
    akainu: { surnom: 'Le Chien rouge, Sakazuki', camp: 'Marine, amiral en chef', fruit: 'Magu Magu no Mi', haki: DEUX },
    barbe_blanche: { surnom: 'Edward Newgate', camp: 'Équipage de Barbe Blanche, Empereur', fruit: 'Gura Gura no Mi', haki: TOUS, prime: 5046000000 },
    big_mom: { surnom: 'Charlotte Linlin', camp: 'Équipage de Big Mom, ancienne Impératrice', fruit: 'Soru Soru no Mi', haki: TOUS, prime: 4388000000 },
    roger: { surnom: 'Le Roi des pirates', camp: 'Équipage de Roger', haki: TOUS, prime: 5564800000 },
    kaido: { surnom: 'Kaido aux cent bêtes', camp: 'Équipage aux cent bêtes, ancien Empereur', fruit: 'Uo Uo no Mi, modèle dragon azur', haki: TOUS, prime: 4611100000 },
    loki: { surnom: 'Le prince maudit', camp: 'Géants d\'Elbaf', fruit: 'Ryu Ryu no Mi, modèle Nidhogg', prime: 2600000000 },
    ...GENS.fiches,
  };
  /** Une prime a lire : « 3 590 000 000 berrys ». */
  const berrys = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')} berrys`;
  /** Lignes de la fiche : [[titre, texte]]. */
  function lignes(id) { const f = FICHES[id]; return [['Camp', f.camp], ['Fruit du démon', f.fruit], ['Haki', f.haki], ['Prime', f.prime && berrys(f.prime)]].filter(([, t]) => t); }

  return { FICHES, berrys, lignes, surnom: (id) => FICHES[id].surnom || '' };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = DOSSIERS;
