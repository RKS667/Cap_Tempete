// Onglet « PVP » : rien que du combat. Deux cases : l'entrainement (entrainer.js), et le classe, contre de vrais joueurs (colisee.js).
// Une case a son `cadenas` : fermee sous sa banniere tant qu'il ne s'ouvre pas ; `ouvrir` dit ou mene une case ouverte.
var ARENE = (function (EVOLUTIONS, CLASSE) {
  'use strict';

  const CASES = [
    { cle: 'entrainement', nom: 'Entraînement', texte: 'Ton équipage, à armes égales. Rien à perdre.', entrer: 'S\'entraîner' },
    { cle: 'classe', nom: 'Classé', texte: 'Match en ligne, tous au niveau 40. Le navire ne compte pas.', entrer: 'Se battre', cadenas: CLASSE.ouvert },
  ], ANNONCE = 'S\'ouvre après Alabasta', MOTS = { l: 210, h: 218 };

  /** Les deux qui se font face dans une case : ceux de la partie, deux par deux. S'il en manque, le premier se bat contre son ombre. */
  function face(p, rang) { const l = p.equipe, un = l[(rang * 2) % l.length], deux = l[(rang * 2 + 1) % l.length]; return [un, deux]; }

  const ferme = (c, p) => Boolean(c.cadenas) && !c.cadenas(p);

  function tuile(el, { vignette, ouvrir }, p, c, rang) {
    const [un, deux] = face(p, rang).map((id) => EVOLUTIONS.image(p.equipage.find((m) => m.id === id)));
    return el('li', { classe: `arene-case ${c.cle}${ferme(c, p) ? ' fermee' : ''}`, 'data-case': c.cle },
      el('div', { classe: 'arene-duel', 'aria-hidden': 'true' }, vignette(un, MOTS.l, MOTS.h), el('i', { classe: 'arene-lames' }), el('span', { classe: 'arene-rival' }, vignette(deux, MOTS.l, MOTS.h))),
      el('div', { classe: 'arene-mots' }, el('h2', {}, c.nom), el('p', {}, c.texte)), ferme(c, p) ? el('strong', { classe: 'arene-banniere' }, ANNONCE) : el('button', { classe: 'principal arene-entrer', 'data-ouvre': c.cle, clic: () => ouvrir(c.cle) }, c.entrer));
  }

  /** @param {{ vignette: Function, ouvrir: (cle: string) => void, registres: () => Node[] }} outils vignette : celle du rendu en service. ouvrir : entrer dans une case ouverte. registres : les boutons Classement et Statistiques (palmares.js) */
  function creer(el, p, outils) { return el('section', { classe: 'page pvp', 'aria-label': 'PVP' }, el('nav', { classe: 'arene-registres', 'aria-label': 'Palmarès' }, ...outils.registres()), el('ul', { classe: 'arene-cases' }, ...CASES.map((c, i) => tuile(el, outils, p, c, i)))); }

  return { CASES, ANNONCE, ferme, face, creer };
})(typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'));
if (typeof module !== 'undefined') module.exports = ARENE;
