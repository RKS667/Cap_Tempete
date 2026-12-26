// Le journal de bord, ouvert par-dessus la carte ou une ile : les quetes, le sac et les pages retrouvees.
var JOURNAL = (function (H, P, CONTREES, RECIT, SCENES) {
  'use strict';

  const VOLETS = { quetes: 'Quêtes', sac: 'Sac', scenes: 'Scènes', pages: 'Pages retrouvées' }, pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  /** Les quetes des iles ou l'on a deja parle a quelqu'un : [{ q, ile }], celles en cours d'abord. */
  function quetes(p) {
    const l = Object.keys(CONTREES.LISTE).filter((ile) => RECIT.faitsDe(p, ile).length).flatMap((ile) => RECIT.quetes(CONTREES.lire(ile), p, ile).filter((q) => q.etat !== 'cachee').map((q) => ({ q, ile: P.ile(ile).nom }))); return [...l.filter(({ q }) => q.etat === 'en cours'), ...l.filter(({ q }) => q.etat === 'finie')];
  }
  /** Ce qu'il y a dans le sac, avec les mots de l'ile d'ou cela vient : [{ nom, texte }]. */
  function sac(p) { if (!(p.sac || []).length) return []; const connus = Object.values(CONTREES.LISTE).reduce((t, c) => ({ ...t, ...c.objets }), {}); return (p.sac || []).filter((cle) => connus[cle]).map((cle) => connus[cle]); }

  function quete(el, { q, ile }) {
    const finie = q.etat === 'finie'; return el('li', { classe: `quete ${q.genre}${finie ? ' finie' : ''}` }, el('h3', {}, q.nom), el('small', {}, ile), el('p', {}, q.texte), finie ? null : el('span', { classe: 'xp', role: 'img', 'aria-label': `Étape ${q.faites + 1} sur ${q.total}` }, el('i', { style: `width:${Math.round(q.faites / q.total * 100)}%` })));
  }
  /** Les pages a retrouver, rangees par cahier : les coupures de journal dans l'ordre de la route, puis les deux carnets. La seconde mer n'y vient qu'une fois ouverte. [{ titre, intro, iles, fin }] */
  function cahiers(p) {
    const loin = P.connues(p, 2), haute = loin.some((i) => p.ouvertes.includes(i.id)), iles = [...P.connues(p, 1), ...(haute ? loin : [])], pages = (mer) => iles.filter((i) => i.mer === mer && !H.coupure(i.id));
    return [
      { titre: 'Coupures de journal', intro: H.PROLOGUE, iles: iles.filter((i) => H.coupure(i.id)).sort((a, b) => a.niveau - b.niveau), fin: !p.haute ? null : RECIT.faitsDe(p, 'col').includes('depart') ? H.EPILOGUE_VECU : H.EPILOGUE_HAUT },
      { titre: 'Le carnet d\'Ysaure', intro: H.PROLOGUE_RONDE, iles: pages(1), fin: p.finie ? H.EPILOGUE : null },
      { titre: 'Le livre de bord de Maël', intro: H.PROLOGUE_HAUT, iles: pages(2), fin: null },
    ].filter((c) => c.iles.length);
  }
  function page(el, p, i) { const lue = p.gagnees.includes(i.id) ? H.page(i.id) : null; return lue ? el('li', { classe: 'feuillet' }, el('h3', {}, lue.titre), el('p', {}, lue.texte), el('small', {}, i.nom)) : el('li', { classe: 'feuillet perdu' }, el('h3', {}, 'Page manquante'), el('small', {}, p.ouvertes.includes(i.id) ? i.nom : 'Île encore fermée')); }

  const CONTENUS = {
    quetes(el, p) { const l = quetes(p), reste = l.filter(({ q }) => q.etat === 'en cours').length; return [el('p', {}, l.length ? `${reste} en cours, ${pluriel(l.length - reste, 'accomplie')}.` : 'Rien en cours. Débarque sur une île et parle aux habitants : ils ont des choses à te demander.'), el('ul', { classe: 'quetes' }, ...l.map((x) => quete(el, x)))]; },
    sac(el, p) { const l = sac(p); return [el('p', {}, l.length ? 'Ce qu\'on t\'a confié, et que quelqu\'un attend.' : 'Le sac est vide.'), el('ul', { classe: 'sac' }, ...l.map((o) => el('li', {}, el('b', {}, o.nom), el('span', {}, o.texte))))]; },
    scenes(el, p, { rejouer }) { const l = SCENES.revoir(p); return [el('p', {}, l.length ? 'Les grands moments de ton voyage. Choisis-en un pour le revoir.' : 'Ton histoire n\'a pas encore de grande scène.'), el('ul', { classe: 'scenes-vues' }, ...l.map((s) => el('li', {}, el('button', { clic: () => rejouer(s.cle) }, el('b', {}, s.titre), el('small', {}, s.ile ? P.ile(s.ile).nom : '')))))]; },
    pages(el, p) {
      return cahiers(p).flatMap(({ titre, intro, iles, fin }) => [el('h3', { classe: 'pages-titre' }, `${titre} : ${iles.filter((i) => p.gagnees.includes(i.id)).length} sur ${iles.length}`), el('p', {}, intro), el('ul', { classe: 'feuillets' }, ...iles.map((i) => page(el, p, i))), fin ? el('p', { classe: 'epilogue' }, fin) : null]);
    },
  };

  /** Ouvre le journal. agents : { rejouer(cle) } pour revoir une scene. fermer : appele une fois, quand il se ferme. */
  function ouvrir(el, p, agents = {}, fermer = () => {}, volet = 'quetes') {
    let vu = volet; const d = el('dialog', { classe: 'aide journal', 'aria-label': 'Journal de bord' }), clore = () => { d.close(); d.remove(); fermer(); };
    const peindre = () => {
      const onglets = Object.entries(VOLETS).map(([cle, nom]) => el('button', { classe: 'petit', 'aria-pressed': String(cle === vu), 'data-journal': cle, clic: () => { vu = cle; peindre(); d.querySelector(`[data-journal="${cle}"]`).focus(); } }, nom));
      d.replaceChildren(el('header', {}, el('h2', {}, 'Journal de bord'), el('div', { classe: 'volets' }, ...onglets), el('button', { classe: 'principal', clic: clore }, 'Fermer')), el('div', { classe: 'journal-page' }, ...CONTENUS[vu](el, p, agents).filter(Boolean)));
    };
    d.addEventListener('cancel', (e) => { e.preventDefault(); clore(); }); d.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'j') { e.stopPropagation(); clore(); } });
    peindre(); document.getElementById('cadre').append(d); d.showModal(); d.querySelector('[data-journal][aria-pressed="true"]').focus(); return d;
  }

  return { VOLETS, quetes, sac, cahiers, ouvrir };
})(typeof HISTOIRE !== 'undefined' ? HISTOIRE : require('./histoire.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof CONTREES !== 'undefined' ? CONTREES : require('./contrees.js'), typeof RECIT !== 'undefined' ? RECIT : require('./recit.js'), typeof SCENES !== 'undefined' ? SCENES : require('./scenes.js'));
if (typeof module !== 'undefined') module.exports = JOURNAL;
