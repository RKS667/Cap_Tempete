// Quelqu'un rejoint l'equipage : son portrait en grand, ce qu'il sait faire, et la place qu'il prend. De l'affichage seulement.
var EMBARQUER = (function (D, FICHES, TAVERNE, R, DONS, SOIGNEURS) {
  'use strict';

  const GERBES = 14;
  const rayons = (el) => el('div', { classe: 'embarque-rayons', 'aria-hidden': 'true' }, ...Array.from({ length: GERBES }, (_, i) => el('i', { style: `--tour:${(i * 360) / GERBES}deg` })));
  /** @param {{ id: string, niveau: number, dans: boolean, image: string }} venu dans : il a pris place dans l'equipe de combat. @param {{ el: Function, vignette: Function }} outils @returns {Promise<void>} */
  function montrer(venu, { el, vignette }) {
    return new Promise((fini) => {
      const p = D.PERSOS[venu.id], rarete = TAVERNE.RARETES[p.rarete], attaques = FICHES.attaquesDe(venu.id).slice(1).map((t) => t.nom), s = R.statsAuNiveau(venu.id, venu.niveau, DONS.actifs({ id: venu.id, niveau: venu.niveau }));
      const d = el('dialog', { classe: 'embarque', 'data-rarete': p.rarete, 'aria-label': `${p.nom} rejoint l'équipage` }), bouton = el('button', { classe: 'principal', clic: () => d.close() }, 'Bienvenue à bord');
      d.append(rayons(el), el('div', { classe: 'embarque-corps', 'aria-hidden': 'true' }, vignette(venu.image, 520, 460)),
        el('div', { classe: 'embarque-mots' }, el('p', { classe: 'embarque-titre' }, 'Rejoint l\'équipage !'), el('h2', {}, p.nom),
          el('p', { classe: 'embarque-rang' }, el('b', {}, rarete.nom), el('span', {}, `${SOIGNEURS.metier(venu.id)}, niveau ${venu.niveau}`)), el('p', {}, `${s.pvMax} PV, ${s.atk} en attaque, ${s.def} en défense`), el('p', { classe: 'embarque-attaques' }, attaques.join(', ')),
          el('p', {}, venu.dans ? 'Une place l\'attend dans ton équipe de combat.' : 'Ton équipe de combat est complète. Tu peux la changer dans le menu Équipage.'), bouton));
      d.addEventListener('close', () => { d.remove(); fini(); }, { once: true });
      document.getElementById('cadre').append(d); d.showModal(); bouton.focus();
    });
  }
  return { montrer };
})(DONNEES, FICHES, TAVERNE, REGLES, DONS, SOIGNEURS);
