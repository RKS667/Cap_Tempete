// Les talents des niveaux 55 et 70 des Elites, des Legendes et des Souverains : deux au choix par palier, separes par « | ». Meme ecriture que arbres1.js.
// Noms et genres d'effets choisis a la main dans recherche/outils/talents/sommets.txt et sommets_b.txt ; chiffres poses par sommets.cjs, selon la rarete.
var GENS_SOMMETS2 = {
  // --- Chapeaux de paille
  luffy: "Haki qui frappe dedans=1d40 atk14 | Snakeman=vit9 1p32 / Guerrier de la libération=atk16 pv14 elan2 | Bajrang Gun=2p33 ecl33 atk10",
  zoro: "Ichidai Sanzen=2p20 atk9 | La cicatrice de Mihawk=sur31 def10 / Promesse à Kuina=rois atk12 | Bakkei : Moja no Tawamure=1p22 >seul16 vit5",
  prince: "Boeuf Burst=2p21 >contact12 | Concassé=1p20 vit7 / All Blue=reg3 atk8 vit6 | Dette envers Zeff=sur33 def10 atk7",
  jinbe: "Onigawara Seiken=1p21 def10 | Yarinami=2p23 atk8 / Chevalier des mers=abri10 atk8 pv8 | Timonier du Sunny=aura12 vit7 def7",
  // --- Grand Line
  eneru: "Amaru=atk9 def11 | Kiten=1p23 1d26 / Fairy Vearth=vit9 atk8 2p13 | Les automates de la Lune=aura11 pv11 1p14",
  lucci: "Le masque du CP0=vit7 dos24 | Quatre mille doriki=atk10 pv9 / Réveil du léopard=atk11 reg3 sur19 | Saidai Rin : Rokuogan=2p25 2d28 vit5",
  moria: "Marionnettes de Hachinosu=1p20 aura9 | Kagemusha=dep:esquive def16 / Rival de Kaido=pv12 atk9 def8 | Tsunotokage=1d33 vit7 atk7",
  ryuma: "Une lame noircie au combat=1d34 atk8 | Aubade Coup Droit=1p23 >loin10 / Légende du pays des samouraïs=2p26 atk8 >seul10 | Sang des Shimotsuki=def13 sur25 vit6",
  oars: "Cinq cents ans dans la glace=pv11 def10 | Zombie numéro neuf cents=sur33 atk7 / Un Gomu Gomu de géant=1p25 atk9 ecl16 | Moria dans le ventre=2p22 abri8 def9",
  // --- la pire generation
  kid: "Assign=1p24 pose:ralenti | Punk Rotten=pv10 def11 / Damned Punk=2p34 atk11 | Punk Corna Dio=1p26 ecl19 vit5",
  hawkins: "La Tour renversée=def13 1p18 | Carte de la Force=atk10 2p17 / Pourcentage de survie=sur33 def11 <contact9 | Carte du Fou=ecl28 1p19 vit5",
  drake: "Trahir les Cent Bêtes=dos28 atk8 | Ryu Ryu no Mi, allosaure=pv11 2p18 / X-Calibur=1p24 1d27 atk7 | Capitaine du SWORD=def14 aura9 vit5",
  bonney: "En route vers Egghead=vit8 atk7 | Capitaine à grand appétit=aura12 def9 / Douze ans et un cœur de géante=pv11 atk9 sur20 | Toshi Toshi no Mi=2p26 2m29 vit5",
  law: "Shock Wille=2p20 2d29 | Room : Silent=dep:esquive vit9 / Trafalgar D. Water Law=atk11 vit7 def7 | L'opération immortelle=reg3 soi4 sur19",
  // --- Impel Down
  magellan: "Venom Demon=2p21 2m29 | Doku Doku no Mi=pose:affaibli epi31 / La muraille d'Impel Down=def15 atk8 epi17 | Directeur déchu=1p24 sur24 pv8",
  // --- la Marine
  garp: "Briser Hachinosu=2p30 ecl32 | Grand-père de Luffy=pv16 sur35 / Le héros de la Marine=atk15 pv13 def14 | Promotion refusée=1p34 >grand24 vit7",
  sengoku: "Plan de Marineford=aura13 vit7 | Amiral en chef d'une autre époque=2p27 def12 / Sagesse dorée=def19 atk10 reg2 | Colère pour Rosinante=2p33 atk10 ecl18",
  akainu: "Meigo=1p28 >contact13 | Magu Magu no Mi=2p29 epi26 / Quartier général du Nouveau Monde=aura15 atk10 def9 | Aucun pirate ne s'échappe=>faible32 1p27 vit6",
  aokiji: "Route de glace sur la mer=nage vit9 1p19 | Ice Ball=pose:ralenti def19 / Face à son maître=atk12 2p24 def11 | Capitaine du dixième navire=aura15 pv11 atk7",
  kizaru: "Cap sur Egghead=vit9 1p23 | Pika Pika no Mi=dep:esquive 2p38 / Une justice sans camp=atk14 def13 dos23 | Une mission qu'il n'aime pas=2p32 >loin14 pv8",
  fujitora: "Jigoku Tabi=1p28 1m31 | Zushi Zushi no Mi=pose:ralenti 2p33 / Abolir les Sept Corsaires=>grand27 atk10 abri6 | À genoux devant un roi=aura14 2p24 pv9",
  zephyr: "Battle Smasher=1p29 def11 | Seul contre trois amiraux=>grand24 sur27 / Justice de Black Arm=atk14 >fruit21 pv9 | Dyna Stones=ecl33 1p25 vit6",
  saul: "Survivant d'Ohara=sur27 def11 | Vice-amiral géant=atk10 1p18 / Bibliothécaire d'Elbaf=aura11 pv9 reg2 | Retrouvailles avec Robin=2p24 abri8 atk6",
  vergo: "La base G-5 dans la poche=aura10 def10 | Toujours quelque chose sur la joue=pv11 reg3 / Loyal jusqu'à la fin=sur32 atk9 1p15 | Quinze ans sous l'uniforme=dos30 2p20 def8",
  // --- Barbe Blanche et les siens
  marco: "Rempart contre King et Queen=def13 abri7 | Kakuzume=1p22 >contact11 / Gardien de Sphinx=reg3 soi4 atk7 | Tori Tori no Mi, phénix=vit8 guer19 pv8",
  jozu: "Arrêter la lame de Mihawk=def13 <lame19 | Kira Kira no Mi=1p21 epi24 / Le diamant d'un seul bras=atk11 1p18 def8 | Rempart du Moby Dick=abri9 pv10 reg2",
  vista: "Tenir tête à Mihawk=def12 1p19 | Vista des épées fleuries=vit7 dos24 / Valse d'acier de la cinquième=atk12 2p17 ecl17 | Face à Akainu, aux côtés de Marco=>fruit22 def11 pv7",
  ace: "Shinka : Shiranui=1p23 ecl20 | Jujika=1d33 atk8 / Frère jusqu'au bout=sur36 atk8 vit5 | Commandant de la deuxième division=aura11 2p18 def9",
  barbe_blanche: "Marineford coupé en deux=2p31 ecl30 | Gura Gura no Mi=pose:brise 1p40 / Le père de toute une mer=aura18 abri11 pv10 | Deux cent soixante-sept coups de lame=sur48 def15 atk10",
  // --- Barbe Noire et les siens
  teach: "Liberation=1p31 ecl30 | Yami Yami no Mi=>fruit28 def15 / Royaume de Hachinosu=aura18 atk12 pv10 | Le séisme volé=2p38 ecl29 atk9",
  burgess: "Rescapé de Dressrosa=pv11 sur24 | Riki Riki no Mi=1p22 atk8 / Titan du premier navire=atk11 2p20 def8 | Un ring sans cordes=>contact15 pv10 vit5",
  shiryu: "Tranchant du niveau six=1p22 dos23 | Ancien chef des gardiens=def12 atk8 / Invisible jusqu'à la lame=2p25 dep:esquive atk10 | Exécutions sans procès=>faible28 1p19 vit5",
  // --- Amazon Lily et l'enfance de Luffy
  hancock: "Pistol Kiss=atk11 1p16 | Mero Mero no Mi=2p21 def11 / Impératrice d'Amazon Lily=aura11 atk8 def9 | Les sœurs Gorgones=aura11 abri9 pv7",
  // --- hommes-poissons
  fisher_tiger: "Les murailles de Marie-Joie=>superieur19 def10 | Explorateur de toutes les mers=vit7 pv10 / Libérateur de tous les esclaves=aura11 atk10 pv7 | Frère d'armes de Jinbe=2p23 def11 abri6",
  // --- Punk Hazard et Dressrosa
  doflamingo: "L'éveil des fils=2p26 ecl25 | Off White=1p33 pose:ralenti / Le démon céleste=atk14 dos30 def10 | Organes recousus de fils=reg4 sur32 pv9",
  pica: "Charlestone=def12 1p19 | Ishi Ishi no Mi=atk10 epi23 / La montagne qui marche=pv13 def10 2p15 | Personne ne rit de sa voix=1p24 2p19 atk6",
  kyros: "Un coup pour un trône=1p22 1i32 | Un jouet qui frappe vite=dep:rapide vit9 / Légende du Colisée=atk12 def11 pv6 | Le tombeau de Scarlett=abri9 sur27 atk7",
  sabo: "Briser les chaînes de Kuma=>superieur19 atk7 | Ryu no Kagizume=2p20 2d29 / Témoin de Lulusia=vit9 atk8 2p14 | Rescapé de Goa=sur32 def10 pv8",
  chinjao: "Grand-père de Sai et Boo=aura11 def10 | La tête aplatie par Garp=>superieur18 sur25 / Trésor sous la glace de jade=elan2 atk8 2p15 | Foreur de continents=1p24 1d27 pv8",
  cavendish: "Hakuba=vit7 atk8 | Prince de Bourgeois=def12 aura9 / Mille admiratrices=elan2 atk9 2p15 | Tueur somnambule=dos30 1p20 atk7",
  // --- Zo, Whole Cake, Germa
  katakuri: "Mochi Tsuki=atk11 1p24 | Mochi Mochi no Mi=dep:esquive def21 / Quelques secondes d'avance=vit9 <loin23 atk9 | Le frère parfait=abri11 def14 aura9",
  smoothie: "Générale de Totto Land=aura10 def10 | Shibo Shibo no Mi=1p20 vol13 / Géante d'une seule gorgée=pv12 atk9 2p14 | Commandante sucrée=def14 1p17 vit5",
  cracker: "Onze heures de combat=pv11 reg3 | Bisu Bisu no Mi=abri10 epi21 / Huit cent soixante millions=atk11 def11 1p14 | Biscuit émietté, Cracker intact=dep:esquive sur35 atk10",
  big_mom: "Banquet de Whole Cake=sko39 pv14 | Napoléon=2p32 >contact16 / Reine de Totto Land=atk16 def15 reg3 | Soru Soru no Mi=1p32 aura14 vol14",
  judge: "Germa 66=aura10 def10 | Facteur de lignée=reg3 pv9 / Un royaume sans terre=atk11 1p19 pv7 | Ancien collègue de Vegapunk=elan2 abri7 vit5",
  // --- la Revolution
  kuma: "Retour à Egghead=pv13 sur31 | Nikyu Nikyu no Mi=1p26 def13 / Un poing contre un dieu=>grand22 atk12 2p18 | Roi de Sorbet=aura13 soi5 pv9",
  dragon: "Un ancien de la Marine=def16 vit7 | Bourrasque à Loguetown=1p27 ecl24 / Renverser le monde=aura15 atk11 >grand13 | Père de la Révolution=abri12 vit8 2p19",
  crocodile: "Barchan=atk11 1m24 | Suna Suna no Mi=dep:esquive <lame33 / Un pays sans maître=aura12 atk8 def9 | Ground Death=ecl25 2p22 vol9",
  // --- Mihawk, Shanks, Roger et les leurs
  mihawk: "Retraite à Kuraigana=dos34 atk10 | Maître de Zoro=def15 aura10 / Une seule place au sommet=atk14 >seul18 1d24 | Ses duels avec le Roux=>grand24 2p24 vit6",
  shanks: "Futur tranché=2p32 2i45 | Cette guerre s'arrête ici=abri13 def14 / Figarland=atk14 def17 vit8 | Un bras pour la nouvelle ère=sur53 aura12 pv10",
  beckman: "Second d'un Empereur=aura13 vit8 | Calme en toute tempête=def15 reg3 / Le fusil qui arrête une guerre=1p30 atk10 dos25 | L'équipage le mieux équilibré=abri13 elan2 pv8",
  lucky_roux: "Festin du Red Force=reg3 pv8 | Tir à bout touchant=2p22 >contact11 / Boule de démolition=1p25 def11 atk6 | Toujours rond, toujours rapide=dep:rapide vit9 atk9",
  yasopp: "Duel des antennes=1p23 vit6 | Il a déjà vu le tir=dep:esquive >loin17 / Meilleur tireur des mers=atk11 1l33 1d20 | Un fils au loin=2p25 sur27 pv7",
  uta: "La diva du monde entier=elan2 vit6 | Uta Uta no Mi=aura10 def10 / Fille du Roux=atk11 sur26 2p14 | Concert sans fin=guer23 abri8 soi3",
  rayleigh: "Arrêter un amiral=>grand23 def12 | Deux ans à Rusukaina=1p28 aura10 / Le secret de Laugh Tale=atk14 vit8 aura9 | Vieux loup, lame intacte=1p28 1d40 pv8",
  roger: "Duel d'Edd War=>grand27 atk11 | La lame avant les mots=2p32 vit9 / Le rire de Laugh Tale=elan3 atk14 pv10 | Il rit sur l'échafaud=sur47 aura14 def11",
  gaban: "Père de Colon=abri11 def13 | Cogneur aux deux haches=1p27 >contact13 / Dévoreur de montagnes=2p32 atk10 pv8 | Compagnon du dernier voyage=aura15 vit8 pv8",
  bullet: "Éveil de la ferraille=2p26 def13 | Gasha Gasha no Mi=1p26 epi30 / Dépasser Roger=atk14 pv12 >seul13 | Enfant de la guerre=sur37 1p26 >blesse23",
  shiki: "L'évadé d'Impel Down=vit9 sur31 | Fuwa Fuwa no Mi=1p28 ecl24 / Empereur du ciel=2p31 atk11 def9 | Amiral des pirates=aura14 1p24 pv9",
  xebec: "Davy D. Xebec=atk15 2p26 | Eclipse, son sabre=2d40 vit9 / Se vouloir roi du monde=atk16 pv14 >grand17 | Capitaine des Rocks=aura18 ecl28 def13",
  // --- Onigashima et Wano
  kaido: "Daiitoku Raimei Hakke=1p33 1d37 | Hassaikai=atk14 pv13 / Shoryu : Kaen Hakke=2p33 atk14 >feu19 | Aucune chaîne ne le tient=def19 reg4 sur29",
  king: "Omori Karyudon=2p27 ecl25 | Un feu dans le dos=def15 <lame26 / Promesse à Kaido=atk14 def13 vit6 | Flamme soufflée=vit9 1p26 dos25",
  queen: "Brachio Bomber=ecl26 pv8 | Ryu Ryu no Mi, brachiosaure=def12 2p19 / La science volée à Judge=1p22 def11 atk7 | Invisible comme un Germa=dep:esquive vit9 2p21",
  jack: "Frapper Zunesha=2p22 pv9 | Zou Zou no Mi, mammouth=def12 abri8 / Jack la Sécheresse=atk11 def11 pv7 | Cinq jours d'assaut sans dormir=sur34 1p18 reg2",
  yamato: "Oguchi no Makami=def16 abri9 | Kagami Yama=epi37 2p20 / Prendre la mer comme Oden=atk14 vit8 pv9 | Vingt ans de menottes=sur42 1p22 def10",
  // --- Egghead et les Cinq Doyens
  vegapunk: "Six satellites=soi6 vit7 | Frontier Dome=def15 abri9 / Un message au monde=aura13 elan2 2p18 | Nomi Nomi no Mi=2p28 atk11 ecl20",
  saturn: "Le regard qui cloue sur place=1p40 1:ralenti | Ushi-Oni=pose:affaibli epi40 / L'immortel d'Egghead=reg5 atk9 def10 | Un doyen sur le terrain=2p28 ecl30 pv8",
  ju_peter: "Egghead avalée=1p27 pv11 | Anneaux de ver=def15 epi29 / Le ver éternel=reg4 pv12 2p18 | La gueule sous les pieds=dos37 1p25 atk8",
  warcury: "Une peau que rien ne perce=def15 <choc20 | Cri à travers Egghead=1p33 pose:brise / Fengxi=atk12 pv12 2p19 | Il casse le poing qui le frappe=epi36 def15 reg2",
  nusjuro: "Une lame contre les Seraphim=1p28 1d31 | Nuit de givre=pose:ralenti vit9 / Cavalier de la mort blanche=atk13 vit9 2p17 | Tout trancher en un passage=dos40 1p20 ecl22",
  garling: "Vainqueur de God Valley=1p22 1i30 atk5 | Juge des Chevaliers=2p28 def12 / Le siège de Saturn=atk12 pv13 aura9 | Père de jumeaux séparés=sur38 2p23 vit7",
  shamrock: "Le cercle d'invocation=vit7 1p15 1i25 | La lame et la bête=1d40 def13 / À la tête des Chevaliers saints=aura15 atk10 2p17 | Sang des Figarland=def17 reg3 pv8",
  gunko: "Une nuée de flèches=2p26 ecl27 | Aro Aro no Mi=1p28 vit7 / Princesse Shuri=atk13 def14 vit6 | Immortelle par contrat=reg4 sur30 pv10",
  killingham: "Le kirin des songes=def12 reg3 | Sabots de nuage=vit7 atk8 / Nuit de peur sur Elbaf=1p22 ecl25 atk6 | Endormir tout un village=1p23 >malade12 elan1",
  sommers: "Iba Iba no Mi=epi30 1p17 | Fouet d'épines=vol15 vit6 / Des ronces autour d'Elbaf=ecl27 epi25 atk7 | Roses sans pitié=pose:saigne 1p23 pv10",
  imu: "Une lumière sur Lulusia=2p32 ecl29 | Ombre du château de Pangée=dep:esquive 1:brise atk14 / Nerona Imu=atk16 pv15 def11 | Contrat d'immortalité=reg5 aura15 def11",
  // --- Elbaf
  harald: "Le roi qui voulait la paix=def17 abri11 | Le jeune roi violent=atk14 1p27 / Souverain de tout Elbaf=atk17 pv14 aura10 | Il retient son propre bras=sur48 def15 reg3",
  loki: "Un fruit que tous convoitaient=pv14 atk9 | L'écureuil dans le marteau=2p28 1d31 / Un soleil pour Elbaf=atk13 ecl25 pv10 | Nidhoggr=def16 reg3 1p20",
  dorry: "Capitaine des guerriers géants=aura11 pv9 | Le démon bleu=1d32 atk8 / Le retour en Elbaf=1p26 atk8 def8 | Un siècle sans céder=sur36 <contact11 pv7",
  broggy: "Deux capitaines, un équipage=pv11 elan2 | Le démon rouge=1p24 vit6 / Cent ans et pas une défaite=def13 atk9 1p16 | Un rival irremplaçable=>seul18 1p21 pv6",
  // --- films et jeux
  tesoro: "Le Gran Tesoro=elan2 atk8 | Goru Goru no Mi=2p24 pose:affaibli / Le géant d'or=pv11 def11 2p16 | Un rêve payé en or=aura12 1p19 vit5",
  devon: "Le visage d'Absalom=dos26 vit5 | La lance de Marineford=1p20 atk8 / Titan du sixième navire=atk11 2p20 def8 | La patte de Saturn=>superieur18 vit6 pv8",
  crocus: "Seul à calmer le mal de Roger=guer24 soi4 | Des canons contre une baleine=atk9 dos20 / Il a vu Laugh Tale=aura10 def9 pv8 | Cinquante ans de parole tenue=reg3 sur26 atk7",
  shakuyaku: "Même Gaban est tombé=1p20 atk8 | Le bar le plus cher du monde=vol14 vit6 / Le prix de God Valley=sur30 def10 atk7 | Couronne passée à Tritoma=2p21 aura10 pv8",
  oden: "La cicatrice de Kaido=>grand24 atk13 | Commandant chez Barbe Blanche=aura15 1p26 / Une heure dans l'huile=sur44 pv14 def14 | Ouvrir les frontières de Wano=2p36 atk12 vit8",
  john: "Le bracelet qui était une carte=ecl32 vit7 | Une main de métal=1p28 def11 / La mutinerie de trop=>entoure17 def13 pv10 | L'or de toute une île=2p30 atk11 vol11",
  joyboy: "Le trésor de Laugh Tale=elan3 atk13 | Emet se souvient=1p34 def14 / L'homme le plus haï du monde=sur54 pv13 atk9 | L'aube qu'il avait promise=2p35 aura12 vit8",
  momonosuke: "La voix de Zunesha=2p21 aura9 | Leçons de sabre avec Yamato=atk10 vit6 / L'amiral reparti bredouille=>superieur19 def11 atk7 | Le journal de son père=sur35 aura8 pv8",
};
if (typeof module !== 'undefined') module.exports = GENS_SOMMETS2;
