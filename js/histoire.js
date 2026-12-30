// Histoire de l'archipel (originale), portraits et rencontres. Les textes racontent les relations avec nos propres mots.
var HISTOIRE = (function (D, GENS) {
  'use strict';

  const PROLOGUE = 'Il y a vingt-deux ans, à Loguetown, un homme est mort en souriant. On l\'appelait le Roi des pirates. Il disait avoir laissé son trésor au bout du monde : le One Piece. Depuis, tous ceux qui savent tenir une barre le cherchent.';
  /** Les iles ecrites d'apres le manga : leur page est une coupure de journal, pas une page du carnet d'Ysaure. */
  const COUPURES = ['ancres', 'tonneaux', 'carillon', 'baratie', 'semaphore', 'lanterne', 'cratere', 'salines', 'sablier', 'coques', 'voliere', 'serre', 'citadelle', 'brumes', 'ambrelune', 'treille', 'gueule', 'bastion', 'miroirs', 'golfe', 'marche', 'plateau', 'fonderie', 'quilles', 'forge', 'balise', 'col'], coupure = (id) => COUPURES.includes(id);
  const PROLOGUE_RONDE = 'Une tempête tourne autour de l\'archipel sans jamais avancer. Elle attrape des navires de toutes les mers et de toutes les époques : des gens séparés depuis des années s\'y retrouvent, et d\'anciens ennemis aussi. Au centre, il y avait un phare. Ysaure, sa gardienne, a semé une page de son carnet sur chaque île.';
  const EPILOGUE = 'Vous voilà plusieurs autour de la lampe, venus de mers et d\'époques différentes. La flamme baisse, la ronde ralentit, le ciel s\'ouvre. Personne ne repart tout de suite : il reste des comptes à régler, et des gens à convaincre de rentrer ensemble.';

  // Une page du carnet d'Ysaure par ile, trouvee a la premiere victoire.
  const PAGES = {
    baratie: ['Le Baratie n\'a plus de galère, mais trois ailerons', 'Le restaurant flottant a tenu tête à la flotte de Don Krieg, réduite à un navire. Le chef Zeff dément toute bagarre : « On a juste refusé une réservation. » Une place de second est à prendre en cuisine. Se présenter avec un bon caractère, ou un mauvais.'],
    ancres: ['La 153e change de tête', 'Shells Town. Le capitaine Morgan, dit « à la hache », a été mis aux arrêts par ses propres soldats. Sa statue n\'aura tenu debout qu\'une matinée. La garnison, interrogée, affirme n\'avoir vu aucun pirate. Elle est privée de dîner pour une semaine.'],
    carillon: ['Rien à signaler au Village de Sirop', 'Notre envoyé s\'est rendu au Village de Sirop, où un jeune homme aurait crié « Les pirates arrivent ! » au lever du jour. Vérification faite : il le crie tous les matins. Personne ne s\'explique les traces de bataille sur la pente nord.'],
    lanterne: ['La foudre tombe deux fois', 'Loguetown. L\'échafaud où mourut le Roi des pirates a été détruit par un éclair. Un condamné s\'y trouvait, tête sur le billot. Les témoins sont formels : juste avant, cette tête souriait. Le colonel Smoker a demandé un navire, et n\'a pas dit pour où.'],
    salines: ['Il a neigé rose à Drum', 'Le roi Wapol, revenu réclamer sa couronne, a quitté son royaume par le ciel. La nuit même, un cerisier géant a fleuri au-dessus du château. La doyenne du pays, cent quarante ans passés, refuse de commenter. Elle avait quelque chose dans l\'œil.'],
    ambrelune: ['Un Noble Mondial frappé à Sabaody', 'Quelqu\'un a levé la main sur un Dragon Céleste. Un amiral a fait le déplacement. Onze équipages à plus de cent millions ont quitté l\'archipel en courant. Quant aux responsables, ils ont disparu, l\'un après l\'autre, sans laisser ni corps, ni navire, ni bruit.'],
    sablier: ['Il pleut sur Alabasta', 'Sir Crocodile, corsaire et héros du désert, a été arrêté à Alubarna. La Marine félicite le colonel Smoker, qui a prié notre reporter « d\'aller manger du sable ». La pluie est tombée le jour même, pour la première fois en trois ans.'],
    voliere: ['Une cloche dans le ciel', 'Entre midi et une heure, des marins de dix-sept navires ont entendu sonner une cloche. Au large de Jaya, sans île, sans église, sans bateau. Le bruit venait d\'en haut. Un chercheur d\'or, sur place, refuse de répondre. Notre correspondant note qu\'il riait en pleurant.'],
    forge: ['Deux Empereurs tombent la même nuit', 'Kaido et Big Mom sont tombés. La même nuit, sur la même île. Notre dessinateur a refait la carte des mers trois fois ce matin, puis il est allé se coucher. À la capitale de Wano, on nous dit que le soleil s\'est levé, et que c\'était la plus belle nouvelle.'],
    bastion: ['LA GUERRE AU SOMMET EST FINIE', 'Marineford. Barbe Blanche est tombé debout, et il n\'a pas une blessure dans le dos. Avant, il a crié une phrase que ce journal n\'a pas le droit d\'écrire. Alors voici ce que nous pouvons dire : depuis ce matin, il n\'y a plus une seule planche à vendre dans les chantiers navals du monde.'],
    brumes: ['Le corsaire Moria ne répond plus', 'Le Triangle de Florian est dégagé : on y voit le soleil pour la première fois depuis dix ans. Une centaine de pirates disparus ont été aperçus, allongés sur le pont d\'un navire, à midi, sans rien faire. Ils ont refusé de rentrer à l\'ombre.'],
    duel: ['Trois lames', 'Trois sabreurs m\'ont demandé le chemin du phare. Aucun n\'avait la même raison d\'y aller, et pourtant ils marchaient du même pas.'],
    cratere: ['Un explorateur avait raison', 'On croyait perdu le rapport de Louis Arnote sur une île « grande comme un jardin ». Un navire en revient : des dinosaures, deux rires énormes, et un volcan qui sert de réveil. Notre correspondant a refusé d\'aller vérifier. Il a une famille.'],
    oeil: ['Mon aveu', 'C\'est moi qui ai trop poussé la flamme, pour revoir mon frère. Elle a appelé le monde entier. Pour la calmer, il faut être plusieurs, et ne plus rien avoir à se reprocher. Si tu lis ceci, c\'est que tu as su réunir du monde.'],
  };

  // Pages des iles ajoutees : les detours sont d'Ysaure, la Mer Haute est le livre de bord de son frere Mael.
  Object.assign(PAGES, {
    tonneaux: ['Orange Town rouvre ses volets', 'Le maire Boodle annonce la fin du siège : le clown Buggy et sa troupe ont quitté la ville par les airs. Un coffre rempli d\'or a été trouvé devant la mairie, sans un mot. « Des voleurs, sûrement », dit le maire en pleurant.'],
    semaphore: ['Arlong Park n\'existe plus', 'Vingt villages de l\'archipel Konomi font la fête depuis trois jours. La tour des hommes-poissons s\'est effondrée d\'elle-même, assure la Marine. En page huit, un nouvel avis de recherche. Le montant n\'est pas une erreur d\'impression.'],
    coques: ['Un plafond, un trottoir, une joue', 'Jaya. Bellamy, dit la Hyène, promettait depuis des mois la fin des rêveurs. Il a rencontré un poing. Un seul. Les médecins de Mock Town parlent d\'« un cas intéressant ». Le même jour, au large, la mer s\'est levée d\'un bloc, et un navire a disparu vers le haut.'],
    marmites: ['Trois marmites', 'La terre bout ici par trois bouches. La première siffle, la deuxième gronde, la troisième se tait. C\'est de la troisième qu\'il faut se méfier.'],
    serre: ['Le maire, la vague et le train fantôme', 'Water Seven. Iceburg est vivant, sa maison ne l\'est plus, et l\'Aqua Laguna a emporté trois rues. Soixante témoins jurent avoir vu un train à tête de requin partir DANS la vague. Aucun de ces témoins n\'est disponible : ils étaient dans le train.'],
    citadelle: ['Il ne s\'est rien passé à Enies Lobby', 'Le Gouvernement mondial dément. Aucun drapeau n\'a brûlé. Aucun train n\'a franchi le mur. Dix navires de guerre n\'ont pas détruit leur propre île. Les trois cents millions de berrys promis pour la tête d\'un certain équipage sont, eux, bien réels.'],
    veilleurs: ['La première lampe', 'Avant le grand phare, il y avait celui-ci, et nous étions deux à le veiller. Elle tenait la carte, je tenais la flamme, et on se disputait pour la soupe. Elle est partie avec la carte. Je n\'ai jamais retrouvé la casserole.'],
    passe: ['Livre de Maël, premier jour', 'La tempête m\'a recraché de l\'autre côté. Mer calme, aucune étoile connue. J\'ai crié le nom de ma sœur jusqu\'à n\'avoir plus de voix.'],
    miroirs: ['On danse au fond de la mer', 'Notre plongeur est remonté avec une photo floue et une indigestion de concombre de mer. On y devine un roi qui se tient le dos, une princesse grande comme une voile, et des humains assis à la même table. Légende du plongeur : « Je n\'ai pas compris qui avait invité qui. »'],
    golfe: ['Une fumée violette au large', 'La Marine parle d\'un accident. Des enfants disparus depuis des mois rentrent chez eux, à bord d\'un navire du G-5, bien plus grands qu\'au départ. Le G-5 dément avoir été gentil. Il a menacé notre reporter, puis il lui a tricoté un bonnet.'],
    treille: ['L\'Impératrice pirate accepte !', 'La corsaire Boa Hancock, qui n\'avait jamais répondu à une seule lettre, rejoint la flotte de la Marine. Le vice-amiral venu la chercher raconte qu\'elle marchait bizarrement sous sa cape. « Une cape immense », précise-t-il, encore un peu raide. Il s\'est réveillé en pierre jusqu\'aux genoux.'],
    fonderie: ['Whole Cake : le mariage du siècle finit au dessert', 'Dix mille invités, une mariée en larmes, un château changé en génoise. Une seule victime : le gâteau. Big Mom aurait chanté. La rédaction a reçu une part. Elle l\'a mangée avant de la photographier, et s\'en excuse.'],
    col: ['Elbaf : le prince que personne n\'aimait', 'Dix enfants tombés du bout du monde, vingt parents, et un dragon noir pour les rattraper. Au pays des géants, on avait un coupable depuis quatorze ans. On n\'en a plus. Notre reporter voulait savoir qui avait fait le coup. On lui a servi une soupe. Trop salée.'],
    marche: ['Dressrosa : tout le monde se souvient', 'Un roi rend la couronne, un autre la reprend. Un amiral s\'est mis à genoux, et il a demandé qu\'on le photographie. Notre rédaction a reçu huit mille lettres. Elles disent toutes la même chose : « Je l\'avais oublié. Merci de publier son nom. » Liste en pages 2 à 31.'],
    quilles: ['Wano : aucune nouvelle, comme d\'habitude', 'Le pays fermé n\'a pas répondu à nos lettres depuis huit cents ans. Un pêcheur jure avoir vu, une nuit, cinq mille hommes chanter faux sur la mer. On lui a demandé ce qu\'il avait bu. « Du thé », a-t-il dit. « Trop chaud. »'],
    plateau: ['Zou : une flotte disparaît en dix secondes', 'Jack, bras droit de Kaido, est porté disparu avec cinq navires. Les témoins parlent d\'une trompe. La rédaction leur a demandé de souffler dans le ballon. Ils ont recommencé : « Une TROMPE. » Notre reporter cherche une boussole qui sache suivre un éléphant.'],
    craie: ['Livre de Maël, quinzième année', 'Taillé quatre cents blocs. Les galeries sont pleines de poudre, il ne faut pas éternuer. J\'éternue beaucoup.'],
    gueule: ['Impel Down : « Il ne s\'est rien passé »', 'Le directeur de la grande prison dément toute évasion. Deux cent quarante et un cachots seraient « en cours d\'aération ». Un navire de guerre manque aussi au quai. Il serait « en cours d\'aération ». Les Portes de la Justice, elles, se sont ouvertes toutes seules.'],
    balise: ['Le docteur Vegapunk est mort. Il a parlé quand même', 'Le monde entier l\'a entendu : la mer va monter, elle est déjà montée une fois, et on nous l\'a caché. Le Gouvernement nous demande de ne pas imprimer cette phrase. Nous l\'imprimons deux fois. La mer va monter, elle est déjà montée une fois, et on nous l\'a caché.'],
  });
  const PROLOGUE_HAUT = 'Une lampe s\'éteint, une autre s\'allume. Maël, le frère d\'Ysaure, tenait lui aussi un livre de bord. Le vent en a semé deux pages, à l\'écart de la route.';
  const ROUTE_HAUTE = 'De Shells Town à Elbaf, vous avez suivi la route jusqu\'au bout de la carte.';
  const EPILOGUE_HAUT = `${ROUTE_HAUTE} Cette nuit, elle avait quatorze ans de retard. Il reste un matin à vivre, au village : deux frères sont assis devant une pierre.`;
  /** La meme fin, relue plus tard : le dernier matin est vecu. */
  const EPILOGUE_VECU = `${ROUTE_HAUTE} Elle avait quatorze ans de retard. Deux frères se sont assis devant une pierre, et ils se sont parlé. Après, la carte est blanche.`;

  const PORTRAITS = {
    marine_recrue: 'Vient de s\'engager. Connaît le règlement par cœur, la mer un peu moins.',
    marine_sabreur: 'Soldat de métier. Tient sa ligne et attend que l\'autre se découvre.',
    pirate_recrue: 'Parti pour l\'aventure, resté pour la soupe. Ne recule pas devant une bagarre.',
    pirate_tireur: 'Préfère régler les problèmes de loin, et si possible à l\'abri.',
    hache: 'Mène l\'abordage. Son plan tient en un mot, et ce mot est « devant ».',
    arbalete: 'Parle peu, vise longtemps. On ne sait jamais qui paie ses contrats.',
    revolutionnaire: 'Capitaine de moines pirates, venu d\'une île du ciel. Sourit même quand il encaisse, surtout quand il encaisse.',
    revo_tireur: 'Commandant de l\'armée du Nord chez les révolutionnaires, au corps de suie. Parle si bas qu\'on le fait répéter.',
    luffy: 'Capitaine des Chapeaux de paille, au corps de caoutchouc. Petit-fils de Garp, fils de Dragon, frère juré d\'Ace et de Sabo.',
    zoro: 'Sabreur à trois lames des Chapeaux de paille. Il s\'est entraîné auprès de Mihawk, qu\'il veut dépasser.',
    nami: 'Navigatrice des Chapeaux de paille. Elle lit le ciel mieux que personne et s\'en sert pour frapper.',
    prince: 'Le second du Baratie. Il se bat avec les jambes et ne frappe jamais une femme de bon cœur.',
    bellamy: 'Pirate au corps à ressort. Il s\'est moqué des rêves de Luffy avant de gagner son amitié.',
    smoker: 'Officier de la Marine au corps de fumée. Il traque Luffy, mais ne suit que son propre jugement.',
    crocodile: 'Ancien grand corsaire, maître du sable. Battu autrefois par Barbe Blanche, puis par Luffy.',
    sabo: 'Numéro deux de l\'Armée révolutionnaire, juste derrière Dragon. Frère juré de Luffy et d\'Ace.',
    ace: 'Commandant chez Barbe Blanche, au corps de feu. Fils de Roger, il ne reconnaît que Barbe Blanche pour père.',
    law: 'Capitaine et chirurgien, ancien grand corsaire. Il s\'est allié à Luffy contre les Empereurs.',
    marco: 'Commandant de la première flotte de Barbe Blanche, et médecin. Il prend la forme d\'un phénix.',
    katakuri: 'Fils de Big Mom, au corps de mochi. Luffy l\'a vaincu ; depuis, les deux se respectent.',
    ivankov: 'Règne sur le royaume de Kamabakka et combat pour la révolution. Ses hormones soignent ou transforment.',
    kuma: 'Ancien grand corsaire, révolutionnaire aux côtés de Dragon et d\'Ivankov. Ses paumes repoussent tout, même la douleur.',
    dragon: 'Chef de l\'Armée révolutionnaire. Fils de Garp et père de Luffy. Ses pouvoirs restent un mystère.',
    mihawk: 'Tenu pour le meilleur sabreur du monde. Vieux rival de Shanks, et maître de Zoro.',
    shanks: 'Empereur, autrefois mousse de Roger. C\'est lui qui a confié son chapeau à Luffy.',
    rayleigh: 'Ancien second de Roger, retiré de la course. Il a appris le Haki à Luffy.',
    garp: 'Héros de la Marine et vieux rival de Roger. Père de Dragon, grand-père de Luffy.',
    sengoku: 'Ancien amiral en chef, stratège au corps de bouddha. Ami de Garp depuis leurs débuts.',
    akainu: 'Amiral en chef de la Marine, au corps de magma. Sa justice a coûté la vie à Ace.',
    barbe_blanche: 'Empereur qui appelle ses hommes ses fils. Rival de Roger, ancien compagnon de Kaido et de Big Mom.',
    big_mom: 'Impératrice à la tête de la famille Charlotte, mère de Katakuri. Elle donne vie aux objets.',
    roger: 'Le roi des pirates. Père d\'Ace, capitaine de Rayleigh et du jeune Shanks.',
    kaido: 'Empereur qui se change en dragon. Il a débuté sur le même navire que Barbe Blanche et Big Mom.',
    loki: 'Prince géant d\'Elbaf. Shanks l\'a capturé, Luffy l\'a libéré.',
    ...GENS.presentations, // ceux de js/gens
  };

  // Phrase affichee quand ces deux-la se retrouvent dans des camps opposes. Le premier trouve l'emporte.
  const RENCONTRES = [
    ['ace', 'akainu', 'Ace reconnaît la chaleur du magma. Akainu non plus n\'a rien oublié.'],
    ['luffy', 'akainu', 'Luffy n\'a rien pardonné à Akainu.'],
    ['sabo', 'akainu', 'Sabo a un frère à venger.'],
    ['barbe_blanche', 'akainu', 'Barbe Blanche et Akainu ont un combat à finir.'],
    ['marco', 'akainu', 'Marco sait ce qu\'Akainu a pris à son équipage.'],
    ['zoro', 'mihawk', 'Zoro retrouve son maître, et l\'homme qu\'il veut dépasser.'],
    ['luffy', 'shanks', 'Luffy porte toujours le chapeau que Shanks lui a confié.'],
    ['luffy', 'ace', 'Deux frères jurés face à face. Aucun ne retiendra ses coups.'],
    ['ace', 'sabo', 'Ace et Sabo se croyaient perdus l\'un pour l\'autre.'],
    ['luffy', 'sabo', 'Luffy et Sabo ont grandi ensemble. Pas de rancune, quoi qu\'il arrive.'],
    ['ace', 'roger', 'Ace a devant lui le père qu\'il n\'a jamais voulu reconnaître.'],
    ['ace', 'barbe_blanche', 'Ace se dresse face à celui qu\'il appelle père.'],
    ['marco', 'barbe_blanche', 'Marco n\'a jamais levé la main sur son capitaine. Jusqu\'ici.'],
    ['luffy', 'garp', 'Un petit-fils, un grand-père, et des poings serrés des deux côtés.'],
    ['garp', 'dragon', 'Garp et Dragon : un père et un fils que tout oppose.'],
    ['luffy', 'dragon', 'Luffy et son père n\'ont jamais eu l\'occasion de se parler.'],
    ['roger', 'barbe_blanche', 'Roger et Barbe Blanche se saluent, puis lèvent leurs armes.'],
    ['roger', 'garp', 'Roger et Garp se sont couru après la moitié de leur vie.'],
    ['roger', 'rayleigh', 'Un capitaine et son second, chacun sur sa rive.'],
    ['roger', 'shanks', 'Le jeune mousse a bien grandi. Roger veut voir ça de près.'],
    ['shanks', 'rayleigh', 'Rayleigh a connu Shanks quand il lavait le pont.'],
    ['shanks', 'mihawk', 'Shanks et Mihawk ont trop croisé le fer pour ne pas se respecter.'],
    ['shanks', 'loki', 'Loki n\'a pas digéré d\'avoir été capturé par Shanks.'],
    ['luffy', 'loki', 'Luffy a libéré Loki. Reste à savoir ce que vaut un accord avec lui.'],
    ['shakuyaku', 'rayleigh', 'Shakuyaku et Rayleigh, face à face. Ce soir, quelqu\'un dormira sur le comptoir.'],
    ['shakuyaku', 'roger', 'Roger a vu Shakuyaku. Il a déjà baissé son sabre. La dernière fois aussi.'],
    ['shakuyaku', 'garp', 'Garp a couru après Shakuyaku pendant des années. Aujourd\'hui, elle l\'attend.'],
    ['shakuyaku', 'hancock', 'Deux impératrices d\'Amazon Lily, et un seul trône entre elles.'],
    ['shakuyaku', 'xebec', 'Rocks a rasé des îles. Devant Shakuyaku, il se recoiffe.'],
    ['shakuyaku', 'sommers', 'Sommers l\'avait gagnée d\'avance, à God Valley. Shakuyaku a gardé la facture.'],
    ['crocus', 'laboon', 'Laboon fonce tête baissée. Crocus connaît la manœuvre. Il a même le dossier médical.'],
    ['crocus', 'brook', 'Crocus attend des nouvelles des Rumbar depuis cinquante ans. Elles sont en face, et elles chantent.'],
    ['crocus', 'roger', 'Roger ne toussait jamais devant son équipage. Crocus, lui, comptait.'],
    ['crocus', 'rayleigh', 'Rayleigh et Crocus, deux vieux marins du même navire. Le premier qui a mal au dos a perdu.'],
    ['crocus', 'buggy', 'Crocus a posé les premiers pansements de Buggy. Il a pleuré pour chacun.'],
    ['oden', 'kaido', 'Kaido a gardé la cicatrice. Oden a gardé les deux sabres qui l\'ont faite.'],
    ['oden', 'roger', 'Roger a mis le front par terre pour emmener Oden. Ce soir, il lève son sabre.'],
    ['oden', 'barbe_blanche', 'Oden s\'est accroché trois jours à son navire. Barbe Blanche en rit encore.'],
    ['oden', 'yamato', 'Yamato a son journal, son chignon et son nom. Oden demande qui est qui.'],
    ['oden', 'kinemon', 'Kinemon pleure déjà. Son seigneur lui demande de tenir sa garde.'],
    ['john', 'xebec', 'Rocks voulait le monde. John voulait ce qu\'il y avait dedans.'],
    ['john', 'shiki', 'À God Valley, John et Shiki se sont battus pour l\'or. Personne n\'a eu l\'or.'],
    ['john', 'shakuyaku', 'John a promis à Shakuyaku tous les trésors d\'une île. Elle attend toujours.'],
    ['john', 'buggy', 'Buggy cherche ce trésor depuis des années. Son propriétaire est juste en face.'],
    ['john', 'moria', 'Moria a déjà relevé John une fois. Il se demande s\'il en reste.'],
    ['john', 'kid', 'Même fruit, deux époques. Tout le métal du coin ne sait plus vers qui aller.'],
    ['joyboy', 'imu', 'Imu a effacé son nom de tous les livres. Joy Boy est venu le réécrire.'],
    ['joyboy', 'luffy', 'Même fruit, même chapeau, même rire. L\'un des deux a neuf cents ans de retard.'],
    ['joyboy', 'roger', 'Roger a trouvé son trésor, et il a ri. Il rêvait de le dire à son propriétaire.'],
    ['joyboy', 'kaido', 'Kaido attendait Joy Boy depuis toujours. Il n\'avait pas prévu d\'être si content.'],
    ['joyboy', 'robin', 'Robin a lu ses excuses, gravées dans la pierre. Ce soir, elle a des questions.'],
    ['joyboy', 'shirahoshi', 'Il avait promis une arche à la princesse des sirènes. Elle lui a déjà pardonné.'],
    ['joyboy', 'xebec', 'Xebec demandait qui faisait le plus peur à Imu. La réponse est juste en face.'],
    ['joyboy', 'loki', 'Loki se disait dieu du Soleil. En face, quelqu\'un rit, et le jour se lève.'],
    ['joyboy', 'saturn', 'Saturn a déjà croisé ce Haki. Il en a perdu sa forme de monstre.'],
    ['joyboy', 'vegapunk', 'Vegapunk a raconté sa vie au monde entier. Il ne pensait pas qu\'il écouterait.'],
    ['luffy', 'rayleigh', 'Rayleigh vient voir ce que Luffy a retenu de ses leçons.'],
    ['luffy', 'kaido', 'Luffy et Kaido savent déjà lequel des deux est resté debout.'],
    ['luffy', 'katakuri', 'Katakuri et Luffy se connaissent par les coups, et s\'estiment pour ça.'],
    ['luffy', 'crocodile', 'Crocodile n\'a pas oublié qui a ruiné ses plans.'],
    ['barbe_blanche', 'crocodile', 'Crocodile a déjà perdu contre Barbe Blanche. Il y pense encore.'],
    ['ivankov', 'crocodile', 'Ivankov connaît un secret de Crocodile, et le lui rappelle.'],
    ['luffy', 'smoker', 'Smoker est sur la trace de Luffy depuis ses débuts.'],
    ['luffy', 'bellamy', 'Bellamy s\'est moqué de Luffy, autrefois. Il ne rit plus.'],
    ['law', 'luffy', 'Law et Luffy, alliés hier, adversaires le temps d\'un combat.'],
    ['law', 'big_mom', 'Law et Big Mom se sont déjà affrontés. Elle a de la mémoire.'],
    ['law', 'kaido', 'Law a passé des mois à préparer la chute de Kaido.'],
    ['big_mom', 'katakuri', 'Katakuri se dresse face à sa propre mère.'],
    ['big_mom', 'kaido', 'Big Mom et Kaido ont servi sur le même navire, il y a longtemps.'],
    ['barbe_blanche', 'kaido', 'Barbe Blanche a connu Kaido tout jeune, sur le même pont.'],
    ['barbe_blanche', 'big_mom', 'Barbe Blanche et Big Mom ont partagé un navire, jamais une opinion.'],
    ['kuma', 'ivankov', 'Ivankov cherche l\'ami derrière le visage de Kuma.'],
    ['kuma', 'dragon', 'Kuma et Dragon ont lutté pour la même cause.'],
    ['garp', 'sengoku', 'Garp et Sengoku ont servi côte à côte pendant des décennies.'],
    ['prince', 'nami', 'Sanji retient ses coups face à Nami. Ça commence mal pour lui.'],
    ['zoro', 'prince', 'Zoro et Sanji attendaient un prétexte. Le voilà.'],
  ];

  const page = (idIle) => ({ titre: PAGES[idIle][0], texte: PAGES[idIle][1] });

  /** Phrase de rencontre entre deux camps, ou null. */
  function rencontre(joueurs, ennemis) {
    const face = ([a, b]) => (joueurs.includes(a) && ennemis.includes(b)) || (joueurs.includes(b) && ennemis.includes(a));
    const r = RENCONTRES.find(face); return r ? r[2] : null;
  }

  /**
   * Objectif d'une ile en une phrase.
   * @param {string|null|undefined} but « chef », « tenir:n », « prise:n », « chrono:n », « garde:n », « sortie:n », ou rien
   * @param {string[]} ennemis le premier est le chef
   * @param {number} vagues nombre d'equipes ennemies a la suite
   * @param {string} chef son nom, s'il en a un a lui
   * @param {string} enjeu le lieu a defendre (garde) ou a rejoindre (sortie) ; ou, en une phrase, ce qui arrive quand le temps manque (chrono)
   * « colosse » en guise d'enjeu : le boss de la semaine, ou seuls les degats comptent, voir assaut.js
   */
  function objectif(but, ennemis, vagues = 1, chef = '', enjeu = '') {
    const [genre, n] = (but || '').split(':'), lui = chef || D.PERSOS[ennemis[0]].nom;
    if (genre === 'chef' && vagues > 1) return `Repousse les siens, puis bats ${lui}.`;
    if (genre === 'chef') return ennemis.length > 1 ? `Bats ${lui} : les autres se rendront.` : `Bats ${lui}.`;
    if (genre === 'chrono') return `Bats ${lui} avant la fin de la manche ${n}. ${enjeu}`.trim();
    if (genre === 'garde') return `Bats ${lui}. Un ennemi dans ${enjeu || 'la place'}, derrière toi, en fin de manche : à ${n}, c'est perdu.`;
    if (genre === 'sortie') return `Le navire accoste à la manche ${n}. Dès lors, finis une manche avec tous les tiens sur ${enjeu || 'le quai'}, derrière eux.`;
    if (genre === 'prise') return `Marque ${n} points : un par drapeau tenu en fin de manche. Ou bats tout le monde.`;
    if (genre === 'tenir' && enjeu === 'colosse') return `Fais-lui un maximum de dégâts en ${n} manches.`;
    if (genre === 'tenir') return `Tiens ${n} manches, ou bats tout le monde. ${enjeu}`.trim();
    return vagues > 1 ? `Repousse ${vagues} vagues d'adversaires.` : 'Bats tout le monde.';
  }

  return { PROLOGUE, PROLOGUE_RONDE, coupure, EPILOGUE, PROLOGUE_HAUT, EPILOGUE_HAUT, EPILOGUE_VECU, PORTRAITS, RENCONTRES, page, rencontre, objectif };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = HISTOIRE;
