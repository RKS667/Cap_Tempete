// L'Ile des Hommes-Poissons, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_MIROIRS.
var VIE_MIROIRS = {
  zone: 'ville',
  tableau: [29, 23],
  caches: [[25, 3, 1, 'Vu derrière la tour-conque, à gauche.'], [59, 3, -1, 'Vu derrière la tour-conque, à droite.'], [2, 8, 1, 'Vu derrière la fabrique de bonbons.'], [64, 18, -1, 'Vu tout à droite, à mi-pente.'], [9, 21, 1, 'Vu sous l\'école, à gauche.'], [16, 33, 1, 'Vu entre les coraux, en bas à gauche.'], [57, 35, -1, 'Vu entre les coraux, en bas à droite.'], [48, 48, -1, 'Vu près de la grande arche, tout en bas.']],
  primes: [
    ['Ouïe-Dire', 'v_murmure', 'Vend des secrets. Les invente. Les vend deux fois.', 'On dit que tu vas me laisser partir. C\'est un secret. Ça fait dix berrys.'],
    ['Gros Bouillon', 'v_homme_gaz', 'Vole l\'air des bulles. Les visiteurs bleuissent.', 'Un peu d\'air, ça se partage ! J\'en ai pris un peu. Beaucoup. Bon, tout.'],
    ['Perle Noire', 'v_hune', 'Vend des cailloux polis au prix des perles.', 'Elle est vraie ! Elle est vraiment ronde ! C\'est vraiment un caillou !'],
    ['L\'Hameçon', 'v_gabelou', 'Un humain. Pêche dans les bassins des écoles. On lui a dit non.', 'Ça mordait ! Comment ça, c\'était la maîtresse ?'],
    ['Encre Sèche', 'hache_poisson', 'Crache de l\'encre sur les vitrines. Revient vendre des éponges.', 'Ton étal est sale. J\'ai justement une éponge. Quel hasard, hein ?'],
    ['Dent de Lait', 'v_aileron', 'Se dit requin. Il est poisson-clown. Il mord quand même.', 'Je suis un REQUIN ! Arrête de rire ! Personne ne rit devant un requin !'],
    ['Le Passeur de Bulles', 'v_bulleur', 'Promet la surface, garde l\'argent, et perce la bulle.', 'La surface ? Tout droit, en haut. Le billet est valable aller simple. Très simple.'],
  ],
  bande: ['pirate_recrue:poisson', 'hache:poisson', 'arbalete:poisson'],
  services: [
    { nom: 'La palme gauche', hote: ['Varech, maître nageur', 'v_poisson_passant', 31, 24], dit: 'J\'apprends aux humains à nager. Le dernier a paniqué, et il a lancé sa palme. Par-dessus la fabrique de bonbons !', chose: ['botte', 15, 10, 'Ramasser la palme', 'Elle est couverte de sucre. Un petit crabe en a fait son balcon.'], texte: 'Retrouve la palme, près de la fabrique de bonbons.', merci: 'Parfait ! Il coule toujours, mais avec les deux palmes, il coule droit.' },
    { nom: 'La note manquante', hote: ['Anémone, qui accorde les conques', 'v_trait', 42, 13], dit: 'Mes conques ont chacune une note. Il me manque le « la ». Les petits s\'en servaient pour appeler les méduses, tout en bas.', chose: ['coquillage', 23, 47, 'Écouter le coquillage', 'Tu le portes à ton oreille. On entend un « laaaa », et loin derrière, une méduse vexée.'], texte: 'Retrouve la conque qui donne le « la », tout en bas, à gauche.', merci: 'Écoute ! C\'est exactement ça ! On va pouvoir jouer autre chose que « do ré mi fa sol... si ».' },
    { nom: 'Le bonnet de Keimi', hote: ['Praire, modiste', 'v_ysaure', 52, 10], dit: 'Une serveuse distraite a commandé un bonnet. Je l\'ai livré. Elle l\'a perdu. Je l\'ai retrouvé. Je l\'ai reperdu.', chose: ['chaussette', 62, 32, 'Ramasser le bonnet', 'Il est tout doux, avec une étoile. Quelqu\'un a dormi dedans. Quelqu\'un de très petit.'], texte: 'Retrouve le bonnet à l\'étoile, en bas à droite.', merci: 'Cette fois, je le couds sur sa tête. Doucement. Avec son accord. Enfin, je lui dirai après.' },
    { nom: 'Le papier du quartier', hote: ['Maître Barème, greffier de la surface', 'v_soufflet', 20, 22], dit: 'Une pétition de trois mille signatures, emportée par un courant ! Pour la paix, avec la surface. Il y en a pour une vie, à refaire.', chose: ['page_ohara', 55, 15, 'Attraper la feuille', 'Trois mille noms. Les derniers sont des empreintes de nageoires : ceux qui ne savent pas encore écrire.'], texte: 'Retrouve la pétition, à droite, près du bulleur.', merci: 'La reine aurait aimé voir celle-ci. Elle est lourde, hein ? C\'est le poids des gens qui y croient.' },
    { nom: 'Un souvenir du soleil', hote: ['Nacelle, qui n\'est jamais montée', 'v_poisson_petit', 9, 32], dit: 'Mon oncle est monté à la surface. Il m\'a rapporté du soleil dans un bocal ! Je l\'ai posé quelque part pour pas qu\'il fonde.', chose: ['bocal_poisson', 66, 21, 'Prendre le bocal', 'Il est vide. Mais en le tournant vers l\'arbre de lumière, tout le verre s\'allume.'], texte: 'Retrouve le bocal de soleil, tout à droite, plus haut.', merci: 'Il brille encore ! Tu vois ! Les grands disent qu\'il est vide. Ils regardent mal.' },
  ],
  passants: [
    { id: 'hatchan', toujours: true, nom: 'Hachi, et ses takoyaki', ou: [34, 20, 1], dit: 'J\'ai six bras, et j\'ai fait trop de boulettes. Tu m\'aides à digérer ? Trois contre six, ça fait... Bon, viens, on comptera après !', apres: 'Ouf ! Je reprends ma cuisson. Je t\'en garde une. Deux. Bon, prends la barquette.' },
    { id: 'jinbe', nom: 'Jinbe', ou: [44, 20, -1], dit: ['L\'eau est calme, aujourd\'hui. On la croirait endormie. Ne t\'y fie jamais.', 'Un peu d\'exercice ? Je ne te ferai pas de cadeau. Ce serait te manquer de respect.'], apres: 'Ton geste est juste. Ta garde baisse à gauche. Corrige ça, et la mer te laissera passer.' },
    { id: 'caribou', nom: 'Caribou, tout mouillé', ou: [68, 27, -1], dit: 'Kehihi... Une sirène ? Où ça ? Je ne cherchais rien ! Je regardais... le corail. Oui. Le corail. Ne dis rien à personne.', apres: 'Je m\'enfonce, je m\'enfonce... Oublie-moi. Kehi.' },
    { id: 'shirahoshi', nom: 'Shirahoshi, en cachette', ou: [5, 24, 1], duel: false, dit: 'Chut ! Je me promène ! Toute seule ! Enfin, avec vous. Je voulais voir la fabrique de bonbons. On ne me voit pas trop, dites ?', apres: 'Un jour, j\'irai voir la forêt. Je l\'ai promis. Et on tient ses promesses, n\'est-ce pas ?' },
    { id: 'v_camie', nom: 'Camie, en livraison', ou: [28, 26, 1], duel: false, dit: 'J\'apporte des coquillages au Café ! Ils étaient douze. J\'en ai perdu onze. Mais celui-là est très beau !', apres: 'Oh non ! Je l\'ai posé où ? Il était dans ma main ! Il est dans ma main. Ouf.' },
  ],
  place: {
    ou: [44, 13],
    decors: { marche: [['etal', 1, 0], ['coquillage', 6, 0], ['caisses', 7, 0]], musique: [['conque_chant', 1, 1], ['anemone', 7, 0]], lutte: [['corail', 0, 0], ['corail', 8, 0]], conte: [['coquillage', 2, 1], ['corail', 7, 0]], soupe: [['chaudron', 3, 0], ['table', 6, 1, 2, 1], ['jarre', 1, 0]] },
    marche: ['Nautile, colporteur des courants', 'v_mirliton', 'Je suis le courant, et mes prix aussi. Aujourd\'hui, il passe par ici. Profite.'],
    musique: [['Ondée, chanteuse de la surface', 'v_vesperale', 'Cette chanson parle d\'une reine d\'ici. Je la chante là-haut, à la surface. Les gens se taisent, et ils écoutent.'], ['Poitrail, tambour venu de Zou', 'v_zou_gorille', 'Je tape sur ma propre poitrine. Elle sonne bien. Ma mère s\'inquiète.'], ['Trèfle, petit chanteur de Zou', 'v_zou_petit', 'Je chante une octave en dessous. C\'est normal, j\'ai attrapé froid.']],
    lutte: ['Marteau-Tête, du dojo', 'pirate_recrue_poisson', 'Karaté des hommes-poissons, pour tous ! Première leçon : tu tombes. Il n\'y a pas de deuxième leçon.', 'Je suis tombé. C\'était la première leçon. Je la connaissais, pourtant.', ['hache:poisson']],
    conte: ['Papi Limule', 'v_poisson_vieux', [
      'Un homme-poisson a libéré des gens, et il les a tous marqués du même soleil. Pour qu\'on ne sache plus qui avait porté une chaîne.',
      'Il y a longtemps, ici, un humain a promis de revenir chercher un bateau. Un très, très grand bateau. On l\'entretient. On ne sait jamais.',
      'Une petite princesse pleurait, et les monstres de la mer pleuraient avec elle. Depuis, on lui raconte des blagues. C\'est plus sûr.'], ['Crevette, qui visite', 'v_milo', 'Moi, je connais une blague. C\'est un poisson qui entre dans un café. ... Ici, ça fait rire personne.']],
    soupe: ['Bigorneau, marmiton', 'v_carne', 'Bouillon d\'algues, sans poisson ! Évidemment, sans poisson ! On m\'a bien expliqué ! Un bol pour tout l\'équipage ?', 'Un bol par équipage. Et non, toujours pas de poisson.'],
  },
  bavards: ['guide', 'gamin'],
  rumeurs: ['Une fabrique de bonbons, et personne n\'a le droit d\'en goûter. C\'est pour une dame. Une très grande dame.', 'Le navire d\'un prince volant rôde autour de la bulle. Il dit qu\'il est amoureux. Il lance des haches. C\'est confus.', 'On a vu une baleine porter une île de corail sur le dos. Ou alors c\'est l\'île qui portait la baleine.', 'Un humain est tombé du ciel dans le Café des Sirènes. Il saignait du nez. Il souriait. On n\'a pas posé de questions.', 'Un grand monstre tout mou a dit « bonjour » à un garde. Le garde a répondu. Ils s\'écrivent, depuis.', 'L\'arbre de lumière a cligné, hier. Une demi-seconde. Tout le monde a compté ses enfants.', 'Le dojo cherche un nouveau tapis. L\'ancien a demandé à arrêter.'],
  secrets: {
    panda: [71, 44],
    fixes: [{ chose: ['page_ohara', 30, 47, 'Regarder le mur de corail'], titre: 'Une vieille inscription', dit: ['Des signes très anciens, effacés par l\'eau. Personne, ici, ne sait les lire.', 'Quelqu\'un a gravé à côté, bien plus tard, d\'une écriture de pirate : « Je suis passé par là. Et j\'ai bien ri. »'] }],
    volages: [
      { qui: ['Un visiteur très élégant', 'b_pingouin', 69, 9, -1], dit: 'Un pingouin, sous la mer, avec une chemise « CRIMINAL » dix fois trop grande. Il défile, tout seul, devant personne. Il salue.' },
      { chose: ['sac_sel', 2, 36, 'Regarder le sac'], titre: 'Un sac bien fermé', dit: 'L\'étiquette dit : « Chaussettes, pour Ryubo, Mambo et Fukabo ». Rien ne prouve qu\'ils aient des pieds.' },
      { chose: ['peluche', 52, 29, 'Ramasser le mouton'], titre: 'Un mouton en peluche', dit: 'Il ressemble à une petite proue de navire. Il a une minuscule écharpe. Tu le reposes, face au large.' },
    ],
  },
  affaire: {
    nom: 'Les jeunes du dojo',
    pas: [
      { gens: ['Tante Murène, inquiète', 'v_poisson_passante', 42, 26, -1], texte: 'Écoute Tante Murène, au milieu de la ville.', dit: ['Mon neveu Silure ne dort plus à la maison. Il dit qu\'il a « trouvé des frères ». Il s\'est dessiné un truc sur le bras.', 'Harpin s\'entraîne avec lui. Il ne parle pas beaucoup, mais il a des yeux. Demande-lui, près du dojo.'], apres: 'Silure met la table, maintenant. Il râle. C\'est bon signe, quand ça râle.' },
      { qui: 'duelliste', texte: 'Demande à Harpin, l\'élève du dojo, ce que devient Silure.', dit: ['Silure ? Il rate l\'entraînement. Un type lui parle, le soir. Il dit que les humains nous prendront tout, si on ne frappe pas avant.', 'Il a essayé avec moi aussi. J\'ai demandé à Maître Murex. Le maître s\'est tu très longtemps. Va le voir.'] },
      { qui: 'marchand_atelier', texte: 'Parle à Maître Murex, au dojo.', dit: ['J\'ai déjà entendu ces mots. Il y a longtemps, d\'un autre que lui. Il y croyait. Ça a fini en larmes, des deux côtés.', 'Il les réunit sous l\'arbre de lumière, à droite. Je suis trop vieux pour courir. Pas toi.'] },
      { chose: ['panneau', 64, 33, 'Lire le panneau', 'Un panneau tout neuf'], texte: 'Cherche le point de rendez-vous, tout à droite, en bas.', dit: ['« Ici, pas d\'humains. Ici, pas de faibles. Ici, on signe avec ses dents. » Sept marques de dents. L\'une est toute petite.', 'Une voix dans ton dos : « C\'est pas moi ! C\'est lui qui nous l\'a demandé ! Il est près de la grande arche ! » C\'est Silure.'] },
    ],
    chef: { nom: 'Le Grand Frère', id: 'arbalete_poisson', ou: [29, 43], sens: 1, troupe: ['hache:poisson', 'pirate_recrue:poisson', 'arbalete:poisson'], noms: ['Le Grand Frère', 'Son premier frère', 'Son deuxième frère'], texte: 'Affronte le Grand Frère, sur la grande allée, en bas.', dit: ['Tu viens me prendre mes petits frères ? Ils sont à MOI ! Je leur ai donné une colère ! C\'est le plus beau des cadeaux !', 'Ils sont où ? ... Comment ça, « rentrés dîner » ?'] },
    fin: { texte: 'La bande est dissoute. Va rassurer Tante Murène.', dit: ['Il est rentré ! Il a mangé trois bols, et il a pleuré dans le quatrième. Il dit qu\'un type de la surface s\'est battu pour lui.', 'Je croyais que ça n\'existait pas. Tiens. C\'est peu. Mais c\'est de chez nous à chez vous.'] },
    bilan: 'Sept marques de dents, sept enfants rentrés dîner.',
    retour: { ou: [22, 13], dit: 'Le Grand Frère est de retour ! Il me reste un petit frère. C\'est un oursin. Il est très motivé.' },
  },
  souvenir: {
    qui: ['Un ministre de Ryugu', 'v_garde_ryugu', 41, 10], affiches: [[20, 20], [51, 20], [45, 42]],
    dit: ['Le palais a lu ton dossier. Il y avait des bulles dans la marge : le roi riait. Il ne rit pas souvent d\'un rapport.', 'La reine disait qu\'il suffisait de quelques bonnes personnes, d\'un côté et de l\'autre. On te compte dedans. Voici sa bourse à signatures.'],
    apres: 'Les petits ont un nouveau jeu. L\'un fait le requin, l\'autre fait toi. Ils finissent toujours amis.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_MIROIRS;
