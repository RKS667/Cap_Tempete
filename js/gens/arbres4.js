// Les gens : leurs talents, derniere partie. Meme ecriture que arbres1.js.
var GENS_ARBRES4 = {
  // --- les anciens
  gaban: "Deux haches=atk8 / Lunettes rondes=vit3 / Haches lancées=1p18 / Coup de cognée=1:brise / Amateur de belles femmes=dep:elan / Bras gauche de Roger=<contact14 / Montagne en deux=2p15 / Fendre sans élan=2c1 / Il a gardé la clé=im:sonne,affaibli atk5",
  bullet: "Veste militaire=def12 / Entraînement au niveau six=pv12 / Gasha=1p15 / Poing bleu=1c1 / Haki sur tout le corps, sans pause=<contact14 / Il a quitté Roger=>pleine16 / Armure de ferraille=2p15 / Fusion rapide=2c1 / Héritier du Démon=>superieur22",
  shiki: "Gouvernail dans le crâne=<choc18 / Jihahaha=vit3 / Lions de terre=1p18 / Lions rugissants=1:brise / Deux sabres aux pieds=>lame12 / Îles flottantes=mvt / Mille lions=2p15 / Lions pressés=2c1 / Vingt ans d'attente=>pleine24",
  xebec: "Sabre du capitaine de Rocks=atk8 / Il rit de tout=im:affaibli,sonne / Nuit noire=1p18 / Nuit plus longue=1c1 / Équipage de monstres=>entoure12 / Il ne croit pas aux dieux=>superieur12 / Trône renversé=2p15 / Monde à prendre=2c1 / Oublié des livres=sur35 vit2",

  // --- le Roux
  beckman: "Cigarette de second=vit3 / Fusil long=atk8 / Pas un geste, Kizaru=1p15 / Balle posée=1c1 / QI de second=im:sonne,affaibli / Cheveux gris=def12 / Crosse dans le menton=2p18 / Revers sec=2:affaibli / Le plus sage de l'équipage=ench abri8",
  lucky_roux: "Gigot=sko18 / Ventre rond=<choc20 / Boulet lancé=1p18 / Boulet rebondi=1r1 / Lunettes rondes de fête=dep:elan / Plus rapide qu'il n'en a l'air=vit4 / Chien relevé=2p18 / Coup de feu dans la botte=2:ralenti / Cuisinier du Roux=soi4 pv5",
  yasopp: "Tresses=vit3 / Bandeau à son nom=atk8 / Entre deux battements=1p15 / Tir réflexe=1c1 / Chaser=>loin12 / Balle perdue, jamais=<loin18 / Pluie drue=2p18 / Pluie au loin=2r1 / Père d'Usopp=>vengeance20",
  hongo: "Bandeau de médecin=pv12 / Bâton de marche=atk8 / Trousse du Red Force=1r1 / Bandage éclair=1c1 / Alcool à quatre-vingt-dix=reg3 / Ordonnance stricte=im:affaibli / Bâton en huit=2p18 / Coup de bâton au creux du genou=2:ralenti / Personne ne meurt à bord=soi4 def5",
  gab_snake: "Crocs taillés=atk8 / Longue langue de Snake=vit3 / Hurlement étouffé=1p18 / Hurlement au loin=1r1 / Dos contre dos=<contact14 / Vieux complices=>entoure14 / Sabre serpent=2p18 / Lame qui ondule, façon Snake=2:saigne / Deux noms, une seule ombre=ret:esquive",
  bonk_monster: "Guitare=vit3 / Banane du singe=sko18 / Cymbales en folie=1p18 / Coup de cymbale=1r1 / Singe sur l'épaule=dep:esquive / Refrain repris en chœur=aura8 / Bink's Sake=2r1 / Refrain court=2c1 / On chante même en perdant=im:affaibli atk6",
  uta: "Casque à cheveux=vit3 / Demi-mèche rouge, demi-mèche blanche=pv10 / Monde nouveau=1r1 / Refrain immédiat=1c1 / Notes en armure=<contact14 / Musiciens de lumière=ecl30 / Quatrième mouvement=2p15 / Partition ancienne=2c1 / Le vent se lève=>entoure16 vit2",

  // --- equipage aux Cent Betes
  king: "Tenue intégrale=<lame18 / Sabre de ptéranodon=>lame12 / Tempuraudon brûlant=1p18 / Tankyudon=1r1 / Flamme éteinte, vitesse doublée=mvt / Lunaria=<feu25 / Ailes impériales=2p15 / Dragon de feu=2c1 / Bras droit de Kaido=>pleine22",
  queen: "Bandeau de danse=dep:elan / Soupe d'azuki=sko18 / Café serré=1p15 / Café allongé=1c1 / Brachiosaure cyborg=def12 / Funk !=im:sonne / Peste de poche=2p18 / Virus express=2r1 / Ancien du MADS=>malade14 pv5",
  jack: "Défenses tressées=epi14 / Masque de métal=<souffle22 / Mammouth lancé=1p18 / Trompe=1u1 / Mille millions de prime=pv12 / Il attaque seul une flotte=>seul14 / Terre craquelée=2p15 / Deux shotels=2:saigne / Il coule, il revient=reg4 def5",
  ulti: "Cornes de pachycéphalo=atk8 / Répète un peu ?=>vengeance12 / Coup de boule=1p18 / Crâne en titane=1:sonne / Mauvais caractère=im:sonne,affaibli / Robe chinoise=vit3 / Crâne d'acier=2p18 / Tête la première, encore=2:brise / Touche pas à Pay-tan=>entoure20",
  page_one: "Masque de spinosaure=def12 / Cape noire=vit3 / Mâchoires serrées=1p18 / Dents dans le tibia=1:ralenti / Petit frère=<contact14 / Voile dorsale=epi14 / Ruée du marais=2p15 / Départ lancé=2c1 / Arrête, Ulti=abri10",
  black_maria: "Kimono d'Onigashima=pv12 / Pipe=<souffle22 / Fils collants=1p18 / Toile tendue haut=1r1 / Coups de poing américains=atk8 / Illusions de femme aimée=pose:affaibli / Roue de feu=2p18 / Roue lancée=2r1 / Yatagan=>malade18",
  whos_who: "Masque de fauve=vit3 / Crocs en sabre=atk8 / Croc-pistolet=1p18 / Bond du smilodon=1r1 / Tekkai de fauve=<contact14 / Dix ans de rancune=>vengeance12 / Rafale de crocs=2p18 / Crocs en éventail=2:brise / Joueur invétéré=>pleine20",
  yamato: "Carnet d'Oden=vit3 / Menottes explosives=pv12 / Raimei du fils=1p18 / Massue haute=1:brise / Narikabura=port / Rêver de prendre la mer=>superieur14 / Givre du loup=2p15 / Souffle glacé rapide=2c1 / Gardien de Wano=<contact12 atk6",

  // --- Wano, ile aux Oeufs
  kinemon: "Chignon de samouraï=vit3 / Jambes retrouvées=mvt / Feu du renard=1p18 / Taille du renard=1r1 / Trancher la flamme=<feu25 / Neuf fourreaux=>entoure14 / Rideau de feu=2r1 / Parade instantanée=2c1 / Un habit pour chacun=dep:bouclier atk5",
  stussy: "Talons de reine=vit3 / Rouge sang=vol10 / Baiser de vampire=1r1 / Crocs profonds=1p18 / Clone du MADS=dep:esquive / Rokushiki=atk8 / Ailes de chauve-souris=2p18 / Plongeon nocturne=2r1 / Agente du CP0=dos30",
  vegapunk: "Pomme géante=pv12 / Punk Records=elan1 / Nanomachines à distance=1r1 / Nanomachines éclair=1c1 / Six satellites=<loin18 / Bouclier à bulles=gar35 / Rayon concentré du docteur=2p15 / Rayon économe=2c1 / Quatre cents ans d'avance=im:affaibli,brise,sonne",

  // --- les doyens et les chevaliers
  saturn: "Canne au poignard=atk8 / Barbe tressée=pv12 / Regard qui perce=1p18 / Œil au loin=1r1 / Venin des pattes=pose:affaibli / Cercle d'invocation=dep:bouclier / Huit pattes=2p15 / Pattes pressées=2c1 / Doyen de la science=>malade20",
  ju_peter: "Moustaches de ver=<choc18 / Costume repassé=vit3 / Aspiration continue=1p18 / Gueule béante=1r1 / Sous le sable=dep:esquive / Il repousse=reg3 / Ver dressé=2p15 / Coup de queue de ver=2:brise / Doyen de l'agriculture=sko25",
  warcury: "Tache sur le front=atk8 / Cuir de sanglier=<lame18 / Hurlement des rois=1p15 / Cri bref=1c1 / Défenses de Hoki=epi14 / Haki qui assomme=pose:affaibli / Course du sanglier=2p15 / Sanglier pressé=2c1 / Doyen de la justice=>blesse32",
  nusjuro: "Lunettes rondes de doyen=vit3 / Shodai Kitetsu=>lame12 / Givre au fil=1p18 / Galop d'os=1r1 / Cheval de squelette=<contact14 / Froid de tombe=im:affaibli / Galop blanc=2p15 / Bakotsu lancé=2c1 / Doyen des finances=>faible28",
  garling: "Coiffure en croissant=vit3 / Cape sacrée=def12 / Champion de la chasse=1p15 / Lame du chasseur=1c1 / Il décide qui est un dieu=>pleine16 / Commandant suprême=aura8 / Sentence=2p18 / Sentence au loin=2r1 / Épée des chevaliers saints=ench atk5",
  shamrock: "Manteau blanc=def12 / Visage d'un autre=dep:esquive / Cerbère lâché=1p18 / Laisse longue=1r1 / Fils aîné=>entoure12 / Tête de gauche=ecl30 / Trois gueules ouvertes=2p15 / Cerbère sans laisse=2c1 / L'autre jumeau=>seul22",
  gunko: "Lunettes de sainte=vit3 / Bandelettes=<contact14 / Flèche de route=1p18 / Voie rapide=1p15 / Marcher sur les flèches=mvt / Aro Aro : rebond=<tir25 / Flèches serrées=2p18 / Flèche-nœud=2:ralenti / Ordre du maître=>superieur20",
  killingham: "Oreiller=reg3 / Barbe de brume=pv12 / Mauvais rêve=1p18 / Cauchemar lointain=1r1 / Bêtes de cauchemar=ecl35 / Il dort debout=im:sonne / Haleine du kirin=2p18 / Feu de rêve=2r1 / Compteur de peurs=>blesse32",
  sommers: "Nez pointu=vit3 / Fouet de ronces=port / Couronne serrée=1p18 / Épines jetées=1r1 / Peau de rosier=<contact14 / L'amour fait mal=>malade14 / Haie plus haute=2r1 / Haie soudaine=2c1 / Plus tu résistes, plus ça pique=epi12 pv8",
  imu: "Trône vide=<loin18 / Papillons=vit3 / Contrat noir=1p18 / Pacte plus vaste=1c1 / Épée plantée dans l'histoire=atk9 / Huit cents ans=pv12 / Présage=2p15 / Présage en avance=2c1 / Le monde n'a qu'une seule lumière=>superieur16 reg2",

  // --- Elbaf
  harald: "Sang des géants anciens=pv12 / Épée tenue vers le bas=def12 / Rocks a reculé aussi=1p18 / Coup sans haine=1c1 / Main tendue à tous=abri8 / Trois mots avant l'épée=im:sonne,affaibli / Voix qui calme un banquet=2p15 / Un regard, et c'est tout=2c1 / Marque au bras=sur40",
  dorry: "Barbe bleue=pv12 / Épée ébréchée en cent ans=atk8 / Hakoku de jeunesse=1p15 / Hakoku court=1c1 / Cent ans de duel=>superieur16 / Rire de guerrier=im:sonne / Bouclier pour deux=2r1 / Bouclier levé vite=2c1 / Volcan de Little Garden=>blesse32",
  broggy: "Barbe rouge=pv12 / Hache de Little Garden=atk8 / Hakoku à deux=1p15 / Hakoku sans élan=1c1 / Il pleure de joie=reg3 / Duel sans vainqueur=>moitie16 / Gegyagyagya !=2r1 / Rire contagieux=2c1 / Le vrai Elbaf=im:sonne,affaibli def8",
  ripley: "Lances d'enfance=atk8 / Cape de voyage=def12 / Bourrade du Nord=1p18 / Pas de géante=1r1 / Yeux doux=dep:esquive / Mère d'un héros=>vengeance14 / Manteau pour deux=2r1 / Manteau jeté=2c1 / Géante des forêts=sur35",

  // --- d'autres eaux
  indigo: "Chaussures qui couinent=vit3 / Nez de clown=pv10 / Boules mélangées=1p18 / Boules acides=1:affaibli / Mime=im:sonne / IQ=<souffle22 / Potion verte=2r1 / Potion bue d'un trait=2c1 / Savant de Shiki=>malade20",
  saga: "Bras perdu, bras rendu=pv12 / Dojo de Frost Moon=atk8 / Flamme rouge=1p18 / Flamme portée loin=1r1 / Shichiseiken=>moitie16 / Ami de Zoro=>superieur16 / Lune pleine=2p18 / Lune qui saigne=2:saigne / Se libérer de l'épée=im:affaibli,sonne pv8",
  adio: "Chaîne au cou=vit3 / Barman du bar=pv12 / Botte volante=1p18 / Botte ferrée=1:brise / Ancien de Shiryu=dos25 / Belle descente=sko20 / Balle de barman=2p18 / Tir sous le comptoir=2:ralenti / Six ans sans pouvoir bouger=>blesse32",
  kraken: "Ventouses du Nord=<choc18 / Manteau de poulpe=def12 / Bras en tornade=1p18 / Bras barbelés=1:saigne / Il cherche ses frères=>vengeance14 / Encre de géant=pose:affaibli / Étreinte du fond=2p18 / Étreinte longue=2r1 / Dompté par un chapeau de paille=sur30 pv6",
  morgan: "Mâchoire d'acier=def12 / Hache à la place du bras=atk8 / Coup de fendoir=1p18 / Lame lourde=1:brise / Plus haut gradé=>faible18 / Statue à son image=pv12 / Ordre hurlé=2r1 / Personne ne discute=im:affaibli,sonne / Commandant de base=pv10 def6",
};
if (typeof module !== 'undefined') module.exports = GENS_ARBRES4;
