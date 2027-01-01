// Ce qu'on achete dans les boutiques des grandes villes (boutiques.js), pour douze ou vingt-quatre heures. Quatre genres :
// Douze articles par ville : sept sont en vente, cinq attendent leur tour, voir BOUTIQUES.rayon. L'ordre compte : c'est leur rang dans le roulement.
// « bonus » (un plat, un equipement), « passif » (pour qui n'en a pas), « lecon » (une attaque de plus), un de chaque au plus par personne ; et « equipage », pour tout le bord : berrys, experience, tournees moins cheres.
// Un membre porte `emplettes` : { bonus, passif, lecon }, une partie porte `aubaine` ; chacun { cle, fin }, fin en millisecondes. Une valeur abimee ou une horloge reculee ne donne rien.
// Rien de tout cela ne compte au Classe ni dans les duels en ligne : la, personne n'arrive avec de quoi acheter mieux que l'autre. Ceux d'en face ne montent pas avec, voir DANGER. Fonctions pures.
var EMPLETTES = (function (GENS) {
  'use strict';

  const HEURE = 36e5, DUREES = [12, 24], GENRES = ['bonus', 'passif', 'lecon'], SORTES = ['bonus', 'equipage', 'lecon', 'passif']; // DUREES : en heures. GENRES : ce qu'une personne porte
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
    l_soupe: { ville: 'lanterne', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Soupe du bout du monde', texte: 'On la sert à ceux qui partent. On la garde au chaud pour ceux qui reviennent.', effet: { regen: 0.02 } },
    l_greement: { ville: 'lanterne', rayon: 'atelier', genre: 'bonus', icone: 'gants', nom: 'Gants de gréement', texte: 'De la corde plein les paumes. Rien ne t\'échappe des mains.', effet: { vit: 2, def: 1.03 } },
    l_criee: { ville: 'lanterne', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'La part de la criée', texte: 'Le vendeur de poisson sait qui paie, et combien.', effet: { ecus: 0.18 } },
    l_envol: { ville: 'lanterne', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du cordage', texte: 'On attrape un bout, on saute du quai, on atterrit sur quelqu\'un.', attaque: ['Saut du quai', 'choc', 'bond'] },
    l_vigie: { ville: 'lanterne', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'L\'œil de la vigie', texte: 'Là-haut, on voit venir tout le monde. Même par-derrière.', effet: { vigilant: true, vit: 1 } },
    // Nanohana, Alabasta
    s_dattes: { ville: 'sablier', rayon: 'table', genre: 'bonus', icone: 'beignet', nom: 'Beignets de dattes', texte: 'Du miel, des dattes, encore du miel. De quoi traverser le désert.', effet: { regen: 0.02 } },
    s_epices: { ville: 'sablier', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Ragoût aux épices rouges', texte: 'On pleure, on transpire, puis on a envie de se battre.', effet: { atk: 1.05 } },
    s_parfum: { ville: 'sablier', rayon: 'atelier', genre: 'bonus', icone: 'fiole', nom: 'Parfum de Nanohana', texte: 'Si fort que l\'ennemi ferme les yeux. Ça laisse le temps de bouger.', effet: { depart: ['esquive'] } },
    s_voile: { ville: 'sablier', rayon: 'atelier', genre: 'bonus', icone: 'etoffe', nom: 'Voile du désert', texte: 'Il protège du soleil, du sable et des coups de travers.', effet: { def: 1.06 } },
    s_mirage: { ville: 'sablier', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le pas du mirage', texte: 'On croit te voir ici. Tu es déjà là-bas.', effet: { retour: ['esquive'] } },
    s_lame: { ville: 'sablier', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de la garde royale', texte: 'Un vieux garde d\'Alubarna enseigne son geste à l\'ombre.', attaque: ['Lame du désert', 'lame', 'ligne:saigne'] },
    s_troc: { ville: 'sablier', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Thé des marchands', texte: 'Trois verres, et l\'on te montre comment marchander.', effet: { ecus: 0.2 } },
    s_eau: { ville: 'sablier', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Eau de Yuba', texte: 'Une gorgée, tirée d\'un puits que personne n\'a voulu abandonner.', effet: { elan: 1 } },
    s_pierre: { ville: 'sablier', rayon: 'atelier', genre: 'bonus', icone: 'lame', nom: 'Pierre à aiguiser d\'Alubarna', texte: 'Du grès rouge. Il mange l\'acier, et l\'acier en redemande.', effet: { atk: 1.05 } },
    s_contes: { ville: 'sablier', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Contes du caravanier', texte: 'Il a traversé le désert mille fois. Il a mille histoires, dont trois vraies.', effet: { xp: 0.15 } },
    s_tempete: { ville: 'sablier', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon des vents de sable', texte: 'On tourne, on tourne, et le désert vient à toi.', attaque: ['Gorge des sables', 'souffle', 'aspire:ralenti'] },
    s_soif: { ville: 'sablier', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'La soif du désert', texte: 'Ici, on ne laisse rien perdre. Pas même un coup.', effet: { vol: 0.06 } },
    // Water Seven
    e_viande: { ville: 'serre', rayon: 'table', genre: 'bonus', icone: 'viande', nom: 'Viande à l\'eau', texte: 'Attendrie dans l\'eau de Water Seven. Elle fond toute seule.', effet: { pv: 1.07 } },
    e_cola: { ville: 'serre', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Caisse de cola', texte: 'Un cyborg du chantier ne jure que par ça.', effet: { elan: 1 } },
    e_gants: { ville: 'serre', rayon: 'atelier', genre: 'bonus', icone: 'gants', nom: 'Gants de charpentier', texte: 'Ceux des chantiers Galley-La. Ils ont soulevé des mâts.', effet: { atk: 1.05 } },
    e_masque: { ville: 'serre', rayon: 'atelier', genre: 'bonus', icone: 'masque', nom: 'Masque de carnaval', texte: 'Personne ne sait où tu regardes, ni quand tu frappes.', effet: { vit: 2, dos: 0.08 } },
    e_ressac: { ville: 'serre', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le ressac', texte: 'L\'eau recule, puis elle revient. Fais pareil.', effet: { poussee: 1, choc: 1.15 } },
    e_maree: { ville: 'serre', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de la grande marée', texte: 'Ici, la mer monte sur les toits une fois l\'an. On apprend d\'elle.', attaque: ['Grande marée', 'souffle', 'balaye'] },
    e_pourboire: { ville: 'serre', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Tablée du maire', texte: 'Assis à sa table, on entend où dort l\'argent.', effet: { ecus: 0.2 } },
    e_pagure: { ville: 'serre', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Pagure du canal farci', texte: 'Le même que sur la table du maire. En plus petit, et en moins cher.', effet: { atk: 1.05 } },
    e_tablier: { ville: 'serre', rayon: 'atelier', genre: 'bonus', icone: 'etoffe', nom: 'Tablier de cuir', texte: 'Il a reçu des clous, des copeaux et deux mâts. Il va bien.', effet: { def: 1.07 } },
    e_ardoise: { ville: 'serre', rayon: 'table', genre: 'equipage', icone: 'tonneau', nom: 'Ardoise du chantier', texte: 'Les charpentiers boivent ici depuis toujours. On t\'inscrit sur leur ardoise.', effet: { tarif: 0.12 } },
    e_maillet: { ville: 'serre', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du grand maillet', texte: 'Pour enfoncer un clou, il faut viser. Pour le reste, il suffit de taper.', attaque: ['Coup de maillet', 'choc', 'marteau'] },
    e_epaules: { ville: 'serre', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Les épaules du charpentier', texte: 'On porte des quilles de navire. Alors, une bousculade...', effet: { inebranlable: true, def: 1.04 } },
    // Sabaody
    b_beignets: { ville: 'ambrelune', rayon: 'table', genre: 'bonus', icone: 'beignet', nom: 'Beignets du parc', texte: 'Encore chauds, glissés dans une bulle pour ne pas refroidir.', effet: { pv: 1.07 } },
    b_glace: { ville: 'ambrelune', rayon: 'table', genre: 'bonus', icone: 'glace', nom: 'Glace aux trois bulles', texte: 'Une boule, une bulle, une boule. Le cœur repart à neuf.', effet: { regen: 0.025 } },
    b_bulle: { ville: 'ambrelune', rayon: 'atelier', genre: 'bonus', icone: 'bulle', nom: 'Bulle de poche', texte: 'La résine des mangroves. Elle porte sur l\'eau et amortit les coups.', effet: { def: 1.05, nage: true } },
    b_vernis: { ville: 'ambrelune', rayon: 'atelier', genre: 'bonus', icone: 'fiole', nom: 'Vernis de revêtement', texte: 'Le même que pour les navires. Une couche, pas deux.', effet: { def: 1.07 } },
    b_resine: { ville: 'ambrelune', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Peau de résine', texte: 'Une fine couche. Les coups de loin glissent dessus.', effet: { subit: { facteur: 0.88, si: 'loin' } } },
    b_captive: { ville: 'ambrelune', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de l\'enduiseur', texte: 'Souffler une bulle, c\'est facile. Y enfermer quelqu\'un, moins.', attaque: ['Bulle captive', 'souffle', 'harpon:ralenti'] },
    b_ardoise: { ville: 'ambrelune', rayon: 'table', genre: 'equipage', icone: 'tonneau', nom: 'Ardoise du bar', texte: 'La patronne d\'à côté te fait un prix. Ne la fais pas attendre.', effet: { tarif: 0.12 } },
    b_barbe: { ville: 'ambrelune', rayon: 'table', genre: 'bonus', icone: 'bonbon', nom: 'Barbe à papa du manège', texte: 'Si légère qu\'on a dû l\'attacher au comptoir.', effet: { vit: 3 } },
    b_enduit: { ville: 'ambrelune', rayon: 'atelier', genre: 'bonus', icone: 'gants', nom: 'Gants d\'enduiseur', texte: 'La résine colle aux doigts. Le coup colle à l\'adversaire.', effet: { atk: 1.05 } },
    b_jeton: { ville: 'ambrelune', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Table des joueurs', texte: 'Ils connaissent toutes les machines du parc. Surtout celles qui paient.', effet: { ecus: 0.21 } },
    b_manege: { ville: 'ambrelune', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de la grande roue', texte: 'Tout tourne, à Sabaody. Tourne plus vite que les autres.', attaque: ['Grande roue', 'lame', 'tour'] },
    b_leger: { ville: 'ambrelune', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le pas sur les bulles', texte: 'Ceux d\'ici vont au marché en sautant de bulle en bulle.', effet: { mouvement: 1 } },
    // Ile des hommes-poissons
    m_gateau: { ville: 'miroirs', rayon: 'table', genre: 'bonus', icone: 'gateau', nom: 'Gâteau aux algues sucrées', texte: 'La reine mère en a envoyé un chargement à Big Mom. Il en restait.', effet: { pv: 1.07 } },
    m_bonbons: { ville: 'miroirs', rayon: 'table', genre: 'bonus', icone: 'bonbon', nom: 'Bonbons de la fabrique', texte: 'Dix tonnes par mois. Un seul suffit à courir toute la journée.', effet: { elan: 1 } },
    m_ecaille: { ville: 'miroirs', rayon: 'atelier', genre: 'bonus', icone: 'bouclier', nom: 'Écaille de roi des mers', texte: 'Tombée toute seule, promis. Rien ne la raye.', effet: { def: 1.07 } },
    m_bandes: { ville: 'miroirs', rayon: 'atelier', genre: 'bonus', icone: 'gants', nom: 'Bandes de karaté', texte: 'Celles des dojos de Ryugu. L\'eau suit le poing.', effet: { inflige: { facteur: 1.08, si: 'contact' } } },
    m_chant: { ville: 'miroirs', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le chant des sirènes', texte: 'Un air qu\'on fredonne sans y penser. Autour de toi, on va mieux.', effet: { soigne: 0.03 } },
    m_paume: { ville: 'miroirs', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de karaté', texte: 'Le maître du dojo frappe l\'eau. C\'est l\'autre qui tombe.', attaque: ['Paume du courant', 'choc', 'gros:brise'] },
    m_perle: { ville: 'miroirs', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Soupe aux perles', texte: 'Compte bien ce qu\'il y a dans ton bol avant d\'avaler.', effet: { ecus: 0.22 } },
    m_tartare: { ville: 'miroirs', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Salade des trois courants', texte: 'Trois algues, trois couleurs. On ne t\'a jamais dit que c\'était bon : c\'est bon pour toi.', effet: { regen: 0.025 } },
    m_palmes: { ville: 'miroirs', rayon: 'atelier', genre: 'bonus', icone: 'bottes', nom: 'Palmes de course', texte: 'Ridicules sur la terre ferme. Et puis on court avec.', effet: { vit: 2, nage: true } },
    m_chansons: { ville: 'miroirs', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Chansons du café', texte: 'Chaque sirène a la sienne. Chacune raconte un naufrage, et comment l\'éviter.', effet: { xp: 0.17 } },
    m_tourbillon: { ville: 'miroirs', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du tourbillon', texte: 'Une nageoire suffit. À défaut, tourne sur le talon.', attaque: ['Tourbillon de Ryugu', 'choc', 'tour:ralenti'] },
    m_banc: { ville: 'miroirs', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'La loi du banc', texte: 'Un poisson seul se fait manger. Mille poissons, on les contourne.', effet: { abrite: 0.93, nage: true } },
    // Dressrosa
    d_paella: { ville: 'marche', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Paella de l\'Acacia', texte: 'Servie dans la poêle, pour quatre. Ou pour un seul pirate.', effet: { pv: 1.08 } },
    d_vin: { ville: 'marche', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Jus de raisin des arènes', texte: 'Les gladiateurs en boivent avant d\'entrer. Et après, s\'ils sortent.', effet: { vol: 0.05 } },
    d_rose: { ville: 'marche', rayon: 'atelier', genre: 'bonus', icone: 'fleur', nom: 'Rose de la passion', texte: 'Une danseuse y a laissé un baiser. On se bat mieux avec.', effet: { atk: 1.06 } },
    d_ecu: { ville: 'marche', rayon: 'atelier', genre: 'bonus', icone: 'bouclier', nom: 'Petit écu du Colisée', texte: 'Des pointes partout. Le public adore.', effet: { epines: 0.08, def: 1.04 } },
    d_arene: { ville: 'marche', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'La rage de l\'arène', texte: 'Plus la foule crie, moins on sent les coups.', effet: { inflige: { facteur: 1.2, si: 'blesse' } } },
    d_estoc: { ville: 'marche', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du gladiateur', texte: 'Trois mille combats, une seule victoire. Il t\'apprend celle-là.', attaque: ['Estoc du Colisée', 'lame', 'charge'] },
    d_pari: { ville: 'marche', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Paella des parieurs', texte: 'À cette table, tout le monde connaît le gagnant de ce soir.', effet: { ecus: 0.25 } },
    d_churros: { ville: 'marche', rayon: 'table', genre: 'bonus', icone: 'beignet', nom: 'Churros de l\'arène', texte: 'Vendus par cornets de vingt. Personne n\'en a jamais rapporté.', effet: { atk: 1.05, vit: 1 } },
    d_cape: { ville: 'marche', rayon: 'atelier', genre: 'bonus', icone: 'etoffe', nom: 'Cape de gladiateur', texte: 'On la jette, l\'autre frappe dedans. Un vieux truc, toujours bon.', effet: { depart: ['esquive'], vit: 1 } },
    d_recits: { ville: 'marche', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Récits de gladiateurs', texte: 'Ils ont tous battu un géant. Écoute bien : l\'un d\'eux dit vrai.', effet: { xp: 0.18 } },
    d_taureau: { ville: 'marche', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du taureau', texte: 'Baisse la tête. Cours. Ne réfléchis surtout pas.', attaque: ['Charge du taureau', 'choc', 'ruee'] },
    d_cuir: { ville: 'marche', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le cuir de l\'arène', texte: 'Mille combats laissent une peau dure, et qui pique.', effet: { epines: 0.1, pv: 1.03 } },
    // Whole Cake
    c_piece: { ville: 'fonderie', rayon: 'table', genre: 'bonus', icone: 'gateau', nom: 'Part de pièce montée', texte: 'À manger vite : la propriétaire de l\'île a de l\'odorat.', effet: { pv: 1.08 } },
    c_the: { ville: 'fonderie', rayon: 'table', genre: 'bonus', icone: 'tasse', nom: 'Thé de l\'heure du thé', texte: 'Trois sucres. La théière a insisté.', effet: { elan: 1, regen: 0.015 } },
    c_sucre: { ville: 'fonderie', rayon: 'atelier', genre: 'bonus', icone: 'lame', nom: 'Lame de sucre d\'orge', texte: 'Elle colle à la plaie. C\'est très méchant, et ça sent la fraise.', effet: { atk: 1.06 } },
    c_biscuit: { ville: 'fonderie', rayon: 'atelier', genre: 'bonus', icone: 'bouclier', nom: 'Plastron de biscuit', texte: 'Cuit trois fois. Il croustille, mais il tient.', effet: { def: 1.08 } },
    c_faim: { ville: 'fonderie', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'L\'appétit de la famille', texte: 'Chaque adversaire en moins, c\'est une part en plus.', effet: { soinKo: 0.15 } },
    c_dragees: { ville: 'fonderie', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du confiseur', texte: 'Il pleut des bonbons, ici. Lui, il choisit où.', attaque: ['Pluie de dragées', 'tir', 'zone'] },
    c_gouter: { ville: 'fonderie', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Invitation au goûter', texte: 'Les anciens racontent, les petits écoutent. Reprends du thé.', effet: { xp: 0.18 } },
    c_macaron: { ville: 'fonderie', rayon: 'table', genre: 'bonus', icone: 'bonbon', nom: 'Macarons de la garde', texte: 'Les soldats en remplissent leur armure. C\'est moins lourd que du fer.', effet: { def: 1.07 } },
    c_reglisse: { ville: 'fonderie', rayon: 'atelier', genre: 'bonus', icone: 'lame', nom: 'Canne en réglisse', texte: 'Souple, noire, sournoise. Elle arrive toujours par-derrière.', effet: { dos: 0.12, vit: 1 } },
    c_boite: { ville: 'fonderie', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Boîte à gâteaux', texte: 'Sous les gâteaux, il y a des pièces. Quelqu\'un les a oubliées. Mange vite.', effet: { ecus: 0.25 } },
    c_berceuse: { ville: 'fonderie', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon de la berceuse', texte: 'Un air de boîte à musique. Les plus forts ronflent les premiers.', attaque: ['Berceuse sucrée', 'souffle', 'sommeil'] },
    c_moelleux: { ville: 'fonderie', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le moelleux', texte: 'On appuie, ça s\'enfonce. On retire, ça revient.', effet: { garde: 0.85, regen: 0.015 } },
    // La capitale des Fleurs, Wano
    w_oden: { ville: 'quilles', rayon: 'table', genre: 'bonus', icone: 'bol', nom: 'Oden bouillant', texte: 'Le plat qui a donné son nom à un seigneur. Il se mange debout.', effet: { pv: 1.07, regen: 0.02 } },
    w_sake: { ville: 'quilles', rayon: 'table', genre: 'bonus', icone: 'bouteille', nom: 'Saké des fleurs', texte: 'On le partage, et l\'on devient frères. C\'est la coutume.', effet: { atk: 1.04, vit: 2 } },
    w_poudre: { ville: 'quilles', rayon: 'atelier', genre: 'bonus', icone: 'lame', nom: 'Poudre à polir', texte: 'Le secret des forgerons de Wano : de la patience, et cette poudre.', effet: { atk: 1.06 } },
    w_charme: { ville: 'quilles', rayon: 'atelier', genre: 'bonus', icone: 'charme', nom: 'Charme du renard', texte: 'Accroché à la ceinture. Le premier coup passe toujours à côté.', effet: { depart: ['esquive'], def: 1.04 } },
    w_souffle: { ville: 'quilles', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le second souffle', texte: 'Un samouraï ne s\'arrête pas au premier.', effet: { enchaine: true } },
    w_aube: { ville: 'quilles', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du dégainé', texte: 'La lame sort, la lame rentre. Entre les deux, il s\'est passé quelque chose.', attaque: ['Dégainé de l\'aube', 'lame', 'rayon:saigne'] },
    w_tanuki: { ville: 'quilles', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'Bol du tanuki', texte: 'La statue devant la porte a une bourse. La tienne aussi va gonfler.', effet: { ecus: 0.28 } },
    w_dango: { ville: 'quilles', rayon: 'table', genre: 'bonus', icone: 'brochette', nom: 'Dango des trois couleurs', texte: 'Une couleur pour la neige, une pour les fleurs, une pour l\'été.', effet: { elan: 1, vit: 1 } },
    w_sandales: { ville: 'quilles', rayon: 'atelier', genre: 'bonus', icone: 'bottes', nom: 'Sandales de messager', texte: 'Le courrier de la capitale ne s\'arrête jamais. Ses sandales non plus.', effet: { vit: 3 } },
    w_veillee: { ville: 'quilles', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Veillée au coin du feu', texte: 'Les anciens parlent des neuf ombres et du château. Personne ne dort.', effet: { xp: 0.19 } },
    w_regard: { ville: 'quilles', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon du regard', texte: 'La lame reste au fourreau. Ce sont les yeux qui coupent.', attaque: ['Regard du démon', 'lame', 'aura:affaibli'] },
    w_geste: { ville: 'quilles', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le geste juste', texte: 'Mille ans à répéter le même coup. Le premier est toujours parfait.', effet: { inflige: { facteur: 1.12, si: 'ciblePleine' } } },
    // Elbaf
    g_rot: { ville: 'col', rayon: 'table', genre: 'bonus', icone: 'viande', nom: 'Rôti de géant', texte: 'La plus petite part disponible. Elle pèse quarante kilos.', effet: { pv: 1.09 } },
    g_hydromel: { ville: 'col', rayon: 'table', genre: 'bonus', icone: 'chope', nom: 'Hydromel d\'Elbaf', texte: 'Une chope de géant : on boit au bord, avec une échelle.', effet: { elan: 1, atk: 1.03 } },
    g_rune: { ville: 'col', rayon: 'atelier', genre: 'bonus', icone: 'rune', nom: 'Rune de guerre', texte: 'Gravée pour toi par un vieux guerrier. Elle est chaude.', effet: { atk: 1.07 } },
    g_fourrure: { ville: 'col', rayon: 'atelier', genre: 'bonus', icone: 'etoffe', nom: 'Col de fourrure', texte: 'Un poil de loup géant suffit pour en faire trois.', effet: { def: 1.09 } },
    g_honneur: { ville: 'col', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'L\'honneur des guerriers', texte: 'Ici, on ne choisit que des adversaires plus grands que soi.', effet: { inflige: { facteur: 1.12, si: 'superieur' } } },
    g_colere: { ville: 'col', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon des géants', texte: 'Frapper le sol. Très fort. C\'est tout, et c\'est déjà beaucoup.', attaque: ['Colère d\'Elbaf', 'choc', 'seisme'] },
    g_banquet: { ville: 'col', rayon: 'table', genre: 'equipage', icone: 'livre', nom: 'Banquet des géants', texte: 'Une nuit de sagas. Au matin, on se sent plus grand.', effet: { xp: 0.2 } },
    g_fromage: { ville: 'col', rayon: 'table', genre: 'bonus', icone: 'gateau', nom: 'Fromage de chèvre géante', texte: 'Une tranche fait un lit. On peut aussi la manger.', effet: { def: 1.05, regen: 0.02 } },
    g_corne: { ville: 'col', rayon: 'atelier', genre: 'bonus', icone: 'charme', nom: 'Petite corne de guerre', texte: 'Petite pour eux. Toi, tu la portes dans le dos.', effet: { elan: 1, def: 1.04 } },
    g_butin: { ville: 'col', rayon: 'table', genre: 'equipage', icone: 'bourse', nom: 'La part du butin', texte: 'Chez les géants, tout se partage à table. Même les vieux trésors.', effet: { ecus: 0.28 } },
    g_haches: { ville: 'col', rayon: 'atelier', genre: 'lecon', icone: 'parchemin', nom: 'Leçon des cent haches', texte: 'On les lance toutes en l\'air. Après, on regarde où ça retombe.', attaque: ['Pluie de haches', 'lame', 'deluge'] },
    g_sang: { ville: 'col', rayon: 'parure', genre: 'passif', icone: 'amulette', nom: 'Le sang des géants', texte: 'Une goutte, dit la légende. Une goutte à eux, c\'est un seau.', effet: { pv: 1.08, poussee: 1 } },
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

  return { HEURE, DUREES, GENRES, SORTES, LISTE, CLES, LECONS, lire, lecon, dire, don, cleDe, actif, dons, donner, aubaine, feter, somme, temps, reste };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = EMPLETTES;
