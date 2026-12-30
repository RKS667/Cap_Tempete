// Les gens : leurs talents, neuf par personne, ecrits pour chacun ; le dixieme, sa signature, est sur sa fiche (champ s).
// Dans l'ordre : palier 1 (deux choix), 2 (sa premiere technique), 3, 4 (sa seconde technique), puis le second choix du palier 5.
// « Nom=effets », les effets s'ecrivent en court : voir EN_COURT dans gens.js. 1p18 : technique 1, 18 % plus forte.
var GENS_ARBRES1 = {
  // --- Chapeaux de paille
  usopp: "Mensonge bien rodé=dep:esquive / Lance-pierres maison=>loin12 / Kuro Kabuto=1l28 / Pluie de clous=1:saigne / Maladie de l'île interdite=<contact14 / Vue de l'île d'Orange=>loin14 / Impact Dial=2b35 / Pop Green en réserve=2g / Haki du tireur=port atk5",
  chopper: "Manteau de fourrure=<souffle20 / Barbe à papa=2y5 / Garrot de campagne=1x / Tournée des lits=1r1 1y6 / Brain Point=im:sonne,affaibli / Walk Point=mvt / Heavy Gong=>simple30 / Coup de sabot=pose:ralenti / Monster Point=pv16 atk4",
  robin: "Lecture du soir=im:affaibli / Café noir=vit4 / Clutch à deux=1m30 / Clés de jambe=1:ralenti / Cien Fleur : Ala=mvt / Yeux aux murs=im:sonne / Gigantesco Pie=2i30 / Spider Net=2t1 / Lumière d'Ohara=sur35",
  franky: "Trois cales de cola=elan1 / Strong Right=>contact10 / Fresh Fire=1b25 / Souffle de forge=1f15 / Tôle de Shogun=def14 / Super !=aura10 / Double Radical=2n40 / Vapeur condensée=2e3 / General Franky=pv10 ecl30",
  brook: "Cinquante ans de solitude=>seul14 / Corps léger=mvt / Froid des enfers=1m28 / Lame gelée=1d35 / Lait à volonté=pv12 / Thé de quinze heures=reg3 / Solo de violon=2r1 2m12 / Party Music=2>regen / Froid du pays des morts=pose:ralenti",
  jinbe: "Peau de requin baleine=<lame18 / Fils du Soleil=nage pv5 / Gosenmai Gawara=1d40 / Murasame du chevalier=1r1 1u1 / Timonier=elan1 vit2 / Ancien garde de Neptune=abri8 / Vagabond Drill=2a35 / Prise de judo marin=2>bouclier / Honneur du corsaire=sur30 def6",
  vivi: "Fouet de paon=>loin12 / Marche dans le désert=<feu20 / Kujakki aiguisé=1m28 / Rotation du paon=1f15 / Karoo au galop=mvt / Négociatrice=im:affaibli,sonne / Discours du balcon=2r1 2y5 / Mot juste=2g / Une croix sur le bras=>entoure16",

  // --- East Blue
  alvida: "Appétit de capitaine=sko18 / Poigne de fer=atk8 / Massue cloutée=1:saigne / Swing d'Alvida=1u1 / Peau satinée=<choc22 / Qui est la plus belle ?=>pleine18 / Massue tournoyante=2f18 / Coup dans les chevilles=2:ralenti / Fuite élégante=mvt vit2",
  coby: "Corvée de pont=reg2 / Lunettes du premier jour=vit3 / Soru de Coby=1>rapide / Épaule de caporal=1h35 / Rêve d'enfant=>entoure14 / Entraînement de Garp=def12 / Poing honnête=2d40 / Honesty Impact, sur l'avant-bras=2:brise / Voix de tous=ret:esquive",
  helmeppo: "Coupe au bol=vit3 / Menton de famille=<choc18 / Kukri aiguisés=1o40 / Kukri croisés=1:brise / Mille pompes=atk8 / Ami de Coby=>entoure12 / Retraite tactique=2>esquive / Coup de fuite=2:ralenti / Lieutenant-colonel=pv8 atk6",
  mohji: "Coiffure en oreilles=im:affaibli / Fouet du dompteur=atk8 / Élan du fauve=1i30 / Cent kilos de lion=1u1 / Croquettes de réserve=sko18 / Selle de fourrure=mvt / Rugissement de cage=2r1 2f10 / Haleine de Richie=2m25 / Assis, couché, mordu=>contact14",
  cabaji: "Une seule roue=vit3 / Écharpe à carreaux=pv10 / Cent toupies, pas une de moins=1f15 / Toupies d'acier=1:saigne / Yama Noboro=mvt / Écran de poussière=ret:esquive / Lame avalée=2o40 / Tombé du ciel=2r1 2d12 / Coup de pied dans la plaie=>malade16",
  gaimon: "Barbe buisson=dep:esquive / Trois pistolets=atk8 / Balle de coffre=1n45 / Tir en rase-mottes=1:ralenti / Personne ne le voit=dep:esquive / Coffre vide=<loin18 / Ruade du lapin-serpent=2u1 / Meute de l'île=2r1 2f8 / Gardien des raretés=abri9",
  django: "Moonwalk=mvt / Lunettes cœur=pv10 / Pendule lente=1r1 1m10 / Sommeil de plomb=1m30 / Danse du port=dep:esquive / Hypnose de foule=>malade14 / Anneaux jumeaux=2f15 / Fil du disque=2:saigne / Élan hypnotique=aura11",
  kuro: "Majordome modèle=dep:esquive / Lunettes remontées=dos15 / Pas de chat=1r1 1>esquive / Griffes de trente centimètres=1:saigne / Pas du silence=mvt / Tout est calculé=im:sonne / Frénésie=2h35 / Tailler dans ses rangs=2v25 / Plus jamais pirate=>pleine22",
  zeff: "Toque de deux mètres=def12 / Moustache tressée=im:sonne / Jambe rouge=1:brule / Coup de talon du patron=1:brise / Faim des quatre-vingt-cinq jours=reg3 / La cuisine d'abord=>vengeance12 / Assiettes pour tous=2r1 2y6 / Plat du jour=2g / Toute une mer à traverser=sur30 atk5",
  gin: "Bandeau trempé=reg2 / Main ferme=>malade12 / Tonfas lestés=1d35 / Boules de fer=1:ralenti / Sang-froid du second=im:affaibli / Pas de pitié=>faible20 / Tête la première=2h35 / Coup dans les côtes=2:brise / Mourir pour Krieg=>moitie22",
  pearl: "Plaques polies=<lame20 / Beau gosse=pv12 / Incendie de panique=1h35 / Torches jetées=1r1 1f10 / Bouclier au ventre=<choc20 / Je saigne ?!=>blesse30 / Rang de perles=2r1 2y4 / Collier serré=2:regen / Mur de feu=epi20",
  krieg: "Épaulettes à piques=epi14 / Cinquante navires=>entoure12 / Poudre en trop=1n45 / Bombe à deux mains=1u1 / Poing de wootz=atk8 / Drapeau blanc=>pleine18 / Gaz pour tous=2f15 / Masque à gaz=2:brise / Le plus fort, c'est l'armure=im:saigne,brise",
  kuroobi: "Natte plombée=epi10 / Muscles de raie manta=nage pv5 / Cent tuiles=1a35 / Paume de raie=1:brise / Combat sous l'eau=<souffle25 / Quarante ans de karaté=im:sonne / Nageoires affûtées=2:saigne / Coup de raie=2r1 2i12 / Officier d'Arlong=>simple18",
  hatchan: "Ventouses=def12 / Bouche de poulpe=nage pv6 / Six épées à la fois=1f18 / Toupie de poulpe=1:saigne / Six bras valent mieux=ecl30 / Bon cœur=soi4 / Nuage d'encre=2>esquive / Encre poisseuse=2:affaibli / Shin Hachi=atk9 vit2",
  arlong: "Peau de squale=<contact15 / Nez de scie=atk8 / Shark on Tooth=1v25 / Fléchette vivante=1c1 1n15 / Mépris des humains=>superieur18 / Seigneur d'East Blue=pv12 / Kiribachi=2a35 / Dents jetées=2r1 2p8 / Roue du requin=>contact15",

  // --- Cocoyashi et les betes des mers
  bellmere: "Mandarines du jardin=sko18 / Cigarette au bec=im:affaibli / Fusil de la Marine=1l22 / Tir dans la botte=1:ralenti / Porte claquée=<contact14 / Le sourire aux larmes=reg3 / Allez, debout !=2y10 / Gros câlin=2:regen / Survivante d'Oykot=sur35",
  genzo: "Cicatrices de shérif=>blesse18 / Casquette vissée=<loin16 / Village uni=1r1 1y6 / Sifflet=1:rapide / Barricade=gar35 / Huit ans à se taire=>blesse28 / Coup du shérif=2m28 / Désarmer=2:affaibli / Pour les mandariniers=>vengeance14",
  momoo: "Cornes polies=atk8 / Cuir de vache marine=nage def6 / Charge en apnée=1>esquive / Coup de corne=1:brise / Un souvenir de Sanji=<choc20 / Mugissement=im:sonne,affaibli / Raz-de-marée=2f15 / Queue de baleine=2r1 2n12 / Trop gros pour couler=pv10 def6",
  seigneur_cote: "Écailles du large=nage def8 / Ventre vide=vol12 / Gober=1v25 / Mâchoires grandes ouvertes=1r1 1a14 / Anguille géante=ecl30 / Il rôde=dep:esquive / Remous=2t1 / Grand tourbillon=2r1 2b12 / Un bras de trop=>fruit15",

  // --- Buggy, Loguetown, Marine des debuts
  buggy: "Nez rouge=>vengeance12 / Coiffure de clown=im:affaibli / Festival volant=1o30 / Couteaux volants=1:saigne / Bara Bara Cannon=port / Corps en morceaux=<lame20 / Muggy Ball bien tassée=2n45 / Bombe dans la chaussure=2r1 2o18 / Ancien mousse de Roger=im:sonne,affaibli",
  tashigi: "Lunettes sur le front=>lame12 / Kata du matin=def10 / Taille plus profonde=1i30 / Pointe de Shigure=1r1 1d15 / Chasseuse de meito=>lame12 / Je trébuche, donc j'esquive=dep:esquive / Fente appuyée=2a35 / Taille aux jambes=2:ralenti / Capitaine du G-5=aura11",
  hina: "Gants noirs=def12 / Cigarette fine=im:sonne / Menottes=1m30 / Barreaux longs=1r1 1m12 / Bras-barrière=<contact15 / Hina refuse=im:brise,saigne / Cellule collective=2r1 2f9 / Verrou double=2:affaibli / Contre-amirale=>malade10 atk6",

  // --- Baroque Works et Alabasta
  mr1: "Sternum d'acier=<lame22 / Main-rasoir=>lame14 / Atomic Spurt=1r1 1d18 / Spar Break=1d40 / Lames aux pieds=epi16 / Atomic Spider=<contact14 / Spiral Hollow lancé=2f15 / Foreuse=2:brise / Le tueur de Baroque Works=>faible22",
  mr2: "Pointes de cygne=>contact12 / Okama Way=vit3 / Bombardier double=1n45 / Cygne en vol=1r1 1h15 / Visage emprunté=dep:esquive / Danse sur les toits=mvt / Mascara=2:rapide / Tour de piste=2g / Bon Clay=>entoure16",
  mr3: "Chignon enflammé=>feu12 / Thé raffiné=reg2 / Mur double=1r1 1x / Cire à prise rapide=1g / Armure de cire=def14 / Clé de cire=mvt / Gâteau de cire géant=2m25 / Galerie entière=2r1 2m10 / Candle Champion=pv8 atk7",
  mr5: "Lunettes noires=<feu25 / Flintlock à souffle=port / Nose Fancy long=1r1 1i14 / Crotte de nez chargée=1n45 / Manteau de poudre=epi16 / Peau piégée=>contact14 / Haleine de poudre=2r1 2m14 / Double détonation=2f15 / Kick Bomb=ecl35",
  miss_valentine: "Ombrelle=dep:esquive / Rire de citron=vit3 / Descente en ombrelle=1>esquive / Talon d'un kilo=1i30 / Au gré du vent=vole / Sucre glace=pv10 / Dix mille kilos tout ronds=2d40 / Chute libre=2:brise / Le poids qu'elle veut=choc50 atk5",
  pell: "Plumes de faucon=vit3 / Garde de Nefertari=abri8 / Tobizume double=1o40 / Serre et lâche=1u1 / Œil du faucon=>loin14 / Veilleur d'Alubarna=abri8 / Gatling du ciel=2f15 / Rase-mottes=2r1 2o14 / Porter la bombe=sur35",
  koza: "Cicatrice d'enfance=>blesse18 / Enfant du désert=<feu25 / Tête du cortège=1n45 / Cavalcade=1r1 1h14 / Suna Suna Clan=>entoure12 / Yuba, l'oasis=reg3 / Pour la pluie=2:regen / Mot d'ordre=2c1 2y3 / Chef des rebelles=aura12",
  laboon: "Cicatrices sur le front=>blesse20 / Appétit de baleine=sko18 / Long chant=1f18 / Note grave=1:ralenti / Dessin d'un drapeau=im:affaibli / Il attend=pv12 / Contre Red Line=2h40 / Coup de nageoire caudale=2u1 / Entendre la chanson=>vengeance15",
  calmar: "Peau visqueuse=<choc20 / Ventouses géantes=atk8 / Encre épaisse=1r1 1>esquive / Encre sous pression=1u1 / Il vient des profondeurs=dep:esquive / Bras de rechange=reg3 / Étreinte serrée=2m30 / Tentacule long=2r1 2a14 / Terreur des chalutiers=>pleine20",
  chat_mer: "Coussinets=dep:esquive / Fourrure imperméable=pv12 / Coup de griffe double=1a35 / Patte tendue=1r1 1o16 / Sieste au soleil=reg3 / Il retombe sur ses pattes=im:sonne / Gros ronron=2y10 / Ronron discret=2c1 2x / Neuf vies=sur40",

  // --- Drum
  wapol: "Mâchoire de fer-blanc=<lame18 / Royal goûter=sko18 / Baku Baku Shock=1v28 / Morsure du roi=1r1 1v10 / Langue-canon=port / Digestion royale=reg3 / Triple canon=2f18 / Obus de cuisine=2:brise / Wapometal=def10 epi10",
  kureha: "Prune de Drum=pv10 / Cent trente-neuf ans et alors ?=im:affaibli / Bistouri volant=1r1 1y5 / Honoraires doublés=1y10 / Traîneau de lune=mvt / Aucun patient ne s'enfuit=>pleine14 / Talon de la doctoresse=>simple30 / Au lit, et vite=2c1 / La meilleure du royaume=guer20 soi3",
  hiriluk: "Chapeau haut de forme=dep:esquive / Manteau troué=vit3 / Fiole au hasard=1g / Remède à distance=1r1 1y7 / Voleur au grand cœur=dep:esquive / Drapeau de l'impossible=im:affaibli / Pétales roses=2>regen / Poussière explosive=2i28 / Quelle belle vie=soi5",

  // --- Skypiea
  eneru: "Quatre tambours=>foudre12 / Lobes d'or=<foudre40 / Trente millions de volts=1m25 / Vari=1r1 1p8 / Mantra=dep:esquive / Corps de foudre=vole / El Thor=2i25 / Mamaragan=2f12 / Arche Maxim=sur35",
  wyper: "Patins à Dial=mvt / Tatouage de Shandia=>superieur14 / Bazooka bien chargé=1n45 / Longue flamme=1r1 1i12 / Chewing-gum de nuage=vole / Granit marin sous le pied=>fruit14 / Reject à dix fois=2h40 / Contrecoup=2u1 / Fils de Calgara=>moitie20",
  calgara: "Peinture de guerre=>pleine12 / Peau de Jaya=def12 / Moulinet de lance=1f18 / Lance aux chevilles=1:ralenti / Gardien de Shandora=abri8 / Quatre cents ans de feu=>feu14 / Lance de lumière=2r1 2d16 / Bond du guerrier=2>rapide / Ami de Noland=>vengeance15",
  nola: "Mue=reg3 / Écailles de ciel=def12 / Gorge profonde=1v28 / Croc unique=1:saigne / Ruines dans le ventre=pv12 / Venin doux=pose:affaibli / Anneaux serrés=2m28 / Coup de queue de serpent=2u1 / Maîtresse du ciel=im:sonne,brise",

  // --- Foxy, Water Seven, CP9
  foxy: "Afro de combat=<choc20 / Nez fendu=>malade12 / Mirror Racket=1r1 1o14 / Rayon concentré=1d35 / Trois manches gagnantes=>trophee10 / Doigt dans l'œil=pose:affaibli / Kyubi Rush=2m35 / Gants à piques=2:saigne / Davy Back Fight=vol12",
  iceburg: "Souris dans la poche=reg2 / Costume rayé=elan1 / Bonne cale=1r1 1x / Chevilles de bois=1y8 / Maire de Water Seven=aura10 / Cinq balles et debout=sur35 / Tir ajusté du maire=2l25 / Tir au genou=2:ralenti / Disciple de Tom=def10 elan1",
  paulie: "Cigare de chantier=atk8 / Dettes de jeu=>blesse28 / Nœud de chaise=1:ralenti / Coup de fouet marin=1i30 / Quelle tenue indécente !=dep:esquive / Équilibriste des docks=mvt / Couteaux de gréement=2f15 / Corde tranchante=2:saigne / Contremaître=>entoure16",
  lulu: "Moustache fournie=pv10 / Marteau de charpentier=>contact12 / Double détente=1a35 / Canon scié=1:brise / Épi de cheveux=dep:esquive / Bricoleur=reg3 / Maillet lourd=2d35 / Coup sur les doigts=2:affaibli / Dock numéro un=>entoure14 def5",
  lucci: "Hattori=im:sonne / Haut-de-forme=vit3 / Rankyaku du léopard=1m25 / Tempête de lames=1r1 1v10 / Tekkai : Utsugi=def14 / Shigan : Oren=>contact12 / Rokuogan maximal=2h35 / Rokuogan sans élan=2c1 2d15 / Éveil du CP0=ench atk5",
  kaku: "Casquette carrée=vit3 / Il saute de toit en toit=mvt / Kirin Hodai=1n45 / Cou télescopique=1r1 1h12 / Bigan=<contact14 / Vieux jeune homme=im:affaibli / Tour complet sur les mains=2f12 / Vague tranchante=2c1 2i12 / Pâtes de girafe=pv10 ecl30",
  kalifa: "Bas résille=vit3 / Secrétaire parfaite=elan1 / Awa Awa=1r1 1f8 / Bulles serrées=1x / Peau de savon=<choc20 / Coup de fouet de fer=pose:saigne / Golden Awa=2m30 / Mousse glissante=2r1 2m16 / Relaxation forcée=>malade12 atk4",
  blueno: "Tablier de barman=soi3 / Corps de taureau=<contact14 / Porte tournante=1>esquive / Porte au loin=1r1 1h20 / Tekkai de Blueno=gar35 / Cheveux en cornes=>contact12 / Roue de fer=2:affaibli / Roue qui fonce=2d35 / Un verre pour la route=sko20",
  spandam: "Masque de cuir=<contact12 / Funkfreed=atk8 / Trompe d'ivoire=1i30 / Éléphant déplié=1u1 / Se cacher derrière=<loin18 / Escargophone doré=im:affaibli / Renforts immédiats=2g / Toute l'île arrive=2r1 2y4 / Chef du CP9, sur le papier=dep:elan",
};
if (typeof module !== 'undefined') module.exports = GENS_ARBRES1;
