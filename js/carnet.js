// Les portraits, ouverts depuis l'equipage : la galerie de ceux que l'on a croises, et la fiche de celui que l'on regarde. Faits : dossiers.js et histoire.js. Liens : bonus.js.
var CARNET = (function (D, B, H, P, DOSSIERS, T, EVOLUTIONS, CHEZ_EUX) {
  'use strict';

  const nomDe = (id) => D.PERSOS[id].nom;
  /** Ses proches et ses ennemis jures parmi les personnages du jeu ; les soldats sans nom ne comptent pas. */
  function relations(id) {
    const autres = D.JOUABLES.filter((x) => x !== id && D.PERSOS[x].rang > 1); return { proches: autres.filter((x) => B.attache([x], id).proche), jures: autres.filter((x) => B.attache([x], id).ennemi) };
  }
  /** Celui que l'on regarde : le choix du joueur s'il l'a croise, sinon son capitaine. */
  const choisi = (p, id) => (P.croises(p).includes(id) ? id : p.equipe[0]);

  /** Sa rarete, sa chance de se lever a la prochaine tournee, et ses evolutions : [intitule, texte]. */
  function rencontre(p, id) {
    const r = T.taux(p).find((x) => x.cle === T.rareteDe(id)), { part } = r.qui.find((x) => x.id === id), evolutions = EVOLUTIONS.max(id), m = P.membre(p, id);
    return [['Taverne', `${r.nom}, ${part ? `${T.pourcent(part)} à la prochaine tournée` : 'exclu de la prochaine tournée'}`], ...(evolutions ? [['Évolutions', `${m ? m.stade || 0 : 0} sur ${evolutions}`]] : [])];
  }

  function tableau(el, vignette, id, vu, actif, regarder) {
    if (!vu) return el('li', { classe: `tableau inconnu rang${D.PERSOS[id].rang}`, title: 'Pas encore croisé' }, el('span', { 'aria-label': 'Portrait inconnu' }, vignette(id, 70, 76, 'tete')));
    return el('li', { classe: `tableau rang${D.PERSOS[id].rang}` }, el('button', { classe: 'nu', 'aria-pressed': String(actif), 'aria-label': nomDe(id), title: nomDe(id), 'data-portrait': id, clic: () => regarder(id) }, vignette(id, 70, 76, 'tete')));
  }
  function parente(el, vignette, titre, ids, vus, regarder) {
    return ids.length ? el('div', { classe: 'parente' }, el('h3', {}, titre), el('ul', {}, ...ids.map((x) => (vus.includes(x) ? el('li', {}, el('button', { classe: 'nu', title: nomDe(x), 'aria-label': `Voir ${nomDe(x)}`, clic: () => regarder(x) }, vignette(x, 44, 44, 'tete'))) : el('li', { classe: 'inconnu', title: 'Pas encore croisé' }, vignette(x, 44, 44, 'tete')))))) : null;
  }
  function fiche(el, vignette, p, id, vus, regarder) {
    const { proches, jures } = relations(id), m = P.membre(p, id), surnom = DOSSIERS.surnom(id);
    return el('article', { classe: 'feuille dossier' }, el('div', { classe: 'dossier-image', style: CHEZ_EUX.fondDe(id) }, vignette(P.imageDe(p, id), 190, 176)), el('div', { classe: 'dossier-texte' }, el('h2', {}, nomDe(id)), surnom && surnom !== nomDe(id) ? el('p', { classe: 'surnom' }, surnom) : null,
      el('p', {}, H.PORTRAITS[id]), el('dl', {}, ...[...DOSSIERS.lignes(id), ...rencontre(p, id)].flatMap(([t, x]) => [el('dt', {}, t), el('dd', { classe: t === 'Prime' ? 'prime' : '' }, x)])), parente(el, vignette, 'Proches et alliés', proches, vus, regarder), parente(el, vignette, 'Ennemis jurés', jures, vus, regarder), el('p', { classe: 'dossier-bord' }, m ? `À bord, niveau ${m.niveau}` : 'Croisé, mais pas à bord')));
  }

  /** La page. regarde : le personnage dont on lit la fiche ; regarder(id) : appele quand on en choisit un autre ; retour : revenir a l'equipage. */
  function creer(el, vignette, p, regarde, regarder, retour) {
    const vus = P.croises(p), id = choisi(p, regarde), tous = D.JOUABLES;
    return el('section', { classe: 'page portraits' }, el('div', { classe: 'galerie' }, el('div', { classe: 'galerie-tete' }, el('h2', {}, `Portraits : ${vus.length} sur ${tous.length}`), el('button', { 'data-action': 'retour', clic: () => retour() }, 'Retour à l\'équipage')), el('ul', {}, ...tous.map((x) => tableau(el, vignette, x, vus.includes(x), x === id, regarder)))), fiche(el, vignette, p, id, vus, regarder));
  }

  return { creer, relations, rencontre, choisi };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof HISTOIRE !== 'undefined' ? HISTOIRE : require('./histoire.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof DOSSIERS !== 'undefined' ? DOSSIERS : require('./dossiers.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof CHEZ_EUX !== 'undefined' ? CHEZ_EUX : require('./chez_eux.js'));
if (typeof module !== 'undefined') module.exports = CARNET;
