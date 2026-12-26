// Les gens : leurs talents, neuf par personne, ecrits pour chacun ; le dixieme, sa signature, est sur sa fiche (champ s).
// Dans l'ordre : palier 1 (deux choix), 2 (sa premiere technique), 3, 4 (sa seconde technique), puis le second choix du palier 5.
// « Nom=effets », les effets s'ecrivent en court : voir EN_COURT dans gens.js. 1p18 : technique 1, 18 % plus forte.
var GENS_ARBRES1 = {
  // --- Chapeaux de paille
  usopp: "Mensonge bien rodé=vit3 / Lance-pierres maison=atk8 / Kuro Kabuto=1r1 1p8 / Pluie de clous=1:saigne / Maladie de l'île interdite=<contact14 / Vue de l'île d'Orange=>loin14 / Impact Dial=2p18 / Pop Green en réserve=2:ralenti / Haki du tireur=port atk5",
  chopper: "Manteau de fourrure=def12 / Barbe à papa=sko18 / Garrot de campagne=1c1 / Tournée des lits=1r1 / Brain Point=im:sonne,affaibli / Walk Point=mvt / Heavy Gong=2p18 / Coup de sabot=2:ralenti / Monster Point=pv16 atk4",
  robin: "Lecture du soir=vit3 / Café noir=pv10 / Clutch à deux=1p15 / Clés de jambe=1:ralenti / Cien Fleur : Ala=mvt / Yeux aux murs=im:sonne / Gigantesco Pie=2p18 / Spider Net=2:ralenti / Lumière d'Ohara=sur35",
  franky: "Trois cales de cola=pv12 / Strong Right=atk8 / Fresh Fire=1p18 / Souffle de forge=1r1 / Tôle de Shogun=def14 / Super !=aura10 / Double Radical=2p15 / Vapeur condensée=2c1 / General Franky=pv10 ecl30",
  brook: "Cinquante ans de solitude=>seul14 / Corps léger=mvt / Froid des enfers=1p18 / Lame gelée=1:saigne / Lait à volonté=pv12 / Thé de quinze heures=reg3 / Solo de violon=2r1 / Party Music=2c1 / Froid du pays des morts=pose:ralenti",
  jinbe: "Peau de requin baleine=def12 / Fils du Soleil=pv12 / Gosenmai Gawara=1p18 / Murasame du chevalier=1r1 / Timonier=elan1 vit2 / Ancien garde de Neptune=abri8 / Vagabond Drill=2p18 / Prise de judo marin=2c1 / Honneur du corsaire=sur30 def6",
  vivi: "Fouet de paon=atk8 / Marche dans le désert=pv12 / Kujakki aiguisé=1p18 / Rotation du paon=1r1 / Karoo au galop=mvt / Négociatrice=im:affaibli,sonne / Discours du balcon=2r1 / Mot juste=2c1 / Une croix sur le bras=>entoure16",

  // --- East Blue
  alvida: "Appétit de capitaine=pv12 / Poigne de fer=atk8 / Massue cloutée=1:saigne / Swing d'Alvida=1u1 / Peau satinée=<choc22 / Qui est la plus belle ?=>pleine18 / Massue tournoyante=2p18 / Coup dans les chevilles=2:ralenti / Fuite élégante=mvt vit2",
  coby: "Corvée de pont=pv10 / Lunettes du premier jour=vit3 / Soru de Coby=1r1 / Épaule de caporal=1p18 / Rêve d'enfant=>entoure14 / Entraînement de Garp=def12 / Poing honnête=2p18 / Honesty Impact, sur l'avant-bras=2:brise / Voix de tous=ret:esquive",
  helmeppo: "Coupe au bol=vit3 / Menton de famille=def12 / Kukri aiguisés=1p18 / Kukri croisés=1:brise / Mille pompes=atk8 / Ami de Coby=>entoure12 / Retraite tactique=2r1 / Coup de fuite=2:ralenti / Lieutenant-colonel=pv8 atk6",
  mohji: "Coiffure en oreilles=pv12 / Fouet du dompteur=atk8 / Élan du fauve=1p18 / Cent kilos de lion=1u1 / Croquettes de réserve=sko18 / Selle de fourrure=mvt / Rugissement de cage=2r1 / Haleine de Richie=2p18 / Assis, couché, mordu=>contact14",
  cabaji: "Une seule roue=vit3 / Écharpe à carreaux=pv10 / Cent toupies, pas une de moins=1p18 / Toupies d'acier=1:saigne / Yama Noboro=mvt / Écran de poussière=ret:esquive / Lame avalée=2p18 / Tombé du ciel=2r1 / Coup de pied dans la plaie=>malade16",
  gaimon: "Barbe buisson=pv12 / Trois pistolets=atk8 / Balle de coffre=1p18 / Tir en rase-mottes=1:ralenti / Personne ne le voit=dep:esquive / Coffre vide=<loin18 / Ruade du lapin-serpent=2p18 / Meute de l'île=2r1 / Gardien des raretés=abri9",
  django: "Moonwalk=vit3 / Lunettes cœur=pv10 / Pendule lente=1r1 / Sommeil de plomb=1p18 / Danse du port=dep:esquive / Hypnose de foule=>malade14 / Anneaux jumeaux=2p18 / Fil du disque=2:saigne / Élan hypnotique=aura11",
  kuro: "Majordome modèle=pv10 / Lunettes remontées=vit3 / Pas de chat=1r1 / Griffes de trente centimètres=1:saigne / Pas du silence=mvt / Tout est calculé=im:sonne / Frénésie=2p18 / Tailler dans ses rangs=2u1 / Plus jamais pirate=>pleine22",
  zeff: "Toque de deux mètres=def12 / Moustache tressée=vit3 / Jambe rouge=1p18 / Coup de talon du patron=1:brise / Faim des quatre-vingt-cinq jours=reg3 / La cuisine d'abord=>vengeance12 / Assiettes pour tous=2r1 / Plat du jour=2c1 / Toute une mer à traverser=sur30 atk5",
  gin: "Bandeau trempé=pv12 / Main ferme=atk8 / Tonfas lestés=1p18 / Boules de fer=1:ralenti / Sang-froid du second=im:affaibli / Pas de pitié=>faible20 / Tête la première=2p15 / Coup dans les côtes=2:brise / Mourir pour Krieg=>moitie22",
  pearl: "Plaques polies=def12 / Beau gosse=pv12 / Incendie de panique=1p18 / Torches jetées=1r1 / Bouclier au ventre=<choc20 / Je saigne ?!=>blesse30 / Rang de perles=2r1 / Collier serré=2c1 / Mur de feu=epi20",
  krieg: "Épaulettes à piques=epi14 / Cinquante navires=pv12 / Poudre en trop=1p18 / Bombe à deux mains=1u1 / Poing de wootz=atk8 / Drapeau blanc=>pleine18 / Gaz pour tous=2r1 / Masque à gaz=2:brise / Le plus fort, c'est l'armure=im:saigne,brise",
  kuroobi: "Natte plombée=atk8 / Muscles de raie manta=pv12 / Cent tuiles=1p18 / Paume de raie=1:brise / Combat sous l'eau=<souffle25 / Quarante ans de karaté=im:sonne / Nageoires affûtées=2:saigne / Coup de raie=2r1 / Officier d'Arlong=>simple18",
  hatchan: "Ventouses=def12 / Bouche de poulpe=pv12 / Six épées à la fois=1p18 / Toupie de poulpe=1:saigne / Six bras valent mieux=ecl30 / Bon cœur=soi4 / Nuage d'encre=2r1 / Encre poisseuse=2:affaibli / Shin Hachi=atk9 vit2",
  arlong: "Peau de squale=<contact15 / Nez de scie=atk8 / Shark on Tooth=1p15 / Fléchette vivante=1c1 / Mépris des humains=>superieur18 / Seigneur d'East Blue=pv12 / Kiribachi=2p18 / Dents jetées=2r1 / Roue du requin=>contact15",

  // --- Cocoyashi et les betes des mers
  bellmere: "Mandarines du jardin=sko18 / Cigarette au bec=atk8 / Fusil de la Marine=1p18 / Tir dans la botte=1:ralenti / Porte claquée=<contact14 / Le sourire aux larmes=reg3 / Allez, debout !=2r1 / Gros câlin=2c1 / Survivante d'Oykot=sur35",
  genzo: "Cicatrices de shérif=pv12 / Casquette vissée=def12 / Village uni=1r1 / Sifflet=1c1 / Barricade=gar35 / Huit ans à se taire=>blesse28 / Coup du shérif=2p18 / Désarmer=2:affaibli / Pour les mandariniers=>vengeance14",
  momoo: "Cornes polies=atk8 / Cuir de vache marine=pv12 / Charge en apnée=1p18 / Coup de corne=1:brise / Un souvenir de Sanji=<choc20 / Mugissement=im:sonne,affaibli / Raz-de-marée=2p18 / Queue de baleine=2r1 / Trop gros pour couler=pv10 def6",
  seigneur_cote: "Écailles du large=def12 / Ventre vide=vol12 / Gober=1p18 / Mâchoires grandes ouvertes=1r1 / Anguille géante=ecl30 / Il rôde=dep:esquive / Remous=2p18 / Grand tourbillon=2r1 / Un bras de trop=>fruit15",

  // --- Buggy, Loguetown, Marine des debuts
  buggy: "Nez rouge=>vengeance12 / Coiffure de clown=vit3 / Festival volant=1p18 / Couteaux volants=1:saigne / Bara Bara Cannon=port / Corps en morceaux=<lame20 / Muggy Ball bien tassée=2p18 / Bombe dans la chaussure=2r1 / Ancien mousse de Roger=im:sonne,affaibli",
  tashigi: "Lunettes sur le front=atk8 / Kata du matin=def10 / Taille plus profonde=1p18 / Pointe de Shigure=1r1 / Chasseuse de meito=>lame12 / Je trébuche, donc j'esquive=dep:esquive / Fente appuyée=2p18 / Taille aux jambes=2:ralenti / Capitaine du G-5=aura11",
  hina: "Gants noirs=def12 / Cigarette fine=vit3 / Menottes=1p18 / Barreaux longs=1r1 / Bras-barrière=<contact15 / Hina refuse=im:brise,saigne / Cellule collective=2r1 / Verrou double=2:affaibli / Contre-amirale=>malade10 atk6",

  // --- Baroque Works et Alabasta
  mr1: "Sternum d'acier=def12 / Main-rasoir=atk8 / Atomic Spurt=1r1 / Spar Break=1p18 / Lames aux pieds=epi16 / Atomic Spider=<contact14 / Spiral Hollow lancé=2p18 / Foreuse=2:brise / Le tueur de Baroque Works=>faible22",
  mr2: "Pointes de cygne=atk8 / Okama Way=vit3 / Bombardier double=1p18 / Cygne en vol=1r1 / Visage emprunté=dep:esquive / Danse sur les toits=mvt / Mascara=2r1 / Tour de piste=2c1 / Bon Clay=>entoure16",
  mr3: "Chignon enflammé=>feu12 / Thé raffiné=pv10 / Mur double=1r1 / Cire à prise rapide=1c1 / Armure de cire=def14 / Clé de cire=mvt / Gâteau de cire géant=2p18 / Galerie entière=2r1 / Candle Champion=pv8 atk7",
  mr5: "Lunettes noires=vit3 / Flintlock à souffle=port / Nose Fancy long=1r1 / Crotte de nez chargée=1p18 / Manteau de poudre=epi16 / Peau piégée=>contact14 / Haleine de poudre=2r1 / Double détonation=2p18 / Kick Bomb=ecl35",
  miss_valentine: "Ombrelle=dep:esquive / Rire de citron=vit3 / Descente en ombrelle=1r1 / Talon d'un kilo=1p18 / Au gré du vent=vole / Sucre glace=pv10 / Dix mille kilos tout ronds=2p18 / Chute libre=2:brise / Le poids qu'elle veut=choc50 atk5",
  pell: "Plumes de faucon=vit3 / Garde de Nefertari=def12 / Tobizume double=1p18 / Serre et lâche=1u1 / Œil du faucon=>loin14 / Veilleur d'Alubarna=abri8 / Gatling du ciel=2p18 / Rase-mottes=2r1 / Porter la bombe=sur35",
  koza: "Cicatrice d'enfance=pv12 / Enfant du désert=<feu25 / Tête du cortège=1p18 / Cavalcade=1r1 / Suna Suna Clan=>entoure12 / Yuba, l'oasis=reg3 / Pour la pluie=2r1 / Mot d'ordre=2c1 / Chef des rebelles=aura12",
  laboon: "Cicatrices sur le front=def12 / Appétit de baleine=sko18 / Long chant=1p18 / Note grave=1:ralenti / Dessin d'un drapeau=im:affaibli / Il attend=pv12 / Contre Red Line=2p18 / Coup de nageoire caudale=2u1 / Entendre la chanson=>vengeance15",
  calmar: "Peau visqueuse=<choc20 / Ventouses géantes=atk8 / Encre épaisse=1r1 / Encre sous pression=1p18 / Il vient des profondeurs=dep:esquive / Bras de rechange=reg3 / Étreinte serrée=2p18 / Tentacule long=2r1 / Terreur des chalutiers=>pleine20",
  chat_mer: "Coussinets=vit3 / Fourrure imperméable=pv12 / Coup de griffe double=1p18 / Patte tendue=1r1 / Sieste au soleil=reg3 / Il retombe sur ses pattes=im:sonne / Gros ronron=2r1 / Ronron discret=2c1 / Neuf vies=sur40",

  // --- Drum
  wapol: "Mâchoire de fer-blanc=def12 / Royal goûter=pv12 / Baku Baku Shock=1p18 / Morsure du roi=1r1 / Langue-canon=port / Digestion royale=reg3 / Triple canon=2p18 / Obus de cuisine=2:brise / Wapometal=def10 epi10",
  kureha: "Prune de Drum=pv10 / Cent trente-neuf ans et alors ?=def12 / Bistouri volant=1r1 / Honoraires doublés=1c1 / Traîneau de lune=mvt / Aucun patient ne s'enfuit=>pleine14 / Talon de la doctoresse=2p18 / Coup de genou médical=2:ralenti / Médecin de Roger=guer20 soi3",
  hiriluk: "Chapeau haut de forme=pv12 / Manteau troué=vit3 / Fiole au hasard=1c1 / Remède à distance=1r1 / Voleur au grand cœur=dep:esquive / Drapeau de l'impossible=im:affaibli / Pétales roses=2r1 / Poussière explosive=2p18 / Quelle belle vie=soi5",

  // --- Skypiea
  eneru: "Quatre tambours=atk8 / Lobes d'or=<foudre40 / Trente millions de volts=1p18 / Vari=1r1 / Mantra=dep:esquive / Corps de foudre=vole / El Thor=2p15 / Mamaragan=2c1 / Arche Maxim=sur35",
  wyper: "Patins à Dial=mvt / Tatouage de Shandia=pv12 / Bazooka bien chargé=1p18 / Longue flamme=1r1 / Chewing-gum de nuage=vole / Granit marin sous le pied=>fruit14 / Reject à dix fois=2p18 / Contrecoup=2u1 / Fils de Calgara=>moitie20",
  calgara: "Peinture de guerre=atk8 / Peau de Jaya=def12 / Moulinet de lance=1p18 / Lance aux chevilles=1:ralenti / Gardien de Shandora=abri8 / Quatre cents ans de feu=>feu14 / Lance de lumière=2r1 / Bond du guerrier=2p18 / Ami de Noland=>vengeance15",
  nola: "Mue=reg3 / Écailles de ciel=def12 / Gorge profonde=1p18 / Croc unique=1:saigne / Ruines dans le ventre=pv12 / Venin doux=pose:affaibli / Anneaux serrés=2p18 / Coup de queue de serpent=2u1 / Maîtresse du ciel=im:sonne,brise",

  // --- Foxy, Water Seven, CP9
  foxy: "Afro de combat=<choc20 / Nez fendu=pv10 / Mirror Racket=1r1 / Rayon concentré=1p18 / Trois manches gagnantes=>trophee10 / Doigt dans l'œil=pose:affaibli / Kyubi Rush=2p18 / Gants à piques=2:saigne / Davy Back Fight=vol12",
  iceburg: "Souris dans la poche=vit3 / Costume rayé=pv10 / Bonne cale=1r1 / Chevilles de bois=1c1 / Maire de Water Seven=aura10 / Cinq balles et debout=sur35 / Tir ajusté du maire=2p18 / Tir au genou=2:ralenti / Disciple de Tom=def10 elan1",
  paulie: "Cigare de chantier=atk8 / Dettes de jeu=>blesse28 / Nœud de chaise=1r1 / Coup de fouet marin=1p18 / Quelle tenue indécente !=dep:esquive / Équilibriste des docks=mvt / Couteaux de gréement=2p18 / Corde tranchante=2:saigne / Contremaître=>entoure16",
  lulu: "Moustache fournie=pv10 / Marteau de charpentier=atk8 / Double détente=1p18 / Canon scié=1:brise / Épi de cheveux=dep:esquive / Bricoleur=reg3 / Maillet lourd=2p15 / Coup sur les doigts=2:affaibli / Dock numéro un=>entoure14 def5",
  lucci: "Hattori=im:sonne / Haut-de-forme=vit3 / Rankyaku du léopard=1p15 / Tempête de lames=1r1 / Tekkai : Utsugi=def14 / Shigan : Oren=>contact12 / Rokuogan maximal=2p15 / Rokuogan sans élan=2c1 / Éveil du CP0=ench atk5",
  kaku: "Casquette carrée=vit3 / Il saute de toit en toit=mvt / Kirin Hodai=1p18 / Cou télescopique=1r1 / Bigan=<contact14 / Vieux jeune homme=im:affaibli / Tour complet sur les mains=2p15 / Vague tranchante=2c1 / Pâtes de girafe=pv10 ecl30",
  kalifa: "Bas résille=vit3 / Secrétaire parfaite=elan1 / Awa Awa=1r1 / Bulles serrées=1p18 / Peau de savon=<choc20 / Coup de fouet de fer=pose:saigne / Golden Awa=2p18 / Mousse glissante=2r1 / Relaxation forcée=>malade12 atk4",
  blueno: "Tablier de barman=pv12 / Corps de taureau=def12 / Porte tournante=1p18 / Porte au loin=1r1 / Tekkai de Blueno=gar35 / Cheveux en cornes=>contact12 / Roue de fer=2:affaibli / Roue qui fonce=2p18 / Un verre pour la route=sko20",
  spandam: "Masque de cuir=def10 / Funkfreed=atk8 / Trompe d'ivoire=1p18 / Éléphant déplié=1u1 / Se cacher derrière=<loin18 / Escargophone doré=im:affaibli / Renforts immédiats=2c1 / Toute l'île arrive=2r1 / Chef du CP9, sur le papier=dep:elan",
};
if (typeof module !== 'undefined') module.exports = GENS_ARBRES1;
