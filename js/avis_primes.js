// Le tableau des primes d'une grande ville : trois avis de recherche, avec leur visage. On en retourne un pour lire, au dos, ce qu'il a fait et ou on l'a vu. Qui est recherche : js/iles/vie.js. Globale AVIS_PRIMES.
var AVIS_PRIMES = (function (VIE, ESCALE, P) {
  'use strict';

  const PHOTO = [263, 218]; // largeur et hauteur de la photo, a la taille « grande » de css/classe.css
  const berrys = (n) => n.toLocaleString('fr-FR');
  /** Les trois avis du moment : { cle, nom, id, quoi, indice, pris, prime, rang }. prime : ce que l'on touchera vraiment, pour le niveau du joueur. */
  const lire = (p) => VIE.avis(p).map((a) => ({ ...a, prime: Math.round(P.paieAu(ESCALE.combat(p, a.cle).ennemis[0].niveau) * a.cote) }));
  /** Ce qui est ecrit sous le nom : plus il vaut cher, plus il est dur a prendre. */
  const MENTIONS = { petit: 'petit poisson, mais poisson', moyen: 'mort ou vif, mais plutôt vif', gros: 'dangereux, venir à plusieurs' };

  /** Un avis, recto et verso. */
  function carte({ el, vignette, jouer }, a) {
    const dit = `${a.nom}, ${berrys(a.prime)} berrys${a.pris ? ', sous les verrous' : ''}`, noms = [`${dit}. Retourner l'avis`, `${a.nom}. ${a.quoi} ${a.indice}`];
    const face = el('span', { classe: 'wanted grande prime-face', 'aria-hidden': 'true' }, el('b', { classe: 'avis-titre' }, 'WANTED'), el('span', { classe: 'avis-photo' }, vignette(a.id, ...PHOTO, 'corps')), el('b', { classe: `avis-nom${a.nom.length > 12 ? ' long' : ''}` }, a.nom), el('span', { classe: 'avis-surnom' }, MENTIONS[a.rang]), el('span', { classe: 'avis-prime' }, el('b', {}, berrys(a.prime)), el('small', {}, 'berrys')));
    const dos = el('span', { classe: 'wanted grande prime-face prime-dos', 'aria-hidden': 'true' }, el('b', { classe: 'prime-nom' }, a.nom), el('span', { classe: 'prime-quoi' }, a.quoi), el('b', { classe: 'prime-entete' }, 'L\'indice'), el('span', { classe: 'prime-indice' }, a.indice));
    const b = el('button', { classe: `nu prime-avis${a.pris ? ' pris' : ''}`, 'data-prime': a.cle, 'aria-pressed': 'false', 'aria-label': noms[0], clic: () => { const la = b.classList.toggle('retourne'); b.setAttribute('aria-pressed', String(la)); b.setAttribute('aria-label', noms[Number(la)]); jouer('affiche'); } }, el('span', { classe: 'prime-feuille' }, face, dos), a.pris ? el('i', { classe: 'prime-tampon', 'aria-hidden': 'true' }, 'Arrêté') : null);
    return b;
  }
  /**
   * Ouvre le tableau par-dessus la ville.
   * @param {{ el: Function, vignette: Function, lire: () => object, jouer: (son: string) => void }} outils
   * @returns {Promise<void>} quand on le quitte
   */
  function ouvrir(outils) {
    const { el, jouer } = outils;
    return new Promise((fini) => {
      const l = lire(outils.lire()), libres = l.filter((a) => !a.pris).length, d = el('dialog', { classe: 'tableau-primes', 'aria-label': 'Le tableau des primes' });
      d.append(el('header', {}, el('h2', {}, 'Le tableau des primes'), el('p', {}, libres ? 'Retourne un avis pour lire l\'indice.' : 'Les trois sont pris. Ta bourse t\'attend ici.'), el('button', { classe: 'prime-sortir', clic: () => d.close() }, 'Fermer')), el('div', { classe: 'prime-rang' }, ...l.map((a) => carte(outils, a))));
      d.addEventListener('close', () => { d.remove(); fini(); }, { once: true }); document.getElementById('cadre').append(d); d.showModal(); jouer('affiche'); (d.querySelector('.prime-avis:not(.pris)') || d.querySelector('.prime-avis')).focus({ preventScroll: true });
    });
  }
  return { lire, ouvrir };
})(typeof VIE !== 'undefined' ? VIE : require('./iles/vie.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'));
if (typeof module !== 'undefined') module.exports = AVIS_PRIMES;
