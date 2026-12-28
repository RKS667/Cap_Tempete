// Le lexique de la taverne : ce que vaut chaque rarete, chaque sous-classe et chaque style, sur une seule page (sa note du 28/12/2026).
// Tous les nombres se lisent dans les regles : rien a corriger ici quand quelqu'un arrive ou qu'un reglage change. Seuls les descriptions et les visages sont choisis a la main.
var LEXIQUE = (function (D, R, B, P, DONS, EVOLUTIONS, POUVOIRS, TRANSE, SOIGNEURS, DIVINS, T, AFFICHE) {
  'use strict';

  const NIVEAU = 60; // la force se compare a ce niveau, toutes evolutions faites
  const GENS = {
    souverain: { quoi: 'Ils ont régné sur les mers, ou fait trembler le monde.', visages: ['roger', 'barbe_blanche', 'shanks'] },
    legende: { quoi: 'Amiraux, Doyens, bras droits d\'Empereur : des noms craints partout.', visages: ['mihawk', 'akainu', 'rayleigh'] },
    elite: { quoi: 'Les plus forts de leur équipage, et les capitaines qui montent.', visages: ['luffy', 'zoro', 'law'] },
    veteran: { quoi: 'Ils ont fait leurs preuves et tiennent leur place au combat.', visages: ['nami', 'usopp', 'robin'] },
    recrue: { quoi: 'Ils débutent, ou font avec les moyens du bord.', visages: ['coby', 'tashigi', 'bepo'] },
  };
  const ECHELLE = Object.keys(D.RANGS), CHIFFRES = ['Zéro', 'Un', 'Deux', 'Trois', 'Quatre'], VISAGES = 3;
  const deRang = (cle) => D.JOUABLES.filter((id) => D.PERSOS[id].rarete === cle), moyenne = (l) => l.reduce((s, v) => s + v, 0) / l.length;

  // --- la force -------------------------------------------------------------------------------------
  const forcesDe = (cle) => { const l = deRang(cle).map((id) => R.statsAuNiveau(id, NIVEAU, DONS.actifs({ id, niveau: NIVEAU, stade: EVOLUTIONS.max(id) }))); return [moyenne(l.map((s) => s.pvMax)), moyenne(l.map((s) => s.atk))]; };
  let forces = null;
  /** Combien de fois une Recrue, en moyenne : PV et attaque confondus, a niveau egal. */
  function force(cle) {
    if (!forces) { const base = forcesDe('recrue'); forces = Object.fromEntries(ECHELLE.map((r) => [r, moyenne(forcesDe(r).map((v, i) => v / base[i]))])); }
    return forces[cle];
  }
  const fois = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

  // --- ce que chaque rarete apporte -------------------------------------------------------------------
  /** Le plus haut rang que quelqu'un puisse atteindre. */
  const sommet = (id) => R.rareteAu(id, R.rangMax(id) - D.PERSOS[id].rang);
  /** Les rangs que tous ceux d'une rarete peuvent gagner, puis ceux qui vont plus loin que les autres. */
  function montees(cle) {
    const ids = deRang(cle), haut = Math.min(...ids.map((id) => ECHELLE.indexOf(sommet(id)))), rangs = ECHELLE.slice(ECHELLE.indexOf(cle) + 1, haut + 1).map((r) => D.RANGS[r]);
    return [...(rangs.length ? [`Peut devenir ${rangs.join(', puis ')}`] : []), ...ids.filter((id) => ECHELLE.indexOf(sommet(id)) > haut).map((id) => `${D.PERSOS[id].nom} peut devenir ${D.RANGS[sommet(id)]}`)];
  }
  function apports(cle) {
    const ids = deRang(cle), zones = ids.filter((id) => TRANSE.etatDe({ id, grade: 0 })).length;
    return [
      ...(ids.every((id) => POUVOIRS.de(id)) ? [{ sorte: 'pouvoir', texte: 'Pouvoir unique' }] : []),
      ...montees(cle).map((texte) => ({ sorte: 'montee', texte })),
      ...(zones ? [{ sorte: 'zone', texte: `Zone : ${zones} sur ${ids.length}` }] : []),
      ...(cle === 'souverain' ? [{ sorte: 'place', texte: `${CHIFFRES[R.SOUVERAINS_MAX]} au plus par équipe` }] : []),
    ];
  }
  /** Les cinq raretes, de la plus haute a la plus basse. */
  const raretes = () => [...ECHELLE].reverse().map((cle) => ({ cle, ...T.RARETES[cle], ...GENS[cle], nombre: deRang(cle).length, apports: apports(cle), force: force(cle), double: P.PIECES[cle] }));

  // --- les sous-classes et les styles -------------------------------------------------------------------
  const soigneurs = (cle) => { const ids = SOIGNEURS.IDS.filter((id) => SOIGNEURS.de(id).cle === cle), { nom, texte } = SOIGNEURS.de(ids[0]); return { cle, signe: 'croix-soin', nom, texte, ids }; };
  const classes = () => [{ cle: 'divin', signe: 'soleil-divin', nom: DIVINS.CLASSE.nom, texte: `${DIVINS.CLASSE.texte} ${B.TRAITS.divin.texte}`, ids: DIVINS.IDS }, soigneurs('grand'), soigneurs('simple')];
  /** Le tour des styles : chacun bat le suivant, et le dernier est le premier. */
  const ronde = () => { const l = [Object.keys(D.STYLES)[0]]; while (l.length <= Object.keys(D.STYLES).length) l.push(D.STYLES[l.at(-1)].bat); return l; };

  const MOTS = [
    ['Pouvoir unique', 'une capacité que personne d\'autre n\'a. Promue Légende, une Élite n\'en reçoit pas.'],
    ['Zone', 'dernier debout de son équipe, il se donne à fond, une fois par combat.'],
    ['Changer de rang', 'avec le bon niveau, ses évolutions et des berrys, dans l\'écran Équipage.'],
  ];

  // --- l'ecran ----------------------------------------------------------------------------------------
  function ouvrir({ el, vignette }) {
    const tete = (id, cote) => { const v = vignette(id, cote, cote, 'tete'); v.title = D.PERSOS[id].nom; return v; }, tetes = (ids, cote, ...plus) => el('span', { classe: 'lexique-tetes', 'aria-hidden': 'true' }, ...ids.slice(0, VISAGES).map((id) => tete(id, cote)), ...plus);
    const l = raretes(), haut = l[0].force;
    const ligne = (r) => el('li', { style: `--halo:${r.couleur}`, 'data-rarete': r.cle }, tetes(r.visages, 46),
      el('div', { classe: 'lexique-nom' }, el('h4', {}, r.nom), AFFICHE.etoiles(el, r.etoiles), el('small', {}, `${r.nombre} personnages`)),
      el('div', { classe: 'lexique-quoi' }, el('p', {}, r.quoi), el('p', { classe: 'lexique-apports' }, ...r.apports.map((a) => el('span', { classe: a.sorte }, a.texte)))),
      el('span', { classe: 'lexique-force', role: 'img', 'aria-label': `Force : ${fois(r.force)} fois celle d'une Recrue` }, el('strong', {}, el('i', {}, '×'), fois(r.force)), el('span', { classe: 'xp' }, el('i', { style: `width:${Math.round(r.force / haut * 100)}%` }))),
      el('span', { classe: 'gemmes', role: 'img', title: 'Pièces d\'évolution gagnées si tu l\'as déjà', 'aria-label': `En double : ${r.double} pièces d'évolution` }, String(r.double)));
    const carte = (c) => el('section', { classe: `lexique-carte ${c.signe}`, 'data-classe': c.cle }, el('h4', {}, c.nom), tetes(c.ids, 30, c.ids.length > VISAGES ? el('b', {}, `+${c.ids.length - VISAGES}`) : null), el('p', {}, c.texte));
    const style = (cle) => el('b', { style: `--style:${D.STYLES[cle].couleur}` }, D.STYLES[cle].nom);
    const d = el('dialog', { classe: 'aide lexique', 'aria-label': 'Raretés et sous-classes' },
      el('header', {}, el('h2', { tabindex: '-1', autofocus: true }, 'Raretés et sous-classes'), el('button', { classe: 'principal', clic: () => { d.close(); d.remove(); } }, 'Fermer')),
      el('p', { classe: 'lexique-tetiere', 'aria-hidden': 'true' }, el('span', {}, 'Force, à niveau égal'), el('span', {}, 'En double')),
      el('ul', { classe: 'lexique-raretes' }, ...l.map(ligne)),
      el('div', { classe: 'lexique-classes' }, ...classes().map(carte), el('section', { classe: 'lexique-carte styles' }, el('h4', {}, 'Les trois styles'), el('p', { classe: 'lexique-ronde' }, ...ronde().map(style)), el('p', {}, 'Chacun bat le suivant : 25 % de dégâts en plus contre lui, et 18 % de moins contre celui qui le bat.'))),
      el('div', { classe: 'lexique-mots' }, ...MOTS.map(([mot, texte]) => el('p', {}, el('b', {}, mot), ` : ${texte}`))));
    d.addEventListener('cancel', () => setTimeout(() => d.remove())); document.getElementById('cadre').append(d); d.showModal(); return d;
  }

  return { NIVEAU, GENS, MOTS, raretes, classes, ronde, fois, ouvrir };
})(...(typeof DONNEES !== 'undefined' ? [DONNEES, REGLES, BONUS, PARTIE, DONS, EVOLUTIONS, POUVOIRS, TRANSE, SOIGNEURS, DIVINS, TAVERNE, AFFICHE] : ['donnees', 'regles', 'bonus', 'partie', 'dons', 'evolutions', 'pouvoirs', 'transe', 'soigneurs', 'divins', 'taverne', 'affiche'].map((f) => require(`./${f}.js`))));
if (typeof module !== 'undefined') module.exports = LEXIQUE;
