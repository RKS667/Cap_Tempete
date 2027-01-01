// Ce que chaque attaque a de propre a son auteur. signatures_allies.js et signatures_monde.js le disent en une ligne par personnage ; ici, on en fait des temps, au format de gestes.js.
var SIGNATURES = (function (D, EMBLEMES, TEXTES) {
  'use strict';

  const ton = (c, c2) => ({ c, c2 });
  const TONS = {
    feu: ton('#ff6a24', '#ffe48a'), braise: ton('#d8321c', '#ffb347'), lave: ton('#ff4416', '#ffd257'), or: ton('#ffc23a', '#fff7cf'), jaune: ton('#ffe03a', '#fffbe0'), sable: ton('#d9a955', '#fff0bd'), cuivre: ton('#c9743a', '#ffd9a8'), terre: ton('#9a6a42', '#e8c99a'),
    sang: ton('#b01f3a', '#ff8a9a'), pourpre: ton('#c02b45', '#ff9a8c'), rubis: ton('#ff2f55', '#ffd0d8'), rose: ton('#ff6fae', '#ffe3f0'), magenta: ton('#e23ad0', '#ffd4fa'), lilas: ton('#b48bff', '#f3e8ff'), nuit: ton('#6d4bd8', '#d9ccff'), encre: ton('#3a2a78', '#a78fff'),
    indigo: ton('#3f55ff', '#cdd6ff'), azur: ton('#2f8fff', '#c9efff'), foudre: ton('#7db8ff', '#ffffff'), givre: ton('#7ec8ff', '#f0fbff'), cyan: ton('#25d0f0', '#dcfbff'), eau: ton('#35a0d8', '#d8f6ff'), abysse: ton('#1f5f9a', '#8fe0ff'), vent: ton('#8fe8c4', '#f2fffa'),
    jade: ton('#2fbf83', '#d6ffe9'), menthe: ton('#6fe8b0', '#f0fff8'), vert: ton('#5ac04a', '#e2ffc0'), poison: ton('#9ad03a', '#f0ffb8'), venin: ton('#8a3fd0', '#e0a8ff'), acier: ton('#8fa8bc', '#ffffff'), argent: ton('#c4d2de', '#ffffff'), blanc: ton('#e4ecf4', '#ffffff'),
    ombre: ton('#4a3470', '#b49af0'), noir: ton('#3a3348', '#a89cc4'), os: ton('#d8cfb8', '#ffffff'), choco: ton('#7a4326', '#ffcf9a'), aube: ton('#ffd9a0', '#ffffff'), peche: ton('#ff9a7a', '#fff0e4'),
  };
  const PHRASE = /^([a-z_]+?)(>>|>|!!|!|\^\^|\^|\|\||\||@@|@|%|##|#|=|<|\+|\*\*|\*|~~|~)(\d*)(?:\/([a-z]+))?$/;
  const FORMES = new Set(['cisaille', 'rubans', 'vitesse', 'brisure', 'salve', 'braises', 'gouttes']); // ces noms-la sont des formes calculees, pas des emblemes

  function lirePhrase(mot, defaut, ou) {
    const m = PHRASE.exec(mot), teinte = m && (m[4] || defaut); if (!m || !(EMBLEMES.PEINTRES[m[1]] || FORMES.has(m[1])) || !TONS[teinte]) throw new Error(`Signature illisible : ${ou}, « ${mot} »`);
    return { nom: m[1], geste: m[2], n: Number(m[3]) || 0, teinte };
  }
  /** { zoro_1: [phrase, ...], ... } */
  const LISTE = Object.fromEntries(TEXTES.join('\n').split('\n').map((l) => l.trim()).filter(Boolean).flatMap((l) => {
    const [, id, teinte, reste] = /^(\S+) ([a-z]+);(.*)$/.exec(l); return reste.split(';').map((a) => { const [cle, ...mots] = a.trim().split(/\s+/); return [`${id}_${cle}`, mots.map((mot) => lirePhrase(mot, teinte, `${id}_${cle}`))]; });
  }));

  // --- d'une phrase a ses temps. Trois forces de coup : leger, technique, grosse attaque --------------------
  const VOL = 250, ZONE = { ecart: 30, max: 9 };
  /** x : { i l'impact, w la force, k ce qui rapetisse quand ils sont plusieurs } */
  const GESTES = {
    '>': ({ i, w, n }) => ['file', 'vers', Math.max(0, i - VOL * 0.8), VOL, [36, 50, 82][w], { ecart: 65, saut: n > 1 ? 22 : 0 }],
    '>>': ({ i, w, n }) => ['traverse', 'ligne', Math.max(0, i - VOL), [400, 460, 620][w], [44, 62, 104][w], { ecart: 60, saut: n > 1 ? 30 : 0 }],
    '!': ({ i, w, n }) => ['frappe', 'cible', i - 20, [440, 540, 780][w], [52, 72, 120][w], { ecart: 70, saut: n > 1 ? 34 : 0 }],
    '!!': ({ i, w }) => ['frappe', 'cases', i - 20, [420, 520, 700][w], [42, 54, 78][w], ZONE],
    '^': ({ i, w, n }) => ['surgit', 'cible', i - 60, [560, 660, 880][w], [56, 76, 124][w], { ecart: 70, saut: n > 1 ? 40 : 0 }],
    '^^': ({ i, w }) => ['surgit', 'cases', i - 60, [520, 600, 780][w], [42, 54, 76][w], ZONE],
    '|': ({ i, w, n }) => { const d = [540, 620, 840][w]; return ['tombe', 'cible', i - d * EMBLEMES.CHUTE, d, [52, 72, 118][w], { ecart: 70, saut: n > 1 ? 40 : 0 }]; },
    '||': ({ i, w }) => { const d = [520, 600, 760][w]; return ['tombe', 'cases', i - d * EMBLEMES.CHUTE, d, [40, 52, 74][w], ZONE]; },
    '@': ({ i, w, n }) => ['tourne', 'cible', i - 40, [600, 700, 920][w], [56, 76, 122][w], { ecart: 80, saut: n > 1 ? 30 : 0 }],
    '@@': ({ w, n }) => ['tourne', 'lanceur', 0, [620, 760, 960][w], [64, 88, 136][w], { ecart: 80, saut: n > 1 ? 30 : 0 }],
    '%': ({ i, w }) => { const d = [460, 520, 680][w]; return ['balance', 'cible', i - d * EMBLEMES.COUP, d, [66, 84, 128][w], { ecart: 110 }]; },
    '#': ({ i, w }) => ['marque', 'cible', i - 10, Math.min([900, 1050, 1400][w], 1520 - i), [64, 88, 140][w], {}],
    '##': ({ w, i }) => ['marque', 'lanceur', 0, Math.min(1480, i + [620, 760, 900][w]), [70, 96, 150][w], {}],
    '=': ({ i, w }) => ['dresse', 'lanceur', 0, i + [440, 540, 720][w], [78, 98, 146][w], {}],
    '<': ({ i, w }) => ['revient', 'retour', i + 40, 460, [26, 32, 42][w], ZONE],
    '+': ({ i, w, n }) => ['flotte', 'touches', i * 0.5, 920, [32, 38, 48][w], { ecart: 60, max: 9, saut: n > 1 ? 30 : 0 }],
    '*': ({ i, w }) => ['gerbe', 'cible', i, [620, 720, 940][w], [17, 20, 27][w], { h: [90, 125, 200][w], saut: 6 }],
    '**': ({ w }) => ['gerbe', 'lanceur', 0, [620, 720, 940][w], [17, 20, 27][w], { h: [80, 110, 170][w], saut: 6 }],
    '~': ({ w }) => ['ronde', 'lanceur', 0, [760, 860, 1060][w], [18, 22, 30][w], { h: [58, 72, 104][w] }],
    '~~': ({ i, w }) => ['ronde', 'cible', i - 60, [760, 860, 1060][w], [18, 22, 30][w], { h: [58, 72, 104][w] }],
  };
  const NOMBRE = { '*': 8, '**': 8, '~': 5, '~~': 5 }, GARNIS = new Set(Object.keys(NOMBRE)), VOLENT = new Set(['>', '>>', '|', '||', '%']), ECHOS = { '>': [1, 2], '>>': [1, 2] };
  const IMPACT_VOL = 210; // un projectile doit avoir le temps de se voir
  const TAILLE_FORME = [84, 116, 190];

  const COTE_A_COTE = new Set(['+', '^', '^^', '|', '||', '!!']); // deux emblemes qui se posent au meme endroit se rangent l'un a cote de l'autre
  function direPhrase({ nom, geste, n, teinte }, x, rang, toutes) {
    const freres = COTE_A_COTE.has(geste) ? toutes.filter((q) => q.geste === geste && !FORMES.has(q.nom)) : [], place = freres.findIndex((q) => q.nom === nom) - (freres.length - 1) / 2;
    const combien = n || NOMBRE[geste] || 1, [mouv, lieu, debut, duree, r, plus] = GESTES[geste]({ ...x, n: combien }), depart = Math.max(0, Math.round(debut + rang * 34)), reste = { ...TONS[teinte], ...plus, ...(combien > 1 ? { n: combien } : {}) };
    if (FORMES.has(nom)) return [[nom, lieu, depart, Math.min(duree, 620), { r: lieu === 'cases' ? r * 1.3 : TAILLE_FORME[x.w], ...reste }]];
    const petit = combien > 1 && !GARNIS.has(geste) ? Math.max(0.56, 0.94 - combien * 0.07) : 1, un = { r: Math.round(r * petit), embleme: nom, mouv, ...reste, ...(freres.length > 1 ? { dx: Math.round(place * r * 1.25) } : {}) }, suite = combien > 2 ? [] : ECHOS[geste] || [];
    return [...suite.map((e) => ['embleme', lieu, depart + e * 38, duree, { ...un, r: Math.round(un.r * (1 - e * 0.1)), c2: un.c, echo: e }]), ['embleme', lieu, depart, duree, un]];
  }

  // --- ce qui accompagne : une matiere, selon la teinte et la nature du coup ------------------------------
  const MATIERE = Object.fromEntries(Object.entries({ braises: 'feu braise lave cuivre', brisure: 'givre cyan', gouttes: 'eau abysse poison venin', rubans: 'vent jade menthe vert', decharge: 'foudre indigo', salve: 'terre sable' }).flatMap(([forme, l]) => l.split(' ').map((t) => [t, forme])));
  const PAR_NATURE = { choc: 'salve', lame: 'cisaille', feu: 'braises', foudre: 'decharge', tir: 'brisure', souffle: 'rubans' };
  /** Les formes d'avant, communes a presque toutes les attaques : la signature les remplace. */
  const COMMUNES = new Set(['etoile', 'onde', 'spirale', 'anneaux', 'aura', 'comete', 'projectile', 'bulles']);
  const CHOCS = /^(coup|coupFort|lame|grande_lame|roche|seisme|explosion)@/;

  /** Quelqu'un se dresse-t-il derriere le lanceur, pendant l'elan ? */
  const force = (t, m) => (m.voile || t.cout >= 5 ? 2 : t.cout >= 3 ? 1 : 0);
  /** La mise en scene d'une attaque, avec sa signature. m : celle de gestes.js ou mises.js. */
  function signer(cle, m) {
    const phrases = LISTE[cle], t = D.TECHNIQUES[cle]; if (!phrases || !t) return m;
    const w = force(t, m), vole = phrases.some((q) => VOLENT.has(q.geste)), i = vole ? Math.max(IMPACT_VOL, m.impact) : m.impact, retard = i - m.impact, tard = (quand) => quand >= m.impact * 0.4;
    const noms = new Set(phrases.map((q) => q.nom)), { teinte } = phrases.find((q) => q.geste !== '=' && q.geste !== '##') || phrases[0], marque = m.temps.some(([f]) => f === 'trace'), auSol = phrases.some((q) => q.geste[0] === '#'), lignes = ['choc', 'lame', 'tir'].includes(t.nature); let ondes = 0;
    const base = m.temps.filter(([forme, , , , o]) => {
      if (forme === 'onde' && w === 2 && t.puissance && !auSol) { ondes += 1; return ondes === 1; } if (COMMUNES.has(forme) || (forme === 'dome' && t.puissance)) return false; if (forme === 'faille') return w === 2 && (!marque || !noms.has('fissure')); if (forme === 'debris') return w > 0; return Boolean(o);
    }).map(([forme, lieu, debut, duree, o]) => [forme, lieu, debut + (lieu !== 'lanceur' || tard(debut) ? retard : 0), duree, forme === 'onde' ? { ...o, n: 1 } : o]);
    const forme = MATIERE[teinte] || PAR_NATURE[t.nature], fort = { ...TONS[teinte] }, accent = t.puissance ? [...(noms.has(forme) ? [] : [[forme, 'cible', i - 10, [380, 480, 640][w], { r: [64, 96, 176][w], ...fort }]]), ...(w === 2 ? [lignes ? ['vitesse', 'cible', Math.max(0, i - 70), 420, { r: 470, ...fort }] : [forme, 'cible', i + 90, 700, { r: 120, c: fort.c2, c2: '#ffffff' }], ['flash', 'cible', i - 10, 130, { r: 190, ...fort }]] : [])] : [];
    return { ...m, impact: i, sons: m.sons.map((s) => { const [nom, q] = s.split('@'), quand = Number(q); return retard && (quand > 0 ? tard(quand) : m.sons.length === 1 && CHOCS.test(s)) ? `${nom}@${quand + retard}` : s; }), temps: [...base, ...accent, ...phrases.flatMap((q, rang) => direPhrase(q, { i, w }, rang, phrases))] };
  }

  /** Les emblemes de ces attaques, avec leurs teintes, pour les peindre d'avance. */
  const emblemes = (cles) => [...new Map(cles.flatMap((cle) => LISTE[cle] || []).filter((q) => !FORMES.has(q.nom)).flatMap((q) => { const { c, c2 } = TONS[q.teinte]; return [[`${q.nom}|${q.teinte}`, [q.nom, c, c2]], ...(ECHOS[q.geste] && q.n < 3 ? [[`${q.nom}|${q.teinte}|echo`, [q.nom, c, c]]] : [])]; })).values()];

  return { LISTE, TONS, FORMES, GESTES, signer, emblemes };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof EMBLEMES !== 'undefined' ? EMBLEMES : require('./emblemes.js'), [typeof SIGNATURES_ALLIES !== 'undefined' ? SIGNATURES_ALLIES : require('./signatures_allies.js'), typeof SIGNATURES_MONDE !== 'undefined' ? SIGNATURES_MONDE : require('./signatures_monde.js')]);
if (typeof module !== 'undefined') module.exports = SIGNATURES;
