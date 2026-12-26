// Reglages du son : volume de la musique, volume des bruitages, et choix entre les airs composes et la musique d'origine.
var VOLUME = (function (SONS) {
  'use strict';

  /** Ouvre les reglages. lire() : options du jeu. changer(champs) : les garde et les applique. */
  function ouvrir(el, lire, changer) {
    const pour = (v) => Math.round(v * 100) + '\u00a0%';
    const curseur = (nom, champ, apres) => {
      const valeur = el('output', {}, pour(lire()[champ])), c = el('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(lire()[champ] * 100) });
      c.addEventListener('input', () => { changer({ [champ]: Number(c.value) / 100, muet: false }); valeur.textContent = pour(lire()[champ]); }); c.addEventListener('change', apres); return el('label', {}, el('span', {}, nom), c, valeur);
    };
    const choix = [[false, 'Airs du jeu'], [true, 'Musique d\'origine']], boutons = choix.map(([v, nom]) => el('button', { classe: 'option', clic: () => { changer({ airsAnciens: v }); marquer(); } }, nom)), marquer = () => boutons.forEach((b, n) => b.setAttribute('aria-pressed', String(lire().airsAnciens === choix[n][0])));
    const premier = curseur('Musique', 'volMusique', () => {}), d = el('dialog', { classe: 'son', 'aria-labelledby': 'son-titre' }, el('h2', { id: 'son-titre' }, 'Volume'), premier, curseur('Bruitages', 'volBruits', () => SONS.jouer('coup')),
      el('div', { classe: 'son-choix', role: 'group', 'aria-label': 'Musique jouée' }, ...boutons), el('p', {}, 'La touche M coupe ou remet le son, à tout moment.'), el('button', { classe: 'principal', clic: () => d.close() }, 'Fermer'));
    marquer(); document.getElementById('cadre').append(d); return new Promise((ok) => { d.addEventListener('close', () => { d.remove(); ok(); }); d.showModal(); premier.querySelector('input').focus(); });
  }

  return { ouvrir };
})(SONS);
