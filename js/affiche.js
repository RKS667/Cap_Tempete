// Une affiche de prime : le dos, le meme pour toutes, et la face, avec celui qui se leve. Elle se retourne quand on lui ajoute la classe `montre`.
var AFFICHE = (function (D, T, DOSSIERS, EVOLUTIONS) {
  'use strict';

  const BRILLE = ['elite', 'legende', 'souverain']; // une fois retournees, elles luisent ; face cachee, rien ne les distingue
  const etoiles = (el, n) => el('span', { classe: 'etoiles', role: 'img', 'aria-label': n > 1 ? `${n} étoiles` : '1 étoile' }, ...Array.from({ length: n }, () => el('i')));
  /** Sa prime dans la serie ; sans prime connue, son surnom ou son camp : on n'en invente pas. Renvoie { prime, texte }. */
  function ligne(id) {
    const f = DOSSIERS.FICHES[id] || {}; if (f.prime) return { prime: true, texte: String(f.prime).replace(/\B(?=(\d{3})+$)/g, '\u00a0') };
    return { prime: false, texte: f.surnom || (f.camp || 'Sans pavillon').split(',')[0] };
  }
  /** Legere inclinaison, propre a chaque place. */
  const pente = (i) => [-2.2, 1.4, -0.8, 2.1, -1.5, 1.8, -1.1, 0.7, -2, 1.2][i % 10];

  /** @param {{ el: Function, vignette: Function, grand: boolean, mot: string, clic: () => void }} o mot : ce que ce tirage apporte */
  function creer(t, i, { el, vignette, grand, mot, clic }) {
    const r = T.RARETES[t.rarete], nom = D.PERSOS[t.id].nom, l = ligne(t.id), [large, haut] = grand ? [252, 218] : [150, 118];
    return el('button', { classe: `affiche${grand ? ' grande' : ''}${BRILLE.includes(t.rarete) ? ' brille' : ''}`, 'data-rarete': t.rarete, 'data-rang': String(i), style: `--halo:${r.couleur};--pente:${grand ? -1.2 : pente(i)}deg`, 'aria-label': `Affiche ${i + 1}, face cachée`, clic }, el('span', { classe: 'affiche-pivot' },
      el('span', { classe: 'affiche-dos', 'aria-hidden': 'true' }, el('i', { classe: 'affiche-sceau' })),
      el('span', { classe: 'affiche-face', 'aria-hidden': 'true' }, el('b', { classe: 'affiche-titre' }, 'WANTED'), el('span', { classe: 'affiche-photo' }, vignette(EVOLUTIONS.image(t), large, haut), el('b', { classe: 'affiche-rarete' }, r.nom)), el('b', { classe: `affiche-nom${nom.length > 12 ? ' long' : ''}` }, nom),
        el('span', { classe: `affiche-prime${l.prime ? '' : ' surnom'}` }, l.texte, l.prime ? el('small', {}, 'berrys') : null), el('span', { classe: 'affiche-rang' }, etoiles(el, r.etoiles), el('small', { title: `${r.nom} : ${T.pourcent(t.chance)} de chances à cette tournée` }, T.pourcent(t.chance)))),
      el('span', { classe: `affiche-mot${t.neuf ? ' neuf' : ''}`, 'aria-hidden': 'true' }, mot)));
  }

  return { etoiles, ligne, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof DOSSIERS !== 'undefined' ? DOSSIERS : require('./dossiers.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = AFFICHE;
