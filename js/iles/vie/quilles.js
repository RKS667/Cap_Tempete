// La Capitale des Fleurs, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_QUILLES.
var VIE_QUILLES = {
  zone: 'ville',
  apres: true, // tout cela suppose l'ile liberee : la ville ne revit qu'ensuite
  tableau: [33, 24],
  caches: [[2, 4, 1, 'Vu tout en haut à gauche, derrière les pins.'], [64, 9, -1, 'Vu en haut à droite, près de la cascade.'], [6, 15, 1, 'Vu à gauche, près du vieux samouraï.'], [67, 15, -1, 'Vu à droite, derrière le théâtre.'], [18, 31, 1, 'Vu au milieu, côté gauche, près des marmites.'], [59, 36, -1, 'Vu en bas à droite, près de la meule.'], [8, 44, 1, 'Vu tout en bas, à gauche.'], [51, 46, -1, 'Vu tout en bas, près des terrasses.']],
  primes: [
    ['Manches Longues', 'v_wano_villageois', 'Triche aux dés. Il a huit dés dans chaque manche.', 'Pair ou impair ? Ne réponds pas, je sais déjà. Ce sont mes dés.'],
    ['Le Rônin au Bambou', 'v_wano_prisonnier', 'A mis son sabre en gage. Menace les gens avec un bambou.', 'Ce bambou a tranché cent hommes ! Bon. Il en a fâché trois.'],
    ['Dame Kitsune', 'v_wano_villageoise', 'Se dit renarde. Fait payer les offrandes deux fois.', 'Kon ! La renarde a faim ! Elle veut du tofu frit, et ta bourse ! Kon !'],
    ['Corne Cassée', 'v_oni_cadeau', 'Un ancien des Cent Bêtes. Fait payer la route. La route est à tout le monde.', 'Halte ! C\'est cent berrys pour marcher, deux cents pour respirer ! Ça marchait très bien, avant !'],
    ['Trois Gouttes', 'v_vannier', 'Coupe le saké à l\'eau. Coupe l\'eau aussi. On ne sait pas avec quoi.', 'C\'est du saké LÉGER ! C\'est pour la santé ! La mienne, surtout !'],
    ['L\'Ombre du Toit', 'v_agent', 'Ninja. Vole le linge. Très bien, mais seulement le linge.', 'Tu ne m\'as pas vu. Je suis une ombre. Une ombre en chaussettes propres.'],
    ['Kabuki le Menteur', 'v_armand', 'Joue le mendiant le matin, le seigneur le soir. Encaisse deux fois.', 'Ô cruel destin ! ... Ça ne prend pas ? Attends, j\'ai aussi « Ô douce lune ».'],
  ],
  bande: ['hache', 'pirate_recrue:cent_betes', 'arbalete'],
  services: [
    { nom: 'Le dernier dango', hote: ['O-Mochi, à la petite échoppe', 'v_tisane', 47, 22], dit: 'Une petite m\'a commandé du dango pour son grand-père. Un chien géant a pris la boîte ! Il est parti vers les cerisiers de gauche.', chose: ['sac_riz', 25, 16, 'Reprendre la boîte', 'Elle est intacte. Le chien a posé la tête dessus pour la garder au chaud. Il bave, mais avec respect.'], texte: 'Reprends la boîte de dango, en haut à gauche, sous les cerisiers.', merci: 'Il ne les a pas mangés ? Quel bon chien ! J\'en fais dix de plus. Huit pour lui, deux pour toi.' },
    { nom: 'Une corde qui pleure', hote: ['Koto, qui ne joue plus', 'v_cire', 62, 24], dit: 'Mon shamisen a perdu une corde. Le soir des lanternes, je joue pour ceux qui ne sont plus là. Sans elle, ils n\'entendront que la moitié.', chose: ['bobine', 13, 11, 'Ramasser la corde', 'De la soie, enroulée avec soin. Elle vibre toute seule quand le vent passe.'], texte: 'Retrouve la corde de soie, en haut à gauche, près de la pagode.', merci: 'Écoute. ... Voilà. Maintenant, ils entendent tout. Merci pour eux.' },
    { nom: 'Le haori du seigneur', hote: ['Hari, couturier', 'v_matinal', 14, 24], dit: 'Je raccommodais un vieux manteau rouge. On l\'a pris sur mon fil ! Un grand homme le portait, il y a vingt ans. Il dansait avec, nu dessous.', chose: ['voile_tombee', 66, 31, 'Ramasser le manteau', 'Il sent l\'oden. Après vingt ans et trois lessives, il sent ENCORE l\'oden.'], texte: 'Retrouve le manteau rouge, à droite, près du marchand de carpes.', merci: 'On le croyait fou, et il portait la ville entière sur son dos. Je vais coudre les manches plus solides. Au cas où.' },
    { nom: 'Le grillon de sir Kota', hote: ['Kota, éleveur de grillons', 'v_oignon', 52, 36], dit: 'Mon grillon champion s\'est enfui ! Il s\'appelle Tonnerre. Il fait un bruit terrible. Enfin, pour un grillon.', chose: ['petite_bete', 28, 42, 'Tendre la main', 'Cri. Cri. Il saute dans ta paume, et il gonfle la poitrine. Il a l\'air de sortir d\'une grande bataille.'], texte: 'Retrouve Tonnerre, le grillon, en bas, près du puits.', merci: 'Tonnerre ! Tu as GROSSI ! Il a dû battre quelqu\'un. Il fait cette tête-là quand il a gagné.' },
    { nom: 'Soixante bols', hote: ['O-Sen, à la marmite commune', 'v_couvee', 20, 36], dit: 'Je nourris soixante personnes, ce soir, et il me manque la louche. La grande. Sans elle, c\'est soixante personnes avec une cuillère à thé.', chose: ['grande_louche', 53, 14, 'Prendre la louche', 'Quelqu\'un s\'en servait pour arroser un cerisier. Le cerisier a l\'air ravi.'], texte: 'Rapporte la grande louche, en haut à droite, près des estampes.', merci: 'Soixante bols, et pas un de moins ! Avant, on rentrait le ventre vide, et on souriait quand même. Ce soir, on sourira pour de vrai.' },
  ],
  passants: [
    { id: 'v_wano_hyogoro', nom: 'Hyogoro, tout petit, tout vieux', ou: [43, 31, -1], duel: ['hache', 'hache'], dit: 'J\'étais grand, autrefois. Mes hommes vont se battre, moi, je tiens leur thé. Regarde bien leurs pieds. Tout est dans les pieds.', apres: 'Tu frappes sans toucher. Presque. Le « presque », c\'est dix ans de travail. Ou un bon ennemi.' },
    { id: 'kinemon', nom: 'Kin\'emon', ou: [33, 15, 1], dit: 'Halte-là ! Ta tenue est une offense ! Je peux t\'en fournir une autre, avec une simple feuille. Ou nous croisons le fer. Choisis !', apres: 'Une belle passe d\'armes ! Mes jambes n\'étaient pas d\'accord avec le reste, mais c\'est une vieille histoire.' },
    { id: 'page_one', nom: 'Page One, en repos', ou: [66, 21, -1], dit: 'Ma sœur m\'a dit : « Ne te bagarre pas. » Donc elle va me gronder. Donc autant que ça vaille le coup.', apres: 'Ne lui dis RIEN. Elle va me porter sur son dos jusqu\'au port. Devant tout le monde.' },
    { id: 'yamato', nom: 'Yamato', ou: [12, 29, 1], dit: 'J\'ai lu cent fois le même carnet, et il y est écrit : « La mer, c\'est les gens qu\'on y croise. » Je te croise ! En garde !', apres: 'Je noterai ça ce soir ! « Aujourd\'hui, j\'ai pris une raclée magnifique. » Ou donné. Je réfléchirai.' },
    { id: 'v_wano_tama', nom: 'Tama, et ses kibi dango', ou: [29, 36, 1], duel: false, dit: 'Tu as faim ? Moi, non ! (Son ventre fait un bruit de tambour.) C\'était pas moi. C\'était un tigre. Là-bas.', apres: 'Un jour, je prendrai la mer, comme une vraie kunoichi ! J\'ai déjà la joue qui tire.' },
  ],
  place: {
    ou: [39, 20],
    decors: { marche: [['sac_riz', 0, 0], ['etal', 1, 0], ['sac_riz', 6, 0], ['caisses', 7, 0]], musique: [['tambour', 1, 1], ['lanterne_rue', 5, 0]], lutte: [['lanterne_rue', 0, 0], ['lanterne_rue', 8, 0], ['sac_riz', 7, 0]], conte: [['banc', 1, 1, 2, 1], ['lanterne_rue', 7, 0]], soupe: [['chaudron', 3, 0], ['table', 6, 1, 2, 1], ['lanterne_rue', 1, 0]] },
    marche: ['Nagare, colporteur', 'v_mirliton', 'Le pays était fermé. Il s\'ouvre à peine. Regarde bien : ces choses-là n\'étaient jamais entrées ici.'],
    musique: [['Hibiki, au shamisen', 'v_ardoise', 'Cette chanson était interdite. Elle parlait d\'un homme qui dansait. On la jouait sans les mots.'], ['Don, au tambour', 'v_taillade', 'Vingt coups, un par année. Le vingt et unième, je le tape plus fort.'], ['Mai, qui danse', 'v_estoc', 'On lâche l\'éventail au bon moment, et le vent fait le reste. C\'est pareil dans la vie.']],
    lutte: ['Yama, lutteur de sumo', 'v_detenu_gros', 'Un seul pas hors du cercle, et c\'est perdu ! Ici, on perd très poliment. On s\'incline, puis on vole.', 'Je m\'incline. Doucement. J\'ai le dos qui craque.', ['hache']],
    conte: ['Biwa, qui chante le passé', 'v_taillade', [
      'Un seigneur a tenu une heure, debout dans l\'huile bouillante, neuf hommes sur les épaules. Il souriait. Ici, on ne dit jamais que l\'eau du bain est trop chaude.',
      'Un renard volait les sabres sur un pont. Ce n\'était pas un voleur. Il gardait la tombe de son ami. On lui a laissé le pont.',
      'Il y a très longtemps, un homme a fermé les portes du pays, et il a laissé un mot : « Ouvrez quand quelqu\'un viendra. » On a mal écrit le nom du quelqu\'un.'], ['Suzu, qui écoute', 'v_noctule', 'À la fin, je ris. C\'est pas drôle, mais je ris. Maman dit que je ne peux pas faire autrement.']],
    soupe: ['Oden-ya, à la grande marmite', 'v_cumin', 'De l\'oden ! Ça bout, et c\'est normal ! Un oden qui ne bout pas n\'est pas un oden ! Un bol pour tout l\'équipage ?', 'Un bol par équipage ! Il faut laisser bouillir le reste. Il n\'attend que ça.'],
  },
  bavards: ['batelier', 'artiste_rue'],
  rumeurs: ['La lune était si grosse, hier, qu\'un loup a salué un renard. Ils sont rentrés ensemble, bras dessus, bras dessous.', 'Un dragon rose a peur de sauter. Il dort, il rêve qu\'il saute, et il se cogne.', 'On a retrouvé un sabre qui riait. Le polisseur l\'a rendu. Il dit qu\'on ne polit pas une plaisanterie.', 'Un cuisinier blond a servi cent bols de soba en chantant. Cent une dames ont fait la queue. Personne ne sait d\'où venait la dernière.', 'Le grand crâne, de l\'autre côté de l\'eau, aurait une lumière dans l\'œil. Quelqu\'un a oublié d\'éteindre.', 'Les lanternes volantes reviennent parfois. Avec une réponse.', 'Une courtisane a giflé un tyran en public. On n\'a jamais applaudi aussi doucement.'],
  secrets: {
    panda: [70, 30],
    fixes: [{ chose: ['carnet_oni', 3, 47, 'Ouvrir le carnet'], titre: 'Une copie de carnet', dit: ['Un enfant a recopié, à la main, le journal d\'un grand voyageur. Il y a des fautes, et des dessins de lui, en tout petit, sur chaque bateau.', 'À la dernière page : « Et après, je suis rentré manger. »'] }],
    volages: [
      { chose: ['lame_plantee', 57, 11, 'Regarder le sabre'], titre: 'Un sabre planté là', dit: 'Un vieux sabre, planté devant un cerisier. Un bol de saké, encore plein. Quelqu\'un est venu trinquer ce matin, avec un bandeau vert.' },
      { qui: ['Un gros chien, assis très droit', 'v_wano_komachiyo', 69, 42, -1], dit: 'Il fait semblant d\'être une statue. Il y met tout son cœur. Un papillon se pose sur sa truffe. Il tient. Il tient... Il éternue.' },
      { chose: ['grue_papier', 41, 49, 'Déplier la grue'], titre: 'Une grue en papier', dit: 'Dedans, trois mots : « Je suis vivante. » L\'encre est vieille de vingt ans. Tu la replies, exactement comme avant.' },
    ],
  },
  affaire: {
    nom: 'L\'entrepôt qui ne dort pas',
    pas: [
      { gens: ['O-Yuki, qui a le sommeil léger', 'v_mahaut', 55, 22, -1], texte: 'Écoute O-Yuki, sur la rive droite.', dit: ['Clang. Clang. Toute la nuit. On dit que les fabriques d\'armes sont fermées. Mes oreilles disent le contraire.', 'Kawa passe en barque à toute heure. S\'il y a des caisses sur l\'eau, il les a vues. Demande-lui, au quai.'], apres: 'J\'ai dormi. Huit heures ! Mon mari a cru que j\'étais morte.' },
      { qui: 'batelier', texte: 'Demande à Kawa, le batelier, ce qui passe la nuit.', dit: ['J\'en ai vu, des caisses. Lourdes. On m\'a donné une pièce pour regarder la lune. Alors j\'ai regardé la lune. Elle était belle, et j\'avais honte.', 'Ça sentait la limaille. Tetsuo, le polisseur, saurait dire d\'où vient ce fer.'] },
      { qui: 'marchand_atelier', texte: 'Montre la limaille à Tetsuo, le polisseur.', dit: ['Ce fer-là... C\'est celui des chaînes. Ils ont fondu les chaînes de la mine, et ils en font des lances. Il y a des gens qui n\'ont rien compris.', 'Jinemon fait sa ronde, toutes les nuits. Le vieux samouraï. Il fait semblant de ne pas dormir. Il a dû entendre.'] },
      { qui: 'foyer_samourai', texte: 'Interroge Jinemon, le vieux samouraï, chez lui.', dit: ['Tu crois que je dors ? Je veille. Les yeux fermés. Trois hommes, derrière le théâtre, un entrepôt sans enseigne.', 'Je voulais y aller seul. Mes genoux ont voté contre. Va, et emporte mon salut.'] },
    ],
    chef: { nom: 'Kanamono, forgeron de nuit', id: 'hache_cent_betes', ou: [60, 18], sens: -1, troupe: ['hache', 'pirate_recrue:cent_betes', 'pirate_tireur:cent_betes'], noms: ['Kanamono', 'Son marteau', 'Son enclume'], texte: 'Ferme l\'entrepôt, à droite, près du théâtre.', dit: ['On me paie à la lance. Ne me demande pas contre qui. Moi, je fais les pointes, pas les guerres.', 'Tu viens casser ma forge ? Elle a tenu vingt ans sous Kaido. Elle tiendra bien cinq minutes sous toi.'] },
    fin: { texte: 'La forge est éteinte. Va le dire à O-Yuki.', dit: ['Écoute... Rien. Tu entends ? RIEN ! C\'est le plus beau bruit du monde.', 'Les voisins ont cousu leurs économies dans un oreiller. Le tien. Ne dors pas dessus, c\'est plein de pièces.'] },
    bilan: 'Des chaînes, puis des lances. Maintenant, des casseroles.',
    retour: { ou: [25, 21], dit: 'Je fais des casseroles ! Regarde ! ... Oui, elles sont pointues. Oui, il y a un manche de deux mètres. C\'est pour les soupes LOINTAINES.' },
  },
  souvenir: {
    qui: ['Un messager du château', 'v_wano_samourai', 42, 21], affiches: [[22, 19], [50, 20], [39, 44]],
    dit: ['Le shogun est encore petit, mais il a une grande mémoire. Il a fait écrire tout ce que tu as fait ici. Il a tenu à dessiner lui-même. Il y a beaucoup de dragons.', 'Le château t\'offre ceci. Et la ville, elle, t\'offre le silence, quand tu dors. Ici, c\'est le plus grand des honneurs.'],
    apres: 'On a accroché une lanterne à ton nom. Pas pour ceux qui partent. Pour ceux qui reviennent.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_QUILLES;
