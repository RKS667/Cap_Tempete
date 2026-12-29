// Les donjons des iles, vus de dehors : leur enseigne sur la carte, leur ligne dans le panneau de l'ile, et l'annonce du jour ou ils s'ouvrent. Impel Down a les siens (descente.js). Fonctions pures, sauf presenter.
var DONJONS = (function (P, CORRIDA, JUSTICE, OMBRES, ORDALIES) {
  'use strict';

  /** regles : son module. nom : sur la carte. entrer : le bouton. vue, titre, mots : l'annonce. dites : ses deux regles, en deux mots. */
  const LISTE = [
    { cle: 'corrida', regles: CORRIDA, nom: 'Le tournoi', entrer: 'S\'inscrire', vue: 'dress_arene', titre: 'Le tournoi du Colisée', lieu: 'Dressrosa', dites: 'Six combats, du bloc à la finale. Le fruit d\'Ace pour le vainqueur.' },
    { cle: 'justice', regles: JUSTICE, nom: 'Le tribunal', entrer: 'Passer la porte', vue: 'enies_toit', titre: 'Le tribunal d\'Enies Lobby', lieu: 'Enies Lobby', dites: 'Dix combats. Après chacun, une amélioration pour l\'un des tiens.' },
    { cle: 'ombres', regles: OMBRES, nom: 'Les ombres', entrer: 'Entrer seul', vue: 'bark_cimetiere', titre: 'Les ombres de Thriller Bark', lieu: 'Thriller Bark', dites: 'Un seul des tiens entre. Il se bat avec les ombres des vaincus.' },
    { cle: 'ordalies', regles: ORDALIES, nom: 'Les épreuves', entrer: 'Monter dans la barque', vue: 'ciel_ruines', titre: 'Les épreuves de Skypiea', lieu: 'Skypiea', dites: 'Quatre salles qui changent les règles, puis Ener.' },
  ];
  const lire = (p, cle) => LISTE.find((d) => d.cle === cle).regles.lire(p), ouverts = (p) => LISTE.filter((d) => d.regles.ouvert(p));
  /** Ou l'on en est, en quelques mots. */
  function etat(p, d) { const { cours, record, reussies } = d.regles.lire(p); return cours ? `Combat ${cours.fait + 1} sur ${d.regles.TOTAL}` : reussies ? `Réussi ${reussies} fois` : record ? `Record : ${record} sur ${d.regles.TOTAL}` : `${d.regles.TOTAL} combats`; }
  const enCours = (p) => ouverts(p).find((d) => d.regles.lire(p).cours) || null;

  /** Les enseignes de cette mer : [{ ile, n }]. ouvrir(cle). */
  const enseignes = (el, p, ouvrir) => ouverts(p).map((d) => ({ ile: d.regles.ILE, n: el('button', { classe: `ile donjon dansile${d.regles.lire(p).cours ? '' : ' repos-doux'}`, 'data-donjon': d.cle, 'aria-label': `${d.titre}. ${etat(p, d)}`, clic: () => ouvrir(d.cle) }, el('b', {}, d.nom), el('small', {}, etat(p, d))) }));
  /** Sa ligne, dans le panneau de cette ile. null s'il n'y en a pas, ou s'il est ferme. */
  function ligne(el, p, ile, ouvrir) { const d = ouverts(p).find((x) => x.regles.ILE === ile); return d ? el('div', { classe: 'donjon-ligne' }, el('p', {}, el('b', {}, `${d.nom}. `), `${etat(p, d)}.`), el('button', { classe: 'petit', clic: () => ouvrir(d.cle) }, d.regles.lire(p).cours ? 'Reprendre' : d.entrer)) : null; }
  /** Ceux qui viennent de s'ouvrir, et la partie ou c'est note. */
  function nouveaux(p) { const l = ouverts(p).filter((d) => !(p.series || {})[d.cle]); return { l, p: l.reduce((q, d) => d.regles.garder(q, {}), p) }; }
  /** L'annonce, une seule fois. La promesse donne la cle de celui ou l'on va tout de suite, ou null. */
  function presenter(el, l) {
    return new Promise((fini) => {
      let va = null; const seul = l.length === 1 ? l[0] : null, oui = seul && el('button', { classe: 'principal', clic: () => { va = seul.cle; d.close(); } }, 'Y aller maintenant'), non = el('button', { classe: seul ? '' : 'principal', clic: () => d.close() }, seul ? 'Plus tard' : 'Voir la carte');
      const d = el('dialog', { classe: 'partance prison rouvert', 'aria-label': seul ? seul.titre : 'De nouveaux donjons' }, el('div', { classe: 'partance-vue', 'aria-hidden': 'true' }, el('img', { src: `assets/scenes/${l[0].vue}.jpg`, alt: '' })),
        el('div', { classe: 'partance-mots' }, el('p', { classe: 'partance-titre' }, seul ? `${seul.lieu} n'a pas fini avec toi` : 'Ces îles n\'ont pas fini avec toi'), el('h2', {}, seul ? seul.titre : `${l.length} nouveaux donjons`), el('ul', { classe: 'prison-regles' }, ...l.map((x) => el('li', {}, el('b', {}, seul ? 'Ce qui t\'attend' : `${x.lieu} : ${x.nom[0].toLowerCase()}${x.nom.slice(1)}`), el('span', {}, x.dites)))),
          el('div', { classe: 'rangee' }, oui, non), el('p', { classe: 'partance-reste' }, 'Tu les retrouveras sur la carte, au-dessus de leur île.')));
      d.addEventListener('close', () => { d.remove(); fini(va); }, { once: true }); document.getElementById('cadre').append(d); d.showModal(); (oui || non).focus();
    });
  }
  return { LISTE, lire, ouverts, etat, enCours, enseignes, ligne, nouveaux, presenter };
})(typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof CORRIDA !== 'undefined' ? CORRIDA : require('./corrida.js'), typeof JUSTICE !== 'undefined' ? JUSTICE : require('./justice.js'), typeof OMBRES !== 'undefined' ? OMBRES : require('./ombres.js'), typeof ORDALIES !== 'undefined' ? ORDALIES : require('./ordalies.js'));
if (typeof module !== 'undefined') module.exports = DONJONS;
