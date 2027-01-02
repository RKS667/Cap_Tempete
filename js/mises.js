// Le rythme des attaques des renforts : leurs sons, quand le coup touche, combien la scene tremble et s'assombrit. Ce qu'on voit est dans signatures_allies.js et signatures_monde.js.
// Meme langage que gestes.js : g(sons, impact, secousse, voile).
var MISES = (function (GENS, EVOLUTIONS) {
  'use strict';

  // Les deux sons de chaque matiere : leger, lourd.
  const MATIERES = {
    choc: ['coup', 'coupFort'], roche: ['roche', 'seisme'], fer: ['metal', 'enclume'], lame: ['lame', 'grande_lame'], feu: ['feu', 'explosion'], poudre: ['tir', 'canon'], foudre: ['etincelle', 'orage'], vent: ['vent', 'bourrasque'], glace: ['glace', 'banquise'], eau: ['plouf', 'deferlante'], poison: ['poison', 'poison'], gaz: ['gaz', 'explosion'], ombre: ['ombre', 'abime'], or: ['tintement', 'enclume'], lumiere: ['laser', 'eclat'], coeur: ['charme', 'charme'], petale: ['petales', 'grande_lame'], voix: ['cri', 'onde'], haki: ['haki', 'haki_royal'], bois: ['bois', 'roche'], savon: ['bulles', 'plouf'], fil: ['fil', 'fil'], lave: ['feu', 'magma'], sang: ['lame', 'grande_lame'],
  };
  const PAR_NATURE = { choc: 'choc', lame: 'lame', feu: 'feu', foudre: 'foudre', tir: 'poudre', souffle: 'vent' };
  // Sa matiere, quand la nature du coup ne suffit pas a la dire : une pour ses deux techniques, ou « premiere/seconde ». « - » laisse la nature decider.
  const QUI = Object.fromEntries((`usopp:bois/poudre robin:petale brook:glace/voix jinbe:eau vivi:fil/voix alvida:fer mohji:roche/voix cabaji:-/fer morgan:fer/choc gaimon:-/bois django:voix/- krieg:-/gaz hatchan:-/ombre arlong:eau bellmere:-/voix momoo:eau seigneur_cote:eau buggy:-/poudre
    hina:fer mr1:fer mr3:savon miss_valentine:vent/roche koza:-/voix laboon:voix/eau calmar:ombre/eau chat_mer:eau wapol:fer/poudre kureha:choc/coeur hiriluk:gaz/petale eneru:lumiere/foudre nola:poison foxy:coeur/choc iceburg:bois lulu:-/fer
    lucci:vent/haki kaku:choc/vent kalifa:savon blueno:fer moria:ombre perona:ombre/coeur hogback:poison/roche absalom:sang ryuma:glace/feu oars:roche kid:fer/lumiere killer:sang hawkins:bois apoo:voix drake:lame/roche bonney:coeur bege:poudre/roche
    bepo:choc/foudre magellan:poison hannyabal:feu/voix sadie:petale/roche inazuma:fer aokiji:glace kizaru:lumiere fujitora:ombre/lave zephyr:poudre/fer ain:coeur/lame doll:eau/fer saul:roche olvia:-/petale jozu:lumiere/glace vista:petale izo:poudre/feu thatch:lame/voix
    rakuyo:fer whitey_bay:glace/voix oars_jr:roche teach:ombre burgess:vent/roche shiryu:poison/ombre devon:lumiere/ombre lafitte:voix/vent van_augur:poudre/vent doc_q:poison hancock:coeur shakuyaku:petale/coeur crocus:petale/fer marguerite:vent/coeur dadan:bois/voix hody:eau shirahoshi:eau fisher_tiger:lave/lumiere caribou:ombre/lame
    caesar:gaz vergo:haki/vent monet:glace doflamingo:feu/fil trebol:lave/bois diamante:sang/fer pica:roche sugar:coeur/bois baby5:poudre/lame buffalo:vent senor_pink:coeur/eau machvise:roche/fer gladius:poudre/sang violet:eau/petale dellinger:coeur/eau corazon:ombre/petale
    tesoro:or baccarat:coeur/or chinjao:haki/glace blue_gilly:vent/choc bartolomeo:lumiere cavendish:vent/petale hajrudin:lumiere/roche wanda:foudre/lame carrot:foudre/lumiere smoothie:savon/eau cracker:sang/or brulee:savon/ombre pudding:fil/bois amande:petale/sang
    pekoms:roche/foudre tamago:or/lame judge:foudre/fer reiju:poison/coeur ichiji:lumiere/feu niji:foudre yonji:fer/bois koala:eau/choc hack:eau belo_betty:voix/feu morley:roche/or ginny:poudre/voix gaban:lame/vent bullet:haki/fer shiki:roche/or xebec:haki/ombre oden:haki/lame john:fer/or joyboy:haki/foudre beckman:poudre/fer
    lucky_roux:roche/poudre hongo:eau/bois gab_snake:voix/lame bonk_monster:voix/eau uta:voix/ombre king:lave/feu queen:lumiere/poison jack:roche/lave ulti:coeur/choc page_one:bois/roche black_maria:fil/lave whos_who:sang/vent yamato:foudre/glace kinemon:feu momonosuke:feu/sang stussy:poison/ombre
    vegapunk:foudre/lumiere saturn:haki/ombre ju_peter:ombre/roche warcury:haki/roche nusjuro:glace garling:haki/lumiere shamrock:feu/sang gunko:petale/fil killingham:ombre/lumiere sommers:bois/petale imu:ombre/haki dorry:lame/fer broggy:haki/voix ripley:roche/bois indigo:gaz/eau
    saga:lumiere/sang adio:vent/poudre kraken:eau/ombre olvia:poudre/ombre genzo:bois/lame dragonfeu:feu/vent`).trim().split(/\s+/).map((x) => { const [id, l] = x.split(':'), [a, b = a] = l.split('/'); return [id, [a, b]]; }));
  const matiereDe = (id, n, nature) => MATIERES[(QUI[id] || [])[n]] || MATIERES[PAR_NATURE[nature]];

  const g = (sons, impact, secousse, voile = 0) => ({ sons, impact, secousse, voile });
  // Un patron par facon de frapper. l : le son leger de sa matiere ; f : le lourd.
  const PATRONS = {
    frappe: ([l]) => g([`${l}@0`], 120, 8), assomme: ([, f]) => g(['elan@0', `${f}@200`], 240, 16), gros: ([, f]) => g(['elan@0', `${f}@230`], 270, 18), marteau: ([, f]) => g(['elan@0', `${f}@300`, 'seisme@330'], 340, 30, 0.65),
    tir: ([l]) => g([`${l}@0`], 215, 6), harpon: ([l]) => g(['elan@0', `${l}@190`, 'elan@260'], 225, 10), sniper: () => g(['voile@0', 'tir@300'], 360, 20, 0.7), sommeil: () => g(['charme@0'], 260, 0),
    ligne: ([l]) => g([`${l}@0`, `${l}@140`], 330, 12), rayon: ([, f]) => g(['charge@0', `${f}@300`], 420, 24, 0.6), balaye: ([l]) => g([`${l}@0`, 'vent@120'], 340, 14), tour: ([l]) => g([`${l}@0`, `${l}@130`], 240, 12),
    seisme: ([, f]) => g(['elan@0', 'seisme@300', `${f}@360`], 400, 32, 0.65), aura: ([, f]) => g(['onde@0', `${f}@180`], 380, 20, 0.45), pacte: ([, f]) => g(['charge@0', 'onde@200', `${f}@320`], 430, 16, 0.55), aspire: ([l, f]) => g(['charge@0', `${l}@170`, `${l}@300`, `${f}@430`], 440, 28, 0.65),
    zone: ([l]) => g([`${l}@0`, `${l}@180`], 340, 13), deluge: ([l, f]) => g(['charge@0', `${l}@280`, `${f}@420`], 480, 28, 0.7), charge: ([l]) => g(['elan@0', `${l}@120`], 160, 11), ruee: ([, f]) => g(['elan@0', 'elan@160', `${f}@320`], 350, 28, 0.6), bond: ([l]) => g(['elan@0', `${l}@130`], 160, 8), permute: () => g(['voile@0', 'cristal@80'], 220, 5),
    cri: () => g(['cri@0'], 240, 0), soin: () => g(['soin@0'], 270, 0), ronde: () => g(['soin@0', 'charme@160'], 320, 0), vague: () => g(['onde@0', 'soin@140'], 320, 0), tisane: () => g(['onde@0', 'soin@140'], 320, 0), miracle: () => g(['charge@0', 'soin@200', 'cristal@380'], 420, 0, 0.35), grandevague: () => g(['charge@0', 'soin@200', 'cristal@380'], 420, 0, 0.35), grandsoin: () => g(['soin@0', 'cristal@200'], 320, 0),
  };
  const rythme = (code, matiere) => PATRONS[code.split(':')[0]](matiere);

  /** { luffy_1: rythme, ... }, comme dans gestes.js. */
  const PARTITIONS = Object.fromEntries(GENS.IDS.flatMap((id) => GENS.FICHES[id].t.map(([, nature, code], n) => [`${id}_${n + 1}`, rythme(code, matiereDe(id, n, nature))])));
  /** Les attaques gagnees en evoluant : leur matiere est ecrite dans leur chaine. */
  const EVOLUEES = Object.fromEntries(Object.values(EVOLUTIONS.PAR_PERSO).flatMap((l) => l.filter((f) => f.geste).map(({ attaque, geste: { nature, patron, matiere } }) => [attaque, rythme(patron, MATIERES[matiere || PAR_NATURE[nature]])])));

  return { PARTITIONS: { ...PARTITIONS, ...EVOLUEES }, MATIERES, QUI };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = MISES;
