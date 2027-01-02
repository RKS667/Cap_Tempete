// Tout ce qu'il faut savoir pour jouer, range par pages : ce que montre la fenetre « Comment jouer » (aide.js). Fonctions pures.
// Une regle : [titre, texte, icone]. Des phrases courtes, un seul sujet par regle. Les nombres sont ceux des regles du jeu : tests/aide.test.js les compare.
var SAVOIR = (function (MEMENTO) {
  'use strict';

  /** [touche, ce qu'elle fait]. Sans clavier, cette liste ne s'affiche pas. */
  const touches = (notes) => [
    ['Espace', 'Frapper ou parer'], ['1', 'Attaque simple'], ['2 et 3', 'Techniques'], ['4', 'Garde'], ['5', 'Bousculer'], ['6', 'Ordre de bord'], ['7', 'Attaque de l\'évolution'], ['Z', 'Entrer dans la Zone'], ['A', 'Voir à travers les personnages'],
    ['ZQSD', 'Marcher sur une île'], ['Maj', 'Courir'], ['E', 'Agir, ou les émotes en duel'], ['J', 'Journal de bord'], ['C', 'Carte, en ville'], ['Échap', 'Annuler, revenir en jeu'], ['M', 'Couper le son'], ['F11', 'Plein écran'], ...(notes ? [['N', 'Poser une note']] : []),
  ];

  /** Les pages : [{ nom, ico, bref, parties: [{ nom, regles, touches? }], regles }]. annonces : les coups annonces sont actives. notes : le mode notes marche ici (pas en ligne). manette : ce navigateur sait en lire une. */
  const themes = (annonces, notes = true, manette = false) => [
    { nom: 'Premiers pas', ico: 'boussole', bref: 'Tu es capitaine. Va d\'île en île, forme ton équipage, et deviens assez fort pour l\'île d\'après.', parties: [
      { nom: 'Ce qu\'on fait, dans l\'ordre', regles: [
        ['1. Débarque', 'Sur la carte, choisis ton île, puis « Débarquer ». Une flèche dorée te montre où aller.', 'carte'],
        ['2. Suis l\'histoire', 'Parle aux gens, rends-leur service, puis bats le gardien. L\'île suivante s\'ouvre.', 'quetes'],
        ['3. Recrute', 'Avec tes berrys, paie une tournée à la Taverne : quelqu\'un te rejoint. D\'autres attendent sur leur île.', 'taverne'],
        ['4. Deviens plus fort', 'Fais évoluer tes personnages, choisis leurs talents, agrandis ton navire. Puis reprends la mer.', 'etoile'],
      ] },
      { nom: 'Ce que tu gagnes', regles: [
        ['Berrys', 'L\'argent. Il paie la taverne, l\'entraînement, les promotions et le navire. Tous les combats en donnent.', 'ecu'],
        ['Planches', 'Elles agrandissent ton navire. On en trouve dans les coffres, sur les champions et sur les navires abordés.', 'planche'],
        ['Pièces d\'évolution', 'Elles font évoluer tes personnages. Elles viennent surtout des doubles de la taverne, des navires abordés, des bêtes de mer et des îles gagnées.', 'piece'],
        ['Expérience', 'Elle fait monter de niveau, jusqu\'au 70. La réserve en gagne aussi, mais moins que ceux qui se battent.', 'fleche'],
        ['Renom', 'Tout ce que tu fais en rapporte. Il y a dix rangs : les suivants ouvrent le chantier et baissent le prix des tournées.', 'stats'],
      ] },
      { nom: 'Les pages du jeu, en haut de l\'écran', regles: [
        ['Carte', 'Les îles, les navires à aborder, les donjons. En bas, tes trois buts les plus proches.', 'carte'],
        ['Équipage', 'Qui se bat, qui attend, et tout ce qui rend quelqu\'un plus fort.', 'equipage'],
        ['Taverne', 'Recruter, et trois petites missions payées, les contrats.', 'taverne'],
        ['Chantier', 'Ton navire : ses salles, ses pièces, ses couleurs.', 'chantier'],
        ['PVP', 'Le Classé contre de vrais joueurs, et l\'Entraînement.', 'pvp'],
        ['Log Pose', 'Les défis de la fin du jeu. Certains s\'ouvrent dès le Nouveau Monde.', 'boussole'],
      ] },
    ] },
    { nom: 'Questions', ico: 'aide', bref: 'Un souci ? La réponse est sûrement ici.', parties: [
      { nom: 'Je suis bloqué', regles: [
        ['Où dois-je aller ?', 'Suis la flèche dorée. Sinon, ouvre le journal de bord : il garde tes quêtes. Sur la carte, le panneau de l\'île dit où tu en es.', 'boussole'],
        ['Ce boss est trop fort', 'Compare vos niveaux. Entraîne tes quatre combattants, fais-les évoluer, prends un soigneur. Et après trois défaites, il faiblit.', 'alerte'],
        ['J\'ai perdu, c\'est grave ?', 'Non. Tu gardes tout, et tu gagnes même un peu d\'expérience. Seuls les donjons et les voyages se recommencent.', 'coeur'],
        ['C\'est trop dur, ou trop facile', 'Dans les Réglages, choisis Brise, Houle ou Tempête. Ça se change quand tu veux.', 'reglages'],
      ] },
      { nom: 'Il me manque quelque chose', regles: [
        ['Je n\'ai plus de berrys', 'Aborde des navires, refais des îles gagnées, vide les coffres : ils se remplissent en une heure. Les duels classés paient aussi.', 'ecu'],
        ['Je n\'ai plus de pièces', 'Aborde des navires (15 pièces chacun), bats les bêtes de mer (de 20 à 60), finis toutes les quêtes d\'une île, paie des tournées.', 'piece'],
        ['Il ne peut pas évoluer', 'Il faut assez de pièces, et le niveau écrit sur la forme. Les dernières demandent le niveau 40, 55 ou 60.', 'etoile'],
        ['Je veux un Souverain', 'La Taverne en donne un au plus tard à la 150e tournée. Luffy, Dragon et Loki peuvent aussi le devenir. Et il y en a un au bout de Laugh Tale.', 'affiche'],
        ['Il ne gagne presque plus d\'expérience', 'Il est trop fort pour cette mer. Gagne l\'île suivante de l\'histoire, et il recommencera à progresser.', 'fleche'],
      ] },
      { nom: 'En combat', regles: [
        ['L\'Auto perd tout le temps', 'L\'Auto vise mal. Il suffit contre les petites bandes. Contre un boss, à la 3e étoile et dans les donjons, il est affaibli : joue toi-même.', 'foudre'],
        ['Un personnage cache une case', 'Le bouton A, sur le côté, rend tout le monde transparent : tu ne vises plus que les cases.', 'portraits'],
        ['C\'est quoi, cette icône ?', 'Le petit bouton aux deux flèches, en haut à droite, explique chaque bonus et chaque malus en cours.', 'effets'],
      ] },
      { nom: 'Mon jeu', regles: [
        ['Changer d\'appareil', 'Menu, « Mes parties », « Relier » : vise le carré avec ton téléphone, ou recopie le code. Ta partie suit ensuite tes deux appareils, toute seule.', 'contrat'],
        ['Le jeu est lent', 'Dans les Réglages, coupe « Animations », puis « Graphismes HD » si ça ne suffit pas.', 'menu'],
      ] },
    ] },
    { nom: 'Le combat', ico: 'epee', bref: 'Chacun joue à son tour, le plus rapide d\'abord. À ton tour : bouge, puis agis.', parties: [
      { nom: 'Ton tour', regles: [
        ['Déplace-toi', 'Clique une case bleue. Tu peux annuler tant que tu n\'as pas agi.', 'botte'],
        ['Attaque', 'Clique un ennemi : ton combattant s\'approche tout seul s\'il peut l\'atteindre. Les dégâts s\'affichent avant que tu frappes.', 'epee'],
        ['Bon moment', 'Clique ou appuie sur Espace quand le cercle entre dans la bande dorée de l\'anneau. Ton coup fait plus mal.', 'cible'],
        ['Parer', 'Quand on t\'attaque, l\'anneau revient. Réussis-le : tu prends jusqu\'à moitié moins de dégâts.', 'bouclier'],
      ] },
      { nom: 'L\'élan, ta réserve de force', regles: [
        ['À quoi il sert', 'Il paie les techniques. Toute l\'équipe partage la même jauge, en haut à gauche : 10 au plus.', 'foudre'],
        ['Comment en gagner', 'L\'attaque simple, la garde, un anneau parfait et un ennemi mis K.O. en donnent.', 'fleche'],
      ] },
      { nom: 'Tes autres actions', regles: [
        ['Techniques', 'Bien plus fortes que l\'attaque simple. Certaines touchent plusieurs cases, d\'autres soignent.', 'etoile'],
        ['Garde', 'Elle finit ton tour. Tu prends 40\u00a0% de dégâts en moins jusqu\'au prochain, et tu gagnes 1 élan.', 'bouclier'],
        ['Bousculer', 'Pousse d\'une case un ennemi collé à toi : à l\'eau, ou devant un canon. Contre un mur, il se cogne : c\'est un petit bonus. Les colosses ne bougent pas.', 'botte'],
        ['Ordre de bord', 'Une aide de ton navire, une fois par combat, avec la touche 6. Elle ne finit pas ton tour. Choisis-la au Chantier.', 'menu'],
        ['La Zone', 'Tous les Souverains et quelques grands noms en ont une. Seul debout de ton équipe, il peut y entrer une fois : il se soigne et devient bien plus fort.', 'divin'],
      ] },
      { nom: 'Gagner et perdre', regles: [
        ['L\'objectif', 'Il est écrit en haut à gauche. Souvent, il faut battre tout le monde. La page « Le terrain » explique les autres.', 'drapeau'],
        ['Auto et vitesse', 'Auto : ton équipe se bat seule. Vitesse : le combat va deux ou trois fois plus vite.', 'reglages'],
        ['La tempête', 'À partir de la manche 25, elle blesse tout le monde, sauf un boss qui se bat seul. Ne traîne pas.', 'alerte'],
      ] },
    ] },
    { nom: 'Bien se battre', ico: 'cible', bref: 'Se placer et choisir sa cible compte autant que le niveau.', parties: [
      { nom: 'Frapper plus fort', regles: [
        ['Les trois styles', 'Poigne bat Lame, Lame bat Ruse, Ruse bat Poigne. Dans le bon sens : +25\u00a0% de dégâts. Dans l\'autre : 18\u00a0% de moins.', 'pvp'],
        ['Dans le dos', '+30\u00a0% de dégâts. Par le côté : +10\u00a0%.', 'epee'],
        ['En hauteur', '+20\u00a0% de dégâts.', 'fleche'],
        ['Derrière un abri', 'On encaisse 25\u00a0% de moins. Vaut pour toi comme pour eux.', 'bouclier'],
        ['Force et faiblesse', 'Chaque personnage craint une sorte de coup et résiste à une autre : Choc, Lame, Feu, Foudre, Tir ou Souffle. Vise sa faiblesse.', 'cible'],
      ] },
      { nom: 'Déjouer leurs coups', regles: [
        ...(annonces ? [['Coups annoncés', 'Un ennemi marqué « ! » prépare une grosse attaque sur la zone violette. Sors-en, ou touche-le avec l\'attaque simple : il recule, et sa zone aussi.', 'alerte']] : []),
        ...(annonces ? [['Discorde', 'Un coup annoncé blesse aussi son propre camp. L\'ennemi touché par les siens prend 25\u00a0% de dégâts en plus jusqu\'à la fin, et tu gagnes 1 élan.', 'effets']] : []),
        ['Bonus et malus', 'Ils s\'annulent tour pour tour. 3 tours de malus contre 2 de bonus : il reste 1 tour de malus.', 'effets'],
      ] },
      { nom: 'Reconnaître qui est en face', regles: [
        ['Soigneurs', 'Une croix blanche à côté des PV. Ils sont dix-huit. En face, vise-les d\'abord. Chez toi, garde-les à l\'abri.', 'salle_infirmerie'],
        ['Champions', 'Leur nom de couleur dit ce qu\'ils ont de spécial. Ils lâchent des planches.', 'etoile'],
        ['Pouvoirs uniques', 'Chaque Légende et chaque Souverain a le sien. Il agit tout seul, et son nom doré s\'affiche.', 'foudre'],
      ] },
      { nom: 'Bien composer son équipe', regles: [
        ['Liens', 'Deux membres d\'un même groupe se renforcent : Chapeaux de paille, Marine, Supernovas… À trois, c\'est moitié plus fort. À quatre, le double. Deux liens au plus par personnage.', 'equipage'],
        ['Ennemis jurés', 'Deux ennemis jurés dans la même équipe font 10\u00a0% de dégâts en moins.', 'coeur'],
      ] },
    ] },
    { nom: 'Bonus et malus', ico: 'effets', bref: '▲ t\'aide, ▼ te gêne. Le chiffre à côté, c\'est le nombre de tours restants.', parties: [
      { nom: '', regles: MEMENTO.regles(annonces) },
    ] },
    { nom: 'Le terrain', ico: 'drapeau', bref: 'Sers-toi du décor : il fait parfois plus mal que tes attaques.', parties: [
      { nom: 'Le décor', regles: [
        ['L\'eau', 'Qui tombe à l\'eau perd des PV et remonte ralenti. Plus celui qui pousse est fort, plus il en perd. Avec un fruit du démon, c\'est pire.', 'salle_coque'],
        ['Canons', 'Frappe un canon chargé depuis la case d\'à côté : le boulet traverse sa rangée. Un seul tir chacun.', 'salle_canons'],
        ['Barils', 'Un baril frappé explose et blesse tout le monde autour, amis compris.', 'fruit_magu'],
        ['Glace', 'Poussé dessus, on glisse jusqu\'au premier obstacle.', 'fruit_hie'],
        ['Braises', 'Elles blessent qui finit son tour dessus.', 'fruit_mera'],
        ['Marée', 'Les cases rayées seront noyées à la prochaine manche. N\'y finis pas ton tour.', 'alerte'],
      ] },
      { nom: 'Les objectifs', regles: [
        ['Chef couronné', 'Bats-le : tous les autres se rendent.', 'affiche'],
        ['Tenir', 'Reste debout le nombre de manches demandé.', 'bouclier'],
        ['Prendre des drapeaux', 'Finir une manche sur un drapeau rapporte un point. Le premier au compte gagne.', 'drapeau'],
        ['Contre la montre', 'Bats le chef avant la dernière manche. Le compteur est en haut.', 'cible'],
        ['Défendre un village', 'Les drapeaux sont derrière toi. Aucun ennemi ne doit s\'y installer.', 'carte'],
        ['S\'échapper', 'Tiens jusqu\'à l\'arrivée du navire, puis amène tous les tiens sur les drapeaux du quai.', 'salle_vigie'],
        ['Les vagues', 'D\'autres ennemis débarquent. Entre deux vagues, tes combattants debout récupèrent un quart de leurs PV.', 'pvp'],
      ] },
    ] },
    { nom: 'Les îles', ico: 'carte', bref: 'Chaque île a son histoire, ses habitants et ses secrets. Suis la flèche, et fouille.', parties: [
      { nom: 'Explorer', regles: [
        ['Débarquer', 'Explore l\'île à pied : ZQSD, flèches ou clic pour marcher, E pour agir.', 'botte'],
        ['L\'histoire', 'Le gardien ne se bat que lorsque l\'histoire mène à lui, et la mer ne s\'ouvre qu\'à la fin.', 'quetes'],
        ['« ! » et « ? »', '« ! » : quelqu\'un a du nouveau pour toi. « ? » : il attend ce que tu rapportes.', 'alerte'],
        ['Ton journal', 'Le journal de bord, touche J, garde tes quêtes, ton sac et les scènes déjà vues.', 'quetes'],
      ] },
      { nom: 'Ce qu\'on trouve', regles: [
        ['Coffres', 'Berrys, planches et expérience. Un coffre vidé se remplit en une heure, même jeu fermé.', 'sac'],
        ['Bandes', 'Des ennemis se promènent. Touche-les dans le dos : tu commences avec 2 élan de plus.', 'epee'],
        ['Rendre service', 'Sur chaque île, un habitant te demande quelque chose. Il te donne une pièce pour ton navire.', 'coeur'],
        ['Les énigmes', 'Le service demandé est une énigme à résoudre, sans chrono. Un panneau donne la règle, trois indices, et permet de recommencer. Rien ne t\'y oblige : l\'histoire continue sans.', 'cible'],
        ['Passages fermés', 'Poigne pousse les rochers, Lame coupe les ronces, Ruse ouvre les grilles. D\'autres ont Flair, Bond ou Flamme. Il suffit d\'avoir la bonne personne à bord.', 'verrou'],
        ['Les grandes villes', 'Loguetown, Nanohana, Water Seven, Sabaody, l\'île des hommes-poissons, Dressrosa, Whole Cake, Wano et Elbaf ont une grande ville, dès l\'arrivée. Les routes de l\'île en partent, au bout des rues : un panneau dit où chacune mène.', 'carte'],
        ['Se balader en ville', 'Cinq choses égarées à retrouver, un service à rendre, deux coffres, et un duel de rue à refaire à chaque visite. Rien n\'est obligatoire, tout est payé.', 'cible'],
        ['La ville change', 'Toutes les trois heures, la grand-place, les gens de passage, les coups de main et les étalages changent. Ce qui part revient plus tard. La carte de la ville dit quand.', 'carte'],
        ['Le tableau des primes', 'Un par grande ville : trois avis, trois indices. Les criminels se cachent dans les rues. Arrête-les, puis repasse au tableau. Chaque ville a aussi une grande affaire à démêler, une seule fois.', 'epee'],
        ['Les boutiques', 'Trois par grande ville. Tout se paie en berrys et dure 12 ou 24 heures : un bonus, une attaque de plus, ou une tournée pour tout le bord. Un passif se vend à qui n\'en a pas. Sans effet au Classé. Les prix montent avec ton niveau.', 'piece'],
        ['Auras et sillages', 'La troisième boutique vend aussi l\'aura de la ville, visible partout, même au Classé, et un sillage pour ton navire. C\'est pour le style, et c\'est à toi pour toujours.', 'etoile'],
        ['Le veille-cap', 'Une fois l\'île bien fouillée, il montre les trésors oubliés.', 'salle_vigie'],
      ] },
      { nom: 'Tout finir', regles: [
        ['Recruter sur place', 'Une fois l\'histoire finie, d\'autres personnages te rejoignent, en leur parlant ou en duel. La carte dit qui, et où.', 'affiche'],
        ['Défis', 'Deux par île, facultatifs, payés une fois chacun.', 'cible'],
        ['Île complète', 'Finis toutes les quêtes : l\'île te paie une fois dans toutes les monnaies, et son trophée reste sur la carte.', 'trophee'],
      ] },
    ] },
    { nom: 'Boss et revanches', ico: 'alerte', bref: 'Chaque île a son niveau. Si tu es en dessous, entraîne-toi avant.', parties: [
      { nom: 'Le niveau des îles', regles: [
        ['Le niveau de l\'île', 'De 3 à Shells Town jusqu\'à 67 à Elbaf. Il est le même pour tous et ne suit pas ton équipe.', 'stats'],
        ['Le Nouveau Monde', 'Là-bas, tous ont le Haki : rater l\'anneau coûte cher, et des renforts arrivent. Viens avec 3 ou 4 niveaux de plus que l\'île.', 'foudre'],
        ['Réputation', 'Un chef battu du premier coup fait parler de toi : les suivants sont plus forts, et paient mieux. Une défaite les calme.', 'affiche'],
        ['Ils finissent par faiblir', 'Après 3 combats perdus, puis 2, puis 1, puis à chaque fois. Face à un chef, tu gagnes aussi 8\u00a0% de PV par défaite, jusqu\'à 40\u00a0%.', 'coeur'],
      ] },
      { nom: 'Les grands boss', regles: [
        ['Trois phases', 'Un grand boss se bat seul et joue deux fois par manche. À chaque tiers de sa barre, il change de forme, perd ses malus et frappe plus fort. Garde de l\'élan pour la fin.', 'divin'],
        ['Imu', 'Le dernier combat d\'Elbaf, et le plus dur de l\'histoire. Il faut le repousser pour passer.', 'alerte'],
      ] },
      { nom: 'Se battre encore sur une île gagnée', regles: [
        ['Revanches', 'Un grand nom du lieu t\'attend. Battu, le suivant prend sa place. Chaque victoire l\'endurcit, et il paie mieux.', 'pvp'],
        ['Leur niveau', 'Sur la première mer, ils gardent le niveau de l\'île. Au Nouveau Monde, ils viennent au tien.', 'stats'],
        ['Les trois étoiles', 'Après Elbaf, chaque île a trois revanches à ton niveau, de plus en plus dures et mieux payées. Ensuite, la dernière se refait pour moins de berrys.', 'etoile'],
        ['Pas de pièces ici', 'Une revanche ne donne jamais de pièces d\'évolution.', 'piece'],
      ] },
    ] },
    { nom: 'L\'équipage', ico: 'equipage', bref: 'Quatre se battent, les autres attendent en réserve.', parties: [
      { nom: 'Former l\'équipe', regles: [
        ['Changer l\'équipe', 'Dans l\'écran Équipage, prends quelqu\'un à la souris et pose-le sur la personne à remplacer. Échap te ramène en jeu.', 'equipage'],
        ['Ta formation', '« Préparer les combats » : choisis la case de départ de chacun. Elle sert dans tous les combats.', 'formation'],
        ['Mes équipes', 'Garde jusqu\'à trois équipes, avec la place de chacun, et reprends-les quand tu veux.', 'drapeau'],
        ['Les limites', 'Deux Souverains au plus, et un seul Divin.', 'alerte'],
        ['Rayleigh et Gaban', 'Leur dernière évolution les fait combattre ensemble. L\'autre ne peut alors plus entrer dans ton équipe. Reprends une forme d\'avant pour le libérer.'],
        ['La réserve', 'Elle apprend aussi, mais moins vite. Et chacun peut tenir une salle du navire.', 'salle_hamacs'],
      ] },
      { nom: 'Les raretés', regles: [
        ['Cinq raretés', 'Recrue, Vétéran, Élite, Légende, Souverain. Plus on est rare, plus on est fort, et plus sa force spéciale fait d\'effet. Une promotion fait monter d\'un rang.', 'etoile'],
        ['Légendes, Souverains', 'On peut les défier sur les îles, mais seule la Taverne les amène à bord. Mihawk fait exception.', 'affiche'],
        ['Les Divins', 'Imu et Joy Boy sont des Souverains à part : leur équipe gagne 2 élan au lieu d\'un à chacun de leurs tours. À la taverne, ils sont trois fois plus rares.', 'divin'],
      ] },
      { nom: 'Connaître quelqu\'un', regles: [
        ['Sa carte', 'Retourne-la : au dos, chaque attaque est expliquée et jouée en direct.', 'portraits'],
        ['Soigneurs', 'Une trousse sur leur tuile, et un filtre pour les trouver. Un « Grand soigneur » ne fait mal qu\'avec son attaque simple : le reste soigne.', 'salle_infirmerie'],
        ['Portraits', 'Dans l\'écran Équipage : qui ils sont, leur fruit, leur prime, leurs proches et leurs ennemis.', 'portraits'],
      ] },
    ] },
    { nom: 'Devenir plus fort', ico: 'etoile', bref: 'Niveau, évolution, talents : ces trois-là comptent le plus.', parties: [
      { nom: 'Le plus important', regles: [
        ['Niveau', 'Il monte en se battant. « Entraîner », sur sa carte, l\'achète avec des berrys. Le plus haut est le 70.', 'fleche'],
        ['Évolutions', 'Avec des pièces, il passe au moment suivant de son histoire : nouvelle allure, une attaque de plus (touche 7), et bien plus de force. Rien ne baisse jamais.', 'etoile'],
        ['Talents', 'Aux niveaux 5, 10, 17, 27, 40, 55 et 70, choisis un talent sur deux. Tu peux changer quand tu veux, c\'est gratuit.', 'contrat'],
        ['Promotions', 'Contre des berrys, il monte d\'un rang. Pour passer Élite ou Légende, il doit d\'abord avoir évolué : un ruban montre la bonne forme. Un seul Vétéran finit Légende : Buggy, avec sa dernière évolution.', 'trophee'],
      ] },
      { nom: 'Les petits plus', regles: [
        ['L\'éveil', 'Recevoir un double à la Taverne : les deux talents d\'un même niveau comptent alors ensemble. Cinq fois au plus. En bleu, ton choix ; l\'étoile marque celui qui compte en plus.', 'taverne'],
        ['Maîtrise d\'une attaque', 'Plus elle réussit, plus elle fait mal : +6\u00a0% après 15 fois, +12\u00a0% après 45, +20\u00a0% après 120.', 'epee'],
        ['Fruits du démon', 'Dix en tout, très rares, cachés dans les coffres. Un pouvoir pour toujours, mais on ne sait plus nager. Un seul par personne.', 'fruit_gomu'],
        ['Haki éveillé', 'Deux donjons le donnent, à qui tu veux, pour toujours. Voir la page « Les donjons ».', 'foudre'],
        ['Plus fort que soi', 'Le Haki grandit face à plus fort que soi. Trop en avance sur l\'histoire, on n\'apprend presque plus. L\'île suivante débloque tout. Après Elbaf, plus de limite.', 'fleche'],
      ] },
      { nom: 'Devenir Souverain', regles: [
        ['Luffy', 'Il lui faut le Gear Fifth, le rang de Légende, le niveau 50 et 6 000 berrys. Ses évolutions coûtent moitié moins.', 'fruit_gomu'],
        ['Dragon', 'Niveau 60, 6 000 berrys et 7 étages d\'Impel Down en une descente. Son vent enlève les malus de l\'équipe et repousse deux ennemis à chaque manche.', 'menu'],
        ['Loki', 'Niveau 60, 6 000 berrys et Elbaf gagnée. Sa foudre tombe tous les 2 coups et ralentit tous les ennemis.', 'fruit_goro'],
      ] },
    ] },
    { nom: 'La taverne', ico: 'taverne', bref: 'Paie une tournée, retourne les affiches, et vois qui te rejoint.', parties: [
      { nom: 'Tirer quelqu\'un', regles: [
        ['Une tournée', 'Une tournée, un personnage. Tu peux en payer dix d\'un coup. Chaque île gagnée t\'en offre une.', 'rhum'],
        ['Les affiches', 'Tant que l\'affiche tremble, la rareté peut encore monter.', 'affiche'],
        ['Tes chances', 'Elles sont affichées sur place. Choisis une rareté pour voir la chance exacte de chacun.', 'stats'],
        ['Les garanties', 'Une Élite au plus tard à la 10e tournée, une Légende à la 50e, un Souverain à la 150e.', 'bouclier'],
      ] },
      { nom: 'Bon à savoir', regles: [
        ['Son niveau', 'Il arrive au niveau du moins avancé de ta réserve.', 'fleche'],
        ['Un double', 'Il s\'éveille, et te laisse des pièces : 2 pour une Recrue, 4 pour un Vétéran, 8 pour une Élite, 33 pour une Légende, 78 pour un Souverain.', 'piece'],
        ['Contrats', 'Trois petites missions à la fois. Une finie, une autre arrive.', 'contrat'],
        ['Personnage de la semaine', 'Un nouveau venu sort plus souvent pendant sa semaine.', 'etoile'],
        ['Le bouton « Raretés »', 'Il explique chaque rareté, et qui en fait partie.', 'aide'],
      ] },
    ] },
    { nom: 'Navire et mer', ico: 'chantier', bref: 'Ton navire aide ton équipage dans tous les combats de l\'aventure.', parties: [
      { nom: 'Sur la carte', regles: [
        ['Se déplacer', 'Tire-la à la souris, tourne la molette, ou garde les flèches enfoncées. Le trait du bas montre toute la mer : clique dessus pour y aller.', 'carte'],
        ['Choisir une île', 'Choisis-la une fois : son nom passe au rouge. Choisis-la encore pour y débarquer.', 'boussole'],
      ] },
      { nom: 'Se battre en mer', regles: [
        ['Abordages', 'Des voiles croisent sur la carte : aborde-les. La jauge dit le danger. Plus c\'est dur, plus ça rapporte.', 'pvp'],
        ['Toutes les quinze prises', 'La mer se vide dix minutes, puis un vaisseau de la Marine ou un roi des mers arrive. Il est bien plus fort et paie bien plus.', 'alerte'],
        ['Bêtes de mer', 'Elles surgissent en route vers une île. Certaines se laissent fuir. Elles donnent de 20 à 60 pièces, selon le danger, et le double la première fois, sans dépasser 60.', 'salle_vigie'],
        ['Navires amiraux', 'Six en tout, trois par mer. Chacun garde un ordre de bord et un emblème pour tes voiles.', 'drapeau'],
        ['Naufrage', 'Un abordage qui traîne finit mal : l\'eau gagne peu à peu les ponts.', 'salle_coque'],
      ] },
      { nom: 'Au Chantier', regles: [
        ['Les salles', 'Berrys et planches les agrandissent : plus de PV, plus d\'élan au départ, plus d\'expérience…', 'salle_forge'],
        ['Les postes', 'Confie une salle à quelqu\'un de la réserve. Chacun a la sienne, où il fait bien mieux.', 'equipage'],
        ['Les pièces de navire', 'Gagnées sur les îles. Monte celles que tu veux, puis renforce-les.', 'reglages'],
        ['Changer de navire', 'Douze navires, chacun avec ses salles et sa spécialité. Plus il est rare, plus ses salles rapportent.', 'menu'],
        ['Les couleurs', 'Ton pavillon et ton emblème se paient en planches. Ils flottent sur les îles gagnées.', 'drapeau'],
      ] },
    ] },
    { nom: 'Les donjons', ico: 'verrou', bref: 'Des suites de combats sans repos. Ils s\'ouvrent quand l\'histoire de leur île est finie.', parties: [
      { nom: 'Les règles', regles: [
        ['Perdre', 'Une défaite, et tout est à refaire. Tu peux revenir autant que tu veux, sauf à Impel Down.', 'alerte'],
        ['Impel Down s\'adapte', 'Combat perdu : tout devient plus facile, de 40 % à l\'étage 1, 20 % au 2, 10 % au 3, 5 % au 4, 3 % au 5. Remonter avec le sac : plus dur, de 1 % par étage pris, 10 % au fond. Un abandon ne change rien.', 'bouclier'],
        ['Les gains', 'Aucun donjon ne donne de pièces d\'évolution. Chacun a sa propre récompense.', 'piece'],
      ] },
      { nom: 'Les cinq donjons', regles: [
        ['Impel Down', 'Huit étages, de plus en plus durs. Après chacun, remonte avec ton sac ou continue. Perdu, le sac aussi. Trois descentes, puis une heure d\'attente.', 'verrou'],
        ['Le Colisée, à Dressrosa', 'Un tournoi de six combats. La première victoire donne un fruit du démon. Toutes les suivantes, un coffre avec un personnage, et des berrys.', 'trophee'],
        ['Enies Lobby', 'Dix combats. Après chacun, tu choisis une amélioration. Au bout : l\'Éveil du Haki de l\'Armement.', 'pvp'],
        ['Skypiea', 'Quatre salles qui changent les règles, puis Ener. Au bout : l\'Éveil du Haki de l\'Observation.', 'divin'],
        ['Thriller Bark', 'Un seul des tiens entre, avec les ombres des vaincus. Au bout : l\'aura d\'Ombre, pour toujours, et un passif de plus pendant 24 heures. Il change chaque semaine.', 'fruit_yami'],
      ] },
      { nom: 'Le Haki éveillé', regles: [
        ['L\'Armement', '+12\u00a0% d\'attaque, et des éclairs noirs autour du personnage.', 'epee'],
        ['L\'Observation', '+20\u00a0% de défense, et des éclairs jaunes.', 'bouclier'],
        ['Pour qui, et où', 'Tu choisis qui le reçoit, pour toujours. Il compte dans tous les modes, au Classé aussi. Ses éclairs se règlent dans La maîtrise.', 'foudre'],
      ] },
    ] },
    { nom: 'Le Log Pose', ico: 'boussole', bref: 'La suite de l\'aventure : de quoi jouer chaque jour, et les combats les plus durs.', parties: [
      { nom: 'Dès le Nouveau Monde', regles: [
        ['Les primes du jour', 'Trois petits défis, renouvelés à minuit. Les trois dans la journée paient en plus.', 'affiche'],
        ['La maîtrise', 'Chaque personnage a trois défis. Ils donnent un titre, une couleur de contour et une pose. Tes adversaires du Classé voient ta couleur. Rien de tout ça ne rend plus fort.', 'etoile'],
        ['Les pavillons', 'Dès Marineford. Gagne une revanche avec quatre membres d\'un même équipage : son drapeau est à toi. Après Elbaf, il faut la troisième étoile.', 'drapeau'],
      ] },
      { nom: 'Après Elbaf', regles: [
        ['Le Log Pose fou', 'Un voyage de dix îles au hasard, avec dix personnes. À chaque étape, choisis une aiguille : plus elle s\'affole, plus c\'est dur, et mieux c\'est payé.', 'boussole'],
        ['Pendant le voyage', 'Chaque victoire donne un bonus. Les PV remontent très peu, et qui tombe K.O. ne revient plus du voyage.', 'coeur'],
        ['Ton sac', 'Il est à toi à la dixième île. Si tu rentres avant, ou si tu perds, tu en gardes les trois quarts.', 'sac'],
        ['Les paliers', 'Un voyage gagné ouvre le palier suivant, plus dur. Il n\'y a pas de dernier palier.', 'stats'],
        ['Le boss de la semaine', 'Un Souverain géant et dix manches pour lui faire le plus de dégâts possible. Essaie autant que tu veux : seul ton meilleur essai compte.', 'alerte'],
        ['Le voyage de la semaine', 'Les mêmes îles pour tous les joueurs, au niveau 40, et un classement. Il change chaque lundi.', 'trophee'],
      ] },
      { nom: 'Laugh Tale', regles: [
        ['La route de Laugh Tale', 'Quatre pierres rouges à lire : 50 étoiles de revanche, 5 paliers du Log Pose fou, 3 fois le fond d\'Impel Down, 3 paliers sur un boss de la semaine.', 'quetes'],
        ['La dernière île', 'Les trois combats les plus durs du jeu, à la suite, avec trois équipes différentes. Une défaite, et on recommence tout.', 'pvp'],
        ['Au bout', 'Un Souverain au choix, et le Haki des Rois autour de ton équipe.', 'divin'],
      ] },
    ] },
    { nom: 'PVP et autres modes', ico: 'pvp', bref: 'Affronte de vrais joueurs, ou joue pour le plaisir.', parties: [
      { nom: 'Le Classé', regles: [
        ['Jouer en Classé', 'Après Alabasta. Tout le monde est au niveau 40, avec ses évolutions, ses talents et son fruit, mais sans son navire.', 'pvp'],
        ['Personne en face ?', 'Au bout de 32 secondes, l\'ordinateur prend la place, à la force de ton rang.', 'aide'],
        ['Qui commence ?', 'On lance un berry. Celui dont la face sort joue en premier.', 'ecu'],
        ['Pendant le duel', '45 secondes par tour. À la manche 6, l\'eau monte. Partir, c\'est perdre. Chaque duel se joue sur une autre île.', 'alerte'],
        ['Les rangs', 'Sept, de Mousse à Roi des pirates. Chaque nouveau rang paie une fois.', 'trophee'],
        ['Ce que ça rapporte', 'Berrys, planches, pièces et expérience, même en perdant. Mais rien si tu pars avant la fin.', 'ecu'],
        ['Les saisons', '15 jours. Joue 5 duels : à la fin, un coffre s\'ouvre, selon ton rang. Puis tout le monde descend d\'un rang.', 'sac'],
        ['La règle de la semaine', 'Elle change chaque lundi. « Compléter l\'équipe » trouve une équipe qui la respecte.', 'contrat'],
        ['Ton affiche', 'Ta prime monte à chaque victoire et ne baisse jamais. Choisis ton visage, ton surnom et ta célébration.', 'affiche'],
        ['Les émotes', 'En duel, le petit visage en haut à droite, ou la touche E. Chaque rang en ouvre une de plus.', 'etoile'],
      ] },
      { nom: 'Jouer sans enjeu', regles: [
        ['Entraînement', 'Dans l\'onglet PVP : tes personnages contre une équipe de ta force, contre leur reflet, ou entre eux.', 'cible'],
        ['Duel libre', 'Choisis les deux équipes et le lieu, parmi tous les personnages.', 'epee'],
        ['La Traversée', 'Un voyage à part, sans fin. Deux routes à chaque étape, et des blessures qui restent.', 'boussole'],
      ] },
    ] },
    { nom: 'Réglages et touches', ico: 'reglages', bref: 'Pour jouer comme tu en as envie.', parties: [
      { nom: 'Régler le jeu', regles: [
        ['Difficulté', 'Brise : ennemis plus faibles. Houle : normal. Tempête : ennemis plus solides et bien plus forts.', 'alerte'],
        ['Couper l\'anneau', '« Coups au bon moment » : sans lui, rien à viser, mais ni coup parfait ni parade. Garde-le pour le Classé.', 'cible'],
        ['Couper les coups annoncés', '« Coups annoncés » : sans eux, plus de zones violettes.', 'foudre'],
        ['Un jeu plus léger', 'Coupe « Animations » ou « Graphismes HD » si l\'image saute.', 'menu'],
        ...(manette ? [['Manette', 'PS5, PS4 ou Xbox. Branche-la, puis choisis « Manette » dans les Réglages.', 'pvp']] : []),
      ] },
      { nom: 'Ta partie', regles: [
        ['Sauvegarde', 'Le jeu enregistre tout seul. « Mes parties », dans le menu, garde quatre parties côte à côte.', 'contrat'],
        ['La suivre partout', '« Relier » donne un code. Sur l\'autre appareil : « Entrer un code ». Si tu joues des deux côtés en même temps, le jeu te demande quelle partie garder.', 'contrat'],
        ['La mettre à l\'abri', '« Exporter » en fait un fichier. « Importer un fichier » la reprend, ici ou sur un autre appareil.', 'sac'],
        ...(notes ? [['Mode notes', 'Quelque chose te gêne ? Touche N, ou l\'onglet à gauche de l\'écran. Entoure l\'endroit et écris : la note part chez Claude, et sa réponse s\'affiche dans le jeu.', 'quetes']] : []),
      ] },
      { nom: 'Les commandes', regles: [], touches: touches(notes) },
    ] },
  ].map((t) => ({ ...t, regles: t.parties.flatMap((p) => p.regles) }));

  const simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u00a0\u202f]/g, ' ').toLowerCase();
  /** Ce qui parle de ces mots, page par page : [{ nom, regles, touches }]. Une page ou une partie dont le titre repond passe en entier. */
  function chercher(liste, mots) {
    const voulus = simple(mots).split(/\s+/).filter(Boolean); if (!voulus.length) return []; const dit = (...l) => { const t = simple(l.join(' ')); return voulus.every((m) => t.includes(m)); };
    const trouver = (t) => {
      const page = dit(t.nom), parties = t.parties.map((p) => { const tout = page || dit(p.nom); return { regles: p.regles.filter(([a, b]) => tout || dit(a, b)), touches: (p.touches || []).filter(([a, b]) => tout || dit(a, b)) }; });
      return { nom: t.nom, regles: parties.flatMap((p) => p.regles), touches: parties.flatMap((p) => p.touches) };
    };
    return liste.map(trouver).filter((t) => t.regles.length || t.touches.length);
  }

  return { themes, chercher };
})(typeof MEMENTO !== 'undefined' ? MEMENTO : require('./memento.js'));
if (typeof module !== 'undefined') module.exports = SAVOIR;
