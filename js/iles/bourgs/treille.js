// Amazon Lily : le village dans la montagne creuse, l'arene, la cour et la salle du trone, la maison de Nyon.
// Boa Hancock, ses soeurs, Marguerite, Aphelandra, Sweet Pea, Nyon et Kikyo viennent du manga ; les paroles et les petites quetes sont de nous.
var BOURG_TREILLE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Hancock ou Marguerite peuvent tenir la barre. Alors une autre porte leur nom, ou une amie parle a leur place.
  const AVANT = '!ile:treille', APRES = 'ile:treille', BOA = 'chef:hancock', MARGOT = 'chef:marguerite';
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'treille', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  // --- la lumiere ------------------------------------------------------------------------
  const SOLS = { nu: ['terre', ['#8c7050', '#a88c64', '#c4a87c', '#e0c89c']], herbe: ['herbe', ['#2c6c34', '#40883c', '#60a848', '#90c85c', '#c4e484']], terre: ['terre', ['#8c6440', '#ac8050', '#cca068', '#e8c48c']], dalle: ['dalle', ['#8c7058', '#a88c70', '#c4a88c', '#e0c8a8']], crete: ['roche', ['#5c5444', '#7c7058', '#a09070', '#c8b890']] };
  const EAU = { eau: ['#107090', '#2498b0', '#68ccd0', '#e8fff8'], bord: '#e0fcf0', loin: '#8cc4c0' };
  const JOUR = { ...EAU, soleil: ['#fff0c8', 3, [-4, 9, 3]], ciel: ['#d0ecf4', '#5c7844', 1.6], voute: ['#2888c8', '#5cb0e0', '#a8dcf0', '#f0fcf8'], brume: ['#d8e0c0', 26, 58], air: ['#f8fce0', 'poussiere', 80] };
  const SOIR = { ...EAU, soleil: ['#ffc88c', 2.5, [-6, 5, 3]], ciel: ['#e0b8b0', '#6c5c54', 1.5], voute: ['#4c4484', '#9c6498', '#e09890', '#fcd8a8'], brume: ['#e0b8a0', 24, 54], air: ['#ffe8c0', 'petales', 60] };

  const BOUSCULES = semer('bouscule', { modele: 'petite_bete', invite: 'La prendre dans tes bras', titre: 'Une petite bête', son: 'recrue' }, [
    { zone: 'village', x: 40, y: 16, si: ['liste_betes'], plus: { teinte: 0 }, dit: 'Un chaton, tout au bout de la rue, encore étourdi. Il était couché au milieu du chemin. L\'Impératrice passait. Le chemin était à elle.' },
    { zone: 'arene', x: 5, y: 21, si: ['liste_betes'], plus: { teinte: 1 }, dit: 'Un bébé phoque. Dans une arène. À deux cents mètres de la mer. Il a dû voler longtemps. Il a l\'air de trouver que c\'était plutôt bien.' },
    { zone: 'cour', x: 6, y: 17, si: ['liste_betes'], plus: { teinte: 2 }, dit: 'Un chiot, assis dans un pot de fleurs. Il regarde la porte du palais avec amour. Il attend qu\'elle ressorte.' },
  ]);

  // --- les lieux ----------------------------------------------------------------------------
  const village = {
    nom: 'Le village des Kuja', sous: 'Dans le creux de la montagne. Le ciel est rond', biome: 'jungle', semis: 'kuja', taille: [48, 28], graine: 12, teintes: { ...JOUR, sols: SOLS },
    eclaircie: { si: ['journal_lu'], teintes: SOIR },
    traits: [
      ['terre', 24, 14, 22, 12.4, 0.12], ['mont', 24, 2, 21, 2.4], ['boite', 5, 9, 38, 10], ['boite', 3, 12, 42, 5, '_'], ['boite', 21, 16, 5, 9, '_'], ['boite', 1, 12, 4, 5], ['boite', 43, 12, 4, 5],
      ['boite', 18, 4, 13, 7, '_'], ['pre', 10, 21, 6, 3], ['pre', 37, 21, 6, 3], ['bois', 10, 23, 6, 1.6, 0.2], ['bois', 37, 23, 6, 1.6, 0.2],
    ],
    epreuve: { fait: 'echelle_prise', si: ['marguerite_vue', AVANT], genre: 'guet', nom: 'Personne du dehors', but: 'echelle_palais', portee: 6, abri: [23, 17], gardes: [{ id: 'v_kuja_garde', x: 19, y: 9, regards: 'eesn', tenue: 1600, decale: 0 }, { id: 'v_kuja_garde', x: 29, y: 7, regards: 'oosn', tenue: 1700, decale: 900 }], consigne: 'Rejoins l\'échelle du palais sans être vu', mot: '« ÇA ! LÀ ! Ça vient du DEHORS ! » Trente flèches se plantent autour de tes pieds, bien rangées. Tu recules jusqu\'aux étals, et tu te caches sous un panier.', son: 'parfait', bravo: 'Tu montes. Une corniche, un toit, une fenêtre ronde. Il en sort de la vapeur, et une lampe. La corniche est vieille. Elle attendait quelqu\'un pour casser.', puis: [{ paie: 1 }, { scene: 'lily_marque' }] },
    batiments: [
      maison('case_a', 5, 9, 6, 0, { type: 'plume', ferme: 'Un dortoir de guerrières. Sur la porte, une liste de tours de garde. Personne n\'a jamais été en retard.' }), maison('case_nyon', 12, 9, 5, 1, { type: 'lettre', dans: 'nyon', si: ['marguerite_vue'], ferme: 'La maison de grand-mère Nyon. Elle n\'ouvre pas aux gens qu\'elle ne connaît pas. Regagne d\'abord la jungle, et trouve quelqu\'un à qui parler.' }),
      maison('case_b', 32, 9, 6, 0, { type: 'boulet', ferme: 'La forge des flèches. Dedans, on ne parle pas. On compte.' }), maison('case_c', 39, 9, 5, 1, { type: 'tasse', ferme: 'Une cantine. Ça sent la viande de sanglier, et ça rit très fort. Le menu : viande. En dessous : encore viande.' }),
    ],
    choses: [
      jeuEchelle(), { cle: 'kikyo', genre: 'pnj', x: 27, y: 18, sens: -1, gens: 'kikyo' }, { cle: 'sweetpea', genre: 'pnj', x: 10, y: 14, sens: 1, si: ['statues_rendues'], gens: 'sweetpea' },
      { cle: 'aphelandra', genre: 'pnj', x: 38, y: 14, sens: -1, si: ['statues_rendues'], gens: 'aphelandra' }, { cle: 'soigneuse', genre: 'pnj', x: 15, y: 17, sens: 1, si: ['statues_rendues'], gens: 'soigneuse' },
      ...BOUSCULES.dans('village'), coffre('coffre_village', 42, 20), chose('totem', 'totem_kuja', 33, 17, 'Regarder le totem', {}),
    ],
    meubles: [{ meuble: 'etal', x: 18, y: 18 }, { meuble: 'etal', x: 29, y: 19 }, { meuble: 'jarre', x: 11, y: 11 }, { meuble: 'jarre', x: 38, y: 11 }, { meuble: 'lampion_kuja', x: 18, y: 12 }, { meuble: 'lampion_kuja', x: 30, y: 12 }, { meuble: 'champignon_geant', x: 5, y: 19, teinte: 1 }],
  };
  function jeuEchelle() { return { cle: 'echelle_palais', genre: 'chose', modele: 'echelle', x: 24, y: 5, jeu: true, invite: 'Grimper' }; }
  const STATUES = [[16, 13], [21, 16], [26, 12]], ABRIS = [15, 21, 27];
  const arene = {
    nom: 'L\'arène', sous: 'Du sable, des gradins, et un fossé où il ne faut pas tomber', biome: 'jungle', semis: 'kuja', taille: [44, 28], graine: 9, teintes: { ...JOUR, sols: { ...SOLS, nu: ['sable', ['#c8a870', '#dcc08c', '#ecd8a8', '#fcf0cc']] } },
    traits: [['terre', 22, 13.6, 20, 12.4, 0.1], ['mont', 22, 2, 18, 2.2], ['boite', 8, 5, 28, 17], ['eau', 9, 13, 2, 7, 0.06], ['eau', 34.4, 13, 2, 7, 0.06], ['boite', 12, 6, 20, 14, '.'], ['boite', 18, 4, 9, 4, '_'], ['boite', 20, 19, 5, 9, '_'], ['pre', 5, 22, 4, 3], ['pre', 38, 22, 4, 3]],
    epreuve: { fait: 'statues_sauves', si: ['condamnees'], genre: 'caisses', nom: 'Trois statues à l\'abri', cibles: ABRIS.map((x) => [x, 9]), limite: [12, 8, 20, 11], remise: 'gong', son: 'porte', consigne: 'Pousse les trois statues derrière les boucliers de pierre, au fond de l\'arène.', bravo: 'La troisième glisse derrière son bouclier. Dans les gradins, on ne rit plus. « Il... il y a la mort en face, et ça déplace des PIERRES ? » « Ce ne sont pas des pierres », dit quelqu\'un.', puis: [{ paie: 1 }, { gain: { ecus: 200, xp: 190 } }] },
    choses: [
      { cle: 'gong', genre: 'chose', modele: 'gong_kuja', x: 30, y: 19, jeu: true, invite: 'Frapper le gong : tout reprend sa place', si: ['condamnees', '!statues_rendues'] }, ...STATUES.map(([x, y], i) => ({ cle: 'statue_' + (i + 1), genre: 'chose', modele: 'statue_kuja', teinte: i, x, y, jeu: 'caisse', invite: 'Pousser, doucement', si: ['condamnees', '!statues_rendues'] })),
      { cle: 'hancock_juge', genre: 'pnj', x: 22, y: 6, sens: 1, si: ['echelle_prise', '!condamnees'], gens: 'hancock_juge' }, adversaire('soeurs', 22, 11, { troupe: ['nola:cobra', 'nola:anaconda'], noms: ['Boa Marigold', 'Boa Sandersonia'], gagne: ['soeurs_battues'], sens: 1, si: ['statues_sauves', '!soeurs_battues'] }),
      { cle: 'sandersonia_feu', genre: 'pnj', x: 22, y: 12, sens: 1, si: ['soeurs_battues', '!dos_couvert'], gens: 'sandersonia_feu' }, { cle: 'hancock_choix', genre: 'pnj', x: 22, y: 6, sens: 1, si: ['condamnees', 'dos_couvert', '!statues_rendues'], gens: 'hancock_choix' }, { cle: 'marigold', genre: 'pnj', x: 17, y: 6, sens: 1, si: ['statues_rendues'], gens: 'marigold' },
      { cle: 'gradins_a', genre: 'chose', modele: 'gradins_kuja', x: 9, y: 5, l: 8, p: 2, decor: true, invite: '' }, { cle: 'gradins_b', genre: 'chose', modele: 'gradins_kuja', x: 28, y: 5, l: 8, p: 2, decor: true, teinte: 1, invite: '' },
      ...BOUSCULES.dans('arene'), coffre('coffre_arene', 39, 21),
    ],
    meubles: [{ meuble: 'bouclier_kuja', x: 15, y: 10 }, { meuble: 'bouclier_kuja', x: 21, y: 10 }, { meuble: 'bouclier_kuja', x: 27, y: 10 }, { meuble: 'lampion_kuja', x: 12, y: 20 }, { meuble: 'lampion_kuja', x: 31, y: 20 }],
  };
  const cour = {
    nom: 'La cour du palais', sous: 'Neuf serpents de pierre. Ils regardent tous la même personne', biome: 'jungle', semis: 'kuja', taille: [44, 28], graine: 31, poses: { G: [22, 9], B: [31, 8] }, plus: { G1: { si: [['journal_lu', APRES]] } }, teintes: { ...JOUR, ...SOIR, sols: SOLS }, fete: { si: ['depart'], genre: 'petales' },
    traits: [['terre', 22, 14, 20, 12.4, 0.12], ['mont', 22, 2, 18, 2.2], ['boite', 6, 5, 32, 14], ['boite', 9, 7, 26, 11, '_'], ['boite', 20, 17, 5, 11, '_'], ['enclos', 35, 12, 6, 5, 38], ['pre', 9, 21, 6, 3], ['pre', 35, 22, 6, 3], ['bois', 9, 23, 5, 1.6, 0.2], ['bois', 36, 23, 4, 1.6, 0.2]],
    batiments: [{ cle: 'palais_kuja', modele: 'palais_kuja', x: 17, y: 4, l: 11, p: 3, porte: 5, dans: 'trone', si: ['statues_rendues'], ferme: 'Le palais de l\'Impératrice. Neuf portes laquées, et une dixième pour entrer. Elle ne s\'ouvre qu\'aux gens qu\'elle a invités. Il paraît que ça n\'est jamais arrivé.' }],
    choses: [{ cle: 'salome', genre: 'pnj', x: 13, y: 11, sens: 1, gens: 'salome' }, ...BOUSCULES.dans('cour'), coffre('coffre_cour', 38, 14), barre('ronces_cour', 'ronces', 38, 16)],
    meubles: [{ meuble: 'serpent_pierre', x: 10, y: 8 }, { meuble: 'serpent_pierre', x: 34, y: 8, teinte: 1 }, { meuble: 'serpent_pierre', x: 16, y: 18, teinte: 1 }, { meuble: 'serpent_pierre', x: 28, y: 18 }, { meuble: 'lampion_kuja', x: 18, y: 14 }, { meuble: 'lampion_kuja', x: 27, y: 14 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const trone = {
    nom: 'La salle du trône', sous: 'Des coussins, des voiles rouges, et un silence qui juge', biome: 'ruines', interieur: 'maison', tapis: [{ x: 6, y: 4, l: 4, p: 7, teinte: 0 }],
    tons: { plancher: ['#5c2c24', '#7c4030', '#a05c40', '#c4845c'], tapis: ['#8c1c34', '#b83850', '#d86c74', '#f4b0a4'], murs: { haut: '#d8a860', clair: '#f0cc90', bas: ['#6c2420', '#8c3830', '#b05848', '#d48c70'] } },
    plan: ['E..W..W..W...E..', '................', '......t.........', '................', '................', '................', '................', '................', '................', '................', 'p..............1', '................'], legende: { t: ['trone_boa', 4, 1, {}], 1: { genre: 'coffre', cle: 'coffre_trone' } },
    choses: [{ cle: 'hancock_trone', genre: 'pnj', x: 8, y: 4, sens: 1, si: ['statues_rendues', '!depart', AVANT], gens: 'hancock_trone' }, { cle: 'sandersonia', genre: 'pnj', x: 12, y: 5, sens: -1, si: ['statues_rendues'], gens: 'sandersonia' }],
    meubles: [{ meuble: 'plante', x: 2, y: 2 }, { meuble: 'plante', x: 13, y: 2 }, { meuble: 'lampion_kuja', x: 4, y: 3 }, { meuble: 'lampion_kuja', x: 11, y: 3 }],
  };
  const nyon = {
    nom: 'Chez grand-mère Nyon', sous: 'Des journaux, des herbes, et la seule fenêtre qui donne sur le monde', biome: 'ruines', interieur: 'maison', tapis: [{ x: 5, y: 5, l: 3, p: 2, teinte: 1 }],
    tons: { plancher: ['#5c4430', '#7c5c40', '#a08058', '#c8a87c'], tapis: ['#2c5c4c', '#44806c', '#6ca890', '#a8d4b8'], murs: { haut: '#c8b078', clair: '#e0cc9c', bas: ['#4c3c28', '#6c5438', '#907450', '#b89c74'] } },
    plan: ['e.W..W..e.', '..........', '..b.......', '..........', '..........', '..........', '..........', 'p........1', '..........'], legende: { b: ['etabli', 2, 1, {}], 1: { genre: 'coffre', cle: 'coffre_nyon' } },
    choses: [{ cle: 'nyon_chez', genre: 'pnj', x: 5, y: 3, sens: 1, gens: 'nyon_chez' }, chose('journaux', 'tas_journaux', 8, 3, 'Lire les vieux journaux')],
    meubles: [{ meuble: 'tabouret', x: 3, y: 5 }, { meuble: 'lit', x: 7, y: 5 }],
  };

  const gens = {
    marguerite: { nom: 'Marguerite', id: 'marguerite', masque: { si: [MARGOT], nom: 'Sweet Pea', id: 'v_sweetpea' } }, kikyo: { nom: 'Kikyo, chef de la garde', id: 'v_kikyo' }, sweetpea: { nom: 'Sweet Pea', id: 'v_sweetpea', masque: { si: [MARGOT], nom: 'Une Kuja fleurie', id: 'v_kuja_garde' } }, aphelandra: { nom: 'Aphelandra', id: 'v_aphelandra' }, soigneuse: { nom: 'Une Kuja aux bras griffés', id: 'v_kuja_garde' },
    hancock_juge: { nom: 'Boa Hancock, Impératrice', id: 'hancock' }, hancock_choix: { nom: 'Boa Hancock, Impératrice', id: 'hancock' }, hancock_trone: { nom: 'Boa Hancock', id: 'hancock' }, hancock_quai: { nom: 'Boa Hancock', id: 'hancock', masque: { si: [BOA], nom: 'Boa Marigold', id: 'v_marigold' } },
    soeurs: { nom: 'Les deux sœurs Boa', id: 'v_sandersonia' }, sandersonia_feu: { nom: 'Boa Sandersonia', id: 'v_sandersonia' }, sandersonia: { nom: 'Boa Sandersonia', id: 'v_sandersonia' }, marigold: { nom: 'Boa Marigold', id: 'v_marigold' }, salome: { nom: 'Salomé', id: 'b_salome' }, nyon_chez: { nom: 'Grand-mère Nyon', id: 'v_nyon' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const NOM_VOLE = 'Quelqu\'un porte ton visage, ta voix et ta couronne. Tes propres sœurs s\'y trompent. Ici, c\'est toi qui viens du dehors.';
  const histoire = {
    marguerite: [
      { signe: '!', dit: ['(Tu ouvres un œil. Il y a des champignons sur ton bras. Des petits, des roses, et un avec un chapeau à pois. Ils POUSSENT.) Tu en as mangé onze. Je les ai comptés. Il ne fallait en manger aucun.', '(Elle les arrache un par un, sans prévenir.) Tu n\'es pas d\'ici. Ton cœur bat trop vite pour quelqu\'un qui dort. Qui t\'a jeté du ciel ? ... Une patte ? D\'accord. Je n\'aurais pas dû demander.', { si: [BOA], texte: 'Et puis, tu lui ressembles tellement que ça fait peur. À notre Impératrice. Même les cils. Ne monte pas te montrer, surtout. Elle DÉTESTE qu\'on lui ressemble.' }, 'Écoute-moi bien. Ici, ceux du dehors meurent avant la nuit. C\'est la loi. Et il n\'y a pas de bateau. Un seul navire quitte l\'île, et il est à l\'Impératrice. Son palais est au-dessus du village.'], choix: [
        oui('« Alors je vais lui demander son navire. »', { dit: ['À ELLE ? (Elle te regarde comme si tu avais encore un champignon.) Il y a une échelle, derrière les gardes. Je ne t\'ai rien dit. Je ne t\'ai même jamais vu respirer.'], puis: [{ fait: 'marguerite_vue' }] }),
        oui('Lui montrer le bout de papier', { dit: ['Il bouge. Il bouge vers le nord, et ses bords sont noirs. Quelqu\'un t\'attend, au bout de ça ? ... Il y a une échelle, derrière les gardes. Dépêche-toi. Je ne t\'ai rien dit.'], puis: [{ fait: 'marguerite_vue' }] })] },
    ],
    kikyo: [
      { si: ['q_paye'], dit: ['J\'ai fait copier tes réponses. Douze exemplaires. On les lit le soir, après la garde. Celle sur la neige, on la lit deux fois.'] },
      { si: ['q_vu', 'q_neige', 'q_ville', 'q_perdre'], signe: '?', dit: ['Alors ? ... (Elle écoute sans bouger un cil. À la fin, elle a oublié de tenir sa lance.) De l\'eau blanche. Des villes sans murs. Et vous pleurez, quand vous perdez, et personne ne vous méprise.', 'Je ne dirai pas que c\'est bien. Je dirai que je voudrais voir. Prends ceci. C\'est la solde d\'une saison. Je n\'avais jamais trouvé à quoi la dépenser.'], choix: [oui('Accepter', { puis: [{ fait: 'q_paye' }, { paie: 3 }] })] },
      { si: ['q_vu'], dit: ['Trois questions. Trois des nôtres. Près des cases, à l\'ouest, à l\'est, et devant la fontaine aux griffes. Réponds-leur vrai. Elles sauront si tu mens. Leurs serpents aussi.'] },
      { si: ['statues_rendues'], signe: '?', dit: ['J\'ai donné l\'ordre de tirer sur toi. Trente flèches. Je le redonnerais. ... Mais tu as mis un genou à terre pour des gens que tu connaissais depuis un jour. Je n\'ai pas de règle pour ça.', 'Depuis hier, la moitié de ma garde ne dort plus. Elles ont des questions sur le dehors. Elles n\'osent pas. Trois, surtout. Va leur répondre, et je retrouverai mes tours de garde.'], choix: [oui('Aller leur répondre', { puis: [{ fait: 'q_vu' }] })] },
      { si: ['marguerite_vue'], dit: ['(Elle ne t\'a pas encore vu. Elle parle à voix basse, à sa lance.) Ça a mangé onze champignons, et c\'est encore debout. Ça se cache dans le village. Doublez la garde sous le palais.'] },
      { dit: ['(Elle crie des ordres. Tu te couches derrière un étal. Des traces de pas, dit-elle. Dans la jungle. Trop grandes, trop bêtes. Quelqu\'un du DEHORS.) Fouillez tout !'] },
    ],
    sweetpea: [
      { si: [MARGOT, 'q_vu', '!q_neige'], signe: '?', dit: ['Dis. On raconte qu\'au dehors, il tombe de l\'eau BLANCHE. Et froide. Et qu\'on joue avec. C\'est une blague ?'], choix: [oui('« La neige. Ça ne fait aucun bruit. »', { dit: ['Aucun bruit... (Elle regarde le ciel rond, là-haut, très longtemps.) Je vais attendre. Ça finira bien par tomber ici aussi.'], puis: [{ fait: 'q_neige' }] }), oui('« On en fait des boules, et on se bat. »', { dit: ['Une ARME ! Une arme qui tombe du CIEL ! Et qui FOND ! Pas de preuve ! (Elle court le dire à son serpent.)'], puis: [{ fait: 'q_neige' }] })] },
      { si: [MARGOT], dit: ['Marguerite ! Tu es descendue du ciel, et tu parles comme quelqu\'un du dehors ! Tu as beaucoup changé, en une nuit ! ... Tu es bien Marguerite ? Il y en a DEUX, maintenant ?'] },
      { si: ['q_vu', '!q_neige'], signe: '?', dit: ['J\'étais en pierre. C\'est comme dormir, mais en étant fâchée. ... Dis. Marguerite raconte qu\'au dehors, il tombe de l\'eau BLANCHE. Et froide. Et qu\'on joue avec. C\'est une blague ?'], choix: [oui('« La neige. Ça ne fait aucun bruit. »', { dit: ['Aucun bruit... (Elle regarde le ciel rond, là-haut, très longtemps.) Je vais attendre. Ça finira bien par tomber ici aussi.'], puis: [{ fait: 'q_neige' }] }), oui('« On en fait des boules, et on se bat. »', { dit: ['Une ARME ! Une arme qui tombe du CIEL ! Et qui FOND ! Pas de preuve ! (Elle court le dire à son serpent.)'], puis: [{ fait: 'q_neige' }] })] },
      { dit: ['Tu as poussé ma statue. Doucement. Je m\'en souviens. On sent tout, en pierre, tu sais. Surtout quand on vous pousse par les fesses.'] },
    ],
    aphelandra: [
      { si: ['q_vu', '!q_ville'], signe: '?', dit: ['(Elle est immense, et elle parle tout doucement.) Au dehors, il y a des villes sans montagne autour. Alors... qu\'est-ce qui empêche les gens de se faire mal ?'], choix: [oui('« Rien. Alors on se met devant. »', { dit: ['Comme toi, dans l\'arène. (Elle hoche la tête.) Je suis grande. Je pourrais me mettre devant beaucoup de monde.'], puis: [{ fait: 'q_ville' }] }), oui('« Parfois, rien du tout. »', { dit: ['... Alors il faut que quelqu\'un y aille. (Elle dit ça comme on dit l\'heure. Son serpent la regarde, un peu inquiet.)'], puis: [{ fait: 'q_ville' }] })] },
      { dit: ['Merci d\'avoir gardé nos statues debout. Si une seule était tombée... (Elle montre son petit doigt.) Il m\'en serait manqué un bout. Tout le monde dit que je ne l\'aurais pas remarqué. Si.'] },
    ],
    soigneuse: [
      { si: ['betes_payees'], dit: ['Le chaton dort dans mon casque. Le phoque dort dans la fontaine. Le chiot est retourné devant le palais. Il dit que c\'est de l\'amour. Moi, je dis que c\'est une bosse.'] },
      { si: ['liste_betes', ...BOUSCULES.faits], signe: '?', dit: ['Tous les trois ! Et ils ronronnent ! Même le phoque ! ... Il ne faut pas lui en vouloir, tu sais. À l\'Impératrice. Elle ne les voit pas. Elle ne regarde jamais par terre. Quelqu\'un a dû le lui apprendre.', 'Tiens. C\'est ma part de viande du tournoi, en pièces d\'or. Je préfère les bêtes.'], choix: [oui('Accepter', { puis: [{ fait: 'betes_payees' }, { paie: 3 }] })] },
      { si: ['liste_betes', '!q_perdre', 'q_vu'], signe: '?', dit: ['Il m\'en manque encore. L\'Impératrice marche vite, et tape loin : le village, l\'arène, la cour du palais. ... Dis, puisque tu réponds aux questions. Au dehors, quand on perd un combat, on devient quoi ?'], choix: PERDRE() },
      { si: ['liste_betes'], dit: ['Un chaton, un bébé phoque, un chiot. L\'Impératrice marche vite, et tape loin : le bout du village, l\'arène, la cour du palais. Rapporte-les-moi.'] },
      { signe: '?', dit: ['Aïe. Non, ce n\'est rien. C\'est le chaton d\'hier. ... L\'Impératrice, quand elle marche, elle marche TOUT DROIT. S\'il y a une petite bête sur le chemin, elle dit : « Qui a posé ça là ? » Et hop.', 'Je les ramasse. Je les soigne. Ce matin, il m\'en manque trois. Un chaton, un bébé phoque, un chiot. Ils ont dû voler loin. Tu veux bien regarder, en passant ?'], choix: [oui('Ouvrir l\'œil', { puis: [{ fait: 'liste_betes' }] })] },
    ],
    hancock_juge: [{ signe: '!', dit: [{ si: [BOA], texte: '(' + NOM_VOLE + ') Qui a posé ça, dans mon arène ? Ça a mes yeux. C\'est une insulte. Que ça disparaisse.' }, { si: ['!' + BOA], texte: 'Qui a posé ça, dans mon arène ? (Elle penche la tête si loin en arrière, pour te regarder de haut, qu\'elle finit par regarder le plafond.) Ça me regarde. Que ça disparaisse.' }, { si: ['!' + MARGOT], texte: '« Attendez ! » C\'est Marguerite. Elle descend les gradins. Sweet Pea et Aphelandra descendent derrière. « Ça n\'a rien voulu voir ! Ça cherche juste un bateau ! C\'est moi, la coupable ! »' }, { si: [MARGOT], texte: '« Attendez ! » Trois guerrières descendent les gradins. Sweet Pea, Aphelandra, et une toute jeune que tu as formée. « Ce n\'est pas quelqu\'un du dehors ! C\'est nous, les coupables ! »' }], choix: [oui('« Laisse-les tranquilles ! »', { puis: [{ fait: 'condamnees' }, { scene: 'lily_pierre' }] }), oui('Te mettre devant elles', { puis: [{ fait: 'condamnees' }, { scene: 'lily_pierre' }] })] }],
    soeurs: [{ signe: '!', dit: ['Tu as fini de jouer avec les cailloux ? (Elles se redressent. Elles sont déjà deux fois plus longues.) Notre sœur t\'a condamné. Nous, on exécute. C\'est comme ça qu\'on s\'aime, chez les Boa.', { choeur: 'lily_soeurs', combien: 1 }], choix: [oui('« Vous allez leur rendre la vie. »', { puis: [{ combat: 'soeurs' }] }), oui('Reculer vers les statues', { dit: ['Elles sifflent, amusées. Elles ont tout leur temps. Tu te mets devant Sweet Pea, et tu ne recules plus.'], puis: [{ combat: 'soeurs' }] })] }],
    sandersonia_feu: [{ signe: '!', dit: ['(Sandersonia est tombée sur un flambeau. Sa cape brûle. Son dos va se voir. Dans les gradins, on se penche. Marigold hurle : « NE REGARDEZ PAS ! TOUT LE MONDE DEHORS ! » Et elle, elle pleure. Une guerrière. Elle pleure de peur.)'], choix: [oui('Te jeter sur son dos, et le cacher', { puis: [{ fait: 'dos_couvert' }, { scene: 'lily_dos' }] }), oui('« Fermez les yeux ! TOUTES ! »', { dit: ['Elles ne les ferment pas. Alors il ne reste qu\'une chose à faire. Tu cours, et tu te jettes sur son dos.'], puis: [{ fait: 'dos_couvert' }, { scene: 'lily_dos' }] })] }],
    hancock_choix: [{ signe: '!', dit: ['(Les gradins sont vides. Il n\'y a plus que vous.) Tu voulais un navire. Je peux te le donner. Je peux aussi rendre la vie à ces trois sottes. Je ne ferai pas les deux.', 'Choisis. Le navire, et tu pars ce soir. Ou les trois statues, et tu restes ici, et tu meurs ici. ... Je sais ce que tu vas choisir. Tout le monde choisit le navire.'], choix: [
      oui('« Rends-leur la vie. »', { puis: [{ fait: 'statues_rendues' }, { paie: 1 }, { scene: 'lily_genou' }] }),
      oui('Regarder la mer, puis les statues', { dit: ['La mer est très bleue. Le papier brûle dans ta poche. Tu penses à quelqu\'un qui attend.', { si: ['!' + MARGOT], texte: 'Et puis tu penses à Marguerite, qui comptait les champignons. « ... Rends-leur la vie. »' }, { si: [MARGOT], texte: 'Et puis tu penses à Sweet Pea, qui comptait les champignons. « ... Rends-leur la vie. »' }], puis: [{ fait: 'statues_rendues' }, { paie: 1 }, { scene: 'lily_genou' }] })] }],
    marigold: [
      { si: ['depart'], dit: ['Notre sœur écrit tous les jours. À quelqu\'un du dehors. Elle déchire tout. Puis elle recommence. Les Yuda n\'ont jamais autant porté de courrier.'] },
      { si: ['passe_su'], dit: ['Elle te l\'a dit. À toi. (Elle s\'assoit. Le sable tremble.) Alors tu sais pourquoi on ne montre pas notre dos. Ce n\'est pas une gorgone. C\'est bien pire. C\'est des gens.'] },
      { dit: ['Tu as mis ton corps sur le dos de Sonia. Tu n\'as pas regardé. Tu n\'as pas demandé. (Elle baisse la tête, tout en bas.) Va au palais. Elle t\'attend. Elle dira que non.'] },
    ],
    hancock_trone: [
      { si: ['journal_lu'], dit: ['Je t\'attends dans la cour. Ne fais pas cette tête. Une impératrice ne donne pas : elle vérifie.'] },
      { si: ['passe_su'], dit: ['Va voir la vieille Nyon, au village. Elle reçoit le journal du monde. Moi, je ne le lis pas. Je n\'ai plus besoin qu\'on me rappelle comment il est.'] },
      { signe: '!', dit: ['Approche. Pas trop. ... Tu as vu ce que mes sœurs ont sur le dos. Tu avais tout : notre honte, notre peur, tout le village dehors. Et tu as mis ta cape dessus. POURQUOI ?'], choix: [oui('« Elle avait peur. »', { puis: [{ fait: 'passe_su' }, { paie: 1 }, { scene: 'lily_passe' }] }), oui('« J\'ai déjà vu cette marque. À Sabaody. »', { puis: [{ fait: 'passe_su' }, { paie: 1 }, { scene: 'lily_passe' }] })] },
    ],
    sandersonia: [
      { si: ['depart'], dit: ['Je me suis fait couper une robe. Dans le dos, elle est ouverte. Je ne la mettrai pas. Mais je l\'ai fait couper.'] },
      { dit: ['Il fait encore chaud, là où tu avais les bras. (Elle rougit jusqu\'aux écailles.) Personne ne nous avait touché le dos depuis... Personne ne nous avait touché le dos. Merci.'] },
    ],
    salome: [{ si: ['depart'], dit: ['(Elle a un nœud sur la tête. Elle dessine un cœur dans la poussière, avec sa queue. Elle l\'efface quand quelqu\'un passe.)'] }, { si: ['statues_rendues'], dit: ['(Elle s\'enroule autour de tes chevilles. Elle ne serre pas. C\'est, paraît-il, un très grand honneur. Et une façon de t\'empêcher de partir.)'] }, { dit: ['(Un serpent blanc, avec un crâne sur la tête, et des yeux qui ont l\'air de tout comprendre. Il te regarde. Il regarde le palais. Il fait non.)'] }],
    nyon_chez: [
      { si: ['depart'], dit: [{ si: ['chef:shakuyaku'], texte: 'Assieds-toi, Shakuyaku. (Elle te sert un thé. Elle te connaît : elle y met du whisky.) Je t\'ai laissé ma couronne, nyo. Tu l\'as laissée à Tritoma. Et la petite, elle, elle la serre comme une bouée.' }, { si: ['avec:shakuyaku', '!chef:shakuyaku'], texte: 'Shakuyaku voyage avec toi ? (Elle plie son journal, très lentement.) C\'était ma seconde. Dis-lui de passer. J\'ai du thé. Elle, elle aura du whisky. On s\'arrangera, nyo.' }, 'Elle mange. Elle dort. Elle rougit. C\'est grave. J\'ai vu trois impératrices partir de cette maladie-là. Moi, j\'ai failli. Alors je suis allée voir le monde, et j\'ai guéri. Ou presque.'] },
      { si: ['journal_lu'], dit: ['Six jours. Peut-être cinq. Elle est dans la cour. Va. Et tiens debout : c\'est tout ce qu\'elle demande aux gens. C\'est tout ce qu\'on lui a jamais demandé.'] },
      { si: ['passe_su'], signe: '!', dit: ['Entre, nyo. Assieds-toi. Je suis la seule, ici, à lire le journal. Une mouette me le jette par la fenêtre. J\'ai longtemps cru que le pire, c\'étaient les mauvaises nouvelles.', 'Montre-moi encore ton bout de papier. (Elle le pose sur la table. Il rampe vers le nord. Un coin rougeoie, et tombe en cendre.) ... C\'est bien ce que je pensais. Regarde la première page.'], choix: [oui('Lire la première page', { puis: [{ fait: 'journal_lu' }, { scene: 'lily_journal' }] })] },
      { si: ['statues_rendues'], dit: ['On parle de toi sous toutes les nattes, nyo. Elle a demandé qu\'on te fasse monter au palais. Elle n\'a JAMAIS demandé ça. Vas-y, avant qu\'elle change d\'avis. Elle change très vite.'] },
      { si: ['echelle_prise'], dit: ['Tu as vu ce qu\'il ne fallait pas voir. Je l\'ai lu sur ta figure. L\'arène est à l\'est. Va, ou elles viendront te chercher, et ce sera par les pieds.'] },
      { si: ['chef:shakuyaku'], dit: ['Shakuyaku ?! (Elle lâche son journal.) ... Non. Tu aurais mon âge, nyo. Enfin, presque. Mais tu as sa cape, ses bottes, et sa façon d\'entrer sans frapper. Ferme la porte !', 'Je ne dirai rien. L\'échelle du palais est au bout de la grande allée. Les gardes tournent la tête, de temps en temps. Tu le sais mieux que moi : c\'est toi qui avais fait les tours de garde.'] },
      { dit: ['Quelqu\'un du dehors, dans MA maison. Ferme la porte, nyo ! ... J\'ai vécu dehors, moi, autrefois. Je ne dirai rien. L\'échelle du palais est au bout de la grande allée. Les gardes tournent la tête, de temps en temps.'] },
    ],
    hancock_quai: [{ signe: '!', dit: [{ si: ['!' + BOA], texte: 'La Marine m\'a convoquée. J\'avais dit non. J\'irai. Ils me feront visiter leur prison, si je le demande. Je le demanderai. Personne ne me refuse rien. ... Tu viendras sous ma cape.' }, { si: [BOA], texte: 'La Marine nous a convoquées. On avait dit non. On ira. Et puisque plus personne ne sait laquelle de vous deux est l\'Impératrice... autant que ça serve. Tu viendras avec nous, sous la grande cape.' }, 'Sur mon navire, il y a deux Yuda. Aucun monstre n\'approche. Nous serons à Impel Down dans quatre jours. (Elle regarde ailleurs.) Tu as faim ? J\'ai fait préparer... un peu. Pour trente.'], choix: [oui('Monter à bord', { puis: [{ fait: 'depart' }, { scene: 'lily_depart' }] })] }],
    journaux: [{ titre: 'Les journaux de Nyon', dit: ['Trente ans de premières pages, bien pliées. Quelqu\'un a découpé une photo dans l\'une d\'elles : un homme-poisson, immense, devant un feu, au sommet du mur rouge. Au dos, à l\'encre : « Merci. »', 'Tout en dessous, une page jaunie. Une fille en cape noire, et des pirates qui pleurent. « L\'IMPÉRATRICE SHAKUYAKU QUITTE SON TRÔNE ET OUVRE UN BAR. » Dans la marge : « Idiote. » Et, plus bas, de la même main : « Moi aussi. »'] }],
    totem: [{ titre: 'Le totem', dit: ['Neuf serpents, enroulés les uns sur les autres. À la base, une phrase gravée : « La force est belle. » Quelqu\'un a ajouté, dessous, très petit : « Et le reste ? »'] }],
  };
  function PERDRE() { return [oui('« On se relève. »', { dit: ['C\'est tout ? On ne vous appelle plus « faible » ? Jamais ? ... (Elle gratte le chaton qui n\'est pas là.) C\'est bien, ça. Il faudra que j\'essaie.'], puis: [{ fait: 'q_perdre' }] }), oui('« Quelqu\'un vient t\'aider à te relever. »', { dit: ['Quelqu\'un ? N\'importe qui ? ... Ah. Comme pour les petites bêtes. (Elle sourit.) Alors le dehors, je connais déjà.'], puis: [{ fait: 'q_perdre' }] })]; }
  // La troisieme question se pose aussi quand il n'y a plus de betes a chercher, ou avant d'en avoir parle.
  histoire.soigneuse = [{ si: ['q_vu', '!q_perdre', ['!liste_betes', 'betes_payees']], signe: '?', dit: ['C\'est toi qui réponds aux questions ? J\'en ai une. Elle est bête. Au dehors, quand on perd un combat... on devient quoi ?'], choix: PERDRE() }, ...histoire.soigneuse];

  return {
    lieux: { village, arene, cour, trone, nyon }, gens, scenes: { ...BOUSCULES.scenes, ...histoire }, objets: {},
    acquis: ['marguerite_vue', 'echelle_prise', 'condamnees', 'statues_sauves', 'soeurs_battues', 'dos_couvert', 'statues_rendues', 'passe_su', 'journal_lu'],
    fete: { si: ['depart'], genre: 'petales' }, embleme: { genre: 'chose', modele: 'crane_montagne', x: 17, y: 1, l: 10, p: 4 },
    chemins: [
      { de: 'ile', a: 'village', porte: { x: 22, y: 6, modele: 'porte_montagne', invite: 'Entrer dans la montagne' }, sortie: { x: 21, y: 25, sens: 'sud', l: 5 } },
      { de: 'village', a: 'arene', porte: { x: 45, y: 12, modele: 'portail_kuja', invite: 'Aller à l\'arène', serrure: [['echelle_prise', APRES]], ferme: 'L\'arène des Kuja. Deux gardes, une par battant. On n\'y entre que pour se battre, ou pour y être jeté. Trouve d\'abord l\'échelle du palais.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 5 } },
      { de: 'village', a: 'cour', porte: { x: 2, y: 12, modele: 'portail_kuja', invite: 'Monter au palais', serrure: [['statues_rendues', APRES]], ferme: 'Le grand escalier du palais. Trois cents marches, soixante gardes. Par ici, on ne passe pas sans invitation.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 5 } },
    ],
    choses: [{ cle: 'marguerite', genre: 'pnj', x: 15, y: 17, sens: -1, si: ['!marguerite_vue'], gens: 'marguerite' }, { cle: 'hancock_quai', genre: 'pnj', x: 20, y: 25, sens: 1, si: [APRES, '!depart'], gens: 'hancock_quai' }],
    histoire: {
      nom: 'L\'île des guerrières', bilan: 'Tu voulais un navire. Tu as choisi trois vies. Tu as eu les deux.', etapes: [
        { fin: ['marguerite_vue'], texte: 'Quelque chose pousse sur ton bras. Quelqu\'un te regarde, près de la patte.', ou: 'marguerite' }, { fin: ['echelle_prise'], texte: 'Le village est dans la montagne, au nord. L\'échelle du palais est derrière les gardes.', ou: 'echelle_palais' }, { fin: ['condamnees'], texte: 'On t\'a jeté dans l\'arène, à l\'est du village. L\'Impératrice te regarde de haut.', ou: 'hancock_juge' },
        { fin: ['statues_sauves'], texte: 'Pousse les trois statues derrière les boucliers. Ce ne sont pas des pierres.', ou: 'statue_2' }, { fin: ['soeurs_battues'], texte: 'Les deux sœurs de l\'Impératrice t\'attendent au milieu de l\'arène.', ou: 'soeurs' }, { fin: ['dos_couvert'], texte: 'La cape de Sandersonia brûle. Vite.', ou: 'sandersonia_feu' },
        { fin: ['statues_rendues'], texte: 'L\'Impératrice te propose un marché.', ou: 'hancock_choix' }, { fin: ['passe_su'], texte: 'Tu as une invitation au palais, à l\'ouest du village.', ou: 'hancock_trone' }, { fin: ['journal_lu'], texte: 'Grand-mère Nyon reçoit le journal, dans sa case, au village.', ou: 'nyon_chez' },
        { fin: [APRES], texte: 'Hancock t\'attend dans la cour du palais. Tiens debout devant elle.', ou: 'G1' }, { fin: ['depart'], texte: 'Le seul navire de l\'île t\'attend, au quai.', ou: 'hancock_quai' },
      ],
    },
    quetes: [
      { cle: 'dehors', nom: 'Trois questions sur le dehors', si: ['q_vu'], etapes: [{ fin: ['q_neige', 'q_ville', 'q_perdre'], texte: 'Trois Kuja du village ont une question sur le dehors. {n} sur 3.', ou: [['q_neige', 'sweetpea'], ['q_ville', 'aphelandra'], ['q_perdre', 'soigneuse']] }, { fin: ['q_paye'], texte: 'Raconte tes réponses à Kikyo, au milieu du village.', ou: 'kikyo' }], bilan: 'La neige, les villes, et le droit de perdre.' },
      { cle: 'betes', nom: 'Qui a posé ça là ?', si: ['liste_betes'], etapes: [{ fin: BOUSCULES.faits, texte: 'Un chaton, un phoque, un chiot : le village, l\'arène, la cour. {n} sur 3.', ou: BOUSCULES.faits.map((f, i) => [f, 'bouscule_' + (i + 1)]) }, { fin: ['betes_payees'], texte: 'Ramène les petites bêtes à la Kuja aux bras griffés.', ou: 'soigneuse' }], bilan: 'Trois petites bêtes, trois bosses, et aucune rancune.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_TREILLE;
