// Le choeur : ce que dit l'equipage pendant l'histoire. Personne n'y est impose : la replique va a qui est la, selon qui il est, sinon selon son temperament.
// Les repliques sont dans js/saga/choeur_*.js : { cle: { persos: { zoro: '...' }, feu, glace, ruse, coeur, croc } }. Fonctions pures.
var CHOEUR = (function (D, paquets, voixPropres) {
  'use strict';

  // feu : fonce et rit ; glace : parle peu ; ruse : calcule, ou se plaint ; coeur : pense aux autres ; croc : menace et meprise.
  const HUMEURS = {
    feu: `luffy ace bellamy usopp franky brook wyper foxy paulie oars kid apoo bonney ivankov thatch squard dadan bartolomeo cavendish hajrudin blue_gilly senor_pink carrot pekoms hack morley belo_betty gab_snake lucky_roux yasopp roger
      yamato oden joyboy kinemon page_one ulti dorry broggy saga uta chinjao inazuma lao_g bonk_monster hiriluk mr2 pirate_recrue hache bepo tamago oars_jr mohji`,
    glace: `zoro law mihawk katakuri rayleigh robin smoker crocodile kuma aokiji fujitora beckman shiryu lucci ryuma pedro king killer hawkins drake vergo izo jozu vista van_augur sengoku kyros yonji niji ichiji reiju shamrock ripley gaban crocus garling zephyr
      nusjuro blueno mr1 kuro calgara marine_sabreur arbalete bullet diamante pica corazon adio jack kuroobi smoothie saturn kizaru gunko dragon magellan hina fisher_tiger imu akainu ju_peter warcury`,
    ruse: `nami buggy cabaji gaimon django gin pearl spandam absalom perona hogback hannyabal caribou bege lafitte devon shakuyaku john doc_q trebol sugar baby5 buffalo machvise gladius violet tesoro baccarat cracker brulee pudding queen whos_who stussy killingham sommers indigo
      iceburg lulu kaku kalifa mr3 mr5 miss_valentine wapol caesar monet pirate_tireur revo_tireur moria dellinger amande domino sadie doflamingo shiki black_maria`,
    coeur: `momonosuke prince sabo chopper jinbe vivi coby helmeppo bellmere genzo zeff tashigi koza pell kureha saul olvia ain doll curiel rakuyo whitey_bay marguerite hancock shirahoshi rebecca wanda koala ginny hongo shanks garp harald marine_recrue revolutionnaire sentomaru hatchan marco barbe_blanche vegapunk`,
    croc: `morgan big_mom kaido loki alvida krieg arlong eneru teach burgess hody xebec judge`,
  };
  const DE = Object.fromEntries(Object.entries(HUMEURS).flatMap(([h, l]) => l.trim().split(/\s+/).map((id) => [id, h])));
  const humeurDe = (id) => DE[id] || 'coeur';

  /** Sur une ile dont l'histoire n'est pas finie, ceux qu'on y recrutera sont deja dans l'histoire : ils ne peuvent pas suivre aussi le capitaine. */
  function attendus(ile, vecus) {
    const R = typeof RECRUES !== 'undefined' ? RECRUES : typeof require === 'function' ? require('./saga/recrues.js') : null;
    return !R || !R.LISTE[ile] || vecus(ile).includes(R.finDe(ile)) ? [] : R.LISTE[ile].map((r) => r.id);
  }
  // Ceux que l'histoire retient ailleurs, d'un fait a l'autre : ils ne suivent plus le capitaine et ne commentent rien. Au combat, l'equipe ne change pas.
  const RETENUS = [{ id: 'vivi', ile: 'cratere', depuis: 'duel_truque', jusqua: 'meche_allumee' },
    { id: 'nami', ile: 'salines', depuis: 'guide', jusqua: 'kureha_vue' }, { id: 'prince', ile: 'salines', depuis: 'avalanche', jusqua: 'kureha_vue' }, { id: 'usopp', ile: 'salines', depuis: 'avalanche', jusqua: 'garde_battue' }, { id: 'vivi', ile: 'salines', depuis: 'avalanche', jusqua: 'garde_battue' }, { id: 'chopper', ile: 'salines', depuis: 'guide', jusqua: 'depart' },
    { id: 'tous', ile: 'sablier', depuis: 'croco_tenu', jusqua: 'pell_vole' }, { id: 'vivi', ile: 'sablier', depuis: 'marines_battus', jusqua: 'poudre_sue' }, { id: 'vivi', ile: 'sablier', depuis: 'piege', jusqua: 'depart' },
    { id: 'ace', ile: 'sablier', depuis: null, jusqua: 'ace_vu' }, { id: 'robin', ile: 'sablier', depuis: null, jusqua: 'depart' },
    { id: 'robin', ile: 'serre', depuis: 'verdict', jusqua: 'citadelle:clefs' }, { id: 'usopp', ile: 'serre', depuis: 'verdict', jusqua: 'citadelle:depart' }, { id: 'franky', ile: 'serre', depuis: 'verite', jusqua: 'citadelle:clefs' },
    { id: 'brook', ile: 'brumes', depuis: null, jusqua: 'depart' }, { id: 'rayleigh', ile: 'ambrelune', depuis: null, jusqua: 'depart' }, { id: 'kuma', ile: 'ambrelune', depuis: 'rayleigh_su', jusqua: 'depart' }, { id: 'kizaru', ile: 'ambrelune', depuis: 'rayleigh_su', jusqua: 'depart' },
    ...['treille', 'gueule', 'bastion'].map((ile) => ({ id: 'tous', ile, depuis: null, jusqua: 'bastion:depart' })),
    { id: 'ace', ile: 'treille', depuis: 'journal_lu', jusqua: 'jamais' }, { id: 'barbe_blanche', ile: 'bastion', depuis: 'pere_salue', jusqua: 'jamais' },
    ...['law', 'smoker', 'tashigi'].map((id) => ({ id, ile: 'golfe', depuis: null, jusqua: 'depart' })),
    { id: 'prince', ile: 'plateau', depuis: 'invitation', jusqua: 'fonderie:depart' }, { id: 'kinemon', ile: 'plateau', depuis: null, jusqua: 'depart' }, { id: 'momonosuke', ile: 'plateau', depuis: null, jusqua: 'depart' },
    { id: 'jinbe', ile: 'fonderie', depuis: 'depart', jusqua: 'quilles:flotte' }, ...['kinemon', 'momonosuke', 'law', 'kid'].map((id) => ({ id, ile: 'quilles', depuis: null, jusqua: 'depart' })), ...['kinemon', 'momonosuke', 'law', 'kid', 'king', 'queen', 'big_mom'].map((id) => ({ id, ile: 'forge', depuis: null, jusqua: 'depart' })), ...['bonney', 'kuma', 'kizaru', 'lucci', 'kaku', 'sentomaru', 'dorry', 'broggy'].map((id) => ({ id, ile: 'balise', depuis: null, jusqua: 'depart' })), ...['dorry', 'broggy', 'hajrudin'].map((id) => ({ id, ile: 'col', depuis: null, jusqua: 'depart' })), { id: 'tous', ile: 'col', depuis: null, jusqua: 'evade', vue: 'elb_arrivee' }, { id: 'tous', ile: 'forge', depuis: 'silence', jusqua: 'tambours', vue: 'oni_silence' }, { id: 'tous', ile: 'quilles', depuis: 'tombe', jusqua: 'udon_libre', vue: 'wano_kaido' },
    ...['prince', 'jinbe', 'carrot', 'bege'].map((id) => ({ id, ile: 'fonderie', depuis: null, jusqua: 'depart' })), { id: 'pedro', ile: 'fonderie', depuis: null, jusqua: 'pedro' }, { id: 'pedro', ile: 'fonderie', depuis: 'pedro', jusqua: 'jamais' },
    { id: 'tous', ile: 'fonderie', depuis: 'serment', jusqua: 'repas', chef: 'prince', vue: 'cake_carrosse' }, { id: 'caesar', ile: 'fonderie', depuis: null, jusqua: 'depart', chef: 'bege' }]; // tous : le capitaine reste seul ; depuis null : des l'arrivee ; chef : seulement si c'est ce capitaine-la ; vue : pas avant que cette scene soit jouee
  /** La partie, avec seulement ceux qui sont vraiment aux cotes du capitaine. sans : d'autres absents. Le capitaine, lui, est toujours la. ecartes : ceux dont l'histoire montre deja le double ; ils ne parlent que de leur propre histoire. */
  function autour(p, sans = []) {
    const vecus = (ile) => (p.recits || {})[ile] || [], revenu = (ile, jusqua) => { const [la, fait] = jusqua.includes(':') ? jusqua.split(':') : [ile, jusqua]; return vecus(la).includes(fait); }; // jusqua : un fait de cette ile, ou « ile:fait » pour une absence qui passe la mer
    const pris = ({ ile, depuis, jusqua, chef, vue }) => { if ((chef && p.equipe[0] !== chef) || (vue && !(p.vues || []).includes(vue))) return false; const faits = vecus(ile); return (depuis ? faits.includes(depuis) : (p.escale || {}).ile === ile) && !revenu(ile, jusqua); }, absents = [...sans, ...attendus((p.escale || {}).ile, vecus), ...RETENUS.filter(pris).map(({ id }) => id)];
    if (!absents.length) return p; const seul = absents.includes('tous'), partis = p.equipe.filter((id, i) => i > 0 && absents.includes(id) && !sans.includes(id));
    return { ...p, equipe: p.equipe.filter((id, i) => i === 0 || !(seul || absents.includes(id))), ecartes: seul ? [] : [...(p.ecartes || []), ...partis] };
  }

  // Punk Hazard : Law a fait changer de corps a deux equipiers. Chacun parle avec la voix de l'autre, jusqu'au banquet.
  const ECHANGE = { ile: 'golfe', depuis: 'echange', jusqua: 'rendus' };
  /** { esprit: corps } pour les deux premiers equipiers presents ; vide s'il n'y a pas d'echange, ou pas assez de monde. */
  function corps(p) {
    const faits = (p.recits || {})[ECHANGE.ile] || []; if (!faits.includes(ECHANGE.depuis) || faits.includes(ECHANGE.jusqua)) return {};
    const [, a, b] = autour(p).equipe; return b ? { [a]: b, [b]: a } : {};
  }
  /** La replique de `id`, dite par le corps ou il se trouve. */
  const incarner = (dans, l) => (dans[l.qui] ? { qui: dans[l.qui], texte: l.texte, nom: `${D.PERSOS[l.qui].nom}, dans le corps de ${D.PERSOS[dans[l.qui]].nom}` } : l);

  const LIGNES = Object.assign({}, ...paquets);
  const graine = (texte) => [...texte].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

  /** Les phrases ecrites pour un Souverain ou une Legende : { cle: { id: { texte, sien } } }. sien (« > » dans le fichier) : c'est son histoire a lui que l'on raconte. */
  const PROPRES = Object.entries(Object.assign({}, ...voixPropres)).flatMap(([id, l]) => Object.entries(l).map(([c, texte]) => ({ id, texte, sien: c[0] === '>', cle: c.replace('>', '') })))
    .reduce((t, { cle, id, ...x }) => ({ ...t, [cle]: { ...t[cle], [id]: x } }), {});
  const propre = (cle, id) => (PROPRES[cle] || {})[id];
  /** La phrase ecrite pour lui, et pour lui seul, a cette occasion. */
  const ecrit = (cle, id) => (LIGNES[cle].persos || {})[id] || (propre(cle, id) || {}).texte || '';
  /** Ce que `id` repond a cette occasion, ou rien. */
  const mot = (cle, id) => ecrit(cle, id) || LIGNES[cle][humeurDe(id)] || '';
  /**
   * Qui prend la parole : d'abord celui dont on raconte l'histoire, puis ceux qui ont une replique ecrite pour eux, puis les autres, en tournant d'une occasion a l'autre.
   * Le capitaine se tait s'il reste quelqu'un d'autre : c'est au joueur de choisir ses mots.
   * joues : ceux dont quelqu'un d'autre tient le role dans la scene. Ils se taisent, sauf replique ecrite pour eux. @returns {{ qui: string, texte: string, nom?: string }[]} nom : seulement si quelqu'un parle dans le corps d'un autre, ou si son double est dans l'histoire
   */
  const dire = (cle, id) => { if (!LIGNES[cle]) throw new Error('Replique inconnue : ' + cle); return mot(cle, id); };
  function voix(p, cle, combien = 1, joues = []) {
    const ligne = LIGNES[cle]; if (!ligne) throw new Error('Replique inconnue : ' + cle);
    const la = autour(p), [capitaine, ...autres] = la.equipe, ecartes = la.ecartes || [], tour = autres.length ? graine(cle) % autres.length : 0, dans = corps(p), ordre = ligne.corps && Object.keys(dans).length ? Object.keys(dans) : [...autres.slice(tour), ...autres.slice(0, tour), ...(ligne.sansChef ? [] : [capitaine])]; // corps : seuls ceux qui ont change de place repondent ; sansChef : le capitaine n'est pas la pour repondre
    const siens = [...autres, ...ecartes].filter((id) => (propre(cle, id) || {}).sien), ecrits = ordre.filter((id) => ecrit(cle, id)), libres = ordre.filter((id) => !joues.includes(id)), choisis = [...new Set([...siens, ...ecrits, ...(libres.length ? libres : ordre)])].slice(0, combien);
    const aBord = (l) => (l.qui !== capitaine && (ecartes.includes(l.qui) || joues.includes(l.qui)) ? { ...l, nom: `${D.PERSOS[l.qui].nom}, de ton équipage` } : l); // son double est dans l'histoire : on dit lequel des deux parle
    const dites = new Set(); return choisis.map((qui) => ({ qui, texte: mot(cle, qui) })).filter(({ texte }) => texte && !dites.has(texte) && dites.add(texte)).map((l) => incarner(dans, aBord(l)));
  }

  return { HUMEURS: Object.keys(HUMEURS), LIGNES, humeurDe, autour, corps, voix, dire, connus: () => Object.keys(DE) };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), [typeof CHOEUR_EAST_BLUE !== 'undefined' ? CHOEUR_EAST_BLUE : require('./saga/choeur_east_blue.js'), typeof CHOEUR_LITTLE_GARDEN !== 'undefined' ? CHOEUR_LITTLE_GARDEN : require('./saga/choeur_little_garden.js'), typeof CHOEUR_DRUM !== 'undefined' ? CHOEUR_DRUM : require('./saga/choeur_drum.js'), typeof CHOEUR_ALABASTA !== 'undefined' ? CHOEUR_ALABASTA : require('./saga/choeur_alabasta.js'), typeof CHOEUR_JAYA !== 'undefined' ? CHOEUR_JAYA : require('./saga/choeur_jaya.js'), typeof CHOEUR_CIEL !== 'undefined' ? CHOEUR_CIEL : require('./saga/choeur_ciel.js'), typeof CHOEUR_EAU !== 'undefined' ? CHOEUR_EAU : require('./saga/choeur_eau.js'), typeof CHOEUR_ENIES !== 'undefined' ? CHOEUR_ENIES : require('./saga/choeur_enies.js'), typeof CHOEUR_THRILLER !== 'undefined' ? CHOEUR_THRILLER : require('./saga/choeur_thriller.js'), typeof CHOEUR_SABAODY !== 'undefined' ? CHOEUR_SABAODY : require('./saga/choeur_sabaody.js'), typeof CHOEUR_AMAZON_LILY !== 'undefined' ? CHOEUR_AMAZON_LILY : require('./saga/choeur_amazon_lily.js'), typeof CHOEUR_IMPEL_DOWN !== 'undefined' ? CHOEUR_IMPEL_DOWN : require('./saga/choeur_impel_down.js'), typeof CHOEUR_MARINEFORD !== 'undefined' ? CHOEUR_MARINEFORD : require('./saga/choeur_marineford.js'), typeof CHOEUR_HOMMES_POISSONS !== 'undefined' ? CHOEUR_HOMMES_POISSONS : require('./saga/choeur_hommes_poissons.js'), typeof CHOEUR_PUNK_HAZARD !== 'undefined' ? CHOEUR_PUNK_HAZARD : require('./saga/choeur_punk_hazard.js'), typeof CHOEUR_DRESSROSA !== 'undefined' ? CHOEUR_DRESSROSA : require('./saga/choeur_dressrosa.js'), typeof CHOEUR_ZOU !== 'undefined' ? CHOEUR_ZOU : require('./saga/choeur_zou.js'), typeof CHOEUR_WHOLE_CAKE !== 'undefined' ? CHOEUR_WHOLE_CAKE : require('./saga/choeur_whole_cake.js'), typeof CHOEUR_WANO !== 'undefined' ? CHOEUR_WANO : require('./saga/choeur_wano.js'), typeof CHOEUR_ONIGASHIMA !== 'undefined' ? CHOEUR_ONIGASHIMA : require('./saga/choeur_onigashima.js'), typeof CHOEUR_EGGHEAD !== 'undefined' ? CHOEUR_EGGHEAD : require('./saga/choeur_egghead.js'), typeof CHOEUR_ELBAF !== 'undefined' ? CHOEUR_ELBAF : require('./saga/choeur_elbaf.js')],
  [typeof VOIX_SOUVERAINS !== 'undefined' ? VOIX_SOUVERAINS : require('./saga/voix_souverains.js'), typeof VOIX_LEGENDES !== 'undefined' ? VOIX_LEGENDES : require('./saga/voix_legendes.js')]);
if (typeof module !== 'undefined') module.exports = CHOEUR;
