// Les renforts : tous ceux qui sont venus grossir la taverne. Leurs fiches sont dans js/gens/*.js ; ici, on les traduit pour le reste du jeu.
// n nom, r rarete (1 recrue, 2 veteran, 3 elite, 4 legende, 5 souverain), role et y (style force), k couleur, f force, w faiblesse,
// a attaque simple [nom, nature], t techniques [nom, nature, patron], s talent signature [nom, effet], camp / alias / fruit / haki / prime : sa fiche,
// p presentation, v ce qu'il dit, m poste a bord [salle, raison], d dons de terrain. Aucune donnee du reste du jeu n'est lue ici.
var GENS = (function (paquets, arbres, LIENS, LEGENDES, SOMMETS) {
  'use strict';

  const ARBRES = Object.assign({}, ...arbres), FICHES = Object.assign({}, ...paquets), IDS = Object.keys(FICHES), map = (f) => Object.fromEntries(IDS.map((id) => [id, f(FICHES[id], id)]));
  const RARETES = ['recrue', 'veteran', 'elite', 'legende', 'souverain'], RANG = [1, 2, 2, 3, 3];

  // --- chiffres de combat : une base par rarete, corrigee par le role -------------------------------
  const BASE = [[104, 26.5, 13, 11], [136, 33, 15.5, 13], [148, 35.5, 17, 14], [186, 42.5, 20.5, 13], [212, 46, 23.5, 12]]; // pv, atk, def, vit
  // [style, pv, atk, def, vit en plus, mouvement, portee]
  const ROLES = {
    brute: ['poigne', 1, 1.05, 0.98, 0, 3, 1], colosse: ['poigne', 1.2, 1.02, 1.12, -4, 2, 1], vif: ['poigne', 0.94, 1, 0.94, 3, 4, 1],
    lame: ['lame', 1, 1.05, 1, 0, 3, 1], fine: ['lame', 0.9, 1.07, 0.9, 3, 4, 1], garde: ['lame', 1.1, 1, 1.1, -2, 3, 1],
    tireur: ['ruse', 0.8, 1, 0.84, 1, 3, 3], ruse: ['ruse', 0.92, 1, 0.93, 2, 3, 2], malin: ['ruse', 0.98, 1.02, 0.96, 2, 4, 1], soin: ['ruse', 0.96, 0.9, 0.95, 1, 3, 2], ange: ['ruse', 1, 0.66, 1.42, 1, 3, 2], // ange : un soigneur qui encaisse et ne frappe presque pas
  };
  const NUANCE = 0.04; // deux persos du meme role ne sont jamais tout a fait pareils : l'un tient mieux, l'autre frappe plus fort
  const grain = (id) => [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

  /** solide, dans une fiche : multiplie ses PV seulement, sans toucher a son attaque ni a sa defense. blinde : la meme chose pour sa defense. */
  function brut(x, id) {
    const [style, pv, atk, def, vit, mouvement, portee] = ROLES[x.role], [bpv, batk, bdef, bvit] = BASE[x.r - 1], n = (grain(id) % 9 - 4) / 4 * NUANCE;
    return [x.n, RANG[x.r - 1], x.y || style, Math.round(bpv * pv * (1 + n) * (x.solide || 1)), Math.round(batk * atk * (1 - n)), Math.round(bdef * def * (1 + n / 2) * (x.blinde || 1)), Math.round(bvit + vit), mouvement, portee, x.f, x.w, x.k];
  }

  // --- attaques : des patrons a l'equilibre deja eprouve --------------------------------------------
  const FAIT = { brule: 'fait brûler', saigne: 'fait saigner', ralenti: 'ralentit', affaibli: 'affaiblit', brise: 'brise la défense', sonne: 'peut sonner' }, DONNE = { elan: 'galvanise', bouclier: 'protège', esquive: 'rend insaisissables', regen: 'fait récupérer', rapide: 'accélère' };
  const et = (e) => (e ? ` et ${FAIT[e]}` : ''), avec = (e) => (e ? { etat: e } : {});
  const PATRONS = {
    frappe: (e) => ['cible', 1, e ? (e === 'saigne' || e === 'brise' ? 1.4 : 1.35) : 1.45, 2, e ? { etat: e } : { pousse: 1 }, e ? `Frappe au contact${et(e)}.` : 'Frappe et repousse d\'une case.'],
    assomme: () => ['cible', 1, 1.35, 3, { etat: 'sonne' }, 'Un coup à la tête. Peut sonner : la cible perd son tour.'],
    gros: (e) => ['cible', 1, 1.75, 3, e ? { etat: e } : { pousse: 1 }, `Un coup appuyé, au contact${e ? et(e) : ', qui repousse d\'une case'}.`],
    marteau: () => ['cible', 1, 2.15, 5, { pousse: 2 }, 'Un seul coup, énorme. Repousse de 2 cases.'],
    tir: (e) => (e ? ['cible', 4, 1.25, 2, { etat: e }, `Touche à 4 cases${et(e)}.`] : ['cible', 5, 1.35, 2, {}, 'Un tir à très longue portée.']),
    harpon: (e) => ['cible', 4, 1.2, 3, { attire: 2, ...avec(e) }, `Touche à 4 cases et ramène la cible de 2 cases${et(e)}.`],
    sniper: () => ['cible', 6, 1.8, 5, { etat: 'brise' }, 'Un seul tir, à 6 cases, qui brise la défense.'],
    sommeil: () => ['cible', 3, 0.95, 3, { etat: 'sonne' }, 'À 3 cases. Peut sonner : la cible perd son tour.'],
    ligne: (e) => ['ligne', 3, e ? 1.2 : 1.3, 3, avec(e), `Traverse 3 cases en ligne droite${et(e)}.`],
    rayon: (e) => (e ? ['ligne', 4, 1.45, 5, { etat: e }, `Balaie 4 cases en ligne${et(e)}.`] : ['ligne', 5, 1.65, 5, {}, 'Traverse tout sur 5 cases en ligne.']),
    balaye: () => ['ligne', 4, 1, 3, { pousse: 2 }, 'Repousse de 2 cases tout ce qui est en ligne.'],
    tour: (e) => ['tour', 1, e ? 1.05 : 1.15, 3, avec(e), `Touche tous les ennemis autour de soi${et(e)}.`],
    seisme: (e) => ['tour', 1, 1.55, 5, { etat: e || 'sonne' }, `Tout tremble autour de lui. ${e ? `Le coup ${FAIT[e]}` : 'Peut sonner'}.`],
    aura: (e) => ['tour', 2, 0.85, 4, { etat: e }, `Écrase les ennemis à 2 cases${et(e)}.`],
    // Sans degats, sur les deux camps : les siens et lui y gagnent de l'attaque, les autres en perdent. Voir pactiser, regles.js.
    pacte: (e) => ['tour', 4, 0, 3, { etat: e, pacte: 0.05, mixte: true, rond: true }, `Sans dégâts, dans un cercle de 4 cases. Les alliés et lui : +5 % d'attaque. Les ennemis : −5 %, et ils sont affaiblis. Dure tout le combat et s'ajoute, jusqu'à 15 %.`],
    aspire: (e) => ['tour', 2, 1.15, 4, { attire: 2, etat: e }, `Attire jusqu'à lui les ennemis à 2 cases${et(e)}.`],
    zone: (e) => (e === 'sonne' ? ['zone', 3, 0.95, 4, { etat: e }, 'Touche une croix de 5 cases et peut sonner.'] : ['zone', e ? 3 : 4, 1.05, 3, avec(e), `Touche une croix de 5 cases${et(e)}.`]),
    deluge: (e) => ['zone', 4, 1.35, 5, avec(e), `S'abat sur une croix de 5 cases${et(e)}.`],
    charge: () => ['charge', 4, 1.3, 2, { pousse: 1 }, 'Fonce en ligne droite et bouscule la cible.'],
    ruee: (e) => (e ? ['charge', 4, 1.6, 5, { etat: e }, `Traverse le terrain jusqu'à la cible${et(e)}.`] : ['charge', 4, 1.8, 5, { pousse: 1 }, 'Traverse le terrain et emporte la cible.']),
    bond: () => ['charge', 5, 1.15, 2, { soi: 'rapide' }, 'Bondit jusqu\'à la cible et devient rapide.'],
    permute: () => ['permute', 4, 0.9, 2, {}, 'Échange de place. Blesse si c\'est un ennemi.'],
  };
  // Les soins qui touchent plusieurs allies. etendue « croix » : une case visee et ses voisines ; « autour » : tous ceux qui sont pres de lui. Un etat en plus se paie : le soin rend un peu moins.
  const SOINS = { ronde: ['croix', 3, 0.26, 4], vague: ['autour', 2, 0.24, 4], miracle: ['croix', 4, 0.42, 5], grandevague: ['autour', 2, 0.38, 5], tisane: ['autour', 2, 0.24, 5, 'endurci'] }, PART_ETAT = 0.05; // tisane : son etat est deja dans son prix, et elle ne retire pas les malus
  function soinDeZone(nom, nature, patron, etat) {
    const [etendue, portee, plein, cout, compris] = SOINS[patron], purge = etat === 'purge' || (cout === 5 && !compris), pose = compris || (etat && etat !== 'purge' ? etat : null), soin = pose && !compris ? Math.round((plein - PART_ETAT) * 100) / 100 : plein;
    const virgule = etendue === 'autour' ? ',' : '', qui = etendue === 'croix' ? 'aux alliés sur une croix de 5 cases' : `aux alliés à ${portee} cases, lui compris`, suite = pose === 'endurci' ? ', et augmente leur défense de 12 % pendant 2 manches' : pose === 'regen' ? ', qui récupèrent encore à chaque tour' : pose ? `${virgule} et les rend ${{ elan: 'Galvanisés', bouclier: 'Protégés', esquive: 'Insaisissables' }[pose]}` : purge ? `${virgule} et retire les malus` : '';
    return { nom, nature, forme: 'soin', etendue, portee, soin, cout, ...(purge ? { purge: true } : {}), ...(pose ? { etat: pose } : {}), texte: `Rend ${Math.round(soin * 100)} % des PV ${qui}${suite}.` };
  }
  /** Une technique complete, depuis [nom, nature, 'patron:etat']. */
  function technique([nom, nature, code]) {
    const [patron, etat] = code.split(':');
    if (patron === 'soin') return { nom, nature, forme: 'soin', portee: 3, soin: 0.32, cout: 3, etat: 'regen', texte: 'Rend 32 % des PV, puis fait récupérer à chaque tour.' };
    if (patron === 'grandsoin') return { nom, nature, forme: 'soin', portee: 3, soin: 0.5, cout: 4, purge: true, texte: 'Rend 50 % des PV et retire les malus.' };
    if (SOINS[patron]) return soinDeZone(nom, nature, patron, etat);
    if (patron === 'cri') { const portee = etat === 'bouclier' ? 1 : 2; return { nom, nature, forme: 'cri', portee, etat, cout: 3, texte: `${DONNE[etat][0].toUpperCase()}${DONNE[etat].slice(1)} les alliés ${portee === 1 ? 'voisins' : 'à 2 cases'}.` }; }
    if (!PATRONS[patron]) throw new Error(`Patron inconnu : ${code}`);
    const [forme, portee, puissance, cout, plus, texte] = PATRONS[patron](etat); return { nom, nature, forme, portee, puissance, cout, ...plus, texte };
  }
  const SIMPLES = { choc: 'Un coup franc, à bout portant.', lame: 'Une taille nette.', feu: 'Ça brûle un peu.', foudre: 'Une décharge brève.', tir: 'Un tir, de loin.', souffle: 'Un souffle bref.' };
  // Une attaque simple qui soigne : [nom, nature, 'soin'], ou 'soin10x3' pour 10 % des PV a 3 cases. Gratuite, elle rapporte un elan comme les autres. mixte : elle blesse aussi les ennemis de la zone, sinon un soigneur seul ne pourrait jamais gagner.
  const soinSimple = (part, portee) => ({ forme: 'soin', etendue: 'autour', portee, soin: part / 100, mixte: true, puissance: 0.35, geste: 'soin_simple', texte: `Rend ${part} % des PV aux alliés à ${portee} cases, lui compris, et frappe les ennemis au même endroit, au tiers de sa force.` });
  /** Une attaque simple qui monte : 'monte5x30', chaque utilisation donne 5 % de degats de plus a tout ce qu'il fait, jusqu'a 30 %, pour le combat. 'monte5x30:130' : et elle vaut 130 % d'une attaque simple. Voir montee, regles.js. */
  function simple([, nature, code]) {
    if (code === 'soin') return soinSimple(15, 2); if (!code) return { texte: SIMPLES[nature] };
    const s = /^soin(\d+)x(\d+)$/.exec(code); if (s) return soinSimple(Number(s[1]), Number(s[2]));
    const m = /^monte(\d+)x(\d+)(?::(\d+))?$/.exec(code), fort = m && m[3] ? Number(m[3]) : 0; if (!m) throw new Error(`Attaque simple inconnue : ${code}`);
    return { monte: { part: m[1] / 100, max: m[2] / 100 }, ...(fort ? { puissance: fort / 100 } : {}), texte: `${fort ? `${SIMPLES[nature].slice(0, -1)}, ${fort - 100} % plus forte que les autres attaques de base.` : SIMPLES[nature]} Chaque utilisation augmente son attaque de ${m[1]} %, jusqu'à ${m[2]} %.` };
  }
  const attaques = map((x) => [{ nom: x.a[0], nature: x.a[1], ...simple(x.a) }, ...x.t.map(technique)]);

  // --- talents : neuf ecrits pour chacun dans js/gens/arbres*.js, et sa signature, sur sa fiche ---------
  const si = (condition, facteur, plus) => ({ si: condition, facteur, ...plus });
  const QUAND = { pleine: 'ciblePleine', malade: 'cibleMalade', faible: 'cibleFaible' }, NATURES = Object.keys(SIMPLES), rond = (v) => Math.round(v * 1000) / 1000;
  /** « contact », « pleine », ou une nature d'attaque : ce que lit une regle de bonus.js. */
  const regle = (mot, facteur) => (NATURES.includes(mot) ? si('nature', facteur, { natures: [mot] }) : si(QUAND[mot] || mot, facteur));
  /** L'effet signature, ou les regles s'ecrivent en court : inflige: ['contact', 1.12]. */
  const deplier = (effet) => Object.fromEntries(Object.entries(effet).map(([k, v]) => [k, k === 'inflige' || k === 'subit' ? si(QUAND[v[0]] || v[0], v[1], v[2] ? { natures: [v[2]] } : {}) : v]));

  // Les effets en court : un mot et un nombre. « atk8 » : 8 % d'attaque en plus.
  const plus = (cle) => (n) => ({ [cle]: rond(1 + n / 100) }), part = (cle) => (n) => ({ [cle]: n / 100 }), moins = (cle) => (n) => ({ [cle]: rond(1 - n / 100) }), autant = (cle) => (n) => ({ [cle]: n }), un = (cle) => () => ({ [cle]: 1 }), oui = (cle) => () => ({ [cle]: true });
  const EN_COURT = {
    pv: plus('pv'), atk: plus('atk'), def: plus('def'), choc: plus('choc'), guer: plus('soins'), aura: plus('aura'), abri: moins('abrite'), gar: moins('garde'), vit: autant('vit'), elan: autant('elan'), mvt: un('mouvement'), port: un('portee'), poussee: un('poussee'),
    dos: part('dos'), epi: part('epines'), vol: part('vol'), reg: part('regen'), sko: part('soinKo'), soi: part('soigne'), sur: part('sursaut'), ecl: part('eclat'), vole: oui('vole'), ench: oui('enchaine'), nage: oui('nage'), sol: oui('sol'), rois: oui('rois'), vigi: oui('vigilant'), inebr: oui('inebranlable'),
  };
  const LISTES = { im: 'immunise', dep: 'depart', ret: 'retour', pose: 'pose' }, SUR_ART = { p: plus('puissance'), r: autant('portee'), u: autant('pousse'), c: (n) => ({ cout: -n }), v: part('vol'), d: part('perce'), y: part('rend'), t: autant('attire'), e: autant('prime'), g: oui('gratuite'), x: oui('efface') };
  // une condition propre a la technique : « 1a30 », +30 % sur une cible sous 40 % de PV
  const SI_ART = { a: 'cibleFaible', i: 'ciblePleine', m: 'cibleMalade', l: 'loin', b: 'contact', n: 'moitie', o: 'dos', h: 'premiere', f: 'foule' };
  /**
   * Un effet ecrit en court. 1p18 : sa premiere technique frappe 18 % plus fort ; r portee, u pousse, t attire, c elan en moins, v PV repris, d defense ignoree, y PV rendus,
   * e elan sur un K.O., g gratuite une fois, x efface les bonus ; a i m l b n o h f : voir SI_ART ; « 1:saigne » un etat en plus, « 1>esquive » un etat pour lui.
   */
  function lireCourt(mot) {
    let m = /^([12])([:>])(\w+)$/.exec(mot); if (m) return { ['art' + m[1]]: { [m[2] === ':' ? 'etat' : 'siens']: m[3] } };
    m = /^([12])([a-z])(\d*)$/.exec(mot); if (m && SUR_ART[m[2]]) return { ['art' + m[1]]: SUR_ART[m[2]](Number(m[3])) };
    if (m && SI_ART[m[2]]) return { ['art' + m[1]]: { si: SI_ART[m[2]], facteur: rond(1 + m[3] / 100) } };
    m = /^([<>])([a-z]+)(\d+)$/.exec(mot); if (m) return m[1] === '>' ? { inflige: regle(m[2], rond(1 + m[3] / 100)) } : { subit: regle(m[2], rond(1 - m[3] / 100)) };
    m = /^([a-z]+):([a-z,]+)$/.exec(mot); if (m && LISTES[m[1]]) return { [LISTES[m[1]]]: m[2].split(',') };
    m = /^([a-z]+?)(\d*)$/.exec(mot); if (m && EN_COURT[m[1]]) return EN_COURT[m[1]](Number(m[2]));
    throw new Error(`Effet illisible : ${mot}`);
  }
  /** Met deux effets ensemble ; ce qui change une meme technique se rejoint, et rien ne s'ecrit deux fois. */
  function joindre(a, b) {
    return Object.entries(b).reduce((o, [k, v]) => { if (!(k in o)) return { ...o, [k]: v }; if (!/^art/.test(k) || Object.keys(v).some((c) => c in o[k])) throw new Error(`Effet en double : ${k}`); return { ...o, [k]: { ...o[k], ...v } }; }, a);
  }
  /** « Nom=code code / Nom=code » : [{ nom, effet }, ...]. */
  const lireArbre = (texte) => texte.split(' / ').map((l) => { const [nom, effets] = l.split('='); return { nom, effet: effets.split(' ').map(lireCourt).reduce(joindre, {}) }; });
  const paliers = (dix) => [0, 2, 4, 6, 8].map((i) => dix.slice(i, i + 2));
  const legendes = Object.fromEntries(Object.entries(LEGENDES).map(([id, texte]) => [id, paliers(lireArbre(texte))])); // Legendes et Souverains, d'ou qu'ils viennent
  const sommets = Object.fromEntries(Object.entries(Object.assign({}, ...SOMMETS)).map(([id, texte]) => [id, texte.split(' / ').map((palier) => palier.split(' | ').flatMap(lireArbre))])); // niveaux 55 et 70 : « a | b / a | b »
  /** Les cinq paliers de quelqu'un : [[a, b], ...]. Le dernier choix est entre sa signature et son neuvieme talent. */
  function arbre(x, id) {
    if (legendes[id]) return legendes[id];
    if (!ARBRES[id]) throw new Error(`Talents manquants : ${id}`);
    const neuf = lireArbre(ARBRES[id]); if (neuf.length !== 9) throw new Error(`Neuf talents attendus : ${id}`);
    return paliers([...neuf.slice(0, 8), { nom: x.s[0], effet: deplier(x.s[1]) }, neuf[8]]);
  }

  const marins = IDS.filter((id) => /^(Néo-)?Marine/.test(FICHES[id].camp)), pirates = IDS.filter((id) => !marins.includes(id) && /[ÉéE]quipage|pirate|Barbe|Famille|Chapeaux|Kujas|Armada|flotte|Supernova/.test(FICHES[id].camp)), garder = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  return {
    IDS, RARETES, FICHES, technique, brut: map(brut), fruits: IDS.filter((id) => FICHES[id].fruit), attaques, talents: map(arbre), legendes, sommets, rarete: map((x) => RARETES[x.r - 1]), marins, pirates, liens: LIENS,
    fiches: map(({ alias, camp: c, fruit, haki, prime }) => garder({ surnom: alias, camp: c, fruit, haki, prime })), presentations: map((x) => x.p), paroles: map((x) => x.v), postes: map((x) => x.m), dons: Object.fromEntries(IDS.filter((id) => FICHES[id].d).map((id) => [id, FICHES[id].d])),
  };
})([typeof GENS_MERS !== 'undefined' ? GENS_MERS : require('./gens/mers.js'), typeof GENS_GUERRE !== 'undefined' ? GENS_GUERRE : require('./gens/guerre.js'), typeof GENS_MONDE !== 'undefined' ? GENS_MONDE : require('./gens/monde.js'), typeof GENS_LEGENDES !== 'undefined' ? GENS_LEGENDES : require('./gens/legendes.js')], [typeof GENS_ARBRES1 !== 'undefined' ? GENS_ARBRES1 : require('./gens/arbres1.js'), typeof GENS_ARBRES2 !== 'undefined' ? GENS_ARBRES2 : require('./gens/arbres2.js'), typeof GENS_ARBRES3 !== 'undefined' ? GENS_ARBRES3 : require('./gens/arbres3.js'), typeof GENS_ARBRES4 !== 'undefined' ? GENS_ARBRES4 : require('./gens/arbres4.js')], typeof GENS_LIENS !== 'undefined' ? GENS_LIENS : require('./gens/liens.js'), typeof GENS_ARBRES_LEGENDES !== 'undefined' ? GENS_ARBRES_LEGENDES : require('./gens/arbres_legendes.js'), [typeof GENS_SOMMETS1 !== 'undefined' ? GENS_SOMMETS1 : require('./gens/sommets1.js'), typeof GENS_SOMMETS2 !== 'undefined' ? GENS_SOMMETS2 : require('./gens/sommets2.js')]);
if (typeof module !== 'undefined') module.exports = GENS;
