// Le sacre : le jour ou quelqu'un devient Souverain. L'ecran s'eteint, les tambours montent, ou le vent pour Dragon, ou l'orage pour Loki, puis lui, en grand, avec ce qu'il y gagne. Les regles sont dans evolutions.js, regles.js et partie.js.
var SACRE = (function (D, R, DONS, ENTREE) {
  'use strict';

  /** mot : ce que le monde en dit ; battement : le son qui monte, de plus en plus vite. */
  const SCENES = { luffy: { mot: 'Le monde a un nouvel Empereur', battement: 'coeur' }, dragon: { mot: 'Le vent tourne, et le monde l\'entend', battement: 'vent' }, loki: { mot: 'Elbaf a de nouveau un roi', battement: 'orage' } };
  const forces = (m) => R.statsAuNiveau(m.id, m.niveau, DONS.actifs(m), m.grade);
  /** Ce qu'il y gagne, en clair : [[quoi, combien]]. */
  function gains(avant, apres) { const a = forces(avant), b = forces(apres); return [['Force', `${a.pvMax} à ${b.pvMax} PV, ${a.atk} à ${b.atk} att., ${a.def} à ${b.def} déf.`]]; }

  /**
   * Joue le sacre par-dessus l'ecran, puis rend la main. Un clic, Espace ou Entree va a l'eclair, puis a la suite ; Echap ferme tout de suite.
   * @param {object} avant le membre la veille @param {object} apres le meme, Souverain
   * @param {{ el: Function, planche: Function, jouer: (nom: string) => void, calme: boolean }} outils
   */
  async function montrer(avant, apres, { el, planche, jouer, calme }) {
    let passer = null; const { mot, battement } = SCENES[apres.id], nom = D.PERSOS[apres.id].nom, d = el('dialog', { classe: 'sacre', 'aria-label': `${nom} devient Souverain`, tabindex: '-1' });
    d.addEventListener('click', () => { if (passer) passer(); }); d.addEventListener('cancel', (e) => { e.preventDefault(); if (passer) passer(true); });
    d.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat && passer) passer(); });
    document.getElementById('cadre').append(d); d.showModal(); d.focus({ preventScroll: true });
    try { await ENTREE.montrer({ ...apres, rarete: 'souverain', neuf: true, sacre: true, lignes: gains(avant, apres) }, { el, dans: d, planche, jouer, son: 'cran_souverain', mot, battement, calme, seule: false, surPassage: (f) => { passer = f; } }); } finally { d.close(); d.remove(); }
  }

  return { SCENES, gains, montrer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof ENTREE !== 'undefined' ? ENTREE : require('./entree.js'));
if (typeof module !== 'undefined') module.exports = SACRE;
