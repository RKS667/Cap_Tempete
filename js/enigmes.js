// Les casse-tete des quetes secondaires : on reflechit, rien ne presse, rien ne se perd. Jamais dans l'histoire principale (demande du joueur, 31 decembre 2026). Regles pures ; js/arbitre.js les suit pendant la marche, js/iles/casse_tetes.js les decrit ile par ile.
// d : la description. e : ou l'on en est, garde dans la partie. lue : le plan de l'ile ; passe(a, b) : va-t-on d'une case a sa voisine ?
// Un geste ou un pas renvoie { e, gagne, rate, mot, renvoi, demande } : renvoi, la case ou l'on est ramene ; demande, une question { titre, texte, choix: [{ nom, action }] } avant d'agir.
// damier : { x, y, cases: ['..', '..'] }, un plateau dessine au sol, une lettre par case ; un espace n'en fait pas partie.
var ENIGMES = (function () {
  'use strict';

  const SENS = { e: [1, 0], o: [-1, 0], n: [0, -1], s: [0, 1] }, VOISINES = Object.values(SENS), LONGUEUR = 90;
  const cle = (x, y) => x + ',' + y, ecart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), basculer = (l, k) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]), memes = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const objet = (lue, k) => lue.objets.find((o) => o.cle === k), sur = (l, x, y) => l.some(([a, b]) => a === x && b === y), dans = ([x0, y0, l, h], { x, y }) => x >= x0 && x < x0 + l && y >= y0 && y < y0 + h;
  const abri = (d) => ({ x: d.abri[0], y: d.abri[1] }), nombre = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  /** La lettre du damier sous la case, ou null. */
  const lettre = ({ damier: { x, y, cases } }, c) => { const v = (cases[c.y - y] || '')[c.x - x]; return v && v !== ' ' ? v : null; };
  const surDamier = (d) => d.damier.cases.flatMap((ligne, b) => [...ligne].map((v, a) => ({ x: d.damier.x + a, y: d.damier.y + b, v })).filter((c) => c.v !== ' '));
  /** Prendre le but suffit ; il n'est plus la quand c'est fait. */
  const PRIS = { pris: true }, emporter = (d, e, o) => (o.cle === d.but && e.pris ? { ouvert: true } : {}), prendre = (d, e, k) => (k === d.but ? { e: PRIS, gagne: true } : { e });

  // --- lumiere, regards, glace ---------------------------------------------------------------
  /** { cases: [{ x, y, dx, dy }], arrive } : le trajet du rayon. Un miroir a 0 penche comme « / », a 1 comme « \ ». */
  function rayon(d, e, lue) {
    let [x, y, dx, dy] = d.source; const cases = [];
    for (let k = 0; k < LONGUEUR; k++) {
      const c = (lue.plan[y] || '')[x]; if (!c || '#^Tm%'.includes(c)) break; const o = lue.objets.find((q) => q.x === x && q.y === y); cases.push({ x, y, dx, dy });
      if (o && o.cle === d.but) return { cases, arrive: true };
      if (o && o.jeu === 'miroir') [dx, dy] = e.tour[o.cle] ? [dy, dx] : [-dy, -dx]; else if ((o && k && !o.plat && !['bande', 'cachette'].includes(o.genre)) || lue.pleins.has(cle(x, y))) break;
      x += dx; y += dy;
    }
    return { cases, arrive: false };
  }
  const reponses = new Map(); // d -> les miroirs tournes comme il faut, cherches une seule fois
  /** Les miroirs de la solution la plus courte. */
  function eclairer(d, lue) {
    if (reponses.has(d)) return reponses.get(d); const noms = Object.keys(d.depart); let mieux = null;
    for (let n = 0; n < 2 ** noms.length; n++) { const tour = Object.fromEntries(noms.map((k, i) => [k, d.depart[k] ^ (n >> i & 1)])), coups = n.toString(2).split('1').length; if ((!mieux || coups < mieux.coups) && rayon(d, { tour }, lue).arrive) mieux = { tour, coups }; }
    reponses.set(d, mieux ? mieux.tour : d.depart); return reponses.get(d);
  }
  /** Les cases que voit un garde tourne vers `sens`, dans la cour. Un mur, un arbre ou un gros objet cache ce qu'il y a derriere. */
  function champ(d, lue, g, sens) {
    const [dx, dy] = SENS[sens], vues = [], clair = (x, y) => { const c = (lue.plan[y] || '')[x]; return Boolean(c) && !'#^Tm%~'.includes(c) && !lue.pleins.has(cle(x, y)); };
    for (const cote of [0, 1, -1]) for (let n = 1; n <= d.portee; n++) { if (Math.abs(cote) > Math.floor(n / 2)) continue; const x = g.x + dx * n + dy * cote, y = g.y + dy * n + dx * cote; if (!clair(x, y) || (cote && !clair(g.x + dx * n, g.y + dy * n))) break; if (dans(d.cour, { x, y })) vues.push({ x, y }); }
    return vues;
  }
  const regard = (g, tour) => g.regards[tour % g.regards.length], vus = (d, lue, tour) => d.gardes.flatMap((g) => champ(d, lue, g, regard(g, tour)));
  const surGlace = (d, lue, c) => (lue.plan[c.y] || '')[c.x] === '*';
  /** Ou l'on s'arrete en partant de `de` vers `sens` : au premier obstacle, ou des que le sol accroche. */
  function glisser(d, lue, passe, de, [dx, dy]) { let c = de; for (let k = 0; k < LONGUEUR; k++) { const n = { x: c.x + dx, y: c.y + dy }; if (k && !surGlace(d, lue, c)) return c; if (!passe(c, n)) return c; c = n; } return c; }

  const CHALEUR = [[2.3, 'Rien, mais ça brûle : c\'est juste à côté !'], [4.2, 'Rien. Le sol est chaud, tu approches.'], [7, 'Rien. À peine tiède.'], [11, 'Rien. C\'est plutôt froid par ici.'], [Infinity, 'Rien. Glacial, même.']];
  const FLECHES = { '>': 'e', '<': 'o', '^': 'n', v: 's' };

  const GENRES = {
    // toucher des choses dans le bon ordre. suite : cles ; dits : ce que chacune repond
    ordre: {
      debut: () => ({ faits: [] }), fini: (d) => ({ faits: d.suite }), gestes: (d) => d.suite, compte: (d, e) => `${e.faits.length} sur ${d.suite.length}`, aspect: (d, e, o) => ({ allume: e.faits.includes(o.cle) }),
      toucher(d, e, k) { const juste = k === d.suite[e.faits.length], faits = juste ? [...e.faits, k] : k === d.suite[0] ? [k] : [], perdu = !juste && e.faits.length > 0, dit = (d.dits || {})[k]; return { e: { faits }, rate: !juste, gagne: faits.length === d.suite.length, mot: [dit, perdu ? d.rate : dit ? '' : juste ? '' : d.rate].filter(Boolean).join(' ') }; },
    },
    // tout allumer ; chaque lampe entraine ses voisines. liens : { lampe: [celles qui changent] }, depart : allumees au debut
    lampes: {
      debut: (d) => ({ on: d.depart }), fini: (d) => ({ on: Object.keys(d.liens) }), gestes: (d) => Object.keys(d.liens), compte: (d, e) => `${e.on.length} sur ${Object.keys(d.liens).length}`, aspect: (d, e, o) => ({ allume: e.on.includes(o.cle) }),
      toucher(d, e, k) { const on = d.liens[k].reduce(basculer, e.on); return { e: { on }, gagne: memes(on, Object.keys(d.liens)) }; },
    },
    // pousser des caisses sur des marques. cibles : [[x, y], ...] ; limite : [x, y, l, h], la cour d'ou elles ne sortent pas ; remise : ce qui remet tout en place
    caisses: {
      debut: (d, lue) => ({ en: Object.fromEntries(lue.objets.filter((o) => o.jeu === 'caisse').map((o) => [o.cle, [o.x, o.y]])) }), fini: (d, lue) => ({ en: Object.fromEntries(lue.objets.filter((o) => o.jeu === 'caisse').map((o, i) => [o.cle, d.cibles[i]])) }),
      gestes: (d, lue) => [d.remise, ...lue.objets.filter((o) => o.jeu === 'caisse').map((o) => o.cle)], compte: (d, e) => `${d.cibles.filter(([x, y]) => sur(Object.values(e.en), x, y)).length} sur ${d.cibles.length}`,
      bouge: (d, e, o) => (e.en[o.cle] ? { x: e.en[o.cle][0], y: e.en[o.cle][1] } : null), sols: (d, e) => d.cibles.map(([x, y]) => ({ x, y, ton: sur(Object.values(e.en), x, y) ? 'or' : 'cible' })),
      toucher(d, e, k, m) { if (k === d.remise) return { e: GENRES.caisses.debut(d, m.base), remise: true }; const [x, y] = e.en[k], i = m.ici, sens = [x - i.x, y - i.y]; return Math.abs(sens[0]) + Math.abs(sens[1]) === 1 ? GENRES.caisses.pousser(d, e, k, sens, m) : { e }; },
      pousser(d, e, k, [dx, dy], { passe }) { const [x, y] = e.en[k], n = { x: x + dx, y: y + dy }; if (!passe({ x, y }, n) || !dans(d.limite, n)) return { e, rate: true }; const en = { ...e.en, [k]: [n.x, n.y] }; return { e: { en }, gagne: d.cibles.every(([a, b]) => sur(Object.values(en), a, b)) }; },
    },
    // traverser un sol ou l'on glisse, jusqu'a `but`
    glace: { debut: () => ({}), fini: () => PRIS, gestes: (d) => [d.but], aspect: emporter, toucher: prendre, elan: (d, e, { lue, passe, ici, vers }) => { if (!vers || !surGlace(d, lue, ici)) return null; const c = glisser(d, lue, passe, ici, vers); return c.x === ici.x && c.y === ici.y ? null : [c]; } },
    // tourner des miroirs pour mener la lumiere jusqu'a `but`. source : [x, y, dx, dy]
    miroirs: {
      debut: (d) => ({ tour: d.depart }), fini: (d, lue) => ({ tour: eclairer(d, lue) }), gestes: (d) => Object.keys(d.depart), aspect: (d, e, o, lue) => (o.jeu === 'miroir' ? { angle: e.tour[o.cle] ? 1 : 0 } : o.cle === d.but ? { allume: rayon(d, e, lue).arrive } : {}),
      toucher(d, e, k, { base }) { const suite = { tour: { ...e.tour, [k]: e.tour[k] ? 0 : 1 } }; return { e: suite, gagne: rayon(d, suite, base).arrive }; },
      sols: (d, e, lue) => rayon(d, e, lue).cases.map(({ x, y }, i, l) => ({ x, y, ton: 'rayon', liens: [l[i - 1], l[i + 1]].filter(Boolean).map((q) => [q.x - x, q.y - y]) })),
    },
    // des leviers ouvrent et ferment des travees de pont, jusqu'a `but`. leviers : { levier: [groupes de travees] }
    ponts: {
      debut: (d) => ({ ouverts: d.ouverts, tires: [] }), fini: (d, lue) => ({ ouverts: [...new Set(lue.objets.filter((o) => o.jeu === 'travee').map((o) => o.groupe))], tires: [] }), gestes: (d) => [...Object.keys(d.leviers), d.but],
      aspect: (d, e, o) => (o.jeu === 'travee' ? { allume: e.ouverts.includes(o.groupe), ouvert: e.ouverts.includes(o.groupe) } : { allume: e.tires.includes(o.cle) }), bouge: (d, e, o) => (o.jeu === 'travee' && e.ouverts.includes(o.groupe) ? { plat: true, pont: true } : null),
      toucher: (d, e, k) => (d.leviers[k] ? { e: { ouverts: d.leviers[k].reduce(basculer, e.ouverts), tires: basculer(e.tires, k) } } : { e, gagne: true }),
    },
    // trouver ce qui est enterre. tas : cles ; vrai : le bon ; dit : 'chaleur' (chaud ou froid), 'pas' (a combien de pas) ou rien
    fouilles: {
      debut: () => ({ creuses: [] }), fini: (d) => ({ creuses: [d.vrai] }), gestes: (d) => d.tas, compte: (d, e) => (e.creuses.length ? nombre(e.creuses.length, d.coup || 'trou') : ''), aspect: (d, e, o) => ({ ouvert: e.creuses.includes(o.cle) }),
      toucher(d, e, k, { base }) { if (k === d.vrai) return { e: { creuses: [...e.creuses, k] }, gagne: true }; const a = objet(base, k), b = objet(base, d.vrai), pas = Math.abs(a.x - b.x) + Math.abs(a.y - b.y); return { e: { creuses: [...new Set([...e.creuses, k])] }, mot: d.dit === 'chaleur' ? CHALEUR.find(([n]) => ecart(a, b) <= n)[1] : d.dit === 'pas' ? d.faux.replace('{n}', pas) : d.faux }; },
    },
    // lire ce qui est ecrit, puis choisir. options : { cle: ce qu'on y lit } ; vrais : les bonnes ; geste : ce qu'on fait ; faux : ce qui arrive si l'on se trompe, et tout est a refaire
    choix: {
      debut: () => ({ pris: [] }), fini: (d) => ({ pris: d.vrais }), gestes: (d) => Object.keys(d.options), compte: (d, e) => (d.vrais.length > 1 ? `${e.pris.length} sur ${d.vrais.length}` : ''), aspect: (d, e, o) => ({ allume: e.pris.includes(o.cle), ouvert: Boolean(d.ouvrir) && e.pris.includes(o.cle) }),
      toucher: (d, e, k) => (e.pris.includes(k) ? { e, mot: d.deja } : { e, demande: { titre: (d.titres || {})[k] || '', texte: d.options[k], choix: [{ nom: d.geste, action: 'oui' }] } }),
      repondre(d, e, k) { if (!d.vrais.includes(k)) return { e: { pris: [] }, rate: true, mot: d.faux }; const pris = [...e.pris, k]; return { e: { pris }, gagne: pris.length === d.vrais.length, mot: d.juste }; },
    },
    // passer sans etre vu : les gardes ne tournent la tete que quand on fait un pas. gardes : [{ id, x, y, regards: 'eno' }] ; cour : [x, y, l, h] ; portee, en cases
    regards: {
      debut: () => ({ tour: 0 }), fini: () => ({ tour: 0, ...PRIS }), gestes: (d) => [d.but], aspect: emporter, toucher: prendre,
      pas(d, e, { lue, ici }) { if (!dans(d.cour, ici)) return { e }; const tour = e.tour + 1; return vus(d, lue, tour).some((c) => c.x === ici.x && c.y === ici.y) ? { e: { tour: 0 }, rate: true, renvoi: abri(d), mot: d.mot } : { e: { tour } }; },
      sols: (d, e, lue) => { const la = vus(d, lue, e.tour), apres = vus(d, lue, e.tour + 1); return [...apres.map((c) => ({ ...c, ton: 'regard' })), ...la.filter((c) => !sur(apres.map((q) => [q.x, q.y]), c.x, c.y)).map((c) => ({ ...c, ton: 'passe' }))]; },
      acteurs: (d, e) => d.gardes.map((g, i) => { const s = regard(g, e.tour); return { cle: 'garde' + i, id: g.id, x: g.x, y: g.y, sens: s === 'o' ? -1 : s === 'e' ? 1 : i % 2 ? -1 : 1 }; }),
    },
    // des dalles de couleur a prendre toujours dans le meme ordre, jusqu'a `but`. suite : les lettres, qui reviennent en boucle ; tons : { lettre: ton de la marque }
    couleurs: {
      debut: () => ({ rang: 0 }), fini: () => ({ rang: 0, ...PRIS }), gestes: (d) => [d.but], aspect: emporter, toucher: (d, e, k) => (e.rang ? prendre(d, e, k) : { e, rate: true, mot: d.loin }),
      pas(d, e, { ici }) { const v = lettre(d, ici); if (!v || v === '.') return { e: v ? e : { rang: 0 } }; return v === d.suite[e.rang % d.suite.length] ? { e: { rang: e.rang + 1 } } : { e: { rang: 0 }, rate: true, renvoi: abri(d), mot: d.mot }; },
      sols: (d) => surDamier(d).filter((c) => c.v !== '.').map(({ x, y, v }) => ({ x, y, ton: d.tons[v] })),
    },
    // des fleches qui emportent jusqu'a la prochaine, ou jusqu'a une dalle ronde. damier : > < ^ v, 'o' ou l'on s'arrete, 'x' le but, '.' ou l'on ne fait que passer
    fleches: {
      debut: () => ({}), fini: () => PRIS, gestes: () => [],
      pas: (d, e, { ici }) => (lettre(d, ici) === 'x' ? { e: PRIS, gagne: true } : { e }),
      elan(d, e, { passe, ici }) {
        let v = FLECHES[lettre(d, ici)], c = ici; if (!v) return null; const points = [];
        for (let k = 0; k < LONGUEUR; k++) { const n = { x: c.x + SENS[v][0], y: c.y + SENS[v][1] }; if (!passe(c, n)) break; c = n; const l = lettre(d, c); if (!l || l === 'o' || l === 'x') break; if (FLECHES[l] && FLECHES[l] !== v) { points.push(c); v = FLECHES[l]; } }
        return c.x === ici.x && c.y === ici.y ? null : [...points, c];
      },
      sols: (d) => surDamier(d).filter((c) => c.v !== '.' && c.v !== 'x').map(({ x, y, v }) => ({ x, y, ton: v === 'o' ? 'halte' : 'fleche_' + FLECHES[v] })), acteurs: (d, e) => { const c = surDamier(d).find((q) => q.v === 'x'); return e.pris ? [] : [{ cle: 'bete', id: d.bete, x: c.x, y: c.y, sens: 1 }]; },
    },
    // passer une fois, et une seule, sur chaque dalle
    trace: {
      debut: () => ({ vus: [] }), fini: (d) => ({ vus: surDamier(d).map((c) => cle(c.x, c.y)) }), gestes: () => [], compte: (d, e) => `${e.vus.length} sur ${surDamier(d).length}`,
      pas(d, e, { ici }) { const k = cle(ici.x, ici.y), v = lettre(d, ici); if (!v) return e.vus.length ? { e: { vus: [] }, rate: e.vus.length > 1, mot: e.vus.length > 1 ? d.sorti : '' } : { e }; if (e.vus.includes(k)) return { e: { vus: [k] }, rate: true, mot: d.mot }; const l = [...e.vus, k]; return { e: { vus: l }, gagne: l.length === surDamier(d).length }; },
      sols: (d, e) => surDamier(d).map(({ x, y }) => ({ x, y, ton: e.vus.includes(cle(x, y)) ? 'fait' : 'dalle' })),
    },
    // une bete qui file tout droit, a l'oppose de qui l'approche, jusqu'au premier obstacle. pre : [x, y, l, h] ; enclos : [x, y] ; depart : [x, y]
    berger: {
      debut: (d) => ({ ou: d.depart }), fini: (d) => ({ ou: d.enclos }), gestes: () => [], occupe: (d, e, c) => c.x === e.ou[0] && c.y === e.ou[1],
      pas(d, e, { passe, ici }) {
        const sens = [e.ou[0] - ici.x, e.ou[1] - ici.y]; if (Math.abs(sens[0]) + Math.abs(sens[1]) !== 1) return { e }; let c = { x: e.ou[0], y: e.ou[1] };
        for (let k = 0; k < LONGUEUR; k++) { const n = { x: c.x + sens[0], y: c.y + sens[1] }; if (!dans(d.pre, n) || !passe(c, n)) break; c = n; if (c.x === d.enclos[0] && c.y === d.enclos[1]) break; }
        return { e: { ou: [c.x, c.y] }, gagne: c.x === d.enclos[0] && c.y === d.enclos[1] };
      },
      sols: (d) => [{ x: d.enclos[0], y: d.enclos[1], ton: 'or' }, ...Array.from({ length: d.pre[2] * d.pre[3] }, (_, i) => ({ x: d.pre[0] + i % d.pre[2], y: d.pre[1] + Math.floor(i / d.pre[2]) })).filter(({ x, y }) => !sur([d.enclos], x, y) && !(d.pleins || []).includes(cle(x, y))).map((c) => ({ ...c, ton: 'pre' }))],
      acteurs: (d, e) => [{ cle: 'bete', id: d.bete, x: e.ou[0], y: e.ou[1], sens: 1, file: true }],
    },
    // atteindre un total exact. cibles : { cle: points } ; coup : le mot pour un essai, « flèche » sinon
    somme: {
      debut: () => ({ total: 0, tirs: 0 }), fini: (d) => ({ total: d.total, tirs: 0 }), gestes: (d) => Object.keys(d.cibles), compte: (d, e) => `${e.total} sur ${d.total}, ${nombre(e.tirs, d.coup || 'flèche')}`, noms: (d) => Object.fromEntries(Object.entries(d.cibles).map(([k, n]) => [k, String(n)])),
      toucher(d, e, k) { const total = e.total + d.cibles[k]; return total > d.total ? { e: { total: 0, tirs: 0 }, rate: true, mot: d.trop.replace('{n}', total) } : { e: { total, tirs: e.tirs + 1 }, gagne: total === d.total }; },
    },
    // mesurer juste avec deux seaux. seaux : { cle: contenance }, la plus petite d'abord ; voulu : la quantite ; but : ou la verser
    cruches: {
      debut: (d) => ({ eau: Object.fromEntries(Object.keys(d.seaux).map((k) => [k, 0])) }), fini: (d) => ({ eau: Object.fromEntries(Object.keys(d.seaux).map((k) => [k, 0])), ...PRIS }), gestes: (d) => [...Object.keys(d.seaux), d.but], aspect: emporter, compte: (d, e) => Object.keys(d.seaux).map((k) => `${e.eau[k]} / ${d.seaux[k]}`).join(', '),
      noms: (d, e) => Object.fromEntries(Object.keys(d.seaux).map((k) => [k, `${e.eau[k]} / ${d.seaux[k]}`])),
      toucher(d, e, k) {
        if (k !== d.but) { const autre = Object.keys(d.seaux).find((x) => x !== k), n = e.eau[k]; return { e, demande: { titre: d.titres[k], texte: n ? `Il y a ${nombre(n, 'louche')} d'eau dedans, sur ${d.seaux[k]}.` : `Il est vide. Il contient ${d.seaux[k]} louches, pas une de plus.`, choix: [...(n < d.seaux[k] ? [{ nom: 'Remplir au bord', action: 'remplir' }] : []), ...(n ? [{ nom: 'Vider', action: 'vider' }] : []), ...(n && e.eau[autre] < d.seaux[autre] ? [{ nom: 'Verser dans l\'autre', action: 'verser' }] : [])] } }; }
        return Object.values(e.eau).includes(d.voulu) ? { e: { ...e, ...PRIS }, gagne: true } : { e, rate: true, mot: d.faux };
      },
      repondre(d, e, k, action) { const autre = Object.keys(d.seaux).find((x) => x !== k), n = action === 'verser' ? Math.min(e.eau[k], d.seaux[autre] - e.eau[autre]) : 0; return { e: { eau: action === 'remplir' ? { ...e.eau, [k]: d.seaux[k] } : action === 'vider' ? { ...e.eau, [k]: 0 } : { ...e.eau, [k]: e.eau[k] - n, [autre]: e.eau[autre] + n } } }; },
    },
  };

  // --- entrees ---------------------------------------------------------------------------------
  function regles(d) { if (!Object.hasOwn(GENRES, d.genre)) throw new Error('Enigme inconnue : ' + d.genre); return GENRES[d.genre]; }
  const facultatif = (nom, rien) => (d, ...reste) => (regles(d)[nom] ? regles(d)[nom](d, ...reste) : rien);
  const debut = (d, lue) => regles(d).debut(d, lue), fini = (d, lue) => regles(d).fini(d, lue);
  /** Peut-on agir dessus ? */
  const geste = (d, o, lue) => regles(d).gestes(d, lue).includes(o.cle);
  /** Le plan tel que l'enigme l'a change : caisses poussees, travees baissees. Le meme plan si rien ne bouge. */
  function deplacer(d, e, lue) { const f = regles(d).bouge; return f ? { ...lue, objets: lue.objets.map((o) => { const n = f(d, e, o); return n ? { ...o, ...n } : o; }) } : lue; }
  /** Tout ce qui en fait partie, en cases : ses objets, son plateau, ses gardes. La plaque se montre quand on en approche. */
  const lieux = (d, lue) => [...regles(d).gestes(d, lue).map((k) => objet(lue, k)).filter(Boolean), ...(d.damier ? surDamier(d) : []), ...(d.gardes || []), ...(d.pre ? [0, 1].flatMap((a) => [0, 1].map((b) => ({ x: d.pre[0] + a * (d.pre[2] - 1), y: d.pre[1] + b * (d.pre[3] - 1) }))) : []), ...(d.enclos ? [{ x: d.enclos[0], y: d.enclos[1] }] : [])];
  /** Ou mener l'equipage quand rien ne se touche : la bete, ou le bord du damier. Rien : la fleche suit la quete. */
  const viser = (d, e) => { const b = d.bete && facultatif('acteurs', [])(d, e)[0]; return b ? { x: b.x, y: b.y } : d.genre === 'trace' ? (({ x, y }) => ({ x, y }))(surDamier(d)[0]) : null; };
  /** Les cases ou elle change la marche : on y glisse, on y est renvoye, une caisse ou un vide peut y barrer la route. Rien de l'histoire ne passe par la. */
  function emprise(d, lue) {
    const rect = ([x, y, l, h]) => Array.from({ length: l * h }, (_, i) => cle(x + i % l, y + Math.floor(i / l))), glace = () => lue.plan.flatMap((ligne, y) => [...ligne].flatMap((c, x) => (c === '*' ? [cle(x, y)] : [])));
    return new Set([...(d.cour ? rect(d.cour) : []), ...(d.limite ? rect(d.limite) : []), ...(['couleurs', 'fleches'].includes(d.genre) ? surDamier(d).map((c) => cle(c.x, c.y)) : []), ...(d.genre === 'glace' ? glace() : []), ...(d.pre ? rect(d.pre) : []), ...(d.genre === 'ponts' ? lue.objets.filter((o) => o.jeu === 'travee').map((o) => cle(o.x, o.y)) : [])]);
  }
  const estTable = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v), estCase = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isInteger);
  /** Une valeur gardee a-t-elle la forme de celle du depart ? */
  function semblable(modele, v) { if (Array.isArray(modele)) return estCase(modele) ? estCase(v) : Array.isArray(v) && v.every((x) => typeof x === 'string'); return estTable(modele) ? estTable(v) && memes(Object.keys(modele), Object.keys(v)) && Object.keys(modele).every((k) => semblable(modele[k], v[k])) : typeof v === typeof modele && (typeof v !== 'number' || (Number.isInteger(v) && v >= 0)); }
  /** Ce qu'une partie a garde peut-il se reprendre ? */
  const valide = (d, lue, e) => estTable(e) && semblable(debut(d, lue), e);

  return {
    GENRES: Object.keys(GENRES), FLECHES, SENS, VOISINES, debut, fini, geste, valide, deplacer, lieux, viser, emprise, lettre, surDamier, rayon, champ, glisser,
    toucher: (d, e, k, monde = {}) => regles(d).toucher(d, e, k, monde), repondre: (d, e, k, action) => regles(d).repondre(d, e, k, action), pousser: (d, e, k, sens, monde) => regles(d).pousser(d, e, k, sens, monde),
    pas: (d, e, monde) => (regles(d).pas ? regles(d).pas(d, e, monde) : { e }), elan: facultatif('elan', null), occupe: facultatif('occupe', false), compte: facultatif('compte', ''), aspect: facultatif('aspect', {}), sols: facultatif('sols', []), acteurs: facultatif('acteurs', []), noms: facultatif('noms', {}),
  };
})();
if (typeof module !== 'undefined') module.exports = ENIGMES;
