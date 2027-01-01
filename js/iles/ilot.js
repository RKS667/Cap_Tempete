// Monte une ile a partir de sa fiche : une carte dessinee en traits (js/dessin.js), des habitants, une epreuve et ses quetes ; puis, si elle en a un, son bourg (js/iles/bourgs/).
// fiche : { id, nom, sous, biome, semis, teintes, taille, graine, traits, poses, choses, meubles, batiments, gens, scenes, objets, arrivee, hote, quete, epreuve, but, titre, fin, mot, qui }.
// hote : { cle, salut, donne, etapes, rappel, merci, apres, fete, cadeau } : l'habitant qui explique l'epreuve et donne la piece de navire. donne : effets du premier salut ; etapes : variantes a lui faire dire en cours de route.
// bourg : { lieux, chemins, gens, scenes, objets, quetes, histoire, fete, batiments, choses, meubles }. fete : { si, genre }, ce qui remplit l'air du lieu quand son heure est venue (js/ciels.js), pour l'ile comme pour chaque lieu. embleme : le monument qu'on reconnait de la mer, meme s'il est dans un autre lieu. Les trois derniers s'ajoutent a la carte de l'ile.
//   affiche : { nom, vue, mot }, ce que dit la banniere d'une porte qui mene la (js/banniere.js) ; sans elle, le nom du lieu.
//   carte : vrai si l'on peut en deplier la carte (js/carte_ville.js).
//   lieux : { cle: piece ou dehors }. Une piece : { nom, sous, interieur, tons, plan, legende, tapis, sortie }, ou l'on entre par la porte d'un batiment qui dit `dans: cle`. Dehors, on dessine en traits, comme une ile, ou avec un plan ; biome et teintes si le lieu a son propre climat, eclaircie : { si, teintes, traits } s'il change de lumiere, et de terrain si des traits s'ajoutent aux siens, fond si ce n'est pas la mer qui l'entoure, sansFumee si aucune cheminee n'y fume.
//   chemins : [{ de, a, porte: { x, y, modele, ... }, sortie: { x, y, sens, l, si }, si, note }] : une entree posee dans `de`, un passage au bord de `a`.
//   gens : { cle: { nom, id, zone, ou: [x, y], sens, si, masque, plus } }. plus : { echelle } pour un geant, { pose, couche } pour quelqu'un qui ne tient plus debout. masque : { si, nom, id }, ce qu'on voit de lui tant que `si` est vrai. Dans une legende, 'cle' est un habitant et ['table', 2, 1] un meuble.
//   histoire : { nom, si, etapes, bilan } : la quete principale, qui remplace le simple « bats le gardien ».
var ILOT = (function (DESSIN, CACHETTES) {
  'use strict';

  const ZONE = 'ile', VU = 'hote_vu', MERCI = 'merci', EPREUVE = 'epreuve', ARRIVE = 'arrive';

  /** Ce que dit l'hote : la recompense passe avant tout le reste, meme si l'on a reussi l'epreuve sans lui avoir parle. */
  function scenesHote({ id, hote: h }, recit = []) {
    return [
      { si: [EPREUVE, '!' + MERCI], signe: '?', dit: h.merci, puis: [{ fait: [VU, MERCI] }, { piece: id }, ...(h.cadeau || [])] }, ...recit,
      ...(h.fete ? [{ si: [MERCI, 'ile:' + id], dit: h.fete }] : []), { si: [MERCI], dit: h.apres }, { si: ['!' + VU], signe: '!', dit: h.salut, puis: [{ fait: VU }, ...(h.donne || [])] }, ...(h.etapes || []), { dit: h.rappel, ...(h.choix ? { choix: h.choix } : {}) },
    ];
  }
  /** quete.avant : les etapes qui precedent la derniere de l'epreuve, pour que la fleche montre chacune. L'histoire de l'ile si elle en a une, sinon « bats le gardien », puis l'epreuve de l'hote. */
  /** Une histoire qui ne parle pas du gardien se termine par lui. */
  const jusquAuGardien = (h, id, but) => (h.etapes.some((e) => e.fin.flat().includes('ile:' + id)) ? h : { ...h, etapes: [...h.etapes, { fin: ['ile:' + id], texte: but, ou: 'G1' }] });
  const quetesDe = ({ id, titre, but, fin, quete: q, hote: h }, histoire) => [
    histoire ? { cle: 'histoire', genre: 'principale', si: [], ...jusquAuGardien(histoire, id, but) } : { cle: 'gardien', nom: titre, genre: 'principale', si: [], muette: true, etapes: [{ fin: ['ile:' + id], texte: but, ou: 'G1' }], bilan: fin },
    { cle: 'epreuve', nom: q.nom, genre: 'secondaire', si: [VU], tournee: false, etapes: [...(q.avant || []), { fin: [EPREUVE], texte: q.faire, ou: q.ou || h.cle }, { fin: [MERCI], texte: q.retour, ou: h.cle }], bilan: q.bilan },
  ];
  /** Les objets communs, completes par la fiche : qui se bat au duel, des ronces d'une autre sorte... plus : { cle: { ... } }. */
  const communs = (d) => DESSIN.objets(d.poses).map((o) => ({ ...o, ...(o.genre === 'rencontre' && d.qui ? { qui: d.qui } : {}), ...((d.plus || {})[o.cle] || {}) }));

  // --- lieux du bourg -------------------------------------------------------------------
  const ENTRER = { sud: [0, -1], nord: [0, 1], est: [-1, 0], ouest: [1, 0] }; // ou l'on se trouve en arrivant par une sortie de ce cote
  const habitantsDe = (gens, zone) => Object.entries(gens).filter(([, g]) => g.ou && (g.zone || ZONE) === zone).map(([cle, { ou: [x, y], sens, si, plus }]) => ({ cle, genre: 'pnj', x, y, sens, ...(si ? { si } : {}), ...plus }));
  /** Entrees et sorties d'un lieu par les chemins du bourg. chemin : son nom, que portent la porte et la sortie. rues : les entrees au bord de la carte (porte: { bord, x, y, l }), que l'on prend en marchant. */
  const PAS_DEDANS = 2, devantDe = ({ x, y, bord }) => (bord ? { x: x + ENTRER[bord][0] * PAS_DEDANS, y } : { x, y: y + 1 }); // ou l'on se retrouve en revenant
  function cheminsDe(chemins, zone) {
    const entrees = chemins.filter((c) => c.de === zone).map(({ cle, a, porte: { bord, l = 1, ...porte }, sortie: s, si, note }) => { const [dx, dy] = ENTRER[s.sens]; return { cle: 'entree_' + (cle || a), genre: 'porte', ...porte, vers: { zone: a, x: s.x + dx, y: s.y + dy }, chemin: cle || a, ...(si ? { si } : {}), ...(note ? { note } : {}), ...(bord ? { y: porte.y - Math.floor(l / 2), l: 1, h: l, sens: bord } : {}) }; });
    const sorties = chemins.filter((c) => c.a === zone).map(({ cle, de, a, porte, sortie: { x, y, sens, l = 1, si } }) => { const debout = sens === 'est' || sens === 'ouest'; return { cle: 'retour_' + (cle || a), x, y, l: debout ? 1 : l, h: debout ? l : 1, vers: { zone: de, ...devantDe(porte) }, chemin: cle || a, sens, ...(si ? { si } : {}) }; });
    return { entrees: entrees.filter((o) => !o.sens), rues: entrees.filter((o) => o.sens), sorties };
  }
  const SEUIL = (l) => (l.sortie === undefined ? Math.floor(l.plan[0].length / 2) : l.sortie);
  /** Relie chaque porte de batiment a sa piece. `dans` : la piece ; `si` et `ferme` : ce qui la garde fermee, et ce qu'on y lit. */
  const relier = (batiments, lieux) => batiments.map(({ dans, si, ...b }) => (dans ? { ...b, ...(si ? { serrure: si } : {}), vers: { zone: dans, x: SEUIL(lieux[dans]), y: lieux[dans].plan.length - 2 } } : b));
  const MEUBLES = { a: ['tonneau'], q: ['caisses'], t: ['table', 2], o: ['tabouret'], p: ['plante'], F: ['cheminee', 2], E: ['etagere', 3], e: ['etagere2', 2], W: ['fenetre', 3], l: ['lit', 2, 2], C: ['commode', 2] };
  const enClair = (v) => (typeof v === 'string' ? { genre: 'pnj', cle: v } : Array.isArray(v) ? { meuble: v[0], ...(v[1] > 1 ? { l: v[1] } : {}), ...(v[2] > 1 ? { p: v[2] } : {}), ...(v[0] === 'fenetre' ? { plat: true } : {}), ...v[3] } : v);
  const legender = (legende, gens = {}) => Object.fromEntries(Object.entries({ ...MEUBLES, ...legende }).map(([c, v]) => [c, typeof v === 'string' && gens[v] && gens[v].si ? { cle: v, genre: 'pnj', si: gens[v].si } : enClair(v)])); // un habitant pose par sa lettre suit ses conditions, comme les autres

  /** Chaque coffre d'une legende recoit le decor du lieu. */
  const habiller = (legende, lieu) => Object.fromEntries(Object.entries(legende).map(([c, o]) => [c, CACHETTES.mettreEnScene([o], lieu)[0]]));

  const BOISERIES = ['nu', 'herbe', 'terre', 'crete'];
  /** Couleurs d'une piece : { plancher, sol, tapis, murs: { haut, clair, bas } }. sol : la matiere du plancher. */
  const teindrePiece = ({ plancher, sol = 'planche', tapis, murs, ...reste }) => ({ ...reste, ...(murs ? { murs } : {}), sols: { ...(plancher ? Object.fromEntries(BOISERIES.map((k) => [k, [sol, plancher]])) : {}), ...(tapis ? { dalle: ['carreau', tapis] } : {}) } });
  /** Une piece : son plan en lettres, et une sortie devant la porte du batiment qui y mene. */
  function piece(d, cle, l, { gens, portes, chemins }) {
    const b = portes.get(cle), x = SEUIL(l), { entrees, sorties } = cheminsDe(chemins, cle), dehors = b ? [{ cle: 'sortie_' + cle, x, y: l.plan.length - 1, l: 1, h: 1, vers: { zone: b.zone, x: b.x + b.porte, y: b.y + b.p }, sens: 'sud', ...(l.sortieSi ? { si: l.sortieSi } : {}) }] : []; // sortieSi : on ne ressort pas avant
    return { nom: l.nom, sous: l.sous, biome: l.biome, interieur: l.interieur, tapis: l.tapis, plan: l.plan, relief: l.relief, legende: habiller(legender(l.legende, gens), l), choses: CACHETTES.mettreEnScene([...entrees, ...habitantsDe(gens, cle), ...(l.choses || [])], l), meubles: l.meubles, passages: [...dehors, ...sorties], ...(l.accueil ? { accueil: l.accueil } : {}), ...(l.tons || l.teintes ? { teintes: l.teintes || teindrePiece(l.tons), palette: `${d.id}_${cle}` } : {}), ...(l.teintes ? { planche: `${d.id}_${cle}` } : {}), cadre: l.cadre, fete: l.fete, ...(l.epreuve ? { epreuve: { si: [], puis: [], ...l.epreuve } } : {}), ...(l.pente ? { pente: l.pente } : {}) };
  }
  /** Une sortie prend ce qu'il y a sur la case d'avant : le chemin, et la hauteur du sol, vont jusqu'au bord. */
  function prolonger(lignes, sorties, choisir) {
    if (!lignes) return lignes; const g = lignes.map((l) => [...l]);
    sorties.forEach(({ x, y, l, h, sens }) => { const [dx, dy] = ENTRER[sens]; for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) g[y + j][x + i] = choisir(g[y + j + dy][x + i + dx]); }); return g.map((l) => l.join(''));
  }
  /** Une enigme de lumiere : ni arbre ni buisson, semes au hasard, entre deux miroirs alignes. Sans quoi le rayon s'arrete dessus, et l'histoire avec lui. */
  /** Sous le plateau d'une enigme, ni arbre ni buisson non plus. net : des rectangles [x, y, l, h]. */
  const nettoyer = (plan, net = []) => (net.length ? plan.map((ligne, y) => [...ligne].map((c, x) => ('Tm'.includes(c) && net.some(([a, b, l, h]) => x >= a && x < a + l && y >= b && y < b + h) ? (['.', '"', ';', '_'].includes(ligne[x - 1]) ? ligne[x - 1] : '.') : c)).join('')) : plan);
  function degager(plan, epreuve, choses) {
    if (!epreuve || epreuve.genre !== 'miroirs') return plan;
    const [sx, sy] = epreuve.source, points = [{ x: sx, y: sy }, ...choses.filter((o) => o.jeu === 'miroir' || o.cle === epreuve.but)], g = plan.map((l) => [...l]), nu = (x, y) => (['.', '"', ':', '_'].includes((g[y] || [])[x - 1]) ? g[y][x - 1] : '.');
    points.forEach((a) => points.forEach((b) => { if (a === b || (a.x !== b.x && a.y !== b.y)) return; for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) if ('Tm'.includes(g[y][x])) g[y][x] = nu(x, y); }));
    return g.map((l) => l.join(''));
  }
  /** Sous une maison, ni rocher ni mer : de la terre ; et tout son sol a la hauteur du pas de sa porte. Sinon elle prendrait la hauteur du rocher ou de la terrasse, et flotterait. */
  function asseoir({ plan, relief }, batiments) {
    const sol = plan.map((l) => [...l]), marches = relief && relief.map((l) => [...l]);
    batiments.forEach((b) => { const seuil = relief && relief[b.y + b.p][b.x + (b.porte ?? Math.floor(b.l / 2))]; for (let y = b.y; y < b.y + b.p; y++) for (let x = b.x; x < b.x + b.l; x++) { if ('^~'.includes(sol[y][x])) sol[y][x] = ':'; if (marches) marches[y][x] = seuil; } });
    return { plan: sol.map((l) => l.join('')), relief: marches && marches.map((l) => l.join('')) };
  }
  const ouvrir = (plan, sorties) => prolonger(plan, sorties, (la) => ('~^#Tm'.includes(la) ? ':' : la)), aplanir = (relief, sorties) => prolonger(relief, sorties, (h) => h);
  /** Le meme lieu sous une autre lumiere, une fois que `si` est vrai. eclaircie : { si, teintes, traits }. terrain : son nouveau plan si `traits` le redessine (la mer s'est retiree). Garde a part : le rendu reconnait un lieu a son objet. */
  const eclaircir = (zone, e, terrain = {}) => (e ? { ...zone, eclaircie: { si: e.si, lieu: { ...zone, ...terrain, teintes: { ...zone.teintes, brouillard: undefined, ...e.teintes, sols: { ...(zone.teintes || {}).sols, ...e.teintes.sols } }, palette: `${zone.palette || zone.cle}_clair` } } } : zone);
  /** Un lieu dehors, dessine en traits avec les couleurs et la vegetation de l'ile. */
  function dehors(d, cle, l, { gens, lieux, chemins }) {
    const { entrees, rues, sorties } = cheminsDe(chemins, cle), bords = [...sorties, ...rues], batiments = relier(l.batiments || [], lieux), meubles = l.meubles || [], choses = [...communs({ poses: l.poses || {}, plus: l.plus }), ...habitantsDe(gens, cle), ...entrees, ...(l.choses || [])];
    const tracer = (traits) => { const t = DESSIN.tracer({ taille: l.taille, graine: l.graine, fond: l.fond, traits, choses: [...choses.filter((o) => !o.plat), ...batiments.map((b) => ({ ...b, p: b.p + 1 }))], meubles }); return { plan: ouvrir(degager(t.plan, l.epreuve, choses), bords), relief: aplanir(t.relief, bords) }; };
    const { plan, relief } = asseoir(l.plan ? l : tracer(l.traits), batiments), autres = (l.eclaircie || {}).traits, terrain = autres ? asseoir(tracer([...l.traits, ...autres]), batiments) : {}, noyer = (o) => (autres && plan[o.y][o.x] === '~' ? { ...o, noye: true } : o); // sous ce qui attend la maree basse, l'eau reste de l'eau
    const ailleurs = Boolean(l.biome && l.biome !== d.biome), nom = `${d.id}_${cle}`, semis = ailleurs ? l.semis : d.semis, lieu = { semis }; // un autre climat que celui de l'ile ou une autre lumiere, ont leurs propres photos
    return eclaircir({ cle: nom, planche: ailleurs || l.teintes ? nom : d.id, nom: l.nom, sous: l.sous, biome: l.biome || d.biome, semis, teintes: l.teintes || (ailleurs ? undefined : d.teintes), ...(l.teintes ? { palette: nom } : {}), plan, relief, legende: habiller(legender(l.legende, gens), lieu), choses: CACHETTES.mettreEnScene(choses.map(noyer), lieu, l.traits), meubles: [...meubles, ...CACHETTES.batir(l.traits, semis, choses)], batiments, passages: bords, accueil: l.accueil || 'arrivee_' + cle, cadre: l.cadre, fete: l.fete, ...(l.affiche ? { affiche: l.affiche } : {}), ...(l.carte ? { carte: true } : {}), ...(l.epreuve ? { epreuve: { si: [], puis: [], ...l.epreuve } } : {}), ...(l.sansFumee ? { sansFumee: true } : {}) }, l.eclaircie, terrain);
  }
  function lieuxDe(d, bourg) {
    const { lieux = {}, chemins = [], batiments = [] } = bourg, gens = bourg.gens || {}, portes = new Map(), noter = (zone) => (b) => { if (b.dans) portes.set(b.dans, { ...b, zone }); };
    [...(d.batiments || []), ...batiments].forEach(noter(ZONE)); Object.entries(lieux).forEach(([zone, l]) => (l.batiments || []).forEach(noter(zone)));
    return Object.fromEntries(Object.entries(lieux).map(([cle, l]) => [cle, l.interieur ? piece(d, cle, l, { gens, portes, chemins }) : dehors(d, cle, l, { gens, lieux, chemins })]));
  }

  /** Ce que l'histoire du village fait dire d'abord a un objet de l'ile, avant ses propres phrases. */
  const dabord = (scenes = {}, ajouts = {}) => ({ ...scenes, ...Object.fromEntries(Object.entries(ajouts).map(([cle, l]) => [cle, [...l, ...(scenes[cle] || [])]])) });
  /** Une personne posee ailleurs sous une autre cle (choses : { genre: 'pnj', cle, gens }) parle avec son nom et son visage. Une scene qui a un titre est un recit : elle le garde. */
  function reprises(b, gens, scenes) {
    const poses = [...(b.choses || []), ...Object.values(b.lieux || {}).flatMap((l) => l.choses || [])].filter((o) => o.genre === 'pnj' && gens[o.gens]).map((o) => [o.scene || o.cle, gens[o.gens]]);
    return Object.fromEntries(poses.filter(([cle]) => !gens[cle] && scenes[cle] && !scenes[cle].some((v) => v.titre)).map(([cle, { nom, id, masque }]) => [cle, { nom, id, ...(masque ? { masque } : {}) }]));
  }
  /** L'ile entiere. bourg : ses autres lieux, ou rien. */
  function creer(d, bourg = null) {
    const b = bourg || {}, gens = { ...d.gens, ...b.gens }, batiments = relier([...(d.batiments || []), ...(b.batiments || [])], b.lieux || {}), meubles = [...(d.meubles || []), ...(b.meubles || [])], choses = [...communs(d), ...habitantsDe(gens, ZONE), ...(d.choses || []), ...cheminsDe(b.chemins || [], ZONE).entrees, ...(b.choses || [])];
    const traits = [...d.traits, ...(b.traits || [])], { plan: seme, relief } = asseoir(DESSIN.tracer({ ...d, traits, choses: [...choses.filter((o) => !o.plat || o.jeu === 'borne'), ...batiments.map((x) => ({ ...x, p: x.p + 1 }))], meubles }), batiments), plan = nettoyer(degager(seme, d.epreuve, choses), d.net);
    const zone = { cle: d.id, planche: d.id, nom: d.nom, sous: d.sous, biome: d.biome, semis: d.semis, teintes: d.teintes, texte: d.texte, plan, relief, legende: {}, choses: CACHETTES.mettreEnScene(choses, d, traits), meubles: [...meubles, ...CACHETTES.batir(traits, d.semis, choses)], batiments, passages: [], accueil: 'arrivee', cadre: d.cadre, fete: b.fete, ...(b.affiche ? { affiche: b.affiche } : {}), ...(d.net ? { net: d.net } : {}), ...(b.embleme ? { embleme: b.embleme } : {}), ...(d.sansFumee ? { sansFumee: true } : {}) };
    return {
      redessinee: true, bourg: Boolean(bourg), debut: ZONE, zones: { [ZONE]: eclaircir(zone, b.eclaircie), ...lieuxDe(d, b) }, gens: { ...gens, ...reprises(b, gens, b.scenes || {}) }, objets: { ...d.objets, ...b.objets }, mot: d.mot, acquis: b.acquis || [], ...(b.sansOmbre ? { sansOmbre: b.sansOmbre } : {}), epreuve: { si: [], puis: [], ...d.epreuve },
      scenes: { arrivee: [{ si: ['!' + ARRIVE], dit: d.arrivee, puis: [{ fait: ARRIVE }] }], [d.hote.cle]: scenesHote(d, b.hote), ...dabord(d.scenes, b.dabord), ...b.scenes }, quetes: [...quetesDe(d, b.histoire), ...(d.quetes || []), ...(b.quetes || []).map((q) => ({ genre: 'secondaire', si: [], tournee: false, ...q }))],
    };
  }
  return { creer, ZONE };
})(typeof DESSIN !== 'undefined' ? DESSIN : require('../dessin.js'), typeof CACHETTES !== 'undefined' ? CACHETTES : require('../cachettes.js'));
if (typeof module !== 'undefined') module.exports = ILOT;
