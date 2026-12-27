// Onglet « PVP » : les duels entre joueurs. Rien ne s'y joue encore : deux cases, l'entrainement et le classe, chacune sous sa banniere.
// Pour ouvrir une case un jour : lui retirer `bientot`, et donner a creer() de quoi la lancer.
var ARENE = (function (EVOLUTIONS) {
  'use strict';

  const CASES = [
    { cle: 'entrainement', nom: 'Entraînement', texte: 'Des duels entre joueurs, pour le plaisir.', bientot: true },
    { cle: 'classe', nom: 'Classé', texte: 'Des duels entre joueurs, pour le classement.', bientot: true },
  ], ANNONCE = 'Arrive bientôt', MOTS = { l: 210, h: 218 };

  /** Les deux qui se font face dans une case : ceux de la partie, deux par deux. S'il en manque, le premier se bat contre son ombre. */
  function face(p, rang) { const l = p.equipe, un = l[(rang * 2) % l.length], deux = l[(rang * 2 + 1) % l.length]; return [un, deux]; }

  function tuile(el, vignette, p, c, rang) {
    const [un, deux] = face(p, rang).map((id) => EVOLUTIONS.image(p.equipage.find((m) => m.id === id)));
    return el('li', { classe: `arene-case ${c.cle}${c.bientot ? ' fermee' : ''}`, 'data-case': c.cle },
      el('div', { classe: 'arene-duel', 'aria-hidden': 'true' }, vignette(un, MOTS.l, MOTS.h), el('i', { classe: 'arene-lames' }), el('span', { classe: 'arene-rival' }, vignette(deux, MOTS.l, MOTS.h))),
      el('div', { classe: 'arene-mots' }, el('h2', {}, c.nom), el('p', {}, c.texte)), c.bientot ? el('strong', { classe: 'arene-banniere' }, ANNONCE) : null);
  }

  /** @param {{ vignette: Function }} outils ceux du rendu en service */
  function creer(el, p, { vignette }) { return el('section', { classe: 'page pvp', 'aria-label': 'PVP' }, el('ul', { classe: 'arene-cases' }, ...CASES.map((c, i) => tuile(el, vignette, p, c, i)))); }

  return { CASES, ANNONCE, face, creer };
})(typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = ARENE;
