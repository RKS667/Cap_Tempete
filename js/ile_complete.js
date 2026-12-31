// Une ile complete : toutes ses quetes sont finies, l'histoire comme le reste. Elle paie une seule fois, dans toutes les monnaies du jeu, et garde son trophee sur la carte.
// p.completes : les iles deja payees. Les regles d'abord, puis la fenetre qui le fete.
var COMPLETE = (function (D, P, CONTREES, RECIT) {
  'use strict';

  const NOMS_AU_PLUS = 6;
  /** Ce que paie une ile, selon son niveau : bien plus que sa conquete. */
  function prix(idIle) { const { niveau: n, prime } = P.ile(idIle), rond = (x) => Math.round(x / 10) * 10; return { ecus: rond(P.auPrix(150 + prime * 1.5, n)), planches: 12 + n, pieces: 25 + 2 * n, offertes: 3 + Math.floor(n / 10), xp: rond((30 + 22 * n) * 1.5) }; }
  const payee = (p, idIle) => (p.completes || []).includes(idIle);
  /** Ou en est une ile : { faites, total, complete }. Les quetes qu'on n'a pas encore trouvees comptent dans le total ; celles des grandes villes (js/iles/virees.js), jamais : elles ont leur propre salaire. */
  function avancement(p, idIle) {
    const c = CONTREES.lire(idIle), l = c ? RECIT.quetes(c, p, idIle).filter((q) => !q.ville) : [], faites = l.filter((q) => q.etat === 'finie').length; return { faites, total: l.length, complete: l.length > 0 && faites === l.length && p.gagnees.includes(idIle) };
  }
  /** Paie les iles completes qui ne l'ont pas encore ete, meme finies il y a longtemps. Renvoie { p, iles, gains, montees } ; iles est vide s'il n'y a rien a feter. */
  function verser(p0) {
    const iles = D.ILES.map((i) => i.id).filter((id) => !payee(p0, id) && p0.gagnees.includes(id) && avancement(p0, id).complete), gains = { ecus: 0, planches: 0, pieces: 0, offertes: 0, xp: 0 }; if (!iles.length) return { p: p0, iles, gains, montees: [] };
    const somme = iles.map(prix).reduce((s, x) => Object.fromEntries(Object.keys(s).map((k) => [k, s[k] + x[k]])), gains), niveau = Math.max(...iles.map((id) => P.ile(id).niveau)), { partie, montees } = P.trouver({ ...p0, completes: [...(p0.completes || []), ...iles] }, { ecus: somme.ecus, planches: somme.planches, xp: somme.xp, niveau });
    return { p: P.gagnerPieces(P.offrir(partie, somme.offertes), somme.pieces), iles, gains: somme, montees };
  }

  // --- affichage ------------------------------------------------------------------------
  const pluriel = (n, mot, fin = '') => `${mot}${n > 1 ? 's' : ''}${fin && ` ${fin}${n > 1 ? 's' : ''}`}`;
  /** Les cinq gains, chacun sur sa plaque. */
  const plaques = (el, g) => el('ul', { classe: 'complete-gains' }, ...[['ecus', g.ecus, 'berrys'], ['planches', g.planches, pluriel(g.planches, 'planche')], ['pieces', g.pieces, 'pièces d\'évolution'], ['offertes', g.offertes, pluriel(g.offertes, 'tournée', 'offerte')], ['xp', g.xp, 'XP pour l\'équipage']].map(([cle, n, mot]) => el('li', { 'data-gain': cle }, el('b', {}, `+${n}`), el('span', {}, mot))));
  /** Dans le panneau d'une ile : combien de quetes, et ce qu'on gagne a toutes les finir. */
  function ligne(el, p, idIle) {
    const a = avancement(p, idIle); if (!a.total) return null; const g = prix(idIle), fini = payee(p, idIle);
    return el('section', { classe: 'complete-ligne' + (fini ? ' prise' : '') }, el('h3', {}, fini ? 'Île complète' : 'Toutes les quêtes', el('small', {}, `${a.faites}/${a.total}`)), fini ? el('p', {}, 'Tu as tout fini ici, et le trophée est à toi.') : el('p', {}, el('span', { classe: 'ecus' }, String(g.ecus)), el('span', { classe: 'planches' }, String(g.planches)), el('span', { classe: 'gemmes' }, String(g.pieces)), el('span', { classe: 'tournees' }, String(g.offertes)), el('span', { classe: 'xp-gagnee' }, `${g.xp} XP`)));
  }
  /** La fenetre : la carte postale de l'ile, son trophee, et tout ce qu'elle rapporte. @returns {Promise<void>} */
  function feter({ iles, gains }, { el, vue, jouer }) {
    return new Promise((fini) => {
      const noms = iles.map((id) => P.ile(id).nom), une = iles.length === 1, image = vue(iles[iles.length - 1]), suite = noms.length - NOMS_AU_PLUS, liste = noms.slice(0, NOMS_AU_PLUS).join(', ') + (suite > 0 ? ` et ${suite} de plus` : '');
      const ok = el('button', { classe: 'principal', clic: () => d.close() }, 'Continuer'), d = el('dialog', { classe: 'partance complete', 'aria-label': une ? `${noms[0]} : île complète` : `${iles.length} îles complètes` },
        el('div', { classe: 'partance-vue' + (image ? '' : ' nue'), 'aria-hidden': 'true' }, image ? el('img', { src: `assets/scenes/${image}.jpg`, alt: '' }) : null, el('i', { classe: 'complete-trophee' })),
        el('div', { classe: 'partance-mots' }, el('p', { classe: 'partance-titre' }, une ? 'Île complète !' : 'Îles complètes !'), el('h2', {}, une ? noms[0] : `${iles.length} îles`), el('p', {}, une ? 'Toutes les quêtes de l\'île sont finies. On parlera longtemps de ton équipage, ici.' : `Toutes leurs quêtes étaient déjà finies : ${liste}.`), plaques(el, gains), el('div', { classe: 'rangee' }, ok)));
      d.addEventListener('close', () => { d.remove(); fini(); }, { once: true }); document.getElementById('cadre').append(d); d.showModal(); ok.focus(); jouer('victoire');
    });
  }

  return { prix, payee, avancement, verser, ligne, plaques, feter };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof CONTREES !== 'undefined' ? CONTREES : require('./contrees.js'), typeof RECIT !== 'undefined' ? RECIT : require('./recit.js'));
if (typeof module !== 'undefined') module.exports = COMPLETE;
