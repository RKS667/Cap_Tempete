// Epreuves des iles : petits jeux d'adresse et de reflexion que l'on fait a pied. Regles pures ; l'horloge et l'affichage sont dans js/arbitre.js.
// d : la description, dans les donnees de l'ile. e : ou l'on en est. monde : { lue, ms, dt, ici: { x, y }, court, marche, passe(a, b) }.
// Agir ou laisser passer le temps renvoie { e, gagne?, rate?, renvoi?, touche?, mot? } : renvoi est la case ou l'on est ramene.
var EPREUVES = (function (PLANS) {
  'use strict';

  const ecart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), basculer = (l, k) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]), memes = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const objet = (lue, cle) => lue.objets.find((o) => o.cle === cle), caseDe = ({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }), sur = (l, { x, y }) => l.some(([a, b]) => a === x && b === y);
  const SENS = { e: [1, 0], o: [-1, 0], n: [0, -1], s: [0, 1] }, VOISINES = Object.values(SENS);
  const CRAQUE = 0.4; // ce qu'une brindille ajoute au bruit
  /** La brindille que l'on a sous le pied, ou null. */
  function brindille(lue, ici) { const c = caseDe(ici), o = lue.objets.find((q) => q.jeu === 'brindille' && q.x === c.x && q.y === c.y); return o ? o.cle : null; }
  /** Epreuve dont le but est un lieu a atteindre : y toucher suffit. */
  const atteindre = (d, e, cle) => (cle === d.but ? { e, gagne: true, touche: cle } : { e });
  /** Le but que l'on emporte : il n'est plus la quand l'epreuve est finie. */
  const PRIS = { pris: true }, emporter = (d, e, o) => (o.cle === d.but && e.pris ? { ouvert: true } : {});

  // --- souffles : des bouches grondent, puis jaillissent ---------------------------------
  /** Etat d'une bouche [x, y, l, p, decalage] : 'gronde', 'jaillit' ou 'calme'. */
  function souffle(d, i, ms) { const t = (ms + d.bouches[i][4]) % d.periode; return t < d.gronde ? 'gronde' : t < d.gronde + d.jaillit ? 'jaillit' : 'calme'; }
  const couvre = ([x, y, l, p], c) => c.x >= x && c.x < x + l && c.y >= y && c.y < y + p;
  /** Appartenance a un rectangle [x, y, l, p], elargi de `marge` cases. */
  const rectangle = ([x, y, l, p], marge = 0) => (c) => couvre([x - marge, y - marge, l + 2 * marge, p + 2 * marge], c);
  const casesDe = ([x, y, l, p]) => Array.from({ length: l * p }, (_, i) => ({ x: x + i % l, y: y + Math.floor(i / l) }));

  // --- guet : un regard qui tourne ----------------------------------------------------------
  const regard = (g, ms) => g.regards[Math.floor((ms + (g.decale || 0)) / g.tenue) % g.regards.length];
  /** Cases vues par un garde tourne vers `sens`. Une falaise, un arbre ou un gros objet cache ce qu'il y a derriere. */
  function champ(lue, g, sens, portee) {
    const [dx, dy] = SENS[sens], vues = [], clair = (x, y) => { const c = (lue.plan[y] || '')[x]; return Boolean(c) && !'#^Tm%'.includes(c) && !lue.pleins.has(x + ',' + y); };
    for (let k = 0, portees = [0, 1, -1]; k < portees.length; k++) { const cote = portees[k]; for (let n = 1; n <= portee; n++) { if (Math.abs(cote) > Math.floor(n / 2)) continue; const x = g.x + dx * n + dy * cote, y = g.y + dy * n + dx * cote; if (!clair(x, y) || (cote && !clair(g.x + dx * n, g.y + dy * n))) break; vues.push({ x, y }); } }
    return vues;
  }

  // --- miroirs : un rayon qui rebondit -------------------------------------------------------
  const LONGUEUR = 90;
  /** { cases: [{ x, y, dx, dy }], arrive } : le trajet de la lumiere depuis la source. Un miroir a 0 penche comme « / », a 1 comme « \ ». */
  function rayon(d, e, lue) {
    let [x, y, dx, dy] = d.source; const cases = [];
    for (let k = 0; k < LONGUEUR; k++) {
      const c = (lue.plan[y] || '')[x]; if (!c || '#^Tm%'.includes(c)) break; const o = lue.objets.find((q) => q.x === x && q.y === y); cases.push({ x, y, dx, dy });
      if (o && o.cle === d.but) return { cases, arrive: true }; if (o && o.jeu === 'miroir') [dx, dy] = e.tour[o.cle] ? [dy, dx] : [-dy, -dx]; else if ((o && k && !o.plat && !['bande', 'cachette'].includes(o.genre)) || lue.pleins.has(x + ',' + y)) break; x += dx; y += dy;
    }
    return { cases, arrive: false };
  }

  /** Les lampes qui doivent briller a la fin. */
  const feuxVoulus = (d) => (d.eteindre ? [] : Object.keys(d.liens));
  /** La marque du prochain coup : la meme a chaque fois, ou une par coup. */
  const cibleDe = (d, e) => (Array.isArray(d.cible) ? d.cible[e.coups % d.cible.length] : d.cible);

  // --- mots ---------------------------------------------------------------------------------
  const CHALEUR = [[2.3, 'Rien, mais ça brûle : c\'est juste à côté !'], [4.2, 'Rien. Le sol est chaud, tu approches.'], [7, 'Rien. À peine tiède.'], [11, 'Rien. C\'est plutôt froid par ici.'], [Infinity, 'Rien. Glacial, même.']];
  const TROP_VITE = 'Trop vite, il t\'a entendu courir. Approche en marchant.', LENT = 7.5, REPOS = 700;

  const GENRES = {
    // rien que des paroles : l'enigme se joue dans les dialogues, qui notent eux-memes la reussite
    recit: { debut: () => ({}), compte: () => '', aspect: () => ({}), fini: () => ({}), toucher: (d, e) => ({ e }) },
    // toucher des choses dans le bon ordre. suite : cles, avec des reprises possibles
    ordre: {
      debut: () => ({ faits: [] }), compte: (d, e) => `${e.faits.length} sur ${d.suite.length}`, aspect: (d, e, o) => ({ allume: e.faits.includes(o.cle) }), fini: (d) => ({ faits: d.suite }),
      toucher(d, e, cle) { const juste = cle === d.suite[e.faits.length], faits = juste ? [...e.faits, cle] : cle === d.suite[0] ? [cle] : []; return { e: { faits }, touche: cle, rate: !juste && e.faits.length > 0, gagne: faits.length === d.suite.length }; },
    },
    // tout allumer, ou tout baisser (eteindre: true) ; chaque lampe entraine ses voisines. liens : { lampe: [celles qui changent] }, depart : allumees au debut
    lampes: {
      debut: (d) => ({ on: d.depart }), compte: (d, e) => `${d.eteindre ? Object.keys(d.liens).length - e.on.length : e.on.length} sur ${Object.keys(d.liens).length}`, aspect: (d, e, o) => ({ allume: e.on.includes(o.cle) }), fini: (d) => ({ on: feuxVoulus(d) }),
      toucher(d, e, cle) { if (!d.liens[cle]) return { e }; const on = d.liens[cle].reduce(basculer, e.on); return { e: { on }, touche: cle, gagne: memes(on, feuxVoulus(d)) }; }, coups: (d) => Object.keys(d.liens),
    },
    // pousser des caisses sur des marques. cibles : [[x, y], ...] ; remise : ce qui remet tout en place ; limite : [x, y, l, h], la cour d'ou elles ne sortent pas
    caisses: {
      debut: (d, lue) => ({ en: Object.fromEntries(lue.objets.filter((o) => o.jeu === 'caisse').map((o) => [o.cle, [o.x, o.y]])) }), compte: (d, e) => `${d.cibles.filter((c) => sur(Object.values(e.en), { x: c[0], y: c[1] })).length} sur ${d.cibles.length}`,
      fini: (d, lue) => ({ en: Object.fromEntries(lue.objets.filter((o) => o.jeu === 'caisse').map((o, i) => [o.cle, d.cibles[i] || [o.x, o.y]])) }), bouge: (d, e, o) => (e.en[o.cle] ? { x: e.en[o.cle][0], y: e.en[o.cle][1] } : null), aspect: () => ({}),
      toucher: (d, e, cle, { base }) => (cle === d.remise ? { e: GENRES.caisses.debut(d, base), touche: cle } : { e }), marques: (d, e) => d.cibles.map(([x, y]) => ({ x, y, ton: sur(Object.values(e.en), { x, y }) ? 'or' : 'cible' })),
      pousser(d, e, cle, [dx, dy], { passe }) { const [x, y] = e.en[cle], n = { x: x + dx, y: y + dy }; if (!passe({ x, y }, n) || (d.limite && !rectangle(d.limite)(n))) return null; const en = { ...e.en, [cle]: [n.x, n.y] }; return { e: { en }, touche: cle, gagne: d.cibles.every(([a, b]) => sur(Object.values(en), { x: a, y: b })) }; },
    },
    // traverser un sol ou l'on glisse, jusqu'a `but`
    glace: { debut: () => ({}), compte: () => '', aspect: emporter, fini: () => PRIS, toucher: atteindre },
    // tourner des miroirs pour mener la lumiere jusqu'a `but`. source : [x, y, dx, dy]
    miroirs: {
      debut: (d) => ({ tour: d.depart }), compte: () => '', fini: (d, lue) => ({ tour: resoudre(d, lue) || d.depart }), aspect: (d, e, o, lue) => (o.jeu === 'miroir' ? { angle: e.tour[o.cle] ? 1 : 0 } : o.cle === d.but ? { allume: Boolean(lue) && rayon(d, e, lue).arrive } : {}),
      toucher(d, e, cle, { lue }) { if (d.depart[cle] === undefined) return { e }; const suite = { tour: { ...e.tour, [cle]: e.tour[cle] ? 0 : 1 } }; return { e: suite, touche: cle, gagne: rayon(d, suite, lue).arrive }; }, coups: (d) => Object.keys(d.depart), marques: (d, e, m) => rayon(d, e, m.lue).cases.map(({ x, y }, i, l) => ({ x, y, ton: 'rayon', liens: [l[i - 1], l[i + 1]].filter(Boolean).map((q) => [q.x - x, q.y - y]) })),
    },
    // des leviers ouvrent et ferment des travees de pont, jusqu'a `but`. leviers : { levier: [groupes de travees] }
    ponts: {
      debut: (d) => ({ ouverts: d.ouverts }), compte: () => '', aspect: (d, e, o) => ({ allume: o.jeu === 'travee' ? e.ouverts.includes(o.groupe) : (e.tires || []).includes(o.cle), ouvert: e.ouverts.includes(o.groupe) }), bouge: (d, e, o) => (o.jeu === 'travee' && e.ouverts.includes(o.groupe) ? { plat: true, pont: true } : null),
      fini: (d, lue) => ({ ouverts: [...new Set(lue.objets.filter((o) => o.jeu === 'travee').map((o) => o.groupe))], tires: Object.keys(d.leviers) }),
      toucher(d, e, cle) { if (!d.leviers[cle]) return atteindre(d, e, cle); return { e: { ouverts: d.leviers[cle].reduce(basculer, e.ouverts), tires: basculer(e.tires || [], cle) }, touche: cle }; },
    },
    // passer entre des jets qui reviennent. bouches : [[x, y, l, p, decalage en ms]]
    souffles: {
      debut: () => ({}), compte: () => '', aspect: emporter, fini: () => PRIS, toucher: atteindre, tic(d, e, m) { const c = caseDe(m.ici), i = d.bouches.findIndex((b, k) => couvre(b, c) && souffle(d, k, m.ms) === 'jaillit'); return i < 0 ? { e } : { e, renvoi: { x: d.abri[0], y: d.abri[1] }, mot: d.mot }; },
      marques: (d, e, m) => d.bouches.flatMap((b, i) => { const s = souffle(d, i, m.ms); return casesDe(b).map((c) => ({ ...c, ton: s === 'jaillit' ? 'vif' : s === 'gronde' ? 'gronde' : 'calme' })); }), jets: (d, e, m) => d.bouches.flatMap((b, i) => (souffle(d, i, m.ms) === 'jaillit' ? casesDe(b).map((c) => ({ ...c, part: ((m.ms + b[4]) % d.periode - d.gronde) / d.jaillit })) : [])),
    },
    // passer sans etre vu. gardes : [{ id, x, y, regards, tenue, decale }]
    guet: {
      debut: () => ({}), compte: () => '', aspect: emporter, fini: () => PRIS, toucher: atteindre, tic(d, e, m) { const c = caseDe(m.ici); return d.gardes.some((g) => champ(m.lue, g, regard(g, m.ms), d.portee).some((v) => v.x === c.x && v.y === c.y)) ? { e, renvoi: { x: d.abri[0], y: d.abri[1] }, mot: d.mot } : { e }; },
      marques: (d, e, m) => d.gardes.flatMap((g) => champ(m.lue, g, regard(g, m.ms), d.portee).map((c) => ({ ...c, ton: 'regard' }))), acteurs: (d, e, m) => d.gardes.map((g, i) => { const s = regard(g, m.ms); return { cle: 'garde' + i, id: g.id, x: g.x, y: g.y, sens: s === 'o' ? -1 : s === 'e' ? 1 : i % 2 ? -1 : 1 }; }),
    },
    // passer sans reveiller. dormeurs : [[x, y], ...] ; rayon : distance ou l'on s'entend ; le bruit monte quand on court, et d'un coup sur une brindille (jeu: 'brindille')
    sommeil: {
      debut: () => ({ bruit: 0 }), compte: (d, e) => (e.bruit > 0.66 ? 'Ils remuent...' : e.bruit > 0.25 ? 'Doucement' : 'Tout dort'), jauge: (d, e) => e.bruit, aspect: (d, e, o) => ({ allume: o.jeu === 'dormeur' && e.bruit > 0.5, ...emporter(d, e, o) }), fini: () => ({ bruit: 0, ...PRIS }), toucher: atteindre,
      tic(d, e, m) { const pres = d.dormeurs.some(([x, y]) => ecart({ x, y }, m.ici) < d.rayon), hausse = pres && m.marche && m.court ? m.dt / 700 : -m.dt / 1600, sous = brindille(m.lue, m.ici), craque = Boolean(sous) && sous !== e.sous, bruit = Math.max(0, Math.min(1, e.bruit + hausse + (craque ? CRAQUE : 0))); return bruit >= 1 ? { e: { bruit: 0, sous }, renvoi: { x: d.abri[0], y: d.abri[1] }, mot: d.mot } : { e: { bruit, sous }, ...(craque ? { touche: sous } : {}) }; },
    },
    // passer par toutes les bornes, dans l'ordre, avant la fin. depart : celui qui donne le signal ; temps : en secondes
    course: {
      debut: () => ({ depuis: null, faits: 0 }), compte: (d, e, ms) => (e.depuis === null ? '' : `${e.faits} sur ${d.bornes.length}, ${Math.max(0, Math.ceil(d.temps - (ms - e.depuis) / 1000))} s`), aspect: (d, e, o) => ({ allume: e.depuis !== null && d.bornes.indexOf(o.cle) >= 0 && d.bornes.indexOf(o.cle) < e.faits }), fini: (d) => ({ depuis: 0, faits: d.bornes.length }),
      toucher: (d, e, cle, { ms }) => (cle === d.depart ? { e: { depuis: ms, faits: 0 }, touche: cle, mot: d.signal } : { e }), marques: (d, e, m) => { const o = e.depuis === null ? null : objet(m.lue, d.bornes[e.faits]); return o ? [{ x: o.x, y: o.y, ton: 'or' }] : []; },
      tic(d, e, m) { if (e.depuis === null) return { e }; if (m.ms - e.depuis > d.temps * 1000) return { e: GENRES.course.debut(), rate: true, mot: d.rate }; const o = objet(m.lue, d.bornes[e.faits]); if (ecart(o, m.ici) > 1.15) return { e }; const faits = e.faits + 1; return { e: { ...e, faits }, touche: o.cle, gagne: faits === d.bornes.length }; },
    },
    // prevenir tout le monde avant que l'eau n'arrive, puis se mettre a l'abri. gens : [{ cle, id, x, y, ou, dit }] ; eau : { bas, haut, pas } : elle prend une rangee tous les `pas` ms ; refuge : la case devant la porte ou ils courent.
    // Qui est prevenu le reste, meme s'il faut resonner la cloche.
    sauvetage: {
      debut: () => ({ depuis: null, sauves: [], fuites: {} }), aspect: (d, e, o) => ({ allume: o.cle === d.depart && e.depuis !== null }), fini: (d) => ({ depuis: null, sauves: d.gens.map((g) => g.cle), fuites: {} }),
      compte(d, e) { if (e.depuis === null) return ''; const reste = enBas(d, e); return reste.length ? `${e.sauves.length} sur ${d.gens.length}. ${reste[0].ou}` : d.fin; },
      toucher: (d, e, cle, { ms }) => (cle === d.depart && e.depuis === null ? { e: { ...e, depuis: ms, fuites: {} }, touche: cle, mot: d.signal } : { e }),
      tic(d, e, m) {
        if (e.depuis === null) return { e }; const bord = rive(d, e, m.ms), noye = (q) => q.y > bord + MOUILLE, reste = enBas(d, e);
        if (noye(m.ici) || reste.some(noye)) return { e: { ...e, depuis: null, fuites: {} }, renvoi: { x: d.abri[0], y: d.abri[1] }, mot: d.rate };
        const g = reste.find((q) => ecart(q, m.ici) <= VOIX); if (g) { const route = [{ x: g.x, y: g.y }, ...(PLANS.cheminVers(m.lue, () => true, g, abriDe(d)) || [])]; return { e: { ...e, sauves: [...e.sauves, g.cle], fuites: { ...e.fuites, [g.cle]: { ms: m.ms, route } } }, touche: g.cle, mot: g.dit }; }
        return !reste.length && ecart(abriDe(d), m.ici) <= VOIX ? { e, gagne: true } : { e };
      },
      acteurs: (d, e, m) => d.gens.flatMap((g) => { if (!e.sauves.includes(g.cle)) return [{ cle: g.cle, id: g.id, x: g.x, y: g.y, sens: m.ici.x < g.x ? -1 : 1 }]; const f = e.fuites[g.cle], p = f && enFuite(f, m.ms); return p ? [{ cle: g.cle, id: g.id, ...p, court: true }] : []; }),
      marques: (d, e, m) => (e.depuis === null ? [] : [...nappes(m.lue, rive(d, e, m.ms), d.eau.bas), ...(enBas(d, e).length ? enBas(d, e).map(({ x, y }) => ({ x, y, ton: 'or' })) : [{ ...abriDe(d), ton: 'or' }])]),
      jets: (d, e, m) => (e.depuis === null ? [] : ecume(m.lue, rive(d, e, m.ms), m.ms)),
    },
    // attraper une bete : elle file de perchoir en perchoir. prises : fois ou il faut la toucher ; peur : distance ou elle entend courir
    gibier: {
      debut: () => ({ ou: 0, de: 0, part: 0, prises: 0 }), compte: (d, e) => `${e.prises} sur ${d.prises}`, aspect: () => ({}), fini: (d) => ({ ...GENRES.gibier.debut(), prises: d.prises }), toucher: (d, e) => ({ e }), acteurs: (d, e, m) => [{ cle: 'bete', id: d.bete, ...placeBete(d, e, m.ms) }],
      tic(d, e, m) {
        const b = placeBete(d, e, m.ms); if (b.file) return { e }; const loin = ecart(b, m.ici), touche = loin < 1.05, effraye = m.court && loin < d.peur; if (!touche && !effraye) return { e }; const prises = e.prises + (touche ? 1 : 0); if (prises === d.prises) return { e: { ...e, prises }, gagne: true, touche: 'bete' };
        const ou = d.perchoirs.map(([x, y], i) => ({ i, n: i === e.ou ? -1 : ecart({ x, y }, m.ici) })).sort((u, v) => v.n - u.n)[touche ? Math.min(e.prises % 2, d.perchoirs.length - 2) : 0].i; return { e: { ou, de: e.ou, part: m.ms, prises }, touche: touche ? 'bete' : null, mot: touche ? null : d.fuite || TROP_VITE };
      },
    },
    // trouver ce qui est enterre : chaque trou dit si l'on chauffe. tas : cles ; vrai : le bon
    fouilles: {
      debut: () => ({ creuses: [] }), compte: (d, e) => (e.creuses.length ? `${e.creuses.length} trou${e.creuses.length > 1 ? 's' : ''}` : ''), aspect: (d, e, o) => ({ ouvert: e.creuses.includes(o.cle) }), fini: (d) => ({ creuses: [d.vrai] }),
      toucher(d, e, cle, { lue }) { if (!d.tas.includes(cle) || e.creuses.includes(cle)) return { e }; const suite = { creuses: [...e.creuses, cle] }; if (cle === d.vrai) return { e: suite, gagne: true, touche: cle }; const loin = ecart(objet(lue, cle), objet(lue, d.vrai)); return { e: suite, touche: cle, mot: CHALEUR.find(([n]) => loin <= n)[1] }; },
    },
    // frapper quand l'aiguille passe sur la marque. tour : aller-retour en ms ; cible, marge : de 0 a 1 ; cible peut etre une liste, une marque par coup
    frappe: {
      debut: () => ({ depuis: null, coups: 0 }), compte: (d, e) => (e.depuis === null ? '' : `${e.coups} sur ${d.coups}`), aspect: (d, e, o) => ({ allume: o.cle === d.depart && e.depuis !== null, ouvert: o.cle === d.depart && e.coups >= d.coups }), fini: (d) => ({ depuis: null, coups: d.coups }), jauge: (d, e, ms) => (e.depuis === null ? null : { aiguille: aiguille(d, ms - e.depuis), cible: cibleDe(d, e), marge: d.marge }),
      toucher(d, e, cle, { ms }) { if (cle !== d.depart) return { e }; if (e.depuis === null) return { e: { depuis: ms, coups: 0 }, mot: d.signal }; const juste = Math.abs(aiguille(d, ms - e.depuis) - cibleDe(d, e)) <= d.marge, coups = juste ? e.coups + 1 : Math.max(0, e.coups - 1); return { e: { ...e, coups }, touche: juste ? cle : null, rate: !juste, gagne: coups === d.coups }; },
    },
    // retrouver des cloches a l'oreille, dans la brume. ouie : distance ou l'on commence a entendre ; mots : ce que l'on entend a chaque trouvaille
    brume: {
      debut: () => ({ trouvees: [] }), compte: (d, e) => `${e.trouvees.length} sur ${d.cloches.length}`, aspect: (d, e, o) => ({ allume: e.trouvees.includes(o.cle) }), fini: (d) => ({ trouvees: d.cloches }),
      toucher(d, e, cle) { if (!d.cloches.includes(cle) || e.trouvees.includes(cle)) return { e }; const trouvees = [...e.trouvees, cle]; return { e: { trouvees }, touche: cle, gagne: trouvees.length === d.cloches.length, mot: (d.mots || [])[e.trouvees.length] }; },
    },
  };
  // --- sauvetage : la mer qui monte ------------------------------------------------------------
  const VOIX = 1.35, MOUILLE = 0.35, FUITE = 7, EMBRUNS = 5; // VOIX : distance ou l'on previent quelqu'un ; MOUILLE : eau que l'on supporte, en cases ; FUITE : cases par seconde de ceux qui courent ; EMBRUNS : une gerbe toutes les tant de cases
  const abriDe = (d) => ({ x: d.refuge[0], y: d.refuge[1] }), enBas = (d, e) => d.gens.filter((g) => !e.sauves.includes(g.cle)).sort((a, b) => b.y - a.y);
  /** Jusqu'ou l'eau est montee : tout ce qui est plus bas que cette ligne est noye. */
  const rive = (d, e, ms) => Math.max(d.eau.haut - 0.5, d.eau.bas + 0.5 - (ms - e.depuis) / d.eau.pas);
  /** Ou en est quelqu'un qui court vers l'abri, ou null une fois entre. */
  function enFuite({ ms, route }, a) { const n = (a - ms) / 1000 * FUITE, i = Math.floor(n); if (i >= route.length - 1) return null; const [p, q] = [route[i], route[i + 1]], t = n - i; return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, sens: q.x < p.x ? -1 : 1 }; }
  /** Les morceaux de sol d'une rangee : [[x, longueur]]. Un muret les coupe. */
  function morceaux(plan, y) { const l = []; [...(plan[y] || '')].forEach((c, x) => { if (!'._'.includes(c)) return; const q = l[l.length - 1]; if (q && q[0] + q[1] === x) q[1] += 1; else l.push([x, 1]); }); return l; }
  /** L'eau sur le quai, d'un seul tenant par morceau de rangee, et sa ligne d'ecume. */
  function nappes({ plan }, bord, bas) {
    const l = []; for (let y = Math.round(bord); y <= bas; y++) { const haut = Math.max(bord, y - 0.5), p = y + 0.5 - haut; if (p <= 0.01) continue; morceaux(plan, y).forEach(([x, n]) => { l.push({ x: x + (n - 1) / 2, y: haut + p / 2, l: n, p, ton: 'mer' }); if (haut === bord) for (let k = 0; k < n; k++) l.push({ x: x + k, y: bord, l: 1, p: 0.62, ton: 'ecume' }); }); } return l;
  }
  const ecume = ({ plan }, bord, ms) => morceaux(plan, Math.round(bord)).flatMap(([x, n]) => Array.from({ length: Math.ceil(n / EMBRUNS) }, (_, k) => ({ x: x + Math.min(n - 1, k * EMBRUNS + Math.floor(ms / 1300 + k) % EMBRUNS), y: Math.round(bord), part: (ms / 1300 + k * 0.37) % 1 })));
  /** Place de la bete : posee, ou en route vers son nouveau perchoir. */
  function placeBete(d, e, ms) {
    const [x1, y1] = d.perchoirs[e.ou], [x0, y0] = d.perchoirs[e.de], long = Math.hypot(x1 - x0, y1 - y0), duree = long / (d.allure || LENT) * 1000, t = duree ? Math.min(1, (ms - e.part) / duree) : 1;
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, sens: x1 < x0 ? -1 : 1, leve: d.vole ? Math.sin(t * Math.PI) * 1.6 : 0, file: Boolean(e.part) && ms - e.part < duree + REPOS, court: t < 1 };
  }
  /** Position de l'aiguille, de 0 a 1 : elle va et vient. */
  function aiguille(d, ms) { return 0.5 - Math.cos(ms / d.tour * 2 * Math.PI) / 2; }
  /** Ce qu'on entend de la cloche la plus proche : { force : 0 a 1, cote : -1, 0 ou 1 }. */
  function ecouter(d, e, { lue, ici }) { const [o] = d.cloches.filter((c) => !e.trouvees.includes(c)).map((c) => objet(lue, c)).sort((a, b) => ecart(a, ici) - ecart(b, ici)); if (!o) return { force: 0, cote: 0 }; return { force: Math.max(0, 1 - ecart(o, ici) / d.ouie), cote: Math.abs(o.x - ici.x) < 1 ? 0 : Math.sign(o.x - ici.x) }; }

  // --- glisser -------------------------------------------------------------------------------
  /** Ou l'on s'arrete en partant de `de` vers `sens` : au premier obstacle, ou des que le sol accroche. */
  function glisser({ plan }, passe, de, [dx, dy]) { let c = de; for (let k = 0; k < LONGUEUR; k++) { const n = { x: c.x + dx, y: c.y + dy }; if ((plan[c.y] || '')[c.x] !== '*' && k) return c; if (!passe(c, n)) return c; c = n; } return c; }

  // --- solveurs : pour les tests, et pour montrer une epreuve finie --------------------------------
  /** Parcourt tous les etats a partir de `depart`. suites(etat) : les suivants. { etat, coups } du bon(etat) le plus proche ; null s'il n'y en a pas. */
  function explorer(depart, cleDe, suites, bon, max = 60000) { const vus = new Set([cleDe(depart)]); let file = [depart]; for (let coups = 0; file.length && vus.size < max; coups++) { const suite = []; for (const s of file) { if (bon(s)) return { etat: s, coups }; for (const n of suites(s)) { const k = cleDe(n); if (!vus.has(k)) { vus.add(k); suite.push(n); } } } file = suite; } return null; }
  const miroiter = (d, lue) => explorer({ tour: d.depart }, (e) => JSON.stringify(e.tour), (e) => Object.keys(d.depart).map((k) => ({ tour: { ...e.tour, [k]: e.tour[k] ? 0 : 1 } })), (e) => rayon(d, e, lue).arrive);
  function resoudre(d, lue) { const s = miroiter(d, lue); return s && s.etat.tour; }
  const actif = () => true;
  /** Cases ou l'on peut marcher depuis `c`, dans l'etat e. */
  function accessibles(d, e, lue, c, dans = actif) { const l = deplacer(d, e, lue), vues = new Map([[c.x + ',' + c.y, c]]), file = [c]; while (file.length) { const q = file.pop(); VOISINES.forEach(([dx, dy]) => { const n = { x: q.x + dx, y: q.y + dy }, k = n.x + ',' + n.y; if (!vues.has(k) && dans(n) && PLANS.passe(l, actif, q, n)) { vues.set(k, n); file.push(n); } }); } return vues; }
  /** La cour des caisses : le rectangle qui les entoure avec leurs places, elargi de `marge`. Le solveur ne cherche pas plus loin. */
  function cour(d, lue, marge) { const pts = [...d.cibles, ...lue.objets.filter((o) => o.jeu === 'caisse').map((o) => [o.x, o.y])], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs) - marge, x1 = Math.max(...xs) + marge, y0 = Math.min(...ys) - marge, y1 = Math.max(...ys) + marge; return ({ x, y }) => x >= x0 && x <= x1 && y >= y0 && y <= y1; }
  /** Sur la glace : toutes les cases ou l'on peut s'arreter en partant de `de`. { coups : glissades qu'il faut pour toucher le but, Infinity si l'on n'y arrive pas ; pieges : arrets d'ou l'on ne revient plus sur la terre }. */
  function glissades(d, lue, de) {
    const passe = (a, b) => PLANS.passe(lue, actif, a, b), glace = (c) => (lue.plan[c.y] || '')[c.x] === '*', cle = (c) => c.x + ',' + c.y, vus = new Map([[cle(de), de]]), rang = new Map([[cle(de), 0]]), file = [de], avant = new Map(); // marcher ne compte pas, glisser compte pour un
    while (file.length) { const c = file.shift(), r0 = rang.get(cle(c)); VOISINES.forEach(([dx, dy]) => { const n = { x: c.x + dx, y: c.y + dy }; if (!passe(c, n)) return; const r = glace(c) ? glisser(lue, passe, c, [dx, dy]) : glace(n) ? glisser(lue, passe, n, [dx, dy]) : n, k = cle(r); if (k === cle(c)) return; avant.set(k, [...(avant.get(k) || []), c]); const pas = r0 + (glace(c) || glace(n) ? 1 : 0); if (vus.has(k) && rang.get(k) <= pas) return; vus.set(k, r); rang.set(k, pas); if (pas === r0) file.unshift(r); else file.push(r); }); }
    const sauves = new Set([...vus.values()].filter((c) => !glace(c)).map(cle)), pile = [...sauves].map((k) => vus.get(k)); while (pile.length) { const c = pile.pop(); (avant.get(cle(c)) || []).forEach((p) => { if (!sauves.has(cle(p))) { sauves.add(cle(p)); pile.push(p); } }); }
    const o = objet(lue, d.but); return { coups: Math.min(...VOISINES.map(([dx, dy]) => rang.get(`${o.x + dx},${o.y + dy}`) ?? Infinity)), pieges: [...vus.keys()].filter((k) => !sauves.has(k)), arrets: [...vus.values()].filter(glace) };
  }
  /** Pas a faire depuis `de` pour chaque case. sauf : cle d'une chose pleine d'ou l'on part. */
  function distances(lue, de, sauf) { const libre = sauf ? { ...lue, objets: lue.objets.filter((o) => o.cle !== sauf) } : lue, vues = new Map([[de.x + ',' + de.y, 0]]), file = [de]; for (let i = 0; i < file.length; i++) VOISINES.forEach(([dx, dy]) => { const c = file[i], n = { x: c.x + dx, y: c.y + dy }, k = n.x + ',' + n.y; if (!vues.has(k) && PLANS.passe(libre, actif, c, n)) { vues.set(k, vues.get(c.x + ',' + c.y) + 1); file.push(n); } }); return vues; }
  const touche = (vues, o) => VOISINES.some(([dx, dy]) => vues.has(`${o.x + dx},${o.y + dy}`));
  /** Nombre de gestes qu'il faut au moins pour gagner en partant de la case `de` ; Infinity sans solution. Seulement pour les epreuves de reflexion. */
  function effort(d, lue, de) {
    const e0 = debut(d, lue), compter = (s) => (s ? s.coups : Infinity);
    if (d.genre === 'lampes') return compter(explorer(e0, (e) => [...e.on].sort().join(), (e) => Object.keys(d.liens).map((k) => toucher(d, e, k).e), (e) => memes(e.on, feuxVoulus(d))));
    if (d.genre === 'glace') { const g = glissades(d, lue, de); return g.pieges.length ? Infinity : g.coups; }
    if (d.genre === 'miroirs') return compter(miroiter(d, lue));
    if (d.genre === 'ponts') return compter(explorer({ e: e0, vues: accessibles(d, e0, lue, de) }, (s) => [...s.e.ouverts].sort().join() + '|' + [...s.vues.keys()].sort()[0], (s) => Object.keys(d.leviers).filter((k) => touche(s.vues, objet(lue, k))).map((k) => { const e = toucher(d, s.e, k, { lue }).e, o = objet(lue, k), pied = VOISINES.map(([dx, dy]) => s.vues.get(`${o.x + dx},${o.y + dy}`)).find(Boolean); return { e, vues: accessibles(d, e, lue, pied) }; }), (s) => touche(s.vues, objet(lue, d.but))));
    if (d.genre === 'caisses') {
      const dans = d.limite ? rectangle(d.limite, 2) : cour(d, lue, 2), garde = d.limite ? rectangle(d.limite) : cour(d, lue, 1), premier = [...accessibles(d, e0, lue, de).values()].find(dans); if (!premier) return Infinity;
      const poser = (e, c) => { const vues = accessibles(d, e, lue, c, dans); return { e, vues, coin: [...vues.keys()].sort()[0] }; };
      const pousses = (s) => { const { vues } = s, l = deplacer(d, s.e, lue), m = { lue: l, passe: (a, b) => PLANS.passe(l, actif, a, b) }; return Object.entries(s.e.en).flatMap(([k, [x, y]]) => VOISINES.filter(([dx, dy]) => vues.has(`${x - dx},${y - dy}`) && garde({ x: x + dx, y: y + dy })).map((v) => { const r = GENRES.caisses.pousser(d, s.e, k, v, m); return r && { ...poser(r.e, { x, y }), gagne: r.gagne }; }).filter(Boolean)); };
      return compter(explorer(poser(e0, premier), (s) => Object.values(s.e.en).map(String).sort().join('|') + s.coin, pousses, (s) => s.gagne));
    }
    return 0;
  }
  /** sommeil : longueur du plus court chemin de l'abri au but sans marcher sur une brindille, ou null. */
  function feutre(d, lue) { const l = { ...lue, objets: lue.objets.map((o) => (o.jeu === 'brindille' ? { ...o, plat: false } : o)) }, c = PLANS.cheminVers(l, actif, { x: d.abri[0], y: d.abri[1] }, objet(lue, d.but)); return c ? c.length : null; }
  /** course : nombre de cases du plus court trajet qui passe par toutes les bornes, dans l'ordre ; Infinity si une borne est hors d'atteinte. */
  function parcours(d, lue) { let n = 0, de = null; for (const cle of [d.depart, ...d.bornes]) { const o = objet(lue, cle); if (de) { const vues = distances(lue, de, cle === d.bornes[0] ? d.depart : null); if (!vues.has(o.x + ',' + o.y)) return Infinity; n += vues.get(o.x + ',' + o.y); } de = o; } return n; }
  /** sauvetage : { duree, ordre } du plus court trajet qui previent tout le monde et finit au refuge sans se faire prendre, a `allure` cases par seconde ; null si c'est impossible. */
  function sauver(d, lue, allure) {
    const depart = objet(lue, d.depart), e0 = { ...debut(d, lue), depuis: 0 }, tous = (1 << d.gens.length) - 1, but = abriDe(d), vus = new Set();
    const pres = (c, ms, s) => d.gens.reduce((n, g, i) => (ecart(g, c) <= VOIX ? n | (1 << i) : n), s.pris), noter = (s, pris) => d.gens.reduce((l, g, i) => ((pris & ~s.pris) >> i & 1 ? [...l, g.cle] : l), s.ordre);
    let file = VOISINES.map(([dx, dy]) => ({ x: depart.x + dx, y: depart.y + dy })).filter((c) => PLANS.libre(lue, actif, c.x, c.y)).map((c) => ({ c, pris: 0, ordre: [] }));
    for (let n = 0; file.length; n++) {
      const ms = n / allure * 1000, bord = rive(d, e0, ms), suite = [];
      for (const s of file) {
        const pris = pres(s.c, ms, s), ordre = noter(s, pris); if (s.c.y > bord + MOUILLE || d.gens.some((g, i) => !(pris >> i & 1) && g.y > bord + MOUILLE)) continue; if (pris === tous && ecart(but, s.c) <= VOIX) return { duree: ms, ordre };
        for (const [dx, dy] of VOISINES) { const c = { x: s.c.x + dx, y: s.c.y + dy }, k = `${c.x},${c.y},${pris}`; if (vus.has(k) || !PLANS.passe(lue, actif, s.c, c)) continue; vus.add(k); suite.push({ c, pris, ordre }); }
      }
      file = suite;
    }
    return null;
  }
  const soluble = (d, lue, de) => effort(d, lue, de) < Infinity;
  const PAS_MS = 200; // une case en marchant
  /** Epreuves ou l'on guette le bon moment (guet, souffles) : { duree, attente, route } du trajet le plus court depuis `de`, au temps ms0, sans jamais se faire prendre. null si c'est impossible. attente : temps passe sans bouger ; route : une case tous les PAS_MS. */
  function passage(d, lue, { de = { x: d.abri[0], y: d.abri[1] }, ms0 = 0, max = 60000 } = {}) {
    const cycle = (d.genre === 'guet' ? d.gardes.reduce((n, g) => Math.max(n, g.regards.length * g.tenue), 0) * 6 : d.periode) || 1, sures = new Map(), e = debut(d, lue);
    const sure = (c, ms) => { const k = `${c.x},${c.y},${ms}`; if (!sures.has(k)) sures.set(k, !tic(d, e, { lue, ms, dt: PAS_MS, ici: c }).renvoi); return sures.get(k); }, tient = (c, ms) => [0, PAS_MS / 2, PAS_MS - 1].every((q) => sure(c, ms + q));
    const o = objet(lue, d.but), pres = (c) => Math.abs(c.x - o.x) + Math.abs(c.y - o.y) === 1, vus = new Set(), lire = (s) => { const l = []; for (let q = s; q; q = q.avant) l.unshift(q.c); return l; }; let file = [{ c: de, pas: 0, avant: null }];
    for (let ms = ms0; ms < ms0 + max && file.length; ms += PAS_MS) {
      const arrive = file.find((s) => pres(s.c)); if (arrive) return { duree: ms - ms0, attente: ms - ms0 - arrive.pas * PAS_MS, route: lire(arrive) }; const suite = new Map(), t = ms + PAS_MS;
      for (const s of file) for (const [dx, dy] of [[0, 0], ...VOISINES]) {
        const n = { x: s.c.x + dx, y: s.c.y + dy }, k = `${n.x},${n.y}`, bouge = Boolean(dx || dy); if ((bouge && (!PLANS.passe(lue, actif, s.c, n) || !tient(n, ms))) || !tient(n, t) || vus.has(`${k},${t % cycle}`)) continue; // en chemin, on est a cheval sur les deux cases
        const pas = s.pas + (bouge ? 1 : 0), deja = suite.get(k); if (!deja || deja.pas > pas) suite.set(k, { c: n, pas, avant: s }); // a temps egal, celui qui bouge le moins
      }
      suite.forEach((s, k) => vus.add(`${k},${t % cycle}`)); file = [...suite.values()];
    }
    return null;
  }
  // --- entrees ----------------------------------------------------------------------------------
  function regles(d) { if (!Object.hasOwn(GENRES, d.genre)) throw new Error('Epreuve inconnue : ' + d.genre); return GENRES[d.genre]; }
  const debut = (d, lue) => regles(d).debut(d, lue), fini = (d, lue) => regles(d).fini(d, lue);
  const toucher = (d, e, cle, monde = {}) => regles(d).toucher(d, e, cle, { base: monde.lue, ...monde }), tic = (d, e, monde) => (regles(d).tic ? regles(d).tic(d, e, monde) : { e });
  /** Une poussee qui couperait l'equipage du levier de remise est refusee : personne ne reste enferme. */
  function pousser(d, e, cle, sens, monde) {
    const r = regles(d).pousser ? regles(d).pousser(d, e, cle, sens, monde) : null; if (!r || r.gagne || !d.remise) return r;
    const [x, y] = e.en[cle]; return touche(accessibles(d, r.e, monde.lue, { x, y }), objet(monde.lue, d.remise)) ? r : { e, rate: true, mot: 'Par là, on s\'enfermerait. Mieux vaut pousser d\'un autre côté.' };
  }
  const estTable = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v), estCase = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isInteger);
  /** Une valeur gardee a-t-elle la forme de celle du depart ? Une liste ne contient que des mots, une case que deux entiers. */
  function semblable(modele, v) {
    if (Array.isArray(modele)) return estCase(modele) ? estCase(v) : Array.isArray(v) && v.every((x) => typeof x === 'string');
    return estTable(modele) ? estTable(v) && memes(Object.keys(modele), Object.keys(v)) && Object.keys(modele).every((k) => semblable(modele[k], v[k])) : typeof v === typeof modele;
  }
  /** L'epreuve en cours d'une partie sauvegardee est-elle encore jouable ? undefined : aucune en cours. */
  const valide = (d, lue, e) => e === undefined || (estTable(e) && Object.entries(debut(d, lue)).every(([k, v]) => semblable(v, e[k])));
  const compte = (d, e, ms = 0) => regles(d).compte(d, e, ms), aspect = (d, e, o, lue) => regles(d).aspect(d, e, o, lue), jauge = (d, e, ms) => (regles(d).jauge ? regles(d).jauge(d, e, ms) : null);
  const image = (nom) => (d, e, monde) => (regles(d)[nom] ? regles(d)[nom](d, e, monde) : []);
  /** Le plan tel que l'epreuve l'a change : caisses poussees, travees ouvertes. Le meme plan si rien ne bouge. */
  function deplacer(d, e, lue) { const f = regles(d).bouge; return f ? { ...lue, objets: lue.objets.map((o) => { const n = f(d, e, o); return n ? { ...o, ...n } : o; }) } : lue; }
  /** Vrai si l'on peut garder ou l'on en est dans la partie : pas de chronometre en cours. */
  const durable = (d) => ['ordre', 'lampes', 'caisses', 'miroirs', 'ponts', 'fouilles', 'brume'].includes(d.genre);

  return { GENRES: Object.keys(GENRES), debut, fini, valide, toucher, tic, pousser, compte, aspect, jauge, marques: image('marques'), jets: image('jets'), acteurs: image('acteurs'), deplacer, durable, soluble, effort, passage, feutre, parcours, sauver, glissades, glisser, rayon, champ, regard, souffle, aiguille, ecouter };
})(typeof PLANS !== 'undefined' ? PLANS : require('./plans.js'));
if (typeof module !== 'undefined') module.exports = EPREUVES;
