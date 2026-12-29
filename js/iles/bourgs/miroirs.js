// L'ile des hommes-poissons : la Colline de Corail, le Cafe des Sirenes, la cour du palais Ryugu, la Tour de la Coquille Dure, la Foret sous-marine et la place Gyoncorde.
// Camie, Pappag, Shyarly, Neptune, Fukaboshi, Shirahoshi, Megalo, Jinbe, Aladin, Otohime, Fisher Tiger, Hody, Dosun, Zeo, Daruma, Caribou et Decken viennent du manga ; les paroles et les petites quetes sont de nous.
var BOURG_MIROIRS = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Jinbe, Shirahoshi, Hody et bien d'autres enfants de l'ile peuvent tenir la barre : quelqu'un parle alors a leur place.
  const AVANT = '!ile:miroirs', APRES = 'ile:miroirs', JINBE = 'chef:jinbe', SHIRA = 'chef:shirahoshi', HODY = 'chef:hody', TIGER = 'chef:fisher_tiger', ARLONG = 'chef:arlong', HACHI = 'chef:hatchan', CARIBOU = 'chef:caribou';
  const DU_PAYS = [JINBE, SHIRA, HODY, TIGER, ARLONG, HACHI, 'chef:kuroobi'], ETRANGER = DU_PAYS.map((c) => '!' + c);
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'miroirs', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });

  // --- la lumiere : elle descend de l'arbre Eve ------------------------------------------------------------------------
  const SOLS = { nu: ['sable', ['#c8b490', '#dccba8', '#ecdec0', '#fcf4dc']], herbe: ['herbe', ['#2c8074', '#409c88', '#64b89c', '#98d4b4', '#d0f0d0']], terre: ['sable', ['#d8b8a0', '#e8ccb4', '#f4e0c8', '#fff4e4']], dalle: ['dalle', ['#7c94ac', '#98b0c4', '#b8ccd8', '#dcecf0']], crete: ['roche', ['#54708c', '#7090a8', '#94b4c4', '#c8dce4']] };
  const EAU = { eau: ['#0c5c8c', '#2090b4', '#68ccd4', '#f0fffc'], bord: '#e8fffc', loin: '#2c7c9c', ferme: true };
  const JOUR = { ...EAU, soleil: ['#fff4d8', 2.7, [-4, 9, 3]], ciel: ['#a8e4f0', '#4c7c8c', 1.6], voute: ['#083c6c', '#146c9c', '#3ca8c4', '#a4e4e0'], brume: ['#7ccad4', 24, 58], air: ['#e8fcff', 'bulles', 60] };
  const OMBRE = { ...EAU, soleil: ['#b8d0f0', 1.9, [-5, 8, 3]], ciel: ['#7c9cc8', '#3c4c6c', 1.5], voute: ['#0c1c44', '#1c3c6c', '#3c6490', '#7ca4b8'], brume: ['#5c84a4', 20, 50], air: ['#c8dcf4', 'bulles', 50], loin: '#24486c' };
  const FETE = { ...EAU, soleil: ['#ffe0a8', 3, [-4, 9, 3]], ciel: ['#f0d8c8', '#6c7c8c', 1.6], voute: ['#1c3c74', '#4c7ca8', '#a8b8c0', '#fce4b8'], brume: ['#d8d0b8', 26, 60], air: ['#fff4d0', 'bulles', 80] };

  const CHEMISES = semer('chemise', { modele: 'chemise_criminal', plat: true, invite: 'Ramasser la chemise', titre: 'Une chemise « Criminal »', son: 'affiche' }, [
    { zone: 'corail', x: 42, y: 21, si: ['liste_chemises'], plus: { teinte: 0 }, dit: 'Taille étoile de mer. Cinq manches. L\'étiquette dit : « Très cher. » En dessous : « Vraiment très cher. »' },
    { zone: 'foret', x: 37, y: 21, si: ['liste_chemises'], plus: { teinte: 1 }, dit: 'Un crabe la portait. Il te la rend avec beaucoup de dignité. Elle lui allait mieux qu\'à la plupart des gens.' },
    { zone: 'palais', x: 9, y: 21, si: ['liste_chemises'], plus: { teinte: 2 }, dit: 'Pliée en quatre, sur un banc de la cour. Un garde a écrit dessus : « Objet suspect. Trop de manches. »' },
  ]);

  // --- les lieux ------------------------------------------------------------------------------------------------------
  const corail = {
    nom: 'La Colline de Corail', sous: 'Des boutiques, des bulles, et des gens qui se retournent', biome: 'plage', semis: 'corail', taille: [48, 28], graine: 16, teintes: { ...JOUR, sols: SOLS }, fete: { si: ['depart'], genre: 'confettis' }, eclaircie: { si: ['officiers_battus', '!depart'], teintes: OMBRE },
    traits: [
      ['terre', 24, 14, 22, 12.4, 0.12], ['mont', 20, 2.2, 14, 2.4, 0.4], ['boite', 5, 9, 38, 10], ['boite', 3, 12, 42, 5, '_'], ['boite', 21, 16, 5, 9, '_'], ['boite', 1, 12, 4, 5], ['boite', 43, 12, 4, 5],
      ['boite', 32, 4, 5, 9, '_'], ['pre', 10, 21, 6, 3], ['pre', 37, 21, 6, 3], ['bois', 10, 23, 6, 1.6, 0.24], ['bois', 37, 23, 5, 1.6, 0.2],
    ],
    batiments: [
      { cle: 'cafe_ext', modele: 'cafe_sirenes', x: 17, y: 8, l: 9, p: 3, porte: 4, dans: 'cafe', si: ['camie_vue'], ferme: 'Le Café des Sirènes. Une coquille plus grande qu\'une maison. Sur la porte : « Entrée avec un ami du pays. » Tu n\'en as pas encore. Il y a du monde, à la crique.' },
      maison('case_a', 5, 9, 6, 0, { type: 'poisson', ferme: 'Une boutique de bonbons à l\'algue. Une affichette sur la porte : « Rupture de stock. Tout est parti chez Big Mom. Comme tous les mois. »' }), maison('case_b', 12, 9, 4, 1, { type: 'goutte', ferme: 'Un marchand de bulles. Des petites, des grandes, et une avec quelqu\'un dedans, qui fait la sieste.' }), maison('case_c', 38, 9, 6, 2, { type: 'etoile', ferme: '« CRIMINAL », la marque de Pappag. Une robe : quarante mille berrys. Un bouton : quatre mille. Regarder la vitrine : gratuit, pour l\'instant.' }),
    ],
    choses: [
      { cle: 'pappag', genre: 'pnj', x: 37, y: 13, sens: -1, gens: 'pappag' }, { cle: 'vieux_corail', genre: 'pnj', x: 9, y: 14, sens: 1, gens: 'vieux_corail' }, { cle: 'passante', genre: 'pnj', x: 29, y: 16, sens: -1, gens: 'passante' }, { cle: 'passant', genre: 'pnj', x: 15, y: 17, sens: 1, gens: 'passant' },
      ...CHEMISES.dans('corail'), coffre('coffre_corail', 7, 21), chose('affiche_decken', 'panneau', 27, 12, 'Lire l\'affiche'),
    ],
    meubles: [{ meuble: 'etal', x: 18, y: 18 }, { meuble: 'etal', x: 29, y: 19 }, { meuble: 'corail', x: 11, y: 11, teinte: 2 }, { meuble: 'corail', x: 31, y: 11, teinte: 3 }, { meuble: 'coquillage', x: 27, y: 21, teinte: 1 }, { meuble: 'anemone', x: 19, y: 21, teinte: 2 }],
  };
  const palais = {
    nom: 'La cour du palais Ryugu', sous: 'Trois toits, mille gardes, et une tour hérissée de haches', biome: 'ruines', semis: 'corail', taille: [44, 28], graine: 33, teintes: { ...JOUR, sols: SOLS }, eclaircie: { si: ['officiers_battus', '!depart'], teintes: OMBRE }, fete: { si: ['depart'], genre: 'confettis' },
    traits: [['terre', 22, 14, 20, 12.4, 0.12], ['mont', 22, 2, 18, 2], ['boite', 6, 5, 32, 14], ['boite', 8, 7, 28, 11, '_'], ['boite', 20, 17, 5, 11, '_'], ['enclos', 34, 17, 6, 5, 37], ['pre', 9, 21, 6, 3], ['bois', 13, 23, 4, 1.6, 0.2], ['bois', 30, 23, 4, 1.6, 0.2]],
    epreuve: { fait: 'sortie_reussie', si: ['shirahoshi_vue', '!sortie_reussie'], genre: 'guet', nom: 'Un requin qui a trop mangé', but: 'porte_jardin', bravo: 'La petite porte se referme. Megalo ouvre la gueule, très large. Quelqu\'un en sort à quatre pattes, regarde le ciel, et se met à pleurer. De joie. Je crois.', puis: [{ paie: 1 }, { gain: { ecus: 220, xp: 210 } }] },
    batiments: [
      { cle: 'palais_ext', modele: 'palais_ryugu', x: 9, y: 4, l: 13, p: 3, porte: 6, ferme: 'Le palais Ryugu. Les portes sont hautes comme trois maisons. Le roi reçoit dehors, ces temps-ci : son dos ne passe plus les marches.' },
      { cle: 'tour_ext', modele: 'tour_coquille', x: 27, y: 4, l: 6, p: 3, porte: 2, dans: 'tour', si: ['neptune_vu'], ferme: 'Une tour blindée, plantée de haches. Il y en a partout. Un garde secoue la tête : « Personne. Ordre du roi. Et baisse-toi, il en tombe encore. »' },
    ],
    choses: [
      jeuPorte(), { cle: 'neptune', genre: 'pnj', x: 24, y: 8, sens: -1, si: [['!officiers_battus', 'depart']], gens: 'neptune' }, { cle: 'fukaboshi', genre: 'pnj', x: 33, y: 13, sens: -1, si: [['!officiers_battus', 'depart']], gens: 'fukaboshi' }, { cle: 'garde_seul', genre: 'pnj', x: 24, y: 9, sens: 1, si: ['officiers_battus', '!depart'], gens: 'garde_seul' },
      { cle: 'megalo', genre: 'pnj', x: 30, y: 10, sens: -1, si: ['shirahoshi_vue', '!sortie_reussie'], gens: 'megalo' }, ...CHEMISES.dans('palais'), coffre('coffre_palais', 36, 19), barre('grille_palais', 'grille', 37, 21),
      ...[[26, 10], [34, 9], [31, 16], [12, 17]].map(([x, y], i) => ({ cle: 'hache_' + i, genre: 'chose', modele: 'hache_decken', teinte: i, x, y, decor: true, invite: '' })),
    ],
    meubles: [{ meuble: 'corail', x: 8, y: 9, teinte: 0 }, { meuble: 'corail', x: 35, y: 15, teinte: 1 }, { meuble: 'coquillage', x: 18, y: 19 }, { meuble: 'anemone', x: 26, y: 20, teinte: 1 }],
  };
  function jeuPorte() { return { cle: 'porte_jardin', genre: 'chose', modele: 'portail_ryugu', teinte: 1, x: 9, y: 16, jeu: true, invite: 'Pousser la petite porte' }; }
  const MIROIRS = [[18, 20], [26, 11], [26, 20], [22, 12], [20, 11], [22, 20], [20, 15]];
  const foret = {
    nom: 'La Forêt sous-marine', sous: 'Des coraux hauts comme des chênes, et des épaves qui dorment', biome: 'jungle', semis: 'corail', taille: [44, 28], graine: 21, teintes: { ...OMBRE, sols: SOLS }, eclaircie: { si: ['tombe_eclairee'], teintes: JOUR },
    traits: [['terre', 22, 14, 20, 12.4, 0.14], ['mont', 22, 2, 18, 2], ['boite', 13, 7, 15, 15, '.'], ['sentier', 22, 22, 22, 27], ['sentier', 28, 15, 36, 16], ['enclos', 34, 9, 6, 5, 36], ['pre', 8, 14, 3.4, 5], ['bois', 9, 20, 4, 3, 0.26], ['bois', 33, 21, 4, 2.6, 0.24], ['bois', 9, 8, 4, 2.4, 0.26], ['rocaille', 22, 14, 18, 11, 0.014]],
    epreuve: { fait: 'tombe_eclairee', si: ['sortie_reussie'], genre: 'miroirs', nom: 'Un peu de jour pour la reine', source: [14, 15, 1, 0], but: 'fleur_reine', depart: { m1: 0, m2: 0, m3: 1, m4: 0, m5: 1, m6: 0, m7: 1 }, bravo: 'La fleur s\'ouvre. Toutes les autres suivent, l\'une après l\'autre, sans un bruit. Shirahoshi pose la main sur la pierre. « Bonjour, maman. Il fait jour. »', puis: [{ paie: 1 }, { gain: { ecus: 220, xp: 210 } }] },
    choses: [
      chose('perle', 'perle_eve', 13, 15, 'Toucher la perle', { jeu: true }), ...MIROIRS.map(([x, y], i) => ({ cle: 'm' + (i + 1), genre: 'chose', modele: 'jeu_miroir', x, y, jeu: 'miroir', invite: 'Tourner le miroir' })), { cle: 'fleur_reine', genre: 'chose', modele: 'fleur_jour', x: 18, y: 12, jeu: true, si: ['!tombe_eclairee'], invite: 'Regarder la fleur' }, { cle: 'fleur_ouverte', genre: 'chose', modele: 'fleur_jour', eclos: true, x: 18, y: 12, si: ['tombe_eclairee'], invite: 'Regarder la fleur' },
      chose('tombe', 'tombe_reine', 16, 8, 'Lire la pierre', { l: 4, p: 2, fige: true }), { cle: 'shirahoshi_tombe', genre: 'pnj', x: 14, y: 10, sens: 1, si: ['sortie_reussie', '!officiers_battus'], gens: 'shirahoshi_tombe' },
      { cle: 'jinbe_foret', genre: 'pnj', x: 22, y: 9, sens: -1, si: ['tombe_eclairee', '!officiers_battus'], gens: 'jinbe_foret' }, adversaire('officiers', 24, 17, { troupe: ['hache:poisson', 'arbalete:poisson', 'pirate_recrue:poisson'], noms: ['Dosun', 'Zeo', 'Daruma'], gagne: ['officiers_battus'], sens: -1, si: ['jinbe_raconte', '!officiers_battus'] }),
      adversaire('caribou_marais', 8, 13, { troupe: ['caribou', 'pirate_recrue'], noms: ['Caribou', 'Coribou, son petit frère'], gagne: ['sirenes_libres'], sens: 1, si: ['liste_sirenes', '!sirenes_libres'] }),
      ...CHEMISES.dans('foret'), coffre('coffre_foret', 36, 11), barre('ronces_foret', 'ronces', 36, 13), decor('epave', 'epave_corail', 28, 5, 6, 2), { cle: 'jour_reine', genre: 'chose', modele: 'rayon_eve', x: 18, y: 11, plat: true, sansOmbre: true, decor: true, si: ['tombe_eclairee'], invite: '' },
    ],
    meubles: [{ meuble: 'corail', x: 12, y: 9, teinte: 2 }, { meuble: 'corail', x: 30, y: 12, teinte: 0 }, { meuble: 'algue', x: 29, y: 18 }, { meuble: 'algue', x: 12, y: 19, teinte: 2 }],
  };
  const place = {
    nom: 'La place Gyoncorde', sous: 'Toute l\'île est là. Personne ne dit rien', biome: 'ruines', semis: 'corail', taille: [46, 28], graine: 44, poses: { G: [23, 10], B: [32, 9] }, plus: { G1: { si: [['appel_entendu', APRES]] } }, teintes: { ...OMBRE, sols: SOLS }, eclaircie: { si: ['miroirs_paix'], teintes: FETE }, fete: { si: ['depart'], genre: 'confettis' },
    traits: [['terre', 23, 14, 21, 12.4, 0.1], ['mont', 23, 1.6, 18, 1.8], ['boite', 5, 5, 36, 16], ['boite', 8, 6, 30, 13, '_'], ['boite', 21, 18, 5, 10, '_'], ['pre', 9, 23, 5, 2.4], ['pre', 37, 23, 5, 2.4]],
    choses: [
      decor('foule_a', 'foule_ryugu', 5, 4, 8, 2), decor('foule_b', 'foule_ryugu', 13, 4, 8, 2, { teinte: 1 }), decor('foule_c', 'foule_ryugu', 26, 4, 8, 2, { teinte: 2 }), decor('foule_d', 'foule_ryugu', 34, 4, 8, 2, { teinte: 1 }), decor('poteau', 'poteau_roi', 22, 5, 3, 1),
      { cle: 'jinbe_place', genre: 'pnj', x: 25, y: 20, sens: -1, si: ['officiers_battus', '!depart'], gens: 'jinbe_place' }, { cle: 'neptune_lie', genre: 'pnj', x: 23, y: 6, sens: 1, si: ['officiers_battus', '!depart'], gens: 'neptune_lie' }, { cle: 'petit_place', genre: 'pnj', x: 11, y: 11, sens: 1, gens: 'petit_place' }, coffre('coffre_place', 38, 21),
    ],
    meubles: [{ meuble: 'coquillage', x: 9, y: 7, teinte: 1 }, { meuble: 'coquillage', x: 36, y: 7 }, { meuble: 'corail', x: 9, y: 17, teinte: 3 }, { meuble: 'corail', x: 36, y: 17, teinte: 2 }],
  };
  // --- les pieces ---------------------------------------------------------------------------------------------------------
  const cafe = {
    nom: 'Le Café des Sirènes', sous: 'Des glaces, des rires, et au fond, une dame qui ne rit pas', biome: 'ruines', interieur: 'maison', tapis: [{ x: 10, y: 5, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#7c5c74', '#9c7890', '#c09cb0', '#e4c8d4'], tapis: ['#3c2c64', '#5c4488', '#8468b0', '#b8a0d8'], murs: { haut: '#f0c8c8', clair: '#fce0dc', bas: ['#a05470', '#c07088', '#dc98a8', '#f4c4cc'] } },
    plan: ['E..W..W..W...E..', '................', '..k.............', '..........t.....', '................', '................', '................', '................', '................', '................', 'p..............1', '................'], legende: { k: ['comptoir_sirenes', 5, 1, {}], t: ['table_shyarly', 3, 1, {}], 1: { genre: 'coffre', cle: 'coffre_cafe' } },
    choses: [{ cle: 'shyarly', genre: 'pnj', x: 11, y: 2, sens: -1, gens: 'shyarly' }, { cle: 'serveuse', genre: 'pnj', x: 4, y: 4, sens: 1, gens: 'serveuse' }, { cle: 'camie_cafe', genre: 'pnj', x: 8, y: 4, sens: 1, si: ['camie_vue', ['!prophetie', 'depart']], gens: 'camie_cafe' }],
    meubles: [{ meuble: 'coquillage', x: 14, y: 2 }, { meuble: 'corail', x: 1, y: 7, teinte: 0 }, { meuble: 'corail', x: 14, y: 8, teinte: 2 }],
  };
  const tour = {
    nom: 'La Tour de la Coquille Dure', sous: 'Une chambre immense. Une fenêtre, toute petite', biome: 'ruines', interieur: 'maison', tapis: [{ x: 5, y: 6, l: 6, p: 3, teinte: 1 }],
    tons: { plancher: ['#5c6884', '#7c8ca8', '#a4b4cc', '#d4e0ec'], tapis: ['#b8587c', '#d87c9c', '#f0a4bc', '#fcd4e0'], murs: { haut: '#b8c8dc', clair: '#d4e0ec', bas: ['#4c5c7c', '#68789c', '#8c9cbc', '#bcc8dc'] } },
    plan: ['E......W.....E..', '................', '...l............', '................', '................', '................', '................', '................', '................', '................', 'p..............1', '................'], legende: { l: ['lit_princesse', 8, 2, {}], 1: { genre: 'coffre', cle: 'coffre_tour' } },
    choses: [{ cle: 'shirahoshi_tour', genre: 'pnj', x: 8, y: 5, sens: -1, si: ['!shirahoshi_vue'], gens: 'shirahoshi_tour' }, chose('hache_lit', 'hache_decken', 12, 5, 'Regarder la hache')],
    meubles: [{ meuble: 'peluches_princesse', x: 12, y: 2 }, { meuble: 'corail', x: 1, y: 3, teinte: 2 }],
  };

  const gens = {
    camie: { nom: 'Camie', id: 'v_camie' }, camie_cafe: { nom: 'Camie', id: 'v_camie' }, pappag: { nom: 'Pappag, étoile de la mode', id: 'b_pappag' }, vieux_corail: { nom: 'Un vieil homme-poisson', id: 'v_poisson_vieux' }, passante: { nom: 'Une mère de famille', id: 'v_poisson_passante' }, passant: { nom: 'Un homme-poisson pressé', id: 'v_poisson_passant' }, shyarly: { nom: 'Madame Shyarly', id: 'v_shyarly' }, serveuse: { nom: 'Ishilly, serveuse', id: 'v_ishilly' },
    neptune: { nom: 'Le roi Neptune', id: 'v_neptune' }, neptune_lie: { nom: 'Le roi Neptune', id: 'v_neptune' }, fukaboshi: { nom: 'Le prince Fukaboshi', id: 'v_fukaboshi' }, garde_seul: { nom: 'Un garde du palais', id: 'v_garde_ryugu' }, megalo: { nom: 'Megalo', id: 'b_megalo' },
    shirahoshi_tour: { nom: 'La princesse Shirahoshi', id: 'shirahoshi', masque: { si: [SHIRA], nom: 'La sirène qui a pris ta place', id: 'v_shirahoshi_petite' } }, shirahoshi_tombe: { nom: 'La princesse Shirahoshi', id: 'shirahoshi', masque: { si: [SHIRA], nom: 'La sirène qui a pris ta place', id: 'v_shirahoshi_petite' } }, shirahoshi_quai: { nom: 'La princesse Shirahoshi', id: 'shirahoshi', masque: { si: [SHIRA], nom: 'La sirène qui a pris ta place', id: 'v_shirahoshi_petite' } },
    jinbe_foret: { nom: 'Jinbe', id: 'jinbe', masque: { si: [JINBE], nom: 'Aladin, ton second', id: 'v_aladin' } }, jinbe_place: { nom: 'Jinbe', id: 'jinbe', masque: { si: [JINBE], nom: 'Aladin, ton second', id: 'v_aladin' } }, officiers: { nom: 'Dosun, officier de Hody', id: 'hache_poisson' }, caribou_marais: { nom: 'Un homme plein de boue', id: 'caribou', masque: { si: [CARIBOU], nom: 'Coribou, ton petit frère', id: 'pirate_recrue' } }, petit_place: { nom: 'Un petit homme-poisson', id: 'v_poisson_petit' },
  };

  // --- paroles ----------------------------------------------------------------------------------------------------------------
  const SIGNER = { passante: 'signe_mere', passant: 'signe_presse', petit: 'signe_petit' };
  const histoire = {
    camie: [
      { signe: '!', dit: [{ si: ['!' + HACHI], texte: 'Tu es là ! Tu es VRAIMENT là ! (Elle saute, elle nage, elle pleure, tout en même temps.) Deux ans ! Hachi me disait : « Ils reviendront. » Moi, je mettais une assiette de plus, tous les soirs !' }, { si: [HACHI], texte: 'HACHIN ! Tu es là ! Tu es VRAIMENT là ! (Elle saute, elle nage, elle pleure, tout en même temps.) Deux ans ! Et tu commandes un navire ! Avec un DRAPEAU ! J\'ai mis une assiette de plus, tous les soirs !' },
        'À Sabaody, vous êtes venus me chercher. À moi de vous offrir quelque chose. Il y a un café, sur la Colline de Corail. Les meilleures glaces à l\'algue de toute la mer. Et la patronne lit l\'avenir. En VRAI.', { choeur: 'poisson_camie', combien: 1 }], choix: [
        oui('« On te suit. »', { dit: ['C\'est par là ! Tout droit ! Et si des gens te regardent de travers... c\'est l\'habitude, qu\'ils ont perdue. Ça revient vite, un sourire.'], puis: [{ fait: 'camie_vue' }] }),
        oui('« Pourquoi est-ce qu\'on nous regarde ? »', { dit: [{ si: ETRANGER, texte: '(Elle baisse la voix.) Barbe Blanche protégeait l\'île. Depuis sa mort, les pirates d\'en haut viennent se servir. Alors les gens ont peur des humains. Mais pas de TOI. Viens.' }, { si: [DU_PAYS], texte: '(Elle baisse la voix.) Barbe Blanche protégeait l\'île. Depuis sa mort, tout le monde a peur de tout le monde. Même des gens du pays, quand ils reviennent avec un drapeau de pirate. Viens.' }], puis: [{ fait: 'camie_vue' }] })] },
    ],
    camie_cafe: [
      { si: ['depart'], dit: ['J\'ai repris le service du soir ! Il y a un monde FOU ! Tout le monde veut s\'asseoir à la table où tu as mangé. Enfin, où il y avait des glaces PARTOUT.'] },
      { dit: ['Assieds-toi où tu veux ! La glace à l\'algue, c\'est pour moi ! Madame Shyarly est au fond, avec sa boule. Va lui dire bonjour. Elle fait un peu peur. Mais c\'est parce qu\'elle est timide. Je crois.'] },
    ],
    pappag: [
      { si: ['chemises_payees'], dit: ['Mon défilé a fait un TRIOMPHE. Le crabe est devenu mon mannequin. Il a un agent, maintenant. Il demande plus que moi.'] },
      { si: ['liste_chemises', ...CHEMISES.faits], signe: '?', dit: ['Les TROIS ! Et le crabe a dit qu\'il était désolé ? Avec DIGNITÉ ? ... Il me faut ce crabe. Pour la collection d\'été.', 'Tiens. Prix d\'ami. Je veux dire que je te PAIE, là. Ne le répète pas. J\'ai une réputation. Je suis très, très cher.'], choix: [oui('Accepter', { puis: [{ fait: 'chemises_payees' }, { paie: 3 }] })] },
      { si: ['liste_chemises'], dit: ['Trois chemises. Cinq manches chacune. Une est tombée au bout de la rue, une dans la cour du palais, et une dans la Forêt. Le courant fait ce qu\'il veut. Le courant n\'a AUCUN goût.'] },
      { signe: '?', dit: ['Hé ! Toi ! Avec la chemise ! Je suis Pappag. LE Pappag. « Criminal », c\'est MOI. J\'habille toute l\'île, et la moitié de Sabaody. Je suis une étoile. Littéralement.', 'Mon défilé est ce soir, et le courant m\'a pris trois chemises. Des pièces UNIQUES. Si un client les trouve avant moi, il verra qu\'il n\'y a pas d\'étiquette à l\'intérieur. Que c\'est cousu MAIN. La mienne. Et je n\'ai pas de pouce.'], choix: [oui('Chercher les chemises', { puis: [{ fait: 'liste_chemises' }] })] },
    ],
    vieux_corail: [
      { si: ['petition_rendue'], dit: ['J\'ai rangé la boîte à côté de mon lit. Le soir, je relis les noms. Il y en a un écrit à l\'envers. C\'est le plus beau.'] },
      { si: ['liste_noms', ...Object.values(SIGNER)], signe: '?', dit: ['Trois. (Il compte trois fois.) Trois noms. Il y a dix ans, elle avait mis des années à remplir la boîte. Elle en avait eu un, le premier hiver. Un seul. Le mien.', 'Garde ça. C\'est la bourse qu\'elle me donnait pour l\'encre. Elle disait : « L\'encre coûte moins cher que le sang. » On n\'a pas écouté assez vite.'], choix: [oui('Accepter', { puis: [{ fait: 'petition_rendue' }, { paie: 3 }] })] },
      { si: ['liste_noms'], dit: ['Il m\'en manque encore. La mère de famille, sur la place. L\'homme pressé, devant les boutiques. Et le petit, là-bas, place Gyoncorde. Ne les force pas. Elle ne forçait jamais.'] },
      { si: ['jinbe_raconte'], signe: '?', dit: ['Tu reviens de la Forêt. Ça se voit : on a tous ces yeux-là, quand on en revient. J\'étais l\'ami de la reine. Enfin, je tenais la boîte. La boîte aux signatures.', 'Elle demandait une seule chose : écrire son nom, pour dire qu\'on voulait bien vivre avec les humains. Depuis sa mort, plus personne n\'ose. Je suis trop vieux pour frapper aux portes. Toi, on t\'ouvrirait peut-être.'], choix: [oui('Prendre la feuille', { puis: [{ fait: 'liste_noms' }] })] },
      { dit: ['Une reine se tenait là, tous les matins, avec un cornet de papier. Elle parlait aux gens. Ils passaient sans s\'arrêter. Le lendemain, elle revenait. Ça a duré dix ans.'] },
    ],
    passante: [
      { si: ['signe_mere'], dit: ['J\'ai signé. Mes mains tremblaient. Ma fille m\'a dit : « Maman, tu as fait un pâté sur le A. » C\'est vrai. Il est très beau, ce pâté.'] },
      { si: ['liste_noms'], signe: '?', dit: ['La feuille de la reine ? ... J\'avais signé, à l\'époque. Et puis elle est morte, et le lendemain, je suis allée effacer mon nom. J\'ai eu tellement honte. J\'ai toujours honte.'], choix: [oui('« Il reste de la place, sur la feuille. »', { dit: ['(Elle prend la plume. Elle appuie très fort.) Cette fois, je grave.'], puis: [{ fait: 'signe_mere' }] }), oui('« Elle ne vous en aurait pas voulu. »', { dit: ['Non. Elle aurait dit : « À demain. » (Elle prend la plume.) Eh bien, on est demain.'], puis: [{ fait: 'signe_mere' }] })] },
      { si: ['depart'], dit: ['Ma fille veut apprendre à marcher sur deux jambes. Elle se met debout sur sa queue, et elle tombe. Elle dit : « Je m\'entraîne pour le soleil. »'] },
      { dit: [{ si: ETRANGER, texte: '(Elle attrape sa fille par la main, et change de trottoir. La petite se retourne, et te tire la langue. Puis elle te fait coucou.)' }, { si: [DU_PAYS], texte: 'Tu es d\'ici, toi. Et tu reviens avec des humains ? ... (Elle regarde tes amis.) Ils ont l\'air gentils. C\'est toujours comme ça que ça commence.' }] },
    ],
    passant: [
      { si: ['signe_presse'], dit: ['Pas le temps ! J\'ai signé ! J\'ai fait signer mon beau-frère, aussi ! Il ne sait pas quoi ! Il a confiance ! Pas le temps !'] },
      { si: ['liste_noms'], signe: '?', dit: ['Pas le temps, pas le temps, pas le... La feuille de la REINE ? (Il s\'arrête. C\'est sans doute la première fois depuis dix ans.) ... Donne.'], choix: [oui('Lui donner la plume', { dit: ['Je courais, ce jour-là. J\'étais en retard. Je suis passé devant elle sans m\'arrêter. Je me suis dit : « Demain. » ... Depuis, je cours.'], puis: [{ fait: 'signe_presse' }] }), oui('« Prends ton temps. »', { dit: ['(Il écrit son nom en entier. Avec le deuxième prénom. Il souffle sur l\'encre.) Voilà. C\'est fou comme ça ne prend pas longtemps.'], puis: [{ fait: 'signe_presse' }] })] },
      { dit: ['Pas le temps ! Livraison pour le palais ! Le roi a mal au dos ! Il lui faut un coussin ! Plus gros que le précédent ! PAS LE TEMPS !'] },
    ],
    affiche_decken: [{ titre: 'Un avis du palais', dit: ['« VANDER DECKEN IX, capitaine du Hollandais volant. Ce qu\'il lance ne rate jamais la personne que sa main a touchée. Sa main a touché la princesse. Depuis dix ans, il lui envoie des lettres d\'amour. Et des haches. »'] }],
    shyarly: [
      { si: ['depart'], dit: ['J\'ai cassé la boule. Avec un marteau. (Elle fume, très droite.) J\'avais vu juste, tu sais. J\'ai toujours vu juste. Mais j\'avais vu un MORCEAU. C\'est pire que rien.'] },
      { si: ['prophetie'], dit: ['Je n\'ai rien à ajouter. Une image, c\'est une image. Va au palais. Le roi sait déjà. Les mauvaises nouvelles nagent très bien.'] },
      { signe: '!', dit: ['Camie parle de toi depuis deux ans. Elle voulait que je te lise l\'avenir. J\'ai arrêté. J\'ai vu la mort de Barbe Blanche, dans cette boule. J\'ai vu la guerre. Je ne veux plus rien voir.', { si: [ARLONG], texte: 'Arlong. Mon grand frère. (Elle ne sourit pas.) Tu as l\'air d\'aller mieux. Tu regardes les humains autrement. Approche. Pour toi, je veux bien regarder une dernière fois.' }, { si: ['!' + ARLONG], texte: 'Mon grand frère s\'appelait Arlong. On me dit que tu l\'as arrêté. ... Je ne t\'en veux pas. C\'était un petit garçon doux, autrefois. Approche. Pour toi, je veux bien regarder une dernière fois.' }], choix: [oui('Regarder dans la boule', { puis: [{ fait: 'prophetie' }, { scene: 'poisson_prophetie' }] }), oui('« Je préfère la surprise. »', { dit: ['Moi aussi, je préférerais. (Mais ses yeux sont déjà dans la boule. Et sa pipe tombe par terre.)'], puis: [{ fait: 'prophetie' }, { scene: 'poisson_prophetie' }] })] },
    ],
    serveuse: [
      { si: ['sirenes_payees'], dit: ['Elles sont TOUTES rentrées ! Elles racontent qu\'elles étaient dans un marais, à l\'intérieur d\'un monsieur. Personne ne veut savoir comment. On leur a donné double ration de glace.'] },
      { si: ['sirenes_libres'], signe: '?', dit: ['Elles sont revenues ! Couvertes de boue, et très fâchées ! La grande a gardé une de ses bottes ! ... Oh, merci. Merci, merci, merci.', 'On a fait une collecte, au café. Chacune a mis ses pourboires de la semaine. Il y a aussi un bouton. C\'est le bouton de quelqu\'un qui n\'avait pas de sous.'], choix: [oui('Accepter, et garder le bouton', { puis: [{ fait: 'sirenes_payees' }, { paie: 3 }] })] },
      { si: ['liste_sirenes'], dit: ['Quelqu\'un a vu un homme plein de boue, dans la Forêt sous-marine, tout à l\'ouest. Il riait tout seul. « Kéhihihi. » Comme ça. On n\'ose pas y aller.'] },
      { si: ['prophetie'], signe: '?', dit: ['Dis... Tu es bien quelqu\'un de fort ? Il y a trois serveuses qui ne sont pas venues, ce matin. Et deux hier. Le palais croit que c\'est toi. Moi, je crois que non. Tu as payé ta glace.', 'Un client a vu quelque chose, dans la Forêt sous-marine. Un homme plein de boue. Les gens s\'enfonçaient DEDANS, dit-il. Comme dans un marais.'], choix: [oui('Aller voir', { puis: [{ fait: 'liste_sirenes' }] })] },
      { dit: ['Bienvenue ! Glace à l\'algue, sirop d\'anémone, éponge à la crème ! Pas de poisson, bien sûr. On ne mange pas les voisins. Madame Shyarly est au fond. Ne lui parle pas d\'avenir, ça l\'énerve.'] },
    ],
    neptune: [
      { si: ['depart'], dit: ['Mon dos va mieux-jamon ! C\'est le banquet ! J\'ai dansé ! ... Non, il ne va pas mieux. Mais j\'ai DANSÉ. (Il regarde les fenêtres de la tour. Elles sont ouvertes. Toutes.)'] },
      { si: ['sortie_reussie'], dit: ['Ma fille est dans sa tour. Bien à l\'abri. Je n\'ai rien vu passer-jamon. Je n\'ai PAS vu passer un requin avec des cheveux roses. (Il regarde ailleurs. Très fort.) Rentrez avant la nuit.'] },
      { si: ['shirahoshi_vue'], dit: ['Tu l\'as fait RIRE. J\'ai entendu, d\'ici. Ça faisait combien ? Quatre ans ? Cinq ? ... Je suis roi. Je ne peux pas la laisser sortir. Un roi ne peut pas-jamon.'] },
      { si: ['neptune_vu'], dit: ['La tour est à l\'est. Baisse la tête en entrant. Pas à cause du plafond-jamon. À cause des haches.'] },
      { signe: '!', dit: ['C\'est toi, la prophétie-jamon ? (Il est grand comme une maison. Il se tient le dos.) On m\'annonce que tu vas détruire mon île. Je devrais t\'enfermer. Aïe. Mon dos. Je t\'enfermerai plus tard.', { si: ['!' + SHIRA], texte: 'Et puis, il y a autre chose. Ma fille t\'a entendu rire, de sa fenêtre. Elle a demandé qui c\'était. Ma fille ne demande jamais rien. Dix ans qu\'elle est dans cette tour, et elle ne demande JAMAIS rien-jamon.' }, { si: [SHIRA], texte: 'Et puis... tu as les yeux de ma femme. Et de ma fille. C\'est très troublant-jamon. Ma fille est dans cette tour depuis dix ans. Elle t\'a entendu rire. Elle a demandé qui c\'était. Elle ne demande JAMAIS rien.' }], choix: [oui('« Pourquoi est-elle enfermée ? »', { dit: ['Parce qu\'un fou lui lance des haches, et que ses haches ne ratent jamais. J\'ai blindé la tour. J\'ai gardé ma fille en vie-jamon. ... Je ne sais plus si j\'ai bien fait. Va la voir.'], puis: [{ fait: 'neptune_vu' }] }), oui('« Je peux lui parler ? »', { dit: ['(Il réfléchit. Une hache siffle, et se plante dans la tour. Il ne sursaute même plus.) Une prophétie, c\'est pour plus tard. Ma fille s\'ennuie MAINTENANT. Va-jamon.'], puis: [{ fait: 'neptune_vu' }] })] },
    ],
    fukaboshi: [
      { si: ['depart'], dit: ['Je t\'ai demandé une chose, ce jour-là : ramène cette île à zéro. Plus de vieux compte, plus de vieille haine. Zéro. ... C\'est vertigineux, zéro. On peut écrire ce qu\'on veut derrière.'] },
      { si: ['shirahoshi_vue'], dit: ['J\'inspecte la cour. Mes gardes regardent parfois d\'un côté, parfois de l\'autre. Jamais des deux à la fois. Je dis ça comme ça. À personne.'] },
      { si: [SHIRA], dit: ['(Il te regarde longtemps. Il a ton sourire. Il a tes yeux.) Pardon. Vous ressemblez à quelqu\'un. ... Je suis l\'aîné. Un homme, ici, rassemble ceux qui préfèrent la haine. Il s\'appelle Hody. Il a mon âge.'] },
      { dit: ['Je suis Fukaboshi, l\'aîné. Ma mère voulait que nous montions vivre au soleil. On la prenait pour une rêveuse. Un homme, ici, rassemble ceux qui préfèrent la haine. Il s\'appelle Hody. Il a mon âge.'] },
    ],
    garde_seul: [{ dit: ['Ils ont pris le palais. Des pilules. Ils avalent des pilules, et ils deviennent forts comme cent. (Il s\'appuie sur sa lance.) Le roi est place Gyoncorde, tout au nord de la Colline. Enchaîné. On n\'a rien pu faire.'] }],
    megalo: [{ signe: '!', dit: ['(Il a les joues gonflées. Il transpire. Une mèche rose dépasse entre deux dents. Une toute petite voix, à l\'intérieur : « Il fait noir, ici. C\'est AMUSANT. ») Il ne tiendra pas longtemps. La petite porte est au sud-ouest de la cour.'] }],
    shirahoshi_tour: [
      { signe: '!', dit: ['(Dans le noir, quelque chose renifle. Quelque chose de très, très grand.) Q-qui est là ? V-vous venez me tuer ? Je vous préviens, je vais pleurer. ... Je pleure déjà.', { choeur: 'poisson_shirahoshi', combien: 1 }], choix: [oui('« Tu es vraiment une froussarde. »', { puis: [{ fait: 'shirahoshi_vue' }, { scene: 'poisson_shirahoshi' }] }), oui('Allumer la lampe', { puis: [{ fait: 'shirahoshi_vue' }, { scene: 'poisson_shirahoshi' }] })] },
    ],
    hache_lit: [{ titre: 'Une hache, et une lettre', dit: ['La hache est plantée dans le mur. Une lettre y est accrochée, avec un cœur. « ÉPOUSE-MOI. Ou MEURS. Bisous. V. D. » Il y en a onze autres, en dessous. L\'écriture ne s\'arrange pas.'] }],
    perle: [{ titre: 'Une perle de l\'arbre Ève', dit: ['Elle est posée au bout d\'une racine blanche. Elle a bu du soleil toute la journée, et elle en rend un peu. La lumière part vers l\'est, toute droite.'] }],
    fleur_reine: [{ titre: 'Une fleur fermée', dit: ['Une fleur de mer. Il lui faut du jour pour s\'ouvrir. L\'arbre a poussé de travers, depuis dix ans. Le soleil n\'arrive plus jusqu\'ici.'] }],
    fleur_ouverte: [{ titre: 'Une fleur ouverte', dit: ['Elle tourne doucement, vers la lumière. Autour, toutes les autres font pareil.'] }],
    tombe: [{ si: ['depart'], titre: 'La reine Otohime', dit: ['« Elle a parlé la première. » Quelqu\'un a posé une feuille de papier, sous un galet. Il y a des noms dessus. Beaucoup de noms. Les derniers sont encore humides.'] }, { titre: 'La reine Otohime', dit: ['« Elle a parlé la première. » Il n\'y a pas d\'autre phrase sur la pierre. Les fleurs, elles, sont fraîches. Quelqu\'un vient tous les jours.'] }],
    shirahoshi_tombe: [
      { si: ['jinbe_raconte'], dit: ['Je savais. (Elle parle si bas que tu dois te pencher.) Pour maman. Megalo a tout vu, ce jour-là. Il me l\'a dit. Je sais QUI. Mais maman m\'a demandé de ne haïr personne. Alors je n\'ai rien dit. À personne. Dix ans.'] },
      { si: ['tombe_eclairee'], dit: ['Je lui raconte tout. Le requin, le noir, la porte. Elle aurait ri. Elle riait tout le temps, sauf quand elle toussait. Il y a quelqu\'un, à côté. Il a l\'air de vous connaître.'] },
      { dit: ['C\'est là. C\'est maman. Dix ans que je veux venir. (Elle s\'assoit. La forêt est plus petite qu\'elle.) Il fait si sombre. Elle qui aimait tant le soleil. ... Les miroirs, vous croyez que ça marche encore ?'] },
    ],
    jinbe_foret: [
      { si: ['jinbe_raconte'], dit: ['Ne bouge pas. Trois. Peut-être quatre. Ils sentent la pilule à dix mètres. Ils sont là pour elle.'] },
      { signe: '!', dit: [{ si: ['!' + JINBE], texte: 'Je viens ici tous les matins. Je ne m\'attendais pas à te trouver là. (Il pose ses fleurs.) Et tu tiens debout sans aide, maintenant. La dernière fois, je te portais.' }, { si: [JINBE], texte: 'Capitaine. Je viens ici tous les matins, à votre place. (Aladin pose ses fleurs.) Je leur dis que vous allez bien. Que vous avez trouvé un équipage. Ils ne répondent pas, mais ils écoutent.' }, { choeur: 'poisson_jinbe', combien: 1 }], choix: [oui('« Qui était-elle ? »', { puis: [{ fait: 'jinbe_raconte' }, { scene: 'poisson_tiger' }] }), oui('« Pourquoi nous déteste-t-on, ici ? »', { puis: [{ fait: 'jinbe_raconte' }, { scene: 'poisson_tiger' }] })] },
    ],
    officiers: [{ signe: '!', dit: ['La princesse ! Dehors ! Toute seule ! TON-TON ! (Il a une tête de requin-marteau, et un marteau. Il ne fait pas les choses à moitié.) Le capitaine Hody va être content !', { si: [HODY], texte: '(Il te regarde. Il regarde ton visage. Il se frotte les yeux.) ... Capitaine ? Mais vous étiez au palais il y a cinq minutes. Avec les CHAÎNES. C\'est un piège ! Il y en a DEUX !' }, { choeur: 'poisson_officiers', combien: 1 }], choix: [oui('« Il faudra passer par moi. »', { puis: [{ combat: 'officiers' }] }), oui('Se mettre devant la tombe', { dit: ['Ils rient. L\'un d\'eux croque une pilule, comme un bonbon. Ses bras doublent de taille. Tu ne bouges pas.'], puis: [{ combat: 'officiers' }] })] }],
    caribou_marais: [{ signe: '!', dit: [{ si: ['!' + CARIBOU], texte: 'Kéhihihi ! Quel joli petit monde, par ici. De la sirène bien fraîche, ça se vend très cher, là-haut. Oh, pardon ! De quoi parles-tu, Caribou ? De RIEN, mon Dieu, de rien du tout. (Une main sort de son ventre. Elle fait coucou.)' }, { si: [CARIBOU], texte: 'Grand frère Caribou ? Tu es là ? Mais tu es LÀ aussi ! (Coribou montre un tas de boue qui te ressemble. Il ricane.) Il dit que c\'est lui, le vrai. Il a mis cinq sirènes dans son ventre. Moi, je porte les sacs.' }], choix: [oui('« Rends-les. »', { puis: [{ combat: 'caribou_marais' }] }), oui('Tirer sur la main', { dit: ['Tu tires. Une sirène sort, une deuxième, une troisième, comme des mouchoirs d\'un chapeau. « HÉ ! » hurle la boue. « C\'est du VOL ! »'], puis: [{ combat: 'caribou_marais' }] })] }],
    jinbe_place: [
      { si: [APRES], signe: '!', dit: [{ si: ['!' + JINBE], texte: 'Reste allongé. Ne parle pas. (Il a les mains rouges. Ce n\'est pas son sang.) Tu en as perdu beaucoup trop. Et ton groupe est rare. Dans toute cette foule, personne n\'ose lever la main.' }, { si: [JINBE], texte: 'Restez allongé, capitaine. (Aladin a les mains rouges. C\'est votre sang.) Vous en avez perdu beaucoup trop. Et votre groupe est rare. Dans toute cette foule, une seule main s\'est levée. Regardez.' }], choix: [oui('Fermer les yeux un instant', { puis: [{ fait: 'sang_donne' }, { fait: 'miroirs_paix' }, { scene: 'poisson_sang' }, { paie: 1 }, { gain: { ecus: 420, xp: 640 } }, { aller: { zone: 'ile', x: 22, y: 26 } }] })] },
      { si: ['appel_entendu'], dit: ['Hody est au milieu, avec Hyouzou, la meilleure lame de l\'île. Et une boîte de pilules. Quand il tombera, il avalera la boîte, et il se relèvera. Garde des forces pour ce moment-là.'] },
      { signe: '!', dit: [{ si: ETRANGER, texte: 'Attends. Écoute-moi. Si un humain descend sur cette place et frappe Hody, il gagnera peut-être. Et demain, chaque enfant d\'ici se souviendra d\'un humain qui frappe. Rien n\'aura changé.' }, { si: ['!' + JINBE, DU_PAYS], texte: 'Attends. Écoute-moi. Tu es d\'ici, toi aussi. Si tu frappes Hody sans que personne ne te l\'ait demandé, ce sera une bagarre de plus entre pirates. Et demain, chaque enfant s\'en souviendra. Rien n\'aura changé.' }, { si: [JINBE], texte: 'Attendez, capitaine. C\'est VOUS qui nous l\'avez appris. Si nous frappons Hody sans que personne ne l\'ait demandé, ce sera une bagarre de plus. Et demain, chaque enfant s\'en souviendra. Rien n\'aura changé.' }, 'Il faut que ce soit EUX. Il faut que cette île ouvre la bouche, et qu\'elle demande. ... Je sais que c\'est long. Je sais que ça fait mal. Dix ans, qu\'on attend.'], choix: [oui('Serrer les dents, et attendre', { puis: [{ fait: 'appel_entendu' }, { scene: 'poisson_place' }] }), oui('« Et si personne ne demande ? »', { dit: ['Alors j\'irai seul, et tu n\'auras rien vu. (Il regarde la foule.) Mais ils vont demander. Regarde le petit, là-bas. Il a déjà la bouche ouverte.'], puis: [{ fait: 'appel_entendu' }, { scene: 'poisson_place' }] })] },
    ],
    neptune_lie: [{ si: [APRES], dit: ['Ils m\'ont détaché. Je n\'ai pas bougé. J\'ai trop mal au dos-jamon. ... Et je voulais la voir encore un peu. Ma fille. Debout, dehors, devant tout le monde.'] }, { dit: ['(Il est enchaîné, à genoux. Il est encore plus grand que tout le monde.) Va-t\'en-jamon ! C\'est une affaire d\'hommes-poissons ! ... Et emmène ma fille. Emmène-la LOIN.'] }],
    petit_place: [
      { si: ['signe_petit'], dit: ['J\'ai écrit mon nom ! À l\'envers, parce que je suis gaucher ! Le vieux monsieur a dit que la reine aussi, elle était gauchère !'] },
      { si: ['liste_noms'], signe: '?', dit: ['C\'est quoi, cette feuille ? C\'est pour aller voir le SOLEIL ? Il suffit d\'écrire son NOM ? Mais pourquoi personne ne l\'a fait AVANT ?'], choix: [oui('« Les grands avaient peur. »', { dit: ['De quoi ? D\'une FEUILLE ? (Il écrit. Il tire la langue. Il met trois couleurs.)'], puis: [{ fait: 'signe_petit' }] }), oui('« Certains l\'ont fait. »', { dit: ['Alors je me mets à côté d\'eux. (Il écrit. Il tire la langue. Il met trois couleurs.)'], puis: [{ fait: 'signe_petit' }] })] },
      { si: ['depart'], dit: ['Avant, on jouait à « l\'humain méchant ». C\'était toujours moi, l\'humain. Maintenant, tout le monde veut faire l\'humain. C\'est ENCORE moi qui n\'ai pas le droit.'] },
      { dit: ['Hody, il nous avait dit de tirer sur la photo de la reine. Pour s\'entraîner. Moi, je tirais à côté. Exprès. J\'ai des très, très mauvaises notes.'] },
    ],
    shirahoshi_quai: [{ signe: '!', dit: ['V-vous partez ? Déjà ? (Elle a les yeux pleins. Elle les essuie. Elle essaie. Il en reste.) J\'ai fait une promesse à maman. Maintenant, je voudrais en faire une à vous.', 'Quand vous reviendrez... vous m\'emmènerez voir une forêt ? Une vraie, avec le ciel dedans ? Moi, je promets de ne plus être une pleurnicharde. (Elle tend un petit doigt grand comme un tonneau.)', { choeur: 'poisson_depart', combien: 2 }], choix: [oui('Accrocher ton petit doigt au sien', { dit: ['C\'est promis ! (Elle rit. Toute la crique rit avec elle.) Faites attention, là-haut. L\'impératrice Big Mom protège l\'île, contre des bonbons. Dix tonnes par mois. On les lui a tous donnés... sauf que VOUS les avez mangés.'], puis: [{ fait: 'depart' }, { pieces: 'equipe' }] })] }],
  };

  return {
    lieux: { corail, palais, foret, place, cafe, tour }, gens, scenes: { ...CHEMISES.scenes, ...histoire }, objets: {},
    acquis: ['camie_vue', 'prophetie', 'neptune_vu', 'shirahoshi_vue', 'sortie_reussie', 'tombe_eclairee', 'jinbe_raconte', 'officiers_battus', 'appel_entendu'],
    fete: { si: ['depart'], genre: 'confettis' }, embleme: { genre: 'chose', modele: 'palais_ryugu', x: 16, y: 1, l: 13, p: 3 },
    chemins: [
      { de: 'ile', a: 'corail', porte: { x: 22, y: 6, modele: 'portail_ryugu', invite: 'Monter à la Colline de Corail', serrure: [['camie_vue', APRES]], ferme: 'Une allée de coraux monte vers la ville. Des gens te regardent, et referment leurs volets. Il vaudrait mieux arriver avec quelqu\'un d\'ici. Près du quai, une sirène agite les bras.' }, sortie: { x: 21, y: 25, sens: 'sud', l: 5 } },
      { de: 'corail', a: 'palais', porte: { x: 45, y: 12, modele: 'portail_ryugu', invite: 'Aller au palais Ryugu', serrure: [['prophetie', APRES]], ferme: 'Le chemin du palais. Deux gardes, deux tridents. « Le roi ne reçoit que sur convocation. » Pour l\'instant, personne ne t\'a convoqué. Camie parlait d\'un café.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 5 } },
      { de: 'corail', a: 'foret', porte: { x: 2, y: 12, modele: 'portail_ryugu', teinte: 2, invite: 'Entrer dans la Forêt sous-marine', serrure: [['sortie_reussie', APRES]], ferme: 'La Forêt sous-marine. Il y fait sombre, et le chemin se perd entre les épaves. Ici, on n\'y va que pour voir quelqu\'un. Toi, tu n\'as encore personne à y accompagner.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 5 } },
      { de: 'corail', a: 'place', porte: { x: 34, y: 5, modele: 'portail_ryugu', teinte: 3, invite: 'Descendre place Gyoncorde', serrure: [['officiers_battus', APRES]], ferme: 'La grande place de l\'île, tout en bas. Elle est vide, aujourd\'hui. Un vieux balaie. « Il ne se passe jamais rien, ici », dit-il. « Pourvu que ça dure. »' }, sortie: { x: 21, y: 27, sens: 'sud', l: 5 } },
    ],
    choses: [{ cle: 'camie', genre: 'pnj', x: 24, y: 24, sens: -1, si: ['!camie_vue'], gens: 'camie' }, { cle: 'shirahoshi_quai', genre: 'pnj', x: 25, y: 18, sens: -1, si: ['sang_donne', '!depart'], gens: 'shirahoshi_quai' }],
    histoire: {
      nom: 'L\'île au fond de la mer', bilan: 'Une île a ouvert la bouche. Elle a dit : « À l\'aide. » Puis elle a dit : « Merci. »', etapes: [
        { fin: ['camie_vue'], texte: 'Quelqu\'un agite les bras, près du quai. Quelqu\'un qui a une queue de poisson.', ou: 'camie' }, { fin: ['prophetie'], texte: 'Camie t\'attend au Café des Sirènes, sur la Colline de Corail. La patronne lit l\'avenir.', ou: 'shyarly' }, { fin: ['neptune_vu'], texte: 'Le roi Neptune veut voir la prophétie. Le palais est à l\'est de la Colline.', ou: 'neptune' },
        { fin: ['shirahoshi_vue'], texte: 'Quelqu\'un s\'ennuie, dans la tour aux haches.', ou: 'shirahoshi_tour' }, { fin: ['sortie_reussie'], texte: 'Megalo a la princesse dans la bouche. Sors par la petite porte du jardin.', ou: 'porte_jardin' }, { fin: ['tombe_eclairee'], texte: 'La Forêt sous-marine est à l\'ouest. Mène un peu de jour jusqu\'à la tombe de la reine.', ou: 'm7' },
        { fin: ['jinbe_raconte'], texte: 'Quelqu\'un a posé des fleurs, à côté de la tombe. Tu le connais.', ou: 'jinbe_foret' }, { fin: ['officiers_battus'], texte: 'Des hommes de Hody viennent chercher la princesse.', ou: 'officiers' }, { fin: ['appel_entendu'], texte: 'Hody a pris le roi. La place Gyoncorde est au nord de la Colline de Corail.', ou: 'jinbe_place' },
        { fin: [APRES], texte: 'L\'île a demandé. Hody est au milieu de la place.', ou: 'G1' }, { fin: ['sang_donne'], texte: 'Tes jambes ne te portent plus très bien. On s\'occupe de toi, au sud de la place.', ou: 'jinbe_place' }, { fin: ['depart'], texte: 'Quelqu\'un de très grand t\'attend à la crique, pour dire au revoir.', ou: 'shirahoshi_quai' },
      ],
    },
    quetes: [
      { cle: 'chemises', nom: 'Le défilé de Pappag', si: ['liste_chemises'], etapes: [{ fin: CHEMISES.faits, texte: 'Trois chemises à cinq manches : la Colline, le palais, la Forêt. {n} sur 3.', ou: CHEMISES.faits.map((f, i) => [f, 'chemise_' + (i + 1)]) }, { fin: ['chemises_payees'], texte: 'Rapporte les chemises à Pappag, devant sa boutique.', ou: 'pappag' }], bilan: 'Trois chemises, quinze manches, et un crabe célèbre.' },
      { cle: 'noms', nom: 'La boîte aux signatures', si: ['liste_noms'], etapes: [{ fin: Object.values(SIGNER), texte: 'Trois personnes pourraient signer la feuille de la reine. {n} sur 3.', ou: [['signe_mere', 'passante'], ['signe_presse', 'passant'], ['signe_petit', 'petit_place']] }, { fin: ['petition_rendue'], texte: 'Rapporte la feuille au vieil homme-poisson, sur la Colline.', ou: 'vieux_corail' }], bilan: 'Trois noms de plus. Dont un à l\'envers.' },
      { cle: 'sirenes', nom: 'Les serveuses disparues', si: ['liste_sirenes'], etapes: [{ fin: ['sirenes_libres'], texte: 'Un homme plein de boue rit tout seul, à l\'ouest de la Forêt sous-marine.', ou: 'caribou_marais' }, { fin: ['sirenes_payees'], texte: 'Va rassurer Ishilly, au Café des Sirènes.', ou: 'serveuse' }], bilan: 'Cinq sirènes, sorties d\'un marais comme des mouchoirs d\'un chapeau.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_MIROIRS;
