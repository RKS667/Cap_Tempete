// Ce qu'on achete dans les boutiques des grandes villes (boutiques.js), pour douze ou vingt-quatre heures. Quatre genres :
// « bonus » (un plat, un equipement), « passif » (pour qui n'en a pas), « lecon » (une attaque de plus), un de chaque au plus par personne ; et « equipage », pour tout le bord : berrys, experience, tournees moins cheres.
// Un membre porte `emplettes` : { bonus, passif, lecon }, une partie porte `aubaine` ; chacun { cle, fin }, fin en millisecondes. Une valeur abimee ou une horloge reculee ne donne rien.
// Rien de tout cela ne compte au Classe ni dans les duels en ligne : la, personne n'arrive avec de quoi acheter mieux que l'autre. Ceux d'en face ne montent pas avec, voir DANGER. Fonctions pures.
var EMPLETTES = (function (GENS) {
  'use strict';

  const HEURE = 36e5, DUREES = [12, 24], GENRES = ['bonus', 'passif', 'lecon']; // DUREES : en heures
  /** rayon : la boutique qui le vend. icone : voir js/echoppe.js. attaque : [nom, nature, patron], voir GENS.technique. */
  const LISTE = {
    // Loguetown
    l_brochette: { ville: 'lanterne', rayon: 'table', genre: 'bonus', icone: 'brochette', nom: 'Brochettes de la place', texte: 'Grillées face à l\'échafaud. Le cuisinier dit que Roger en avait repris.', effet: { pv: 1.07 } },
    l_tonique: { ville: 'lanterne', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Tonique du départ', texte: 'Le dernier verre avant Grand Line. Il réveille un marin mort.', effet: { vit: 2 } },
    l_huile: { ville: 'lanterne', rayon: 'atelier', genre: 'bonus', icone: 'fiole', nom: 'Huile à lame', texte: 'Une goutte sur le fil, ou sur les poings. Tout glisse mieux.', effet: { atk: 1.05 } },
    l_bottes: { ville: 'lanterne', rayon: 'atelier', genre: 'bonus', icone: 'bottes', nom: 'Bottes de quai', texte: 'Semelles cloutées. On ne recule plus sur un pont mouillé.', effet: { def: 1.06 } },
    l_veine: { ville: 'lanterne', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'La chance du condamné', texte: 'Roger a souri, ici même. Depuis, on dit que la place porte chance.', effet: { sursaut: 0.15 } },
    l_salve: { ville: 'lanterne', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de tir du quai', texte: 'Le vieux canonnier du port montre son coup. Une seule fois.', attaque: ['Salve d\'adieu', 'tir', 'tir'] },
    l_tournee: { ville: 'lanterne', rayon: 'table', genre: 'equipage', icone: 'tonneau', nom: 'Tournée générale', texte: 'Tout le monde boit, tout le monde raconte. On en apprend, des choses.', effet: { xp: 0.15 } },
    // Nanohana, Alabasta
    s_dattes: { ville: 'sablier', rayon: 'table', genre: 'bonus', icone: 'beignet', nom: 'Beignets de dattes', texte: 'Du miel, des dattes, encore du miel. De quoi traverser le désert.', effet: { regen: 0.02 } },
    s_epices: { ville: 'sablier', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Ragoût aux épices rouges', texte: 'On pleure, on transpire, puis on a envie de se battre.', effet: { atk: 1.05 } },
    s_parfum: { ville: 'sablier', rayon: 'atelier', genre: 'bonus', icone: 'fiole', nom: 'Parfum de Nanohana', texte: 'Si fort que l\'ennemi ferme les yeux. Ça laisse le temps de bouger.', effet: { depart: ['esquive'] } },
    s_voile: { ville: 'sablier', rayon: 'atelier', genre: 'bonus', icone: 'etoffe', nom: 'Voile du désert', texte: 'Il protège du soleil, du sable et des coups de travers.', effet: { def: 1.06 } },
    s_mirage: { ville: 'sablier', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le pas du mirage', texte: 'On croit te voir ici. Tu es déjà là-bas.', effet: { retour: ['esquive'] } },
    s_lame: { ville: 'sablier', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de la garde royale', texte: 'Un vieux garde d\'Alubarna enseigne son geste à l\'ombre.', attaque: ['Lame du désert', 'lame', 'ligne:saigne'] },
    s_troc: { ville: 'sablier', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Thé des marchands', texte: 'Trois verres, et l\'on te montre comment marchander.', effet: { ecus: 0.2 } },
    // Water Seven
    e_viande: { ville: 'serre', rayon: 'table', genre: 'bonus', icone: 'viande', nom: 'Viande à l\'eau', texte: 'Attendrie dans l\'eau de Water Seven. Elle fond toute seule.', effet: { pv: 1.07 } },
    e_cola: { ville: 'serre', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Caisse de cola', texte: 'Un cyborg du chantier ne jure que par ça.', effet: { elan: 1 } },
    e_gants: { ville: 'serre', rayon: 'atelier', genre: 'bonus', icone: 'gants', nom: 'Gants de charpentier', texte: 'Ceux des chantiers Galley-La. Ils ont soulevé des mâts.', effet: { atk: 1.05 } },
    e_masque: { ville: 'serre', rayon: 'atelier', genre: 'bonus', icone: 'masque', nom: 'Masque de carnaval', texte: 'Personne ne sait où tu regardes, ni quand tu frappes.', effet: { vit: 2, dos: 0.08 } },
    e_ressac: { ville: 'serre', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le ressac', texte: 'L\'eau recule, puis elle revient. Fais pareil.', effet: { poussee: 1, choc: 1.15 } },
    e_maree: { ville: 'serre', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de la grande marée', texte: 'Ici, la mer monte sur les toits une fois l\'an. On apprend d\'elle.', attaque: ['Grande marée', 'souffle', 'balaye'] },
    e_pourboire: { ville: 'serre', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Tablée du maire', texte: 'Assis à sa table, on entend où dort l\'argent.', effet: { ecus: 0.2 } },
    // Sabaody
    b_beignets: { ville: 'ambrelune', rayon: 'table', genre: 'bonus', icone: 'beignet', nom: 'Beignets du parc', texte: 'Encore chauds, glissés dans une bulle pour ne pas refroidir.', effet: { pv: 1.07 } },
    b_glace: { ville: 'ambrelune', rayon: 'table', genre: 'bonus', icone: 'glace', nom: 'Glace aux trois bulles', texte: 'Une boule, une bulle, une boule. Le cœur repart à neuf.', effet: { regen: 0.025 } },
    b_bulle: { ville: 'ambrelune', rayon: 'atelier', genre: 'bonus', icone: 'bulle', nom: 'Bulle de poche', texte: 'La résine des mangroves. Elle porte sur l\'eau et amortit les coups.', effet: { def: 1.05, nage: true } },
    b_vernis: { ville: 'ambrelune', rayon: 'atelier', genre: 'bonus', icone: 'fiole', nom: 'Vernis de revêtement', texte: 'Le même que pour les navires. Une couche, pas deux.', effet: { def: 1.07 } },
    b_resine: { ville: 'ambrelune', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Peau de résine', texte: 'Une fine couche. Les coups de loin glissent dessus.', effet: { subit: { facteur: 0.88, si: 'loin' } } },
    b_captive: { ville: 'ambrelune', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de l\'enduiseur', texte: 'Souffler une bulle, c\'est facile. Y enfermer quelqu\'un, moins.', attaque: ['Bulle captive', 'souffle', 'harpon:ralenti'] },
    b_ardoise: { ville: 'ambrelune', rayon: 'table', genre: 'equipage', icone: 'tonneau', nom: 'Ardoise du bar', texte: 'La patronne d\'à côté te fait un prix. Ne la fais pas attendre.', effet: { tarif: 0.12 } },
    // Ile des hommes-poissons
    m_gateau: { ville: 'miroirs', rayon: 'table', genre: 'bonus', icone: 'gateau', nom: 'Gâteau aux algues sucrées', texte: 'La reine mère en a envoyé un chargement à Big Mom. Il en restait.', effet: { pv: 1.07 } },
    m_bonbons: { ville: 'miroirs', rayon: 'table', genre: 'bonus', icone: 'bonbon', nom: 'Bonbons de la fabrique', texte: 'Dix tonnes par mois. Un seul suffit à courir toute la journée.', effet: { elan: 1 } },
    m_ecaille: { ville: 'miroirs', rayon: 'atelier', genre: 'bonus', icone: 'bouclier', nom: 'Écaille de roi des mers', texte: 'Tombée toute seule, promis. Rien ne la raye.', effet: { def: 1.07 } },
    m_bandes: { ville: 'miroirs', rayon: 'atelier', genre: 'bonus', icone: 'gants', nom: 'Bandes de karaté', texte: 'Celles des dojos de Ryugu. L\'eau suit le poing.', effet: { inflige: { facteur: 1.08, si: 'contact' } } },
    m_chant: { ville: 'miroirs', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le chant des sirènes', texte: 'Un air qu\'on fredonne sans y penser. Autour de toi, on va mieux.', effet: { soigne: 0.03 } },
    m_paume: { ville: 'miroirs', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de karaté', texte: 'Le maître du dojo frappe l\'eau. C\'est l\'autre qui tombe.', attaque: ['Paume du courant', 'choc', 'gros:brise'] },
    m_perle: { ville: 'miroirs', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Soupe aux perles', texte: 'Compte bien ce qu\'il y a dans ton bol avant d\'avaler.', effet: { ecus: 0.22 } },
    // Dressrosa
    d_paella: { ville: 'marche', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Paella de l\'Acacia', texte: 'Servie dans la poêle, pour quatre. Ou pour un seul pirate.', effet: { pv: 1.08 } },
    d_vin: { ville: 'marche', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Jus de raisin des arènes', texte: 'Les gladiateurs en boivent avant d\'entrer. Et après, s\'ils sortent.', effet: { vol: 0.05 } },
    d_rose: { ville: 'marche', rayon: 'atelier', genre: 'bonus', icone: 'fleur', nom: 'Rose de la passion', texte: 'Une danseuse y a laissé un baiser. On se bat mieux avec.', effet: { atk: 1.06 } },
    d_ecu: { ville: 'marche', rayon: 'atelier', genre: 'bonus', icone: 'bouclier', nom: 'Petit écu du Colisée', texte: 'Des pointes partout. Le public adore.', effet: { epines: 0.08, def: 1.04 } },
    d_arene: { ville: 'marche', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'La rage de l\'arène', texte: 'Plus la foule crie, moins on sent les coups.', effet: { inflige: { facteur: 1.2, si: 'blesse' } } },
    d_estoc: { ville: 'marche', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du gladiateur', texte: 'Trois mille combats, une seule victoire. Il t\'apprend celle-là.', attaque: ['Estoc du Colisée', 'lame', 'charge'] },
    d_pari: { ville: 'marche', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Paella des parieurs', texte: 'À cette table, tout le monde connaît le gagnant de ce soir.', effet: { ecus: 0.25 } },
    // Whole Cake
    c_piece: { ville: 'fonderie', rayon: 'table', genre: 'bonus', icone: 'gateau', nom: 'Part de pièce montée', texte: 'À manger vite : la propriétaire de l\'île a de l\'odorat.', effet: { pv: 1.08 } },
    c_the: { ville: 'fonderie', rayon: 'table', genre: 'bonus', icone: 'tasse', nom: 'Thé de l\'heure du thé', texte: 'Trois sucres. La théière a insisté.', effet: { elan: 1, regen: 0.015 } },
    c_sucre: { ville: 'fonderie', rayon: 'atelier', genre: 'bonus', icone: 'lame', nom: 'Lame de sucre d\'orge', texte: 'Elle colle à la plaie. C\'est très méchant, et ça sent la fraise.', effet: { atk: 1.06 } },
    c_biscuit: { ville: 'fonderie', rayon: 'atelier', genre: 'bonus', icone: 'bouclier', nom: 'Plastron de biscuit', texte: 'Cuit trois fois. Il croustille, mais il tient.', effet: { def: 1.08 } },
    c_faim: { ville: 'fonderie', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'L\'appétit de la famille', texte: 'Chaque adversaire en moins, c\'est une part en plus.', effet: { soinKo: 0.15 } },
    c_dragees: { ville: 'fonderie', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du confiseur', texte: 'Il pleut des bonbons, ici. Lui, il choisit où.', attaque: ['Pluie de dragées', 'tir', 'zone'] },
    c_gouter: { ville: 'fonderie', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Invitation au goûter', texte: 'Les anciens racontent, les petits écoutent. Reprends du thé.', effet: { xp: 0.18 } },
    // La capitale des Fleurs, Wano
    w_oden: { ville: 'quilles', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Oden bouillant', texte: 'Le plat qui a donné son nom à un seigneur. Il se mange debout.', effet: { pv: 1.07, regen: 0.02 } },
    w_sake: { ville: 'quilles', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Saké des fleurs', texte: 'On le partage, et l\'on devient frères. C\'est la coutume.', effet: { atk: 1.04, vit: 2 } },
    w_poudre: { ville: 'quilles', rayon: 'atelier', genre: 'bonus', icone: 'lame', nom: 'Poudre à polir', texte: 'Le secret des forgerons de Wano : de la patience, et cette poudre.', effet: { atk: 1.06 } },
    w_charme: { ville: 'quilles', rayon: 'atelier', genre: 'bonus', icone: 'charme', nom: 'Charme du renard', texte: 'Accroché à la ceinture. Le premier coup passe toujours à côté.', effet: { depart: ['esquive'], def: 1.04 } },
    w_souffle: { ville: 'quilles', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le second souffle', texte: 'Un samouraï ne s\'arrête pas au premier.', effet: { enchaine: true } },
    w_aube: { ville: 'quilles', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du dégainé', texte: 'La lame sort, la lame rentre. Entre les deux, il s\'est passé quelque chose.', attaque: ['Dégainé de l\'aube', 'lame', 'rayon:saigne'] },
    w_tanuki: { ville: 'quilles', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Bol du tanuki', texte: 'La statue devant la porte a une bourse. La tienne aussi va gonfler.', effet: { ecus: 0.28 } },
    // Elbaf
    g_rot: { ville: 'col', rayon: 'table', genre: 'bonus', icone: 'viande', nom: 'Rôti de géant', texte: 'La plus petite part disponible. Elle pèse quarante kilos.', effet: { pv: 1.09 } },
    g_hydromel: { ville: 'col', rayon: 'table', genre: 'bonus', icone: 'chope', nom: 'Hydromel d\'Elbaf', texte: 'Une chope de géant : on boit au bord, avec une échelle.', effet: { elan: 1, atk: 1.03 } },
    g_rune: { ville: 'col', rayon: 'atelier', genre: 'bonus', icone: 'rune', nom: 'Rune de guerre', texte: 'Gravée pour toi par un vieux guerrier. Elle est chaude.', effet: { atk: 1.07 } },
    g_fourrure: { ville: 'col', rayon: 'atelier', genre: 'bonus', icone: 'etoffe', nom: 'Col de fourrure', texte: 'Un poil de loup géant suffit pour en faire trois.', effet: { def: 1.09 } },
    g_honneur: { ville: 'col', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'L\'honneur des guerriers', texte: 'Ici, on ne choisit que des adversaires plus grands que soi.', effet: { inflige: { facteur: 1.12, si: 'superieur' } } },
    g_colere: { ville: 'col', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon des géants', texte: 'Frapper le sol. Très fort. C\'est tout, et c\'est déjà beaucoup.', attaque: ['Colère d\'Elbaf', 'choc', 'seisme'] },
    g_banquet: { ville: 'col', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Banquet des géants', texte: 'Une nuit de sagas. Au matin, on se sent plus grand.', effet: { xp: 0.2 } },
  };
  const CLES = Object.keys(LISTE), lire = (cle) => (Object.hasOwn(LISTE, cle || '') ? LISTE[cle] : null), PREFIXE = 'emplette@', don = (cle) => PREFIXE + cle, cleDe = (d) => (String(d).startsWith(PREFIXE) ? d.slice(PREFIXE.length) : null);
  /** Les attaques des lecons : { cle du don: technique }. */
  const LECONS = Object.freeze(Object.fromEntries(CLES.filter((c) => LISTE[c].attaque).map((c) => [don(c), GENS.technique(LISTE[c].attaque)]))), lecon = (d) => (Object.hasOwn(LECONS, d) ? LECONS[d] : null);
  const DIRE = { ecus: (v) => `+${v} % de berrys gagnés`, xp: (v) => `+${v} % d'expérience`, tarif: (v) => `Les tournées coûtent ${v} % de moins` };
  /** Ce que cela change, en clair. `raconter` met en mots les effets d'un combat, voir dons.js. */
  function dire(cle, raconter) {
    const { genre, effet } = lire(cle); if (genre === 'lecon') { const t = lecon(don(cle)); return `Nouvelle attaque : ${t.nom}, ${t.cout} élan. ${t.texte}`; }
    return genre === 'equipage' ? Object.entries(effet).map(([k, v]) => DIRE[k](Math.round(v * 100)) + ', pour tout le bord.').join(' ') : raconter(effet);
  }

  const vaut = (x, genre, ms) => { const { cle, fin } = x || {}, l = lire(cle); return l && l.genre === genre && fin > ms && fin - ms <= Math.max(...DUREES) * HEURE ? { cle, fin } : null; };
  /** Ce qu'il a en ce moment dans ce genre : { cle, fin }, ou null. */
  const actif = (m, genre, ms = Date.now()) => vaut(((m && m.emplettes) || {})[genre], genre, ms);
  /** Les dons que cela lui fait. sien : il a deja un passif a lui, celui qu'on achete ne compte pas. */
  const dons = (m, sien = false, ms = Date.now()) => GENRES.filter((g) => g !== 'passif' || !sien).map((g) => actif(m, g, ms)).filter(Boolean).map((x) => don(x.cle));
  /** Lui, avec cela pour tant d'heures. Ce qui remplissait deja cette place s'en va. */
  function donner(m, cle, heures, ms = Date.now()) { const l = lire(cle); return l && GENRES.includes(l.genre) && DUREES.includes(heures) ? { ...m, emplettes: { ...m.emplettes, [l.genre]: { cle, fin: ms + heures * HEURE } } } : m; }
  /** Ce qui vaut pour tout le bord en ce moment, ou null. */
  const aubaine = (p, ms = Date.now()) => vaut(p && p.aubaine, 'equipage', ms);
  const feter = (p, cle, heures, ms = Date.now()) => { const l = lire(cle); return l && l.genre === 'equipage' && DUREES.includes(heures) ? { ...p, aubaine: { cle, fin: ms + heures * HEURE } } : p; };
  /** Ce que l'aubaine ajoute aux gains : « ecus », « xp » ou « tarif », voir navire.js. */
  const somme = (p, effet) => { const la = aubaine(p); return (la && lire(la.cle).effet[effet]) || 0; };
  /** « 23 h », « 40 min » : le temps qu'il reste a { cle, fin }. */
  const temps = (x, ms = Date.now()) => { const n = x ? x.fin - ms : 0; return n <= 0 ? '' : n >= HEURE ? `${Math.floor(n / HEURE)} h` : `${Math.max(1, Math.floor(n / 6e4))} min`; };
  /** Le temps qu'il reste a ce don chez lui. */
  const reste = (m, d, ms = Date.now()) => { const l = lire(cleDe(d)), la = l && actif(m, l.genre, ms); return la && don(la.cle) === d ? temps(la, ms) : ''; };

  return { HEURE, DUREES, GENRES, LISTE, CLES, LECONS, lire, lecon, dire, don, cleDe, actif, dons, donner, aubaine, feter, somme, temps, reste };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = EMPLETTES;
