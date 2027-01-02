// La taille des personnages a l'ecran, d'apres leur taille dans le manga. Tout se regle ici ; assets/corps.js (fait par recherche/outils/corps.py) donne la hauteur dessinee, assets/carrures.js (carrures.py) la largeur.
// Les ecarts sont adoucis : a l'ecran, quelqu'un de deux fois plus grand ne parait que 16 % plus grand. Les geants ont droit a plus, sans jamais deborder sur le combat.
var STATURES = (function (CORPS, CARRURES) {
  'use strict';

  // MOYEN : 180 cm, dessines sur BASE pixels. DOUCEUR : 0, tous pareils ; 1, les vraies proportions. PLAFOND : la plus haute silhouette, en parts de BASE. ETIRER : de combien un dessin peut etre reduit ou agrandi.
  const MOYEN = 180, BASE = 86, DOUCEUR = 0.22, PLAFOND = 1.85, ETIRER = [0.72, 1.7];
  /** Plus grands que les geants : leur silhouette, en parts de BASE, a la place de PLAFOND. Le prince d'Elbaf et son pere dominent tout le monde. */
  const COLOSSES = { loki: 2, harald: 2 };

  /** Tailles du manga, en centimetres : recherche/12-tailles.md. */
  const CM = {
    luffy: 174, zoro: 181, nami: 170, prince: 180, usopp: 176, chopper: 90, robin: 188, franky: 240, brook: 277, jinbe: 301, vivi: 169,
    revolutionnaire: 388, revo_tireur: 265, bellamy: 240, smoker: 209, crocodile: 253, sabo: 187, ace: 185, law: 191, marco: 203, katakuri: 509, ivankov: 449, kuma: 689, dragon: 256, mihawk: 198, shanks: 199,
    rayleigh: 188, garp: 287, sengoku: 278, akainu: 306, barbe_blanche: 666, big_mom: 880, roger: 274, kaido: 710,
    alvida: 198, coby: 167, helmeppo: 179, morgan: 285, gaimon: 130, mohji: 197, cabaji: 208, buggy: 192, django: 207, kuro: 207, zeff: 189, gin: 186, pearl: 239, krieg: 243, kuroobi: 252, hatchan: 220, arlong: 263, bellmere: 186, genzo: 173, tashigi: 170,
    hina: 181, mr1: 212, mr2: 238, mr3: 179, mr5: 197, miss_valentine: 177, pell: 189, koza: 177, wapol: 207, kureha: 188, hiriluk: 213, eneru: 266, wyper: 183, calgara: 222, foxy: 180,
    iceburg: 199, paulie: 195, lulu: 206, lucci: 212, kaku: 193, kalifa: 185, blueno: 258, spandam: 192, moria: 692, perona: 160, hogback: 223, absalom: 195, ryuma: 179, oars: 6700,
    kid: 205, killer: 195, hawkins: 210, apoo: 256, drake: 233, bonney: 174, bege: 166, bepo: 240, magellan: 491, hannyabal: 309, sadie: 183, inazuma: 228, aokiji: 298, kizaru: 302, fujitora: 270, sentomaru: 279, saul: 1950, olvia: 186,
    jozu: 503, vista: 328, izo: 192, squard: 228, oars_jr: 6000, teach: 344, burgess: 355, shiryu: 340, devon: 361, lafitte: 340, van_augur: 340, doc_q: 342, hancock: 191, shakuyaku: 186, crocus: 203, marguerite: 178, dadan: 221,
    hody: 331, shirahoshi: 1187, fisher_tiger: 520, caribou: 228, caesar: 309, vergo: 247, monet: 227, doflamingo: 305, trebol: 349, diamante: 525, pica: 470, sugar: 110, baby5: 181, buffalo: 696, senor_pink: 244, lao_g: 157, machvise: 440, gladius: 260,
    violet: 178, dellinger: 145, corazon: 293, rebecca: 171, kyros: 298, chinjao: 520, blue_gilly: 314, bartolomeo: 220, cavendish: 208, hajrudin: 2200, wanda: 181, carrot: 161, pedro: 233, smoothie: 464, cracker: 307, brulee: 350, pudding: 166, pekoms: 232, tamago: 301,
    judge: 272, reiju: 173, ichiji: 186, niji: 185, yonji: 194, koala: 160, hack: 280, belo_betty: 196, morley: 1253, beckman: 206, lucky_roux: 241, yasopp: 183, uta: 169,
    king: 613, queen: 612, jack: 830, ulti: 173, page_one: 171, black_maria: 820, whos_who: 336, yamato: 263, oden: 382, kinemon: 295, stussy: 179, dorry: 2260, broggy: 2130,
  };
  /** Pas de taille trouvee pour eux : a vue d'oeil, on les met a celle d'un autre. */
  const COMME = {
    marine_recrue: 'prince', marine_sabreur: 'prince', pirate_recrue: 'prince', pirate_tireur: 'prince', hache: 'smoker', arbalete: 'prince',
    domino: 'hina', zephyr: 'akainu', ain: 'nami', doll: 'hina', thatch: 'marco', rakuyo: 'squard', curiel: 'squard', whitey_bay: 'hina', tesoro: 'aokiji', baccarat: 'robin', amande: 'brulee', ginny: 'nami',
    momonosuke: 'kinemon', gaban: 'marco', bullet: 'jinbe', shiki: 'roger', xebec: 'teach', john: 'beckman', joyboy: 'luffy', hongo: 'yasopp', gab_snake: 'beckman', bonk_monster: 'lucky_roux', vegapunk: 'nami', saturn: 'king', ju_peter: 'king', warcury: 'king', nusjuro: 'king',
    garling: 'mihawk', shamrock: 'shanks', gunko: 'nami', killingham: 'king', sommers: 'smoker', imu: 'hancock', ripley: 'saul', indigo: 'usopp', saga: 'zoro', adio: 'smoker', loki: 'oars', harald: 'oars',
  };
  /** Une evolution qui change vraiment de taille, en centimetres. */
  const FORMES = {
    chopper_heavy: 230, chopper_arm: 230, chopper_horn: 230, chopper_horn2: 230, chopper_bandages: 230, luffy_gear4: 215, luffy_dressrosa: 215, luffy_python: 215, luffy_compagnons: 215, luffy_promesse: 215,
    robin_demonio: 700, lucci_leopard: 260, lucci_eveil: 330, kaku_girafe: 260, kaku_eveil: 330, sengoku_bouddha: 900, bullet_colosse: 1000, eneru_kami: 700, kaido_dragon: 2000, kid_demon: 600, yamato_loup: 400, hawkins_headliner: 450,
  };
  /** Les habitants des iles dont le dessin doit grandir : les geants, surtout. De combien, tout simplement. */
  const HABITANTS = { v_oimo: 1.9, v_kashii: 1.9 };
  /** Un dessin qui ne se tient pas debout : la part de sa taille qu'il montre. Plus de 1 : il est juche sur quelque chose. */
  const POSTURES = {
    // accroupis, penches, assis ou couches
    chopper: 0.92, chopper_retour: 0.92, luffy_gear2: 0.85, usopp: 0.93, django: 0.95, hatchan: 0.95, calgara: 0.92, mr2: 0.93, krieg: 0.95, crocodile_pardon: 0.95, sengoku: 0.92, gladius_famille: 0.95, akainu: 0.93, akainu_justice: 0.93, zephyr_neo: 0.93, zephyr_bras: 0.93, trebol: 0.95, teach_tempete: 0.86,
    queen: 0.85, machvise: 0.62, magellan: 0.9, sommers_gram: 0.93, katakuri: 0.88, katakuri_homme: 0.88, kaido: 0.9, barbe_blanche: 0.93, pudding: 0.95,
    // sur une monture, ou entoures de quelque chose de plus haut qu'eux : aura, ailes, coiffe
    vivi: 1.12, vivi_princesse: 1.12, xebec_monde: 1.1, xebec_valley: 1.1, mohji: 1.2, cabaji: 1.25, doc_q: 1.1, hancock_serpent: 1.15, zoro_sommet: 1.25, gunko: 1.1, gunko_elbaf: 1.1, gunko_possedee: 1.35, magellan_venin: 1.28, usopp_elbaf: 1.12, brook_elbaf: 1.06, devon: 1.08, luffy_elbaf: 1.1, prince_porteur: 1.3, gaban_cle: 1.3, marco_wano: 1.1, doflamingo_celeste: 1.1, xebec: 1.1,
    ace_soleil: 1.12, // sa derniere evolution en impose : le joueur l'a trouve « pas assez grand »
    teach_empereur: 1.08, wapol: 1.1, hiriluk: 1.08, brook: 1.08, brook_gentleman: 1.08, brook_retour: 1.08, roger_reves: 1.08, buggy_corsaire: 1.08, absalom: 1.1, whitey_bay: 1.05, belo_betty: 1.05, uta: 1.05, rebecca: 1.05, zeff: 1.06,
  };

  /** L'image d'origine : sans la marque d'une apogee, d'un sacre ou d'un costume de zombie, et sans la mue d'un chef en trois phases (assets/mues.js). */
  const sans = (id) => ((typeof MUES !== 'undefined' && MUES[id]) || id).replace(/(_apogee)?(_sacre|_zombie)?$/, '');
  const personne = (image) => (CM[image] || COMME[image] ? image : personneDe(image)), personneDe = (image) => { const k = image.lastIndexOf('_'); return k < 0 ? null : personne(image.slice(0, k)); };
  /** La taille de cette image dans l'histoire, en centimetres, ou rien si ce n'est pas un personnage. */
  function cm(image) { if (FORMES[image]) return FORMES[image]; const qui = personne(image); return qui ? CM[qui] || CM[COMME[qui]] : null; }
  const borner = (x, [bas, haut]) => Math.max(bas, Math.min(haut, x));
  /** De combien agrandir le dessin de cette image. 1 pour une bete, un habitant ou un inconnu. */
  function de(id) {
    if (HABITANTS[id]) return HABITANTS[id];
    const image = sans(id), taille = cm(image), corps = CORPS[image], colosse = COLOSSES[personne(image)]; if (!taille || !corps) return 1;
    if (colosse) return BASE * colosse / corps;
    return borner(BASE * Math.min(PLAFOND, (taille / MOYEN) ** DOUCEUR) * (POSTURES[image] || 1) / corps, ETIRER);
  }
  /** Quelqu'un qui domine tout le monde, a n'importe quel moment de son histoire : les menus aussi le montrent plus grand. */
  const colosse = (id) => Boolean(COLOSSES[personne(sans(id))]);
  const CASE = 70, DRESSE = 1.12, SIGNE = 1.65, AIR = 0.28; // une case, en pixels ; ce dont un dessin est etire vers le haut ; la hauteur d'un signe au-dessus d'une tete ordinaire ; l'air qu'on laisse, en cases
  /** A quelle hauteur ecrire un signe pour qu'il passe au-dessus de cette tete, et pas sur le visage d'un geant. echelle : la taille que le lieu impose, s'il en impose une. */
  function dessus(id, echelle) { const corps = CORPS[sans(id)], e = echelle || de(id); return Math.max(SIGNE, corps ? corps * e / CASE * DRESSE + AIR : (HABITANTS[id] ? 2.1 : SIGNE) * e); }

  const JEU = 0.15, ECARTS = [0.8, 2.4]; // en cases : l'air entre deux corps qui marchent l'un derriere l'autre, et ce que leur ecart peut valoir au moins et au plus
  /** La place que prend cette image, en cases. Un inconnu compte pour quelqu'un d'ordinaire. */
  const largeur = (id) => (CARRURES[sans(id)] || CASE - JEU * CASE) * de(id) / CASE;
  /** De combien ces deux-la doivent s'ecarter pour ne pas se marcher dessus : plus ils sont larges, plus ils se suivent de loin. */
  const ecart = (devant, derriere) => borner((largeur(devant) + largeur(derriere)) / 2 + JEU, ECARTS);

  return { CM, COMME, FORMES, POSTURES, COLOSSES, HABITANTS, cm, de, colosse, dessus, largeur, ecart };
})(typeof CORPS !== 'undefined' ? CORPS : require('../assets/corps.js'), typeof CARRURES !== 'undefined' ? CARRURES : require('../assets/carrures.js'));
if (typeof module !== 'undefined') module.exports = STATURES;
