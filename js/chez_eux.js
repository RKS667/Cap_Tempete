// Ou l'on imagine chacun : le decor peint derriere lui, dans sa fiche. Celui de l'ile ou il se recrute, sauf si son histoire l'attache ailleurs. Images : assets/chez_eux, de petites copies de assets/scenes (recherche/outils/chez_eux.py).
var CHEZ_EUX = (function (RECRUES) {
  'use strict';

  const ILES = {
    ancres: 'shells_cour', tonneaux: 'orange_rue', carillon: 'sirop_falaise', baratie: 'baratie_pont', semaphore: 'arlong_parc', lanterne: 'logue_place', cratere: 'jardin_camps', salines: 'drum_chateau', sablier: 'alabasta_place',
    coques: 'jaya_cote', voliere: 'ciel_ruines', serre: 'eau_ville', citadelle: 'enies_pont', brumes: 'bark_cimetiere', ambrelune: 'saba_rue', treille: 'lily_arene', gueule: 'impel_portes', bastion: 'guerre_place', miroirs: 'poisson_place',
    golfe: 'punk_rive', marche: 'dress_rue', plateau: 'zou_ville', fonderie: 'cake_foret', quilles: 'wano_fete', forge: 'oni_toit', balise: 'egg_ville', col: 'elb_village',
  };
  const AILLEURS = {
    luffy: 'sirop_merry', roger: 'logue_echafaud', barbe_blanche: 'guerre_moby', thatch: 'guerre_moby', bellmere: 'arlong_verger', hiriluk: 'drum_rose', shiryu: 'impel_six', bullet: 'impel_six', fisher_tiger: 'poisson_rue', corazon: 'dress_champ',
    olvia: 'cake_livre', dadan: 'sirop_foret', ginny: 'logue_orage', revo_tireur: 'logue_orage', belo_betty: 'logue_orage', morley: 'logue_orage', zephyr: 'guerre_baie', ain: 'guerre_baie', shiki: 'ciel_sommet', indigo: 'ciel_sommet', uta: 'oni_scene',
    tesoro: 'saba_salle', baccarat: 'saba_salle', foxy: 'sirop_plage', xebec: 'elb_rouge', shakuyaku: 'saba_bar', crocus: 'logue_orage', oden: 'wano_fete', momonosuke: 'wano_fete', john: 'bark_cimetiere', joyboy: 'zou_large',
  };
  const PORT = 'logue_quai'; // ceux qui n'ont pas d'ile a eux

  const parPersonne = new Map(Object.keys(ILES).flatMap((ile) => RECRUES.ids(ile).map((id) => [id, ILES[ile]])));
  /** Le nom de son decor. */
  const decorDe = (id) => AILLEURS[id] || parPersonne.get(id) || PORT;
  /** De quoi peindre ce decor derriere lui, pour l'attribut style d'un element. */
  const fondDe = (id) => `background-image: url(assets/chez_eux/${decorDe(id)}.jpg)`;
  return { ILES, AILLEURS, PORT, decorDe, fondDe };
})(typeof RECRUES !== 'undefined' ? RECRUES : require('./saga/recrues.js'));
if (typeof module !== 'undefined') module.exports = CHEZ_EUX;
