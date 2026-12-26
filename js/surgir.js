// Une bete sort de l'eau devant le navire : la scene, puis le choix de se battre ou de virer de bord. Les regles sont dans monstres.js.
var SURGIR = (function (H) {
  'use strict';

  /** @param {object} bete voir MONSTRES.naviguer. @returns {Promise<'combat'|'fuite'>} @param {{ el: Function, vignette: Function, butin: Node[], jauge: Node, attention: string }} outils */
  function montrer(bete, { el, vignette, butin, jauge, attention }) {
    return new Promise((fini) => { let choisi = false;
      const d = el('dialog', { classe: 'surgir' + (bete.forcee ? ' fureur' : ''), 'aria-label': `${bete.nom} surgit` }), clore = (choix) => { choisi = true; d.close(); d.remove(); fini(choix); };
      const combattre = el('button', { classe: 'principal', clic: () => clore('combat') }, 'Combattre');
      d.append(el('div', { classe: 'surgir-mer', 'aria-hidden': 'true' }, el('i', { classe: 'vague loin' }), el('div', { classe: 'surgir-bete' }, vignette(bete.image, 520, 400)), el('i', { classe: 'ecume' }), el('i', { classe: 'vague' }), el('i', { classe: 'vague pres' })),
        el('div', { classe: 'surgir-mots' }, el('p', { classe: 'surgir-titre' }, bete.titre), el('h2', {}, bete.nom), el('p', {}, bete.texte), el('p', { classe: 'surgir-portrait' }, H.PORTRAITS[bete.id]), jauge, el('div', { classe: 'lieu-butin' }, el('span', {}, `Niveau ${bete.niveau}`), ...butin), attention ? el('p', { classe: 'attention' }, attention) : null,
          el('div', { classe: 'rangee' }, combattre, bete.forcee ? el('small', {}, 'Impossible de fuir : elle barre la route.') : el('button', { clic: () => clore('fuite') }, 'Virer de bord'))));
      d.addEventListener('cancel', (e) => { e.preventDefault(); if (!bete.forcee) clore('fuite'); });
      d.addEventListener('close', () => { if (choisi) return; if (bete.forcee) d.showModal(); else clore('fuite'); }); // un second Echap ferme la fenetre malgre nous
      document.getElementById('cadre').append(d); d.showModal(); combattre.focus();
    });
  }
  return { montrer };
})(HISTOIRE);
