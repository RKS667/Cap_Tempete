// Les attaques de chaque personnage : une attaque simple (gratuite) et deux techniques.
// Pour changer un nom ou un chiffre, c'est ici.
var ARSENAL = (function (GENS, EVOLUTIONS, PROPRES) {
  'use strict';

  const NATURES = {
    choc: { nom: 'Choc' }, lame: { nom: 'Lame' }, feu: { nom: 'Feu' }, foudre: { nom: 'Foudre' },
    tir: { nom: 'Tir' }, souffle: { nom: 'Souffle' }, // vent, sable, fumee, ondes
  };

  const TOUS = 10; // portee d'un soin pour toute l'equipe : d'un coin du terrain a l'autre
  // forme : cible (une unite), ligne, tour (autour de soi), zone (croix), charge, soin, cri (allies proches), permute
  const simple = (nom, nature, texte) => ({ nom, nature, texte });
  const tech = (nom, nature, forme, portee, puissance, cout, plus, texte) => ({ nom, nature, forme, portee, puissance, cout, ...plus, texte });
  const cri = (nom, nature, portee, etat, cout, texte) => ({ nom, nature, forme: 'cri', portee, etat, cout, texte });
  const soin = (nom, nature, portee, part, cout, plus, texte) => ({ nom, nature, forme: 'soin', portee, soin: part, cout, ...plus, texte });

  const PAR_PERSO = {
    // --- soldats, puis Urouge et Karasu : peu de noms officiels, on decrit le geste
    marine_recrue: [
      simple('Direct réglementaire', 'choc', 'Un coup de poing appris à la caserne.'),
      tech('Coup de crosse', 'choc', 'cible', 1, 1.45, 2, { pousse: 1 }, 'Frappe et repousse d\'une case.'),
      cri('Rangs serrés', 'choc', 1, 'bouclier', 3, 'Protège les alliés voisins.')],
    marine_sabreur: [
      simple('Taille au sabre', 'lame', 'Un coup de sabre d\'ordonnance.'),
      tech('Estoc', 'lame', 'cible', 1, 1.35, 2, { etat: 'saigne' }, 'Une pointe précise qui fait saigner.'),
      tech('Fente d\'abordage', 'lame', 'ligne', 3, 1.3, 3, {}, 'Traverse 3 cases en ligne droite.')],
    pirate_recrue: [
      simple('Coup de poing', 'choc', 'Simple, mais ça marche.'),
      tech('Crochet de taverne', 'choc', 'cible', 1, 1.45, 2, { pousse: 1 }, 'Frappe et repousse d\'une case.'),
      tech('À l\'abordage', 'choc', 'charge', 4, 1.3, 2, { pousse: 1 }, 'Fonce en ligne droite et bouscule la cible.')],
    pirate_tireur: [
      simple('Coup de pistolet', 'tir', 'Une balle, de loin.'),
      tech('Tir ajusté', 'tir', 'cible', 5, 1.35, 2, {}, 'Un tir à très longue portée.'),
      tech('Volée de plomb', 'tir', 'zone', 4, 1.05, 3, {}, 'Arrose une croix de 5 cases.')],
    hache: [
      simple('Coup de hache', 'lame', 'Lourd et direct.'),
      tech('Moulinet de hache', 'lame', 'tour', 1, 1.15, 3, {}, 'Touche tous les ennemis autour de soi.'),
      tech('Fend-crâne', 'choc', 'cible', 1, 1.35, 3, { etat: 'sonne' }, 'Peut sonner : la cible perd son tour.')],
    arbalete: [
      simple('Carreau d\'arbalète', 'tir', 'Un trait silencieux.'),
      tech('Carreau perforant', 'tir', 'cible', 4, 1.25, 2, { etat: 'brise' }, 'Perce l\'armure : la cible encaisse moins bien.'),
      tech('Pointe empoisonnée', 'tir', 'cible', 4, 1.2, 2, { etat: 'affaibli' }, 'Le poison baisse les dégâts de la cible.')],
    revolutionnaire: [
      simple('Coup de pilier', 'choc', 'Un morceau de colonne, manié comme une massue.'),
      tech('Bélier de pierre', 'choc', 'ligne', 2, 1.3, 2, { pousse: 1 }, 'Le pilier en avant : frappe 2 cases et repousse d\'une case.'),
      tech('Inga Zarashi', 'choc', 'cible', 1, 2.05, 5, { pousse: 1 }, 'Ses muscles gonflent des coups reçus, et il les rend tous.')],
    revo_tireur: [
      simple('Karasusu', 'souffle', 'Un oiseau de suie fond sur la cible.'),
      tech('Karasu Renkon', 'souffle', 'zone', 4, 1.05, 3, {}, 'Une volée noire s\'abat sur une croix de 5 cases.'),
      tech('Obelisusu', 'souffle', 'ligne', 4, 1.1, 3, { etat: 'ralenti' }, 'Un nuage noir balaie 4 cases et ralentit ceux qui s\'y trouvent.')],

    // --- chapeaux de paille
    luffy: [
      simple('Gomu Gomu no Pistol', 'choc', 'Un direct au bras étiré.'),
      tech('Gomu Gomu no Gatling', 'choc', 'ligne', 3, 1.3, 3, {}, 'Une pluie de poings sur 3 cases.'),
      tech('Gomu Gomu no Bazooka', 'choc', 'cible', 1, 2.2, 5, { pousse: 2 }, 'Les deux paumes d\'un coup. Repousse de 2 cases.')],
    zoro: [
      simple('Oni Giri', 'lame', 'Trois sabres croisés sur la cible.'),
      tech('Tatsu Maki', 'lame', 'tour', 1, 1.05, 3, { etat: 'saigne' }, 'Un tourbillon de lames qui fait saigner autour de soi.'),
      tech('Hyakuhachi Pound Ho', 'lame', 'ligne', 5, 1.7, 5, {}, 'Une entaille volante qui traverse 5 cases.')],
    nami: [
      simple('Gust Sword', 'souffle', 'Une rafale tirée de son bâton.'),
      tech('Thunderbolt Tempo', 'foudre', 'zone', 4, 1.35, 4, { etat: 'sonne' }, 'La foudre tombe sur une croix et peut sonner.'),
      cri('Mirage Tempo', 'souffle', 2, 'esquive', 3, 'Des reflets trompent l\'ennemi.')],
    prince: [
      simple('Collier Shoot', 'choc', 'Un coup de pied à la nuque.'),
      tech('Mouton Shot', 'choc', 'charge', 4, 1.4, 2, { pousse: 1 }, 'S\'élance et envoie valser la cible.'),
      tech('Flambage Shot', 'feu', 'cible', 1, 1.75, 3, { etat: 'brule' }, 'Un coup de pied chauffé à blanc, qui brûle.')],

    // --- pirates, corsaires et Marine
    bellamy: [
      simple('Coup à ressort', 'choc', 'Une détente sur des jambes en ressort.'),
      tech('Spring Hopper', 'choc', 'charge', 5, 1.15, 2, { soi: 'rapide' }, 'Rebondit jusqu\'à la cible et devient rapide.'),
      tech('Spring Death Knock', 'choc', 'cible', 1, 1.65, 3, { pousse: 1 }, 'Le bras se comprime, puis part d\'un coup.')],
    smoker: [
      simple('White Blow', 'souffle', 'Un poing de fumée, à distance.'),
      tech('White Snake', 'souffle', 'ligne', 3, 1.2, 3, { etat: 'ralenti' }, 'Une fumée qui s\'enroule et ralentit.'),
      tech('White Out', 'souffle', 'zone', 3, 0.95, 4, { etat: 'sonne' }, 'Enferme une croix dans la fumée. Peut sonner.')],
    crocodile: [
      simple('Barján', 'souffle', 'Une lame de sable en croissant.'),
      tech('Sables', 'souffle', 'zone', 3, 1.05, 3, { etat: 'affaibli' }, 'Une tempête de sable qui affaiblit.'),
      tech('Desert Spada', 'lame', 'ligne', 4, 1.35, 4, { etat: 'saigne' }, 'Le sable tranche 4 cases et fait saigner.')],
    law: [
      // secours : en frappant, rend `soin` aux n allies les plus blesses, ou qu'ils soient ; il peut aussi viser l'un d'eux, sans frapper
      { ...simple('Amputate', 'lame', 'Une coupe nette, et sa Room recoud les siens : 15 % des PV aux deux alliés les plus blessés, où qu\'ils soient. Il peut aussi viser un allié, sans frapper. Ne rapporte pas d\'élan.'), secours: 2, soin: 0.15, sansElan: true },
      tech('Shambles', 'lame', 'permute', 4, 0.9, 2, { recoud: 0.07 }, 'Échange de place. Blesse un ennemi, ou rend 7 % de ses PV à un allié.'), // recoud : la part de ses PV que retrouve un allie dont il prend la place
      tech('Gamma Knife', 'lame', 'cible', 1, 1.6, 3, { etat: 'saigne' }, 'Atteint l\'intérieur : la plaie met du temps à se fermer.')],
    mihawk: [
      simple('Taille de Yoru', 'lame', 'Un seul geste, sans effort.'),
      tech('Kokuto Arahoshi', 'lame', 'cible', 1, 1.4, 2, { etat: 'saigne' }, 'Tombe du ciel, la lame en avant. Fait saigner.'),
      tech('Kokuto Issen', 'lame', 'ligne', 5, 1.7, 5, {}, 'Coupe tout sur 5 cases.')],
    kuma: [
      simple('Pad Ho', 'souffle', 'Une bulle d\'air lancée du coussinet.'),
      tech('Tsuppari Pad Ho', 'souffle', 'ligne', 4, 1.05, 3, { pousse: 2 }, 'Des anneaux d\'air qui repoussent de 2 cases.'),
      tech('Ursus Shock', 'souffle', 'tour', 1, 1.6, 5, { etat: 'sonne' }, 'L\'air comprimé explose tout autour. Peut sonner.')],
    garp: [
      simple('Ai aru Kobushi', 'choc', 'Le poing d\'un grand-père fâché.'),
      tech('Genkotsu Meteor', 'choc', 'cible', 5, 1.4, 3, { pousse: 1 }, 'Un boulet lancé à la main, à très longue portée.'),
      tech('Galaxy Impact', 'choc', 'zone', 2, 1.75, 5, { pousse: 1 }, 'Le poing tombe, l\'onde rase une croix de 5 cases et repousse.')],
    sengoku: [
      simple('Paume dorée', 'choc', 'Une claque de géant.'),
      cri('Garde du Grand Bouddha', 'souffle', 1, 'bouclier', 3, 'Sa stature protège les alliés voisins.'),
      tech('Shogekiha', 'souffle', 'tour', 1, 1.6, 5, { etat: 'sonne' }, 'Une onde balaie tout autour de lui. Peut sonner.')],
    akainu: [
      simple('Meigo', 'feu', 'Une main de magma, à bout portant.'),
      tech('Dai Funka', 'feu', 'ligne', 3, 1.25, 3, { etat: 'brule' }, 'Le sol se fend et la lave jaillit sur 3 cases.'),
      tech('Ryusei Kazan', 'feu', 'zone', 4, 1.3, 5, { etat: 'brule' }, 'Une pluie de magma sur une croix.')],

    // --- freres et famille
    sabo: [
      simple('Coup de tuyau', 'choc', 'Son vieux tuyau, manié depuis l\'enfance.'),
      tech('Ryu no Ibuki', 'choc', 'tour', 1, 1.25, 3, { etat: 'brise' }, 'Fissure le sol et brise la défense autour de soi.'),
      tech('Moeru Ryusoken : Kaen Ryuo', 'feu', 'ligne', 3, 1.4, 4, { etat: 'brule' }, 'Une griffe enflammée qui traverse 3 cases.')],
    ace: [
      simple('Higan', 'feu', 'Des balles de feu tirées du doigt.'),
      tech('Hiken', 'feu', 'ligne', 4, 1.2, 3, { etat: 'brule' }, 'Une gerbe de feu qui balaie 4 cases.'),
      tech('Dai Enkai : Entei', 'feu', 'zone', 3, 1.4, 5, { etat: 'brule' }, 'Des piliers de feu jaillissent sur une croix.')],
    marco: [
      simple('Ongle', 'choc', 'Un coup de serres.'),
      tech('Ho-in', 'choc', 'charge', 4, 1.3, 2, { pousse: 1 }, 'Fond sur la cible, les deux pieds en avant.'),
      soin('Fukkatsu no Aoi Hono', 'feu', TOUS, 0.3, 5, { etendue: 'equipe', purge: true }, 'Rend 30 % des PV à toute l\'équipe, lui compris, et retire les malus.')],
    barbe_blanche: [
      simple('Taille de Murakumogiri', 'lame', 'Un large coup de naginata.'),
      tech('Hakua', 'souffle', 'ligne', 3, 1.3, 4, { etat: 'brise' }, 'L\'air se fend sur 3 cases et brise la défense.'),
      tech('Shima Yurashi', 'souffle', 'tour', 1, 1.6, 5, { etat: 'sonne' }, 'Il empoigne l\'air et tout bascule. Peut sonner.')],

    // --- revolutionnaires
    dragon: [
      simple('Souffle du large', 'souffle', 'Une bourrasque à distance.'),
      tech('Rafale', 'souffle', 'ligne', 4, 1.0, 3, { pousse: 2 }, 'Repousse de 2 cases tout ce qui est en ligne.'),
      tech('Front d\'orage', 'foudre', 'zone', 4, 1.35, 4, { etat: 'sonne' }, 'La foudre frappe une croix et peut sonner.')],
    ivankov: [
      simple('Death Wink', 'souffle', 'Un clin d\'œil qui souffle tout.'),
      cri('Emporio Tension Hormone', 'souffle', 2, 'elan', 3, 'Une piqûre qui dope les alliés proches.'),
      soin('Emporio Chiyu Hormone', 'souffle', 3, 0.3, 3, { etat: 'regen' }, 'Rend 30 % des PV, puis régénère à chaque tour.')],

    // --- empereurs et legendes
    katakuri: [
      simple('Mochi Tsuki', 'lame', 'Un coup de trident à distance.'),
      tech('Yaki Mochi', 'feu', 'ligne', 3, 1.25, 3, { etat: 'brule' }, 'Un poing si rapide qu\'il prend feu.'),
      tech('Zan Giri Mochi', 'choc', 'cible', 2, 2.1, 5, { pousse: 1 }, 'Quatre masses tombent du ciel, coup sur coup.')],
    big_mom: [
      simple('Taille de Napoléon', 'lame', 'Un revers de son épée.'),
      tech('Soul Pocus', 'souffle', 'zone', 3, 1.05, 3, { etat: 'affaibli' }, 'La peur vole les forces dans une croix.'),
      tech('Ikoku', 'lame', 'ligne', 5, 1.65, 5, {}, 'Une onde tranchante sur 5 cases.')],
    shanks: [
      simple('Taille de Gryphon', 'lame', 'Un coup de sabre précis.'),
      tech('Haki des rois', 'souffle', 'tour', 2, 0.85, 4, { etat: 'affaibli' }, 'Sa volonté écrase les ennemis à 2 cases et les affaiblit.'),
      tech('Kamusari', 'lame', 'charge', 4, 1.85, 5, { pousse: 1 }, 'Bondit sur la cible et l\'emporte dans sa lame.')],
    rayleigh: [
      simple('Taille du Roi des ténèbres', 'lame', 'Un geste sûr, sans hâte.'),
      tech('Haki de l\'armement', 'lame', 'cible', 1, 1.55, 2, { etat: 'brise' }, 'Une lame durcie qui brise la défense.'),
      cri('Haki de l\'observation', 'souffle', 2, 'esquive', 3, 'Les alliés proches voient venir le prochain coup.')],
    roger: [
      simple('Taille du Roi des pirates', 'lame', 'Un coup qui a fait le tour du monde.'),
      cri('Appel du capitaine', 'souffle', 2, 'elan', 3, 'Un mot, et tout l\'équipage se relève.'),
      tech('Kamusari', 'lame', 'cible', 1, 2.2, 5, { pousse: 2 }, 'Un seul coup, énorme. Repousse de 2 cases.')],
    kaido: [
      simple('Coup de kanabo', 'choc', 'La massue tombe, le sol suit.'),
      tech('Raimei Hakke', 'choc', 'cible', 1, 1.35, 3, { etat: 'sonne' }, 'Un coup éclair qui peut sonner.'),
      tech('Bolo Breath', 'feu', 'ligne', 4, 1.45, 5, { etat: 'brule' }, 'Un souffle brûlant sur 4 cases.')],
    loki: [
      simple('Coup du prince maudit', 'choc', 'Un coup de géant.'),
      tech('Niflheim', 'choc', 'cible', 1, 1.45, 3, { etat: 'ralenti' }, 'Le froid du marteau fige les jambes.'),
      tech('Ragna Izuchi', 'foudre', 'tour', 1, 1.6, 5, { etat: 'sonne' }, 'La foudre frappe avec le marteau. Peut sonner.')],

    ...GENS.attaques, // ceux de js/gens
  };

  const BASE = { forme: 'cible', puissance: 1, cout: 0 };
  const cle = (id, rang) => id + '_' + rang;
  const ATTAQUES = Object.fromEntries(Object.entries(PAR_PERSO).map(([id, [a]]) => [id, { ...BASE, ...a }]));
  const TECHNIQUES = { ...Object.fromEntries(Object.entries(PAR_PERSO).flatMap(([id, [, ...t]]) => t.map((x, i) => [cle(id, i + 1), EVOLUTIONS.enrichir(cle(id, i + 1), x, PROPRES)]))), ...EVOLUTIONS.TECHNIQUES }; // ce que certaines ont en propre : techniques_propres.js
  const clesDe = (id) => [cle(id, 1), cle(id, 2)];

  return { NATURES, ATTAQUES, TECHNIQUES, clesDe };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof PROPRES !== 'undefined' ? PROPRES : require('./techniques_propres.js'));
if (typeof module !== 'undefined') module.exports = ARSENAL;
