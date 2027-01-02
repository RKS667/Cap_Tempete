// L'entrainement du PVP : les personnages de la partie, tels qu'ils sont dans l'histoire, dans un combat a armes egales. Ni navire, ni ordre de bord, ni difficulte ; rien a gagner, rien a perdre. Fonctions pures.
// p.arene : { equipe, eux, genre, force, tirage, bilan }. equipe : ceux qu'on engage ici, sans toucher a l'equipe de l'histoire. eux : ceux d'en face, quand on les choisit a bord.
// Un membre d'en face a la meme forme qu'un membre de l'equipage : une vraie equipe de joueur prendra la meme place, le jour ou le PVP sera en ligne.
var ENTRAINEMENT = (function (D, R, P, B, DONS, EVOLUTIONS, DANGER) {
  'use strict';

  const GENRES = {
    rival: { nom: 'Équipage rival', texte: 'Des gens du manga, au niveau qu\'il faut pour te valoir.' },
    reflet: { nom: 'Ton reflet', texte: 'Brûlée tend un miroir, et ton équipe en sort. Même niveau, mêmes talents.' },
    amis: { nom: 'Entre nous', texte: 'Ton équipage contre lui-même. Tu choisis les deux camps.' },
  };
  // plus : ce qui multiplie les PV et l'attaque d'en face. A forces egales, quelqu'un qui joue bien bat l'ordinateur presque a coup sur : voir recherche/41-entrainement.md.
  const FORCES = { mousse: { nom: 'Mousse', plus: 1 }, second: { nom: 'Second', plus: 1.3 }, capitaine: { nom: 'Capitaine', plus: 1.7 }, empereur: { nom: 'Empereur', plus: 2.2 } };
  const CAMPS = ['equipe', 'eux'], NEUF = Object.freeze({ gagnes: 0, perdus: 0, serie: 0, record: 0 }), EGAL = { pv: 1, atk: 1 };
  const PROCHE = 0.07; // a combien pres deux equipes se valent ; le peu qui reste est rattrape au combat, voir juste
  // Le sable du Colisee : le meme terrain pour les deux camps, vu de chaque cote. Un autre a chaque combat. 'mer' : le bassin, et ses poissons.
  const TERRAINS = [{}, { '3,1': 'bloc', '4,2': 'bloc' }, { '3,0': 'mer', '4,3': 'mer', '3,2': 'hauteur', '4,1': 'hauteur' }, { '3,0': 'baril', '4,3': 'baril', '2,2': 'abri', '5,1': 'abri' }, { '3,3': 'bloc', '4,0': 'bloc', '3,1': 'hauteur', '4,2': 'hauteur', '2,1': 'abri', '5,2': 'abri' }];

  // --- ce que la partie retient ---------------------------------------------------------------
  const compte = (n) => (Number.isInteger(n) && n >= 0 ? n : 0), { permise } = P;
  /** Garde ceux qui sont a bord, une fois chacun, tant que l'equipe reste permise. */
  const garder = (p, ids) => (Array.isArray(ids) ? ids : []).reduce((l, id) => (P.possede(p, id) && !l.includes(id) && permise(p, [...l, id]) ? [...l, id] : l), []);
  function lire(p) {
    const a = p.arene || {}, voulue = garder(p, a.equipe), equipe = voulue.length ? voulue : [...p.equipe];
    return { equipe, eux: garder(p, a.eux).filter((id) => !equipe.includes(id)), genre: Object.hasOwn(GENRES, a.genre) ? a.genre : 'rival', force: Object.hasOwn(FORCES, a.force) ? a.force : 'second', tirage: compte(a.tirage), bilan: Object.fromEntries(Object.keys(NEUF).map((k) => [k, compte((a.bilan || {})[k])])) };
  }
  const ranger = (p, plus) => ({ ...p, arene: { ...lire(p), ...plus } });
  const regler = (p, { genre, force }) => ranger(p, { ...(Object.hasOwn(GENRES, genre || '') ? { genre } : {}), ...(Object.hasOwn(FORCES, force || '') ? { force } : {}) });
  const suivant = (p) => ranger(p, { tirage: lire(p).tirage + 1 });

  /** Pose quelqu'un dans un camp, a la place de `sur` si elle est prise. Deja en face, il change de camp ; s'il prend la place de quelqu'un, les deux echangent. */
  function poser(p, id, camp, sur = null) {
    const a = lire(p), autre = CAMPS.find((c) => c !== camp); if (!P.possede(p, id) || sur === id) return p;
    const echange = (l, x, y) => l.map((q) => (q === x ? y : q === y ? x : q)), dedans = a[camp].includes(id), ailleurs = a[autre].includes(id); let ici = a[camp], la = a[autre];
    if (sur) { ici = dedans ? echange(ici, id, sur) : ici.map((q) => (q === sur ? id : q)); la = ailleurs ? la.map((q) => (q === id ? sur : q)) : la; } else { if (dedans) return p; ici = [...ici, id]; la = la.filter((q) => q !== id); }
    const suite = { [camp]: ici, [autre]: la }; return suite.equipe.length && permise(p, ici) && permise(p, la) ? ranger(p, suite) : p;
  }
  /** Retire quelqu'un d'un camp. Ton equipe garde toujours quelqu'un. */
  function oter(p, id, camp) { const l = lire(p)[camp].filter((q) => q !== id); return camp === 'equipe' && !l.length ? p : ranger(p, { [camp]: l }); }
  const basculer = (p, id, camp) => (lire(p)[camp].includes(id) ? oter(p, id, camp) : poser(p, id, camp));

  // --- ceux d'en face ---------------------------------------------------------------------------
  const brouiller = (texte) => [...texte].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  /** Melange une liste ; meme graine, meme ordre. */
  function melanger(l, graine) { let g = graine; return l.map((v) => { const t = R.tirage(g); g = t.graine; return { v, cle: t.valeur }; }).sort((a, b) => a.cle - b.cle).map((x) => x.v); }
  const force = (l) => DANGER.force(l, EGAL), mise = (l) => l.reduce((s, x) => s + x, 0) / l.length;

  /** Ou en est une equipe dans ses evolutions, de 0 a 1. */
  const avancee = (l) => mise(l.map((m) => (EVOLUTIONS.max(m.id) ? (m.stade || 0) / EVOLUTIONS.max(m.id) : 0)));

  /** Quelqu'un, comme un joueur l'aurait a ce niveau : ses talents choisis, son rang, et sa part d'evolutions. part : de 0, aucune, a 1, toutes. */
  function monter(id, niveau, part, cote) {
    const stade = Math.round(EVOLUTIONS.seul(id) * part), forme = (EVOLUTIONS.de(id)[stade] || {}).cle || null, grade = part ? P.gradeAttendu(id, niveau) : 0;
    const choix = DONS.PALIERS.filter((n) => n <= niveau).map((_, i) => `${i + 1}${(i + cote) % 2 ? 'b' : 'a'}`), m = { id, niveau, stade, forme, grade, choix }; return { ...m, dons: DONS.actifs(m) };
  }
  /** Ces gens au niveau ou ils valent le mieux `vise`. */
  function accorder(ids, vise, part, cote) {
    let bas = 1, haut = P.NIVEAU_MAX; const au = (n) => ids.map((id, k) => monter(id, n, part, cote + k)); while (haut - bas > 1) { const m = (bas + haut) >> 1; if (force(au(m)) < vise) bas = m; else haut = m; }
    return [bas, haut].map((n) => { const gens = au(n); return { gens, loin: Math.abs(force(gens) / vise - 1) }; }).sort((a, b) => a.loin - b.loin)[0];
  }
  const BANDES = B.LIENS.filter((l) => !l.titre).map((l) => ({ nom: l.nom, ids: l.membres.filter(D.jouable) }));
  /** Tous les equipages du manga qui valent cette equipe, dans l'ordre ou on les croisera. */
  function rivaux(p) {
    const { equipe, tirage } = lire(p), nous = equipe.map((id) => P.combattant({ ...p, equipe }, id)), vise = force(nous), part = avancee(nous), rangDe = (m) => R.rareteAu(m.id, m.grade || 0), ordre = Object.keys(D.RANGS);
    const l = BANDES.flatMap(({ nom, ids }) => {
      const gens = melanger(ids.filter((id) => !equipe.includes(id)), brouiller(`${nom} ${p.graine} ${tirage}`)).slice(0, equipe.length); if (gens.length < equipe.length) return [];
      const a = accorder(gens, vise, part, tirage), chefs = [...a.gens].sort((x, y) => ordre.indexOf(rangDe(y)) - ordre.indexOf(rangDe(x))); return R.equipePermise(gens, (id) => a.gens.find((m) => m.id === id).grade) ? [{ nom, gens: chefs, loin: a.loin }] : [];
    });
    const bons = l.filter((x) => x.loin <= PROCHE); return bons.length ? melanger(bons.sort((a, b) => a.nom.localeCompare(b.nom, 'fr')), brouiller(`${p.graine}`)) : l.sort((a, b) => a.loin - b.loin).slice(0, 1);
  }
  /** Des equipages du manga tous a ce niveau, avec autant d'evolutions que `nous` : { nom, gens, rapport }, les plus proches de notre force d'abord. rapport : ce qu'il faut leur donner pour nous valoir. permis(m) : qui a le droit de venir ; bandes : ou les prendre. */
  function bandesAu(nous, niveau, graine, permis = () => true, bandes = BANDES) {
    const vise = force(nous), pris = nous.map((m) => m.id), part = avancee(nous);
    return bandes.flatMap(({ nom, ids }) => { const gens = melanger(ids.filter((id) => !pris.includes(id) && permis({ id })), brouiller(`${nom} ${graine}`)).slice(0, nous.length).map((id, k) => monter(id, niveau, part, graine + k)); return gens.length < nous.length || !R.equipePermise(gens.map((m) => m.id), (id) => gens.find((m) => m.id === id).grade) ? [] : [{ nom, gens, rapport: vise / force(gens) }]; }).sort((a, b) => Math.abs(Math.log(a.rapport)) - Math.abs(Math.log(b.rapport)));
  }
  let garde = { cle: null, l: [] }; // les memes d'un ecran a l'autre, sans tout recompter
  function rival(p) {
    const a = lire(p), cle = JSON.stringify([p.graine, a.tirage, a.equipe.map((id) => { const m = P.membre(p, id); return [id, m.niveau, m.stade, m.grade, m.choix, m.fruit]; })]); if (garde.cle !== cle) garde = { cle, l: rivaux(p) };
    return garde.l[a.tirage % garde.l.length] || null;
  }

  /** Ceux d'en face : { nom, gens }. gens : prets a se battre, vide s'il n'y a personne. */
  function face(p) {
    const a = lire(p), q = { ...p, equipe: a.equipe };
    if (a.genre === 'reflet') { const places = p.formation ? P.placesDe(q) : {}; return { nom: 'Ton reflet', gens: a.equipe.map((id) => { const { place, ...m } = P.combattant(q, id), ou = places[id]; return ou ? { ...m, case: [R.COLS - 1 - ou[0], ou[1]] } : m; }) }; }
    if (a.genre === 'amis') return { nom: 'L\'autre bord', gens: a.eux.map((id) => { const { place, ...m } = P.combattant({ ...p, equipe: a.eux }, id); return m; }) };
    return rival(p) || { nom: '', gens: [] };
  }

  // --- le combat ----------------------------------------------------------------------------------
  const nous = (p) => { const { equipe } = lire(p), q = { ...p, equipe }; return equipe.map((id) => P.combattant(q, id)); };
  /** Ce qui met un rival a egalite exacte : il n'a que des niveaux entiers, et le notre peut depasser ce qu'il vaut au dernier. Le reflet et les amis sont ce qu'ils sont. */
  const juste = (p, eux) => (lire(p).genre === 'rival' ? force(nous(p)) / force(eux) : 1);
  /** Ce que pese ton camp, de 0 a 1 : 0,5, les deux se valent. */
  function balance(p) { const eux = face(p).gens; if (!eux.length) return 1; const a = force(nous(p)), b = force(eux) * juste(p, eux) * FORCES[lire(p).force].plus; return a / (a + b); }
  const pret = (p) => face(p).gens.length > 0;
  /** Le numero du combat : il change a chaque combat, et le terrain et le lieu avec lui. */
  const numero = (p) => { const { tirage, bilan } = lire(p); return tirage + bilan.gagnes + bilan.perdus; };
  /** De quoi lancer COMBAT, ou null s'il n'y a personne en face. */
  function combat(p) {
    const ennemis = face(p).gens; if (!ennemis.length) return null; const { force: cran } = lire(p), plus = FORCES[cran].plus * juste(p, ennemis);
    return { joueurs: nous(p), ennemis, pair: true, vagues: [], but: null, barils: 0, maree: 0, terrain: TERRAINS[numero(p) % TERRAINS.length], ordre: null, faveurs: {}, vigueur: { ...D.DIFFICULTES.houle, pv: plus, atk: plus } };
  }
  /** Un combat de plus au tableau. Joue en Auto, il ne compte pas : personne ne s'est entraine. */
  function noter(p, issue, auto = false) {
    if (auto || !['victoire', 'defaite'].includes(issue)) return p; const { bilan: b } = lire(p), gagne = issue === 'victoire', serie = gagne ? b.serie + 1 : 0;
    return ranger(p, { bilan: { gagnes: b.gagnes + (gagne ? 1 : 0), perdus: b.perdus + (gagne ? 0 : 1), serie, record: Math.max(b.record, serie) } });
  }

  return { GENRES, FORCES, CAMPS, TERRAINS, BANDES, lire, regler, suivant, poser, oter, basculer, monter, rivaux, bandesAu, face, balance, pret, numero, combat, noter };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'));
if (typeof module !== 'undefined') module.exports = ENTRAINEMENT;
