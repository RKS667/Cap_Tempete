// La fenetre de formation : ou chacun commence, dans tous les combats. On prend quelqu'un a la souris, ou on le choisit puis on clique une case. Les regles sont dans partie.js et regles.js.
var FORMATION = (function (D, R, P, EVOLUTIONS, GLISSER, SOIGNEURS) {
  'use strict';

  const CONSEILS = {
    poigne: 'Encaisse, et frappe au contact. Sa place est devant.', lame: 'Devant ou sur un côté, pour prendre l\'ennemi de flanc.', ruse: 'Frappe de loin et tient moins bien les coups. Sa place est derrière.',
  };
  const OMBRES = ['hache', 'arbalete', 'pirate_recrue', 'pirate_tireur']; // ceux d'en face, en silhouettes : on voit d'ou viendront les coups
  const cle = ([x, y]) => `${x},${y}`, lireCase = (t) => t.split(',').map(Number), nomDe = (id) => D.PERSOS[id].nom;
  /** Toutes les cases du terrain, ligne par ligne : { ou, camp, qui }. camp : 'nous', 'eux' ou 'milieu'. qui : celui des tiens qui y commence. */
  function cases(p) {
    const places = Object.entries(P.placesDe(p)).map(([id, c]) => [cle(c), id]), qui = Object.fromEntries(places);
    return Array.from({ length: R.COLS * R.LIGNES }, (_, k) => { const ou = [k % R.COLS, Math.floor(k / R.COLS)]; return { ou, camp: ou[0] < R.ZONE ? 'nous' : ou[0] >= R.COLS - R.ZONE ? 'eux' : 'milieu', qui: qui[cle(ou)] || null }; });
  }
  const ombre = ([x, y]) => OMBRES[R.PLACES.findIndex(([a, b]) => R.COLS - 1 - a === x && b === y)] || null;

  /** @param {{ el: Function, vignette: Function, lire: () => object, changer: (p: object) => void, fermer: () => void }} outils */
  function ouvrir({ el, vignette, lire, changer, fermer }) {
    const d = el('dialog', { classe: 'formation', 'aria-label': 'Préparer les combats' }), dire = el('p', { classe: 'hors-champ', role: 'status' }); let choisi = lire().equipe[0];
    document.getElementById('cadre').append(d); d.addEventListener('close', () => { d.remove(); fermer(); });
    function poser(id, ou) { const p = lire(), q = P.placer(p, id, ou); choisi = id; if (q !== p) { changer(q); dire.textContent = `${nomDe(id)} : colonne ${ou[0] + 1}, rangée ${ou[1] + 1}.`; } remplir(cle(ou)); }

    function tuile(p, { ou, camp, qui }) {
      const damier = (ou[0] + ou[1]) % 2 ? ' pair' : '', o = camp === 'eux' && ombre(ou); if (camp !== 'nous') return el('li', { classe: camp + damier, 'aria-hidden': 'true' }, o ? vignette(o, 92, 100) : null);
      const nom = `Colonne ${ou[0] + 1}, rangée ${ou[1] + 1} : ${qui ? nomDe(qui) : 'libre'}`;
      return el('li', { classe: `nous${damier}${qui && qui === choisi ? ' choisi' : ''}` }, el('button', { 'data-case': cle(ou), 'data-membre': qui || false, 'aria-label': nom, 'aria-pressed': qui ? String(qui === choisi) : false, clic: () => { if (qui) { choisi = qui; remplir(cle(ou)); } else poser(choisi, ou); } }, qui ? vignette(EVOLUTIONS.image(P.membre(p, qui)), 92, 100) : null, qui ? el('b', {}, nomDe(qui)) : null));
    }
    function fiche(p) {
      const x = D.PERSOS[choisi], m = P.membre(p, choisi), portee = x.portee > 1 ? `frappe jusqu'à ${x.portee} cases` : 'frappe au contact';
      return el('aside', { style: `--style:${D.STYLES[x.style].couleur}` }, vignette(EVOLUTIONS.image(m), 150, 130), el('h3', {}, x.nom), el('p', { classe: 'formation-style' }, `${SOIGNEURS.metier(choisi)}, ${portee}`), el('p', {}, SOIGNEURS.de(choisi) ? SOIGNEURS.CONSEIL : CONSEILS[x.style]));
    }
    function remplir(garde) {
      const p = lire(); if (!p.equipe.includes(choisi)) choisi = p.equipe[0];
      d.replaceChildren(el('header', {}, el('div', {}, el('h2', {}, 'Préparer les combats'), el('p', {}, 'Prends quelqu\'un à la souris et pose-le sur une case bleue. Ta formation sert dans tous les combats.')), el('button', { classe: 'principal', clic: () => d.close() }, 'C\'est prêt')),
        el('div', { classe: 'formation-corps' }, el('ol', { style: `--colonnes:${R.COLS}` }, ...cases(p).map((c) => tuile(p, c))), fiche(p)),
        el('footer', {}, el('p', {}, 'Un rocher ou de l\'eau sur une case ? On commence juste à côté.'), el('button', { 'data-origine': '1', disabled: !p.formation, clic: () => { changer(P.reformer(lire())); remplir(); } }, 'Places d\'origine')), dire);
      const b = garde && d.querySelector(`[data-case="${garde}"]`); if (b) b.focus({ preventScroll: true });
    }
    GLISSER.brancher(d, { prise: '[data-case][data-membre]', hote: d, lieu: (n) => { const b = n && n.closest('[data-case]'); return b ? { noeud: b.parentNode, sur: b.dataset.case } : null; }, portrait: (id) => el('div', {}, vignette(EVOLUTIONS.image(P.membre(lire(), id)), 110, 118)), utile: (id, sur) => P.placer(lire(), id, lireCase(sur)) !== lire(), poser: (id, sur) => poser(id, lireCase(sur)) });
    remplir(); d.showModal(); const premier = d.querySelector('.choisi button'); if (premier) premier.focus({ preventScroll: true }); return d;
  }

  return { CONSEILS, cases, ombre, ouvrir };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof GLISSER !== 'undefined' ? GLISSER : require('./glisser.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'));
if (typeof module !== 'undefined') module.exports = FORMATION;
