// Dressrosa, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_MARCHE.
var VIE_MARCHE = {
  zone: 'ville',
  apres: true, // tout cela suppose l'ile liberee : la ville ne revit qu'ensuite
  tableau: [28, 43],
  caches: [[2, 11, 1, 'Vu tout en haut à gauche, sous l\'aqueduc.'], [64, 11, -1, 'Vu tout en haut à droite, sous l\'aqueduc.'], [24, 17, 1, 'Vu près du Colisée, à gauche.'], [57, 26, -1, 'Vu à mi-pente, côté droit.'], [1, 29, 1, 'Vu tout à gauche, contre le mur.'], [26, 34, 1, 'Vu derrière la paella, en bas.'], [63, 39, -1, 'Vu dans les pots de fleurs, en bas à droite.'], [9, 46, 1, 'Vu tout en bas, à gauche.']],
  primes: [
    ['Rosa la Piquante', 'v_pervenche', 'Vend des roses. Les épines sont en option, et elles endorment.', 'Une rose ? Respire bien fort. Plus fort. Encore ? Tu ne dors pas ? Flûte.'],
    ['Le Faux Gladiateur', 'v_dress_ours', 'Vend des places pour son combat. N\'est jamais venu.', 'Je me suis blessé. Hier aussi. Demain aussi, je le sens.'],
    ['Paso Doble', 'v_vernis', 'Danse si bien qu\'on lui donne tout. Ensuite, il part avec.', 'Un, deux, trois... ta bourse, c\'est au quatre. Tu n\'écoutes pas la musique.'],
    ['Tio Ficelles', 'v_bemol', 'Tire les ficelles des marionnettes, et des rideaux, et des poches.', 'Regarde la jolie marionnette ! Regarde bien ! Non, pas ma main. La MARIONNETTE.'],
    ['Dona Castagnette', 'v_estoc', 'Compte les votes au concours de danse. Gagne tous les ans.', 'Douze mille voix pour moi ! La ville a neuf mille habitants ? Ils m\'aiment beaucoup.'],
    ['Nez de Bois', 'v_sigisbert', 'Se fait passer pour un jouet revenu. Demande le gîte et le dîner.', 'Je suis ton oncle ! Si ! Tu m\'avais oublié ! C\'est normal, tout le monde oublie les oncles !'],
    ['El Toro', 'v_detenu_gros', 'Charge tout ce qui est rouge. Les rideaux, les tomates, le facteur.', 'C\'est rouge, ce que tu portes ? Un peu rouge ? Ça me suffit.'],
  ],
  bande: ['hache', 'pirate_tireur', 'arbalete'],
  services: [
    { nom: 'Quatre assiettes, cinq chaises', hote: ['Abuelo, qui met la table', 'v_dress_papa', 47, 32], dit: 'Il me manque une chaise. Quelqu\'un est revenu à la maison, tu comprends ? Un voisin en a laissé une près de l\'aqueduc.', chose: ['tabouret', 56, 14, 'Prendre la chaise', 'Sous l\'assise, un prénom d\'enfant gravé au couteau. Et un trait, pour mesurer sa taille.'], texte: 'Rapporte la chaise, laissée en haut à droite, sous l\'aqueduc.', merci: 'C\'est la sienne ! Elle a juste un peu grandi. Lui aussi. Assieds-toi cinq minutes, il y a toujours une assiette de plus.' },
    { nom: 'L\'éventail de la finale', hote: ['Volanta, danseuse en retard', 'v_dress_danseuse', 27, 41], dit: 'La finale est ce soir, et mon éventail s\'est envolé pendant un tour. Il file vers le Colisée ! Il a toujours été prétentieux.', chose: ['eventail', 49, 17, 'Ramasser l\'éventail', 'Il est peint à la main. Une fée minuscule y vole un bouton de culotte.'], texte: 'Rattrape l\'éventail de Volanta, près du Colisée, à droite.', merci: 'Mon trésor ! Ce soir, je danse pour toi. Enfin, pour le jury. Mais un petit tour sera pour toi.' },
    { nom: 'Le lacet du champion', hote: ['Sparring, soigneur du Colisée', 'v_dress_gatz', 27, 16], dit: 'Mon champion refuse d\'entrer. Il lui manque un lacet, et il dit que c\'est un signe. Il l\'a perdu au marché aux fleurs.', chose: ['botte', 52, 43, 'Ramasser la botte', 'Une botte entière, avec son lacet. Dedans, un petit papier : « Courage, papa. »'], texte: 'Retrouve le lacet du champion, en bas, près des fleurs.', merci: 'Il pleure. Il dit que c\'est la poussière. Il n\'a jamais été aussi prêt. Plains celui d\'en face.' },
    { nom: 'Graines de tournesol', hote: ['Girasol, qui replante', 'v_dress_meme', 69, 27], dit: 'Un champ a brûlé, de l\'autre côté. Je veux le replanter. Le sac de graines est resté en bas, près des terrasses.', chose: ['sacs', 60, 47, 'Prendre le sac de graines', 'Il est moins lourd que prévu. Une trace de pas, pas plus grande qu\'un ongle, mène à un trou.'], texte: 'Rapporte le sac de graines, tout en bas, à droite.', merci: 'Il en manque une poignée ? Ce sont les fées. Elles plantent mieux que nous. J\'irai voir où ça pousse.' },
    { nom: 'Un ours à recoudre', hote: ['Pépita, qui a retrouvé son ours', 'v_dress_lina', 11, 30], dit: 'Mon ours en peluche a perdu un œil. C\'est pas un VRAI, hein. Un vrai, j\'en avais un aussi. C\'était mon tonton.', chose: ['bouton_chat', 19, 20, 'Ramasser le bouton', 'Un bouton noir, tout brillant. On dirait vraiment qu\'il te regarde.'], texte: 'Retrouve l\'œil de l\'ours, plus haut, vers le Colisée.', merci: 'Il me VOIT ! Merci ! Tonton dit que moi aussi, je l\'avais bien recousu. Je m\'en souviens plus. Mais lui, oui.' },
  ],
  passants: [
    { id: 'bartolomeo', nom: 'Bartolomeo, en pèlerinage', ou: [34, 23, 1], dit: ['C\'EST ICI ! C\'est ICI qu\'ils ont marché ! J\'ai embrassé chaque pavé ! Certains deux fois !', 'Tu veux te battre ? Ici ? Sur un pavé SAINT ? ... Quel honneur !'], apres: 'J\'ai encadré mon bleu. C\'est un souvenir.' },
    { id: 'rebecca', nom: 'Rebecca', ou: [44, 17, -1], dit: 'Je ne porte plus l\'armure. Mais mes mains n\'ont rien oublié. On s\'entraîne ? Pour le plaisir. J\'apprends ce mot.', apres: 'Merci. Mon père nous regardait, de là-bas. Il croit que je ne l\'ai pas vu.' },
    { id: 'cavendish', nom: 'Cavendish', ou: [39, 35, 1], dit: 'On me regarde moins, depuis quelque temps. C\'est insupportable. Bats-toi avec moi, et fais-le bien en vue.', apres: 'As-tu vu comme ils regardaient ? C\'était moi qu\'ils regardaient. C\'était moi. N\'est-ce pas ?' },
    { id: 'fujitora', nom: 'Un vieil homme aveugle', ou: [58, 32, -1], duel: false, dit: 'Dites-moi, quelle est la couleur des fleurs, sur cette place ? ... Merci. Il y a des choses qu\'on préfère entendre raconter.', apres: 'La roulette tourne encore. J\'ai misé sur les braves gens. C\'est une cote très basse.' },
    { id: 'chinjao', toujours: true, nom: 'Chinjao, qui cherche un mur', ou: [4, 24, 1], dit: 'Ma tête fend la glace ! Ma tête fend les continents ! Ma tête s\'ennuie. La tienne est-elle solide ?', apres: 'Hi ho ho ! Solide ! Très solide ! J\'ai une bosse, et elle est magnifique !' },
  ],
  place: {
    ou: [19, 26],
    decors: { marche: [['pot_dress', 0, 0], ['etal', 1, 0], ['carriole_fleurs', 6, 0, 2, 1]], musique: [['tambour', 1, 1], ['pot_dress', 8, 0]], lutte: [['pot_dress', 0, 0], ['pot_dress', 8, 0], ['tonneau', 7, 0]], conte: [['banc', 1, 1, 2, 1], ['pot_dress', 7, 0]], soupe: [['chaudron', 3, 0], ['table', 6, 1, 2, 1], ['oranger', 1, 0]] },
    marche: ['Cigale, camelot de passage', 'v_timbale', 'De la dentelle, des clous, des secrets ! Demain, je chante ailleurs. Aujourd\'hui, tu achètes.'],
    musique: [['Guitarra, aux six cordes', 'v_dress_joueur', 'Quand on a tout oublié, il restait cette chanson. Personne ne savait pourquoi on pleurait.'], ['Taconeo, aux talons', 'v_meridienne', 'Le sol, c\'est mon tambour. Les voisins du dessous ne dansent pas. Dommage.'], ['Un gladiateur à la retraite', 'v_casimir', 'Je tape dans mes mains. Après trente ans à taper sur des gens, ça repose.']],
    lutte: ['Muleta, qui n\'a peur de rien', 'v_dress_gladiatrice', 'Le Colisée est plein, alors on fait ça ici. Mêmes règles : on salue, on se bat, on dîne.', 'Bien joué. C\'est toi qui choisis le dîner. Pas de taureau, c\'est un ami.', ['hache']],
    conte: ['Recuerda, qui se souvient', 'v_gnomon', [
      'Chaque soir, un soldat de plomb montait la garde devant une fenêtre. La petite ne savait pas son nom. Lui savait le sien.',
      'On a vécu dix ans à côté de jouets qui pleuraient. On ne demandait pas pourquoi. Maintenant, chaque matin, on dit les noms. Tous les noms.',
      'Le meilleur gladiateur du monde a gagné trois mille fois. Il rêvait d\'une seule chose : perdre une fois, et rentrer chez lui.'], ['Chiquito, qui écoute', 'v_pepin', 'Moi, mon papa était un robot. Maintenant, c\'est un papa. Il grince encore un peu.']],
    soupe: ['Gazpacho, à la louche', 'v_graillon', 'Soupe froide, cœur chaud ! Tomate, ail, et un peu de soleil. Un bol pour tout l\'équipage ?', 'Un bol par équipage ! Le taureau a déjà pris la part des autres.'],
  },
  bavards: ['guide', 'huitres'],
  rumeurs: ['Une fée a volé la ceinture du chef de la garde. Il l\'a poursuivie en tenant son pantalon. Elle riait.', 'La statue du Colisée tournerait la tête quand une petite fille passe. C\'est du bronze. Mais j\'ai vu.', 'Un homme aux cheveux verts vend des photos de pavés. Il les vend cher. Il les embrasse avant.', 'Une danseuse aurait planté son cavalier en pleine valse. Avec une épingle à cheveux. Par amour, dit-elle.', 'Les concombres de mer ont un goût de victoire. C\'est le vendeur qui le dit. Il n\'a jamais gagné.', 'Un gâteau de trois mètres a disparu. On a retrouvé une moustache en crème. Sur un mur.', 'On joue à la roulette avec une pièce trouée. Elle tombe toujours du même côté. Personne ne sait lequel.'],
  secrets: {
    panda: [71, 46],
    fixes: [{ chose: ['soulier', 31, 47, 'Regarder le soulier'], titre: 'Un tout petit soulier', dit: ['Il tient sur le bout de ton doigt. La semelle est usée : on a beaucoup couru, avec.', 'Le temps de cligner des yeux, il n\'est plus là. À sa place, une graine.'] }],
    volages: [
      { qui: ['Une poupée à une jambe', 'v_dress_soldat', 69, 19, -1], dit: 'Un enfant a posé là un petit soldat de bois. Il tient droit, sur sa seule jambe, tourné vers la maison d\'en face. Il monte la garde.' },
      { chose: ['affiche_prime', 41, 24, 'Lire le papier plié'], titre: 'Un papier plié en quatre', dit: '« J\'étais là. J\'ai vu la couronne tomber. Je n\'ai rien dit pendant dix ans. Maintenant, je le dis à tout le monde. » C\'est signé de toute une rue.' },
      { chose: ['touffe', 15, 46, 'Écarter les herbes'], titre: 'Quelqu\'un dort ici', dit: 'Un nez pointu, une queue en panache, et un tout petit sac rempli de boutons. Ça ronfle. Tu reposes l\'herbe sans bruit.' },
    ],
  },
  affaire: {
    nom: 'L\'homme au faux nom',
    pas: [
      { gens: ['Ceniza, qui n\'oublie plus', 'v_ricochet', 54, 33, -1], texte: 'Écoute Ceniza, à droite de la grande rue.', dit: ['Le nouveau marchand de jouets. Il a ri. J\'ai reconnu ce rire. Il nous comptait, aux docks, quand on était en bois.', 'Il dit s\'appeler Felipe. Moi, je dis qu\'il ment. Quitus, le parieur, joue avec lui devant le Colisée. Demande-lui.'], apres: 'J\'ai recommencé à rire, moi aussi. Ça ne sonne pas pareil que le sien.' },
      { qui: 'parieur', texte: 'Demande à Quitus, le parieur, qui est ce Felipe.', dit: ['Felipe ? Il joue gros, et il paie en vieilles pièces. Des pièces de la Famille. Plus personne n\'en a.', 'Il se fait coiffer tous les jours chez Frisette. Un marchand de jouets, tous les jours ? Avec trois poils ?'] },
      { qui: 'foyer_coiffeur', texte: 'Interroge Frisette, le coiffeur, sur son étrange client.', dit: ['C\'est une perruque ! Je n\'ai rien dit, secret professionnel. Dessous, il a un numéro tatoué. Un numéro de la Famille.', 'Il garde son vieux costume dans un tonneau, près de la grande entrée. Il passe le regarder, le soir. C\'est triste, au fond.'] },
      { chose: ['tonneau', 49, 47, 'Ouvrir le tonneau', 'Un tonneau près de l\'entrée'], texte: 'Cherche le costume caché, dans un tonneau, tout en bas de la ville.', dit: ['Un costume noir, un cigare, des lunettes. Et un carnet : des noms, des numéros, des prix. Ton doigt s\'arrête sur « Ceniza ».', 'À la dernière page : « Recruter. Attendre. Il reviendra. » C\'est souligné trois fois.'] },
    ],
    chef: { nom: '« Felipe »', id: 'v_cabillot', ou: [35, 36], sens: 1, troupe: ['hache', 'pirate_tireur', 'arbalete'], noms: ['« Felipe »', 'Un ancien docker', 'Un ancien portier'], texte: 'Confonds « Felipe », au milieu de la grande rue.', dit: ['Des jouets ! De jolis jouets ! ... Ah. Tu as trouvé le tonneau.', 'Tu ne sais pas ce que c\'était ! On était une FAMILLE ! On avait des costumes ! Messieurs, rangez les poupées.'] },
    fin: { texte: '« Felipe » est démasqué. Va le dire à Ceniza.', dit: ['C\'est fini ? Il ne reste plus personne avec ce rire-là ? ... Donne-moi le carnet. Je veux le brûler moi-même.', 'Non. Je vais le garder. Il y a tous les noms. On les lira à voix haute, place du Colisée. Tiens, c\'est de la part de chacun d\'eux.'] },
    bilan: 'Un carnet plein de noms. Aucun ne sera oublié.',
    retour: { ou: [67, 33], dit: 'Je m\'appelle Ricardo. Je vends des marrons. Je n\'ai JAMAIS eu de costume. ... Il est beau, le tien. Tu l\'as eu où ?' },
  },
  souvenir: {
    qui: ['Une dame de la maison Riku', 'v_vendange', 27, 15], affiches: [[18, 20], [52, 20], [28, 45]],
    dit: ['Le roi Riku ne donne plus de médailles. Il dit qu\'on en a trop vu sur les mauvaises poitrines. Il m\'envoie dire merci, avec des mots.', 'J\'ai insisté pour les berrys. Les mots, ça ne répare pas une voile.'],
    apres: 'On a planté un tournesol à ton nom. Il penche un peu, mais il regarde la mer.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_MARCHE;
