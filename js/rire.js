// Laugh Tale, la derniere ile. Quatre Road Poneglyphes, un par grand mode de la fin de jeu, montrent la route ; au bout, trois combats a la suite contre les echos de l'equipage de Roger, avec trois equipes ou personne ne se bat deux fois.
// p.rire : { jour, choisi, eteint, equipes, fait, engage, coupee }. jour : quand on y est arrive, en jours depuis 1970 (les autres joueurs le voient) ; choisi : le Souverain recu ; eteint : l'aura est cachee ; equipes, fait : la traversee en cours. Fonctions pures ; l'ecran est dans derniere_ile.js, le lieu dans laugh_tale.js. Mesures : recherche/77-laugh-tale.md.
var RIRE = (function (D, R, P, N, X, DANGER, ETOILES, LOGPOSE, COLOSSE, DONJON, ARENES, SOIGNEURS) {
  'use strict';

  const JOUR = 864e5, NIVEAU = 67, UNE = { pv: 1, atk: 1 };
  const PIERRES = [
    { cle: 'etoiles', nom: 'La pierre des étoiles', faire: 'étoiles de revanche', but: 50, de: (p) => ETOILES.compter(p) },
    { cle: 'voyage', nom: 'La pierre du Log Pose', faire: 'paliers du Log Pose fou', but: 5, de: (p) => LOGPOSE.lire(p).gagnes },
    { cle: 'enfer', nom: 'La pierre des enfers', faire: 'fonds d\'Impel Down', but: 3, de: (p) => DONJON.lire(p).reussies },
    { cle: 'geant', nom: 'La pierre du géant', faire: 'paliers sur un boss de la semaine', but: 3, de: (p) => COLOSSE.lire(p).sommet },
  ];
  /**
   * Les trois combats. gens : les echos, le chef d'abord. trempe : ce qui multiplie leurs PV et leurs coups. Elle ne suit pas le joueur : c'est un mur, et c'est a lui de trouver ses trois equipes.
   * Le combat le plus dur du jeu, a la demande du joueur : une traversee sur dix au plus, avec les meilleures equipes possibles, tout au maximum (niveau, evolutions, eveils, Hakis eveilles) ; c'est ce qui est mesure avec trois equipes sans personne en double, et presque rien sans cela. Ce qui se compte en pourcentage (poison, chute a l'eau, pieges) se prend sur leurs PV d'avant la trempe (`masse`) : sans cela, quatre inconnus bien choisis les noyaient. Mesures : recherche/89-sans-mini-jeux.md.
   * Shanks et Buggy etaient de l'equipage, mais ils ne sont pas alles jusque-la : l'un avait de la fievre, l'autre l'a veille. Bullet etait parti avant. Oden, lui, a lu la pierre.
   */
  const HAKI = { des: 7, part: 0.1, camp: 'joueur', cause: 'Haki des Rois', dit: 'Leur Haki écrase ton équipe' }; // passe cette manche, il use toute l'equipe, de plus en plus : on ne gagne pas en se soignant sans fin
  const COMBATS = [
    { heure: 'Le soir', nom: 'Ceux qui sont restés au port', gens: ['shanks', 'buggy', 'bullet'], trempe: 2.2, xp: 1.2, plan: ['....n...', '..x...#.', '.#...x..', '...n....'], texte: 'Un mousse a eu de la fièvre, l\'autre l\'a veillé. Un troisième était déjà parti. L\'île leur devait bien une soirée.' },
    { heure: 'La nuit', nom: 'Ceux qui ont lu la pierre', gens: ['oden', 'gaban'], trempe: 2.45, xp: 1.4, plan: ['..n..#..', '....x...', '...x....', '..#..n..'], texte: 'Il a lu tout haut. Les autres se sont tus. Puis quelqu\'un a commencé à rire.' },
    { heure: 'L\'aube', nom: 'Le Roi et son second', gens: ['roger', 'rayleigh'], trempe: 2.3, xp: 2, plan: ['...n....', '.#....#.', '.x....x.', '....n...'], texte: 'Roger rit encore. Il te regarde, il essuie une larme, et il tire son sabre. « Alors, toi aussi, tu as vu ? »' },
  ];
  const TOTAL = COMBATS.length, PLACES = R.TAILLE_EQUIPE;
  /** La premiere fois. Une 3e etoile de la derniere ile paie 3 720 berrys : 50 000, c'est un peu plus de treize d'entre elles. Y retourner paie peu : la gloire est deja prise. */
  const PRIX = { ecus: 50000, pieces: 150, offertes: 10 }, RETOUR = { ecus: 3000, pieces: 0, offertes: 2 };
  const SOUVERAINS = D.JOUABLES.filter((id) => D.PERSOS[id].rarete === 'souverain');

  // --- l'etat ---------------------------------------------------------------------------------
  const entier = (n, max) => Number.isInteger(n) && n >= 0 && n <= max, vides = () => COMBATS.map(() => []);
  /** Trois equipes possibles : des gens du bord, chacun une fois, deux Souverains au plus dans chacune. */
  function equipesValides(p, l) { return Array.isArray(l) && l.length === TOTAL && l.every((q) => Array.isArray(q) && q.length <= PLACES && q.every((id) => P.possede(p, id)) && (!q.length || P.permise(p, q))) && new Set(l.flat()).size === l.flat().length; }
  function lire(p) {
    const r = p.rire || {}, bonnes = equipesValides(p, r.equipes), fait = bonnes && entier(r.fait, TOTAL - 1) ? r.fait : 0, jour = entier(r.jour, 1e6) ? r.jour : 0;
    return { jour, choisi: jour && SOUVERAINS.includes(r.choisi) ? r.choisi : null, eteint: r.eteint === true, equipes: bonnes ? r.equipes : vides(), fait, engage: bonnes && r.engage === true, coupee: bonnes && r.coupee === true };
  }
  const garder = (p, plus) => ({ ...p, rire: { ...lire(p), ...plus } });
  /** Les quatre pierres : [{ cle, nom, faire, but, la, prise }]. Tout se lit dans la partie : ce qu'on a deja fait compte. */
  const pierres = (p) => PIERRES.map(({ de, ...x }) => { const la = Math.min(x.but, de(p)); return { ...x, la, prise: la >= x.but }; });
  /** La route est ouverte : l'histoire est finie et les quatre pierres sont lues. Qui y est deja alle y retourne quand il veut. */
  const ouverte = (p) => Boolean(lire(p).jour) || (P.auBout(p) && pierres(p).every((x) => x.prise));
  /** Son aura se voit : il est arrive au bout, et il ne l'a pas cachee. */
  const { rayonne } = P;
  const eteindre = (p, eteint) => garder(p, { eteint });

  // --- trois equipes --------------------------------------------------------------------------------
  const vaut = (p, id) => DANGER.force([P.combattant(p, id)], UNE);
  /** Tout le bord, les plus forts d'abord. */
  const ranges = (p) => p.equipage.map((m) => [m, vaut(p, m.id)]).sort((a, b) => b[1] - a[1]).map(([m]) => m);
  /** Met quelqu'un dans l'equipe k, ou l'en sort. S'il etait dans une autre qui n'a pas encore combattu, il en change. La meme partie si c'est impossible. */
  function basculer(p, k, id) {
    const { equipes, fait } = lire(p); if (k < fait || !equipes[k] || !P.possede(p, id) || equipes.some((q, i) => i < fait && q.includes(id))) return p;
    const sans = equipes.map((q, i) => (i < fait ? q : q.filter((x) => x !== id))); if (equipes[k].includes(id)) return garder(p, { equipes: sans });
    if (sans[k].length >= PLACES || !P.permise(p, [...sans[k], id]) || P.double(p, sans.flat(), id)) return p; return garder(p, { equipes: sans.map((q, i) => (i === k ? [...q, id] : q)) });
  }
  /** Les meilleurs du bord, en trois equipes de force egale, avec un soigneur chacune si l'on peut ; celles qui ont deja combattu ne bougent pas. */
  function conseiller(p) {
    const { equipes, fait } = lire(p), pris = new Set(equipes.slice(0, fait).flat()), l = p.equipage.map((m) => m.id).filter((id) => !pris.has(id)).map((id) => [id, vaut(p, id)]).sort((a, b) => b[1] - a[1]), soins = l.filter(([id]) => SOIGNEURS.de(id)).slice(0, TOTAL - fait);
    let neuves = equipes.map((q, i) => (i < fait ? q : [])); const poids = neuves.map(() => 0);
    for (const [id, v] of [...soins, ...l.filter((x) => !soins.includes(x))]) { if (P.double(p, neuves.flat(), id)) continue; const soigne = SOIGNEURS.de(id), k = neuves.map((q, i) => i).filter((i) => i >= fait && neuves[i].length < PLACES && !(soigne && neuves[i].some((x) => SOIGNEURS.de(x))) && P.permise(p, [...neuves[i], id])).sort((a, b) => poids[a] - poids[b] || b - a)[0]; if (k === undefined) continue; neuves = neuves.map((q, i) => (i === k ? [...q, id] : q)); poids[k] += v; }
    return garder(p, { equipes: neuves });
  }
  /** Chaque equipe qui doit encore se battre a au moins quelqu'un. */
  const prete = (p) => { const { equipes, fait } = lire(p); return equipes.every((q, i) => i < fait || q.length > 0); };

  // --- les combats -----------------------------------------------------------------------------------
  const avec = (p, k) => ({ ...p, equipe: lire(p).equipes[k] });
  const echos = (k) => COMBATS[k].gens.map((id, i) => ({ ...X.monter(id, NIVEAU, 1, i), rois: true }));
  /** Ceux qui attendent au combat k. */
  const troupe = (k) => echos(k).map((m) => ({ ...m, coriace: COMBATS[k].trempe, masse: COMBATS[k].trempe, hargne: COMBATS[k].trempe }));
  function combat(p) {
    const { fait } = lire(p), q = avec(p, fait); return { joueurs: q.equipe.map((id) => P.combattant(q, id)), ennemis: troupe(fait), boss: true, vagues: [], orage: HAKI, but: null, barils: 0, faveurs: N.faveurs(p), ordre: p.ordre || null, biome: 'plage', terrain: ARENES.lire(COMBATS[fait].plan), vigueur: P.vigueurDe('houle', NIVEAU) };
  }
  /** Le combat commence : si le jeu se ferme maintenant, on le saura. */
  const engager = (p) => garder(p, { engage: true });
  /** Une defaite : tout est a refaire, avec les memes equipes sous la main. */
  const perdre = (p) => garder(p, { fait: 0, engage: false, coupee: false });
  /** Le jeu s'etait ferme en plein combat. La premiere fois, on le reprend ; la seconde, c'est une defaite. Renvoie { p, issue } : null, « reprise » ou « perdue ». */
  function reprendre(p) { const { engage, coupee } = lire(p); if (!engage) return { p, issue: null }; return coupee ? { p: perdre(p), issue: 'perdue' } : { p: garder(p, { engage: false, coupee: true }), issue: 'reprise' }; }
  /** Un combat gagne. Au troisieme, on est au bout : { p, fini, premiere, gain, montees, maitrises, payes }. */
  function gagner(p0, { etat }, ms = Date.now()) {
    const { fait, jour } = lire(p0), k = fait, q = avec(p0, k), { partie, bilan } = P.escarmouche(q, echos(k), { etat, ecus: 0, part: COMBATS[k].xp }), p = { ...partie, equipe: p0.equipe }, commun = { montees: bilan.montees, maitrises: bilan.maitrises, payes: bilan.payes };
    if (k + 1 < TOTAL) return { ...commun, p: garder(p, { fait: k + 1, engage: false, coupee: false }), fini: false, premiere: false, gain: null };
    const premiere = !jour, gain = premiere ? PRIX : RETOUR, v = P.trouver(garder(p, { fait: 0, engage: false, coupee: false, jour: jour || Math.floor(ms / JOUR) }), { ecus: gain.ecus, planches: 0 });
    return { ...commun, p: P.gagnerPieces(P.offrir(v.partie, gain.offertes), gain.pieces), fini: true, premiere, gain, payes: [...bilan.payes, ...v.payes] };
  }
  /** Le Souverain promis attend encore qu'on le choisisse. */
  const promis = (p) => { const { jour, choisi } = lire(p); return Boolean(jour && !choisi); };
  /** On choisit son Souverain, une fois pour toutes. Il monte a bord au niveau de l'equipe ; s'il y est deja, il s'eveille et donne ses pieces. Renvoie ce que dit P.accueillir. */
  function choisir(p, id) { if (!promis(p) || !SOUVERAINS.includes(id)) return { p, neuf: false, eveil: 0, pieces: 0 }; const r = P.accueillir(p, id, P.niveauMoyen(p)); return { ...r, p: garder(r.p, { choisi: id }) }; }
  /** « 3 janvier 2027 ». */
  const dater = (jour) => new Date(jour * JOUR).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  return { PIERRES, COMBATS, TOTAL, PLACES, PRIX, RETOUR, SOUVERAINS, NIVEAU, lire, pierres, ouverte, rayonne, eteindre, ranges, basculer, conseiller, prete, troupe, combat, engager, perdre, reprendre, gagner, promis, choisir, dater };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof ETOILES !== 'undefined' ? ETOILES : require('./etoiles.js'), typeof LOGPOSE !== 'undefined' ? LOGPOSE : require('./logpose.js'), typeof COLOSSE !== 'undefined' ? COLOSSE : require('./colosse.js'), typeof DONJON !== 'undefined' ? DONJON : require('./donjon.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'));
if (typeof module !== 'undefined') module.exports = RIRE;
