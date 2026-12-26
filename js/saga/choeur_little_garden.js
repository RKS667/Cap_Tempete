// Les repliques de l'equipage, de la montagne a l'envers jusqu'au large de Little Garden. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_LITTLE_GARDEN = (function () {
  'use strict';
  return {
    // --- la traversee ----------------------------------------------------------------------------
    jardin_montagne: {
      persos: { nami: 'Tenez la barre au milieu ! Si on touche le bord, on est du petit bois ! Et si on ne touche pas, on est FOUS !', usopp: 'Un bateau, ça ne MONTE pas ! C\'est la première chose qu\'on apprend ! C\'est même la seule !', zoro: 'La mer qui monte. J\'ai bu quoi, moi ?', prince: 'Accrochez-vous, mesdames ! Les autres, débrouillez-vous !', luffy: 'ON VOLE ! Plus vite ! PLUS VITE !', vivi: 'J\'ai lu que ça existait. Je n\'avais pas compris que ça penchait autant.' },
      feu: 'Regardez ! On est plus hauts que les mouettes ! PLUS HAUTS QUE LES MOUETTES !', glace: 'Une mer qui grimpe. Bon. On nous avait prévenus.', ruse: 'Celui qui a dessiné cette carte buvait. Le pire, c\'est qu\'il avait raison.', coeur: 'Tenez-vous la main ! Tous ! Même ceux qui trouvent ça ridicule !', croc: 'Vas-y, la mer ! Montre ce que tu as dans le ventre !',
    },
    jardin_laboon: {
      persos: { usopp: 'Cinquante ans à attendre des copains... Bon. Je n\'ai pas pleuré. C\'est la baleine qui m\'a éclaboussé.', brook: '... Laboon. Tu as tellement grandi. Mes yeux se mouillent. Enfin. Je n\'ai pas d\'yeux. Yohoho... ho.', zoro: 'Cinquante ans qu\'il cogne la même montagne. Je respecte.', luffy: 'Hé, la baleine ! On n\'a pas fini, toi et moi ! Je reviens, et on se bat !', chopper: 'Il dit... il dit qu\'ils ont promis. Il le dit en boucle. Il n\'y a que ça.' },
      feu: 'Alors on lui fait une promesse aussi ! Et nous, on la TIENT !', glace: 'Attendre, c\'est aussi se battre.', ruse: 'Soit ils sont morts, soit ils ont fui. Je ne sais pas ce qu\'il vaut mieux lui dire. Rien, je crois.', coeur: 'Personne ne devrait attendre aussi longtemps tout seul.', croc: 'Une tête pareille, et il la gâche sur un caillou. Qu\'il se garde pour moi.',
    },
    jardin_vivi: {
      persos: { nami: 'Une princesse. Donc un palais. Donc un trésor. ... Ne me regardez pas comme ça, j\'aurais aidé quand même. Pour un peu moins cher.', zoro: 'Elle a voulu nous tuer hier soir. Aujourd\'hui, on la ramène chez elle. Normal.', prince: 'Princesse, dites un nom, et je le fais cuire.', usopp: 'Des assassins avec des numéros ? Et on se rapproche du ZÉRO ? Personne ne veut compter dans l\'autre sens ?', luffy: 'Ton pays a des problèmes ? D\'accord. On y va. On mange quoi, là-bas ?', crocodile: 'Mr. 0... Quel nom ridicule. Je me demande bien qui a pu y penser.', mr3: 'Des numéros ? Quelle horreur. ... Le trois est très élégant, cela dit.' },
      feu: 'Une princesse, un complot, un désert ! ENFIN un vrai voyage !', glace: 'Il nous tuera ? D\'autres l\'ont dit. On les a croisés après.', ruse: 'Un chef que personne n\'a vu, ça veut dire un chef que tout le monde connaît. Cherchez du côté des gens qu\'on applaudit.', coeur: 'Deux ans toute seule au milieu d\'eux ? C\'est fini, ça. Assieds-toi. Tu as faim ?', croc: 'Mr. 0. J\'aime bien. Ça sera facile à graver sur la pierre.',
    },
    jardin_arrivee: {
      persos: { usopp: 'J\'ai la maladie de « ne-pas-descendre-sur-cette-île ». C\'est grave. C\'est très contagieux.', nami: 'Little Garden. PETIT JARDIN. Celui qui a trouvé ce nom, je veux son adresse.', zoro: 'Il y a de quoi manger, ici. Ou de quoi être mangé. On verra bien.', prince: 'Une cuisse de cette taille, il faut quatre heures au four. Et d\'abord, un four.', luffy: 'Des DINOSAURES ! Je vais en apprivoiser un ! Ou deux ! Je vais les appeler Deux et Trois !', robin: 'Ces fougères ont disparu partout ailleurs. Nous marchons dans un livre. J\'espère qu\'il finit bien.', chopper: 'Ça sent... beaucoup de choses. Et elles nous sentent aussi.' },
      feu: 'Vous avez vu la TAILLE de cette libellule ?! Je la veux !', glace: 'Pas de port, pas de maison. Et pourtant, quelqu\'un fait du feu.', ruse: 'Règle numéro un : ne pas courir. Règle numéro deux : courir plus vite que le voisin.', coeur: 'On reste groupés. Et on ne touche pas aux bébés, même s\'ils sont mignons.', croc: 'Enfin une île à ma taille.',
    },
    // --- la riviere --------------------------------------------------------------------------------
    jardin_an: {
      persos: { nami: 'Un an. Sur une île où les moustiques ont des dents. Il y a forcément une autre aiguille quelque part, et je vais la trouver.', usopp: 'Un AN ? Je n\'ai emporté que deux caleçons !', prince: 'Un an, c\'est mille repas. J\'ai du sel pour dix jours.', zoro: 'Alors on part sans l\'aiguille.' },
      feu: 'Un an ? Alors on trouve autre chose. On trouve TOUJOURS autre chose !', glace: 'On n\'a pas un an. Donc on ne le prendra pas.', ruse: 'Quelqu\'un vit ici. S\'il est vivant, c\'est qu\'il a un moyen de partir. Ou de très bonnes jambes.', coeur: 'Regarde-moi. On te ramène à temps. Je ne sais pas comment, mais ça, je le sais.', croc: 'Une aiguille ne me dira pas quand partir.',
    },
    jardin_geant: {
      persos: { usopp: 'Un GÉANT. Un vrai. De la vraie tribu des vrais guerriers. ... Pince-moi. Non, pas lui ! Pas LUI !', nami: 'Personne ne bouge. Personne ne respire. ... Pourquoi est-ce que tout le monde lui fait COUCOU ?', zoro: 'Il tient une épée grande comme notre mât. J\'aimerais bien voir comment il la dégaine.', luffy: 'Oh, t\'es GRAND ! T\'as de la viande ?', shanks: 'Un guerrier d\'Elbaf ! Ça mérite un verre. Un grand. Un très grand.', broggy: 'GABABABA ! Tiens, un miroir ! ... Non. C\'est ce vieux Dorry.' },
      feu: 'Il est IMMENSE ! C\'est le plus beau jour de ma vie !', glace: 'S\'il avait voulu nous manger, on ne serait pas en train d\'en parler.', ruse: 'On accepte. Quand une montagne vous invite à dîner, on accepte.', coeur: 'Vingt ans sans visite ? Oh. Alors oui, on reste.', croc: 'Plus c\'est grand, plus ça fait de bruit en tombant. ... Mais il a l\'air sympathique.',
    },
    jardin_fut: {
      persos: { nami: 'Un cadeau, sans nom, sur une île déserte. La dernière fois qu\'on m\'a fait un cadeau sans nom, il y avait un reçu avec.', prince: 'De la bière brune. Bon fût. Drôle d\'odeur, par contre. Comme... des allumettes ?' },
      feu: 'Un fût pour géants ! On tient à combien, là-dedans ?', glace: 'La corde est neuve. Quelqu\'un l\'a posé ici.', ruse: 'Un cadeau, ça se paie toujours. Reste à savoir qui a la facture.', coeur: 'La mer est généreuse, des fois. On va leur faire plaisir.', croc: 'Poussez à gauche ! Non, l\'AUTRE gauche !',
    },
    // --- les geants --------------------------------------------------------------------------------
    jardin_duel: {
      persos: { zoro: 'Il n\'y a pas un seul coup pour rire. Regarde leurs pieds. Ils visent la gorge, tous les deux. Depuis cent ans.', usopp: 'Je veux être ça. Un jour. En plus petit. Mais je veux être ÇA.', mihawk: 'Deux lames usées jusqu\'à l\'os, et pas une hésitation. Voilà une belle façon de vieillir.' },
      feu: 'Ça, c\'est un DUEL ! Vas-y, le bleu ! Vas-y, le rouge ! Vas-y, les DEUX !', glace: 'Aucun des deux ne pense à gagner. Ils pensent à demain.', ruse: 'Cent ans de duels, et toujours égalité. À ce niveau-là, ce n\'est plus du hasard.', coeur: 'Ils vont se faire mal ! ... Et ils sourient. Je ne comprends pas. Si. Un peu.', croc: 'Je veux affronter le gagnant. ... Il n\'y a jamais de gagnant ? Alors les deux.',
    },
    jardin_honneur: {
      persos: { usopp: 'Ils ne savent même plus pourquoi. Et ils y vont quand même, la tête haute. Voilà. C\'est ça, un brave guerrier des mers. C\'est exactement ça.', zoro: 'La raison, ça s\'oublie. La parole, non.', nami: 'Ils pourraient juste... arrêter ? ... Non. J\'ai compris. Laissez tomber. C\'est idiot, et c\'est beau.', vivi: 'Mon peuple aussi se bat, et ne sait plus très bien pourquoi. Mais chez moi, personne ne rit après.' },
      feu: 'Je veux un ennemi comme ça ! Un pour toute la vie !', glace: 'Cent ans, et ils se tournent encore le dos sans crainte.', ruse: 'Ils ont oublié la question, mais ils gardent la réponse. C\'est assez malin, au fond.', coeur: 'Ce n\'est pas une guerre. C\'est une amitié qui fait beaucoup de bruit.', croc: 'Se battre sans haine. Je ne savais pas que ça existait.',
    },
    jardin_boum: {
      persos: { usopp: 'Qui a fait ça ? QUI A FAIT ÇA ?! Il allait trinquer avec nous !', prince: 'On ne touche pas à la boisson des gens. Celui qui a fait ça, je lui ferai avaler le tonneau.', nami: 'Les allumettes... L\'odeur. C\'était écrit dessus, et je l\'ai laissé boire.' },
      feu: 'DORRY ! ... Celui qui a fait ça, je le trouve. Je le TROUVE !', glace: 'Une bombe dans un cadeau. Il y a quelqu\'un d\'autre sur cette île.', ruse: 'Et c\'est nous qui avons porté le fût. Il va croire que... Oh non. Il se lève.', coeur: 'Respire ! Dorry, regarde-moi, RESPIRE !', croc: 'Empoisonner un guerrier. Il n\'y a pas de mot assez sale pour ça.',
    },
    jardin_accuse: {
      persos: { usopp: 'Ce n\'est pas nous ! Je le jure sur... sur Elbaf ! ... D\'accord, ça l\'a énervé encore plus.', zoro: 'Il ne nous croira pas. Un coup net, sur la nuque, et il dormira. Il faut juste arriver jusqu\'à la nuque.' },
      feu: 'Ce n\'est PAS nous ! Mais s\'il faut te coucher pour que tu le comprennes, d\'accord !', glace: 'À sa place, je croirais pareil.', ruse: 'Mettons-nous d\'accord : on frappe le géant, mais GENTIMENT.', coeur: 'Je ne veux pas me battre contre toi. Alors je vais faire vite.', croc: 'Il tient debout avec un trou dans le ventre. Quel guerrier. Désolé, vieux.',
    },
    jardin_larmes: {
      persos: { usopp: 'Ce n\'est pas un vrai duel. Dorry avait déjà mal. Quelqu\'un doit le lui dire. QUELQU\'UN DOIT LE LUI DIRE !', zoro: 'Il a glissé. Un homme comme lui ne glisse pas. ... On a volé ce duel.', vivi: 'Voilà ce qu\'ils font. Ils prennent ce que les gens ont de plus beau, et ils s\'en servent pour les briser.' },
      feu: 'Ce n\'est pas comme ça que ça devait finir. PAS COMME ÇA !', glace: 'Cent ans, et c\'est une flaque de cire qui décide.', ruse: 'De la cire. Au milieu d\'une jungle. Il faut quelqu\'un pour la poser.', coeur: 'Il croit que c\'est lui. Il va le croire toute sa vie.', croc: 'Montrez-moi celui qui a fait ça. Et reculez.',
    },
    jardin_enlevee: {
      persos: { nami: 'Je l\'avais dit, de rester groupés ! Je l\'avais DIT ! ... Elle doit être terrifiée. On y va. Maintenant.', prince: 'Ils ont touché à Vivi. Je crois qu\'ils n\'ont pas bien réfléchi.', zoro: 'Des traces blanches. Bien nettes. Même moi, je peux suivre ça.', usopp: 'Ils ont Broggy, ils ont Vivi. Moi, j\'ai peur. Bon. J\'y vais avec ma peur, elle a l\'habitude.' },
      feu: 'On fonce. On crie. On la ramène. C\'est ça, le plan !', glace: 'Vers l\'est. Les traces sont encore tièdes.', ruse: 'Ils veulent qu\'on les suive. Suivons-les. Mais en réfléchissant plus fort qu\'eux.', coeur: 'Doucement, Karoo. Tu as bien fait. On va la chercher, tous ensemble.', croc: 'Ils ont pris quelqu\'un de chez nous. C\'était leur dernière erreur.',
    },
    // --- la cire -----------------------------------------------------------------------------------
    jardin_agents: {
      persos: { usopp: 'Tu as mis une CROTTE DE NEZ dans la bière d\'un héros ?! C\'est la pire phrase que j\'ai dite de ma vie !', prince: 'Une dame si charmante, avec un homme si mal élevé. Mademoiselle, écartez-vous. Lui, je m\'en occupe.', nami: 'Dix mille kilos ? Et elle s\'en VANTE ?', mr5: 'Tiens. On dirait moi. En moins bien habillé.', miss_valentine: 'Kyahaha ! Qui est cette fille qui m\'a volé mon parapluie ?' },
      feu: 'La bière, c\'était VOUS ? Alors c\'est pour ma pomme ! Reculez, tout le monde !', glace: 'Cinq. Ça veut dire qu\'il y en a quatre de pires. On n\'a pas le temps.', ruse: 'Il explose, elle tombe. Avec un peu de chance, elle tombera sur lui.', coeur: 'Il avait posé son os pour trinquer avec nous. Vous ne savez même pas ce que vous avez abîmé.', croc: 'Trois minutes. Ensuite, on ira voir l\'artiste.',
    },
    jardin_corde: {
      persos: { usopp: 'De l\'huile, une corde, une bougie géante. KAROO ! Tu es un GÉNIE ! Je te nomme second du grand capitaine Usopp !', vivi: 'Karoo ! Tu as traversé la jungle tout seul ? Toi qui as peur des crevettes ?', nami: 'Une mèche. Évidemment. C\'est une BOUGIE. Pourquoi c\'est le canard qui y a pensé ?' },
      feu: 'On va mettre le feu à un gâteau géant ! C\'est mon anniversaire, ou quoi ?', glace: 'Trois bougies. Trois nœuds. Vite.', ruse: 'Ce canard est plus intelligent que la moitié d\'entre nous. Je ne dirai pas laquelle.', coeur: 'Tu trembles, et tu es venu quand même. Viens là, toi.', croc: 'Du feu. Ça, ça me parle.',
    },
    jardin_fondu: {
      persos: { nami: 'De la cire dans les CHEVEUX. Quelqu\'un va payer, et ce sera à l\'heure.', usopp: 'Ça a marché ? Ça a MARCHÉ ! Notez ça dans l\'histoire ! Avec mon nom ! Et celui du canard, d\'accord !', prince: 'Un gâteau raté. Trop de cire, pas assez de beurre.' },
      feu: 'JOYEUX ANNIVERSAIRE, MR. 3 !', glace: 'Une statue, ça ne court pas. Vous, si. Debout.', ruse: 'Construire une prison en bougie. Quelqu\'un aurait dû lui poser la question avant.', coeur: 'Tout le monde est là ? Comptez-vous. Encore une fois. Voilà. C\'est bon.', croc: 'Bien. Et maintenant, le pâtissier.',
    },
    jardin_colere: {
      persos: { usopp: 'Pour Dorry, pour Broggy, et pour les guerriers d\'Elbaf ! ... Vous passez devant ? Je couvre. Je couvre TRÈS bien.', zoro: 'Il se cache au milieu de copies de lui-même. Il faut vraiment s\'aimer beaucoup.', prince: 'Il sent la bougie. Il n\'ira pas loin.' },
      feu: 'Reviens ici, coiffure en TROIS !', glace: 'Il a volé un duel. On va le lui rendre.', ruse: 'Il file vers ses statues. Cherchez celle qui transpire.', coeur: 'Repose-toi, Broggy. C\'est promis.', croc: 'Avec plaisir.',
    },
    jardin_telephone: {
      persos: { prince: 'Laissez, j\'ai l\'habitude du téléphone. Restaurant de la mer, bonjour. ... Quoi ? C\'est un réflexe.', usopp: 'Il nous regarde. Pourquoi il nous REGARDE ? Répondez ! Non, ne répondez pas ! Si !', mr3: 'Ne touchez pas à ma couronne. ... Enfin, à la sienne. Elle lui va très bien.' },
      feu: 'Ça sonne ! Je réponds ! On répond TOUJOURS !', glace: 'Celui qui appelle ne sait pas encore qu\'il a perdu.', ruse: 'Du calme. On est Mr. 3. On est prétentieux, et on a mal à la gorge.', coeur: 'Pauvre bête, il s\'égosille. Quelqu\'un lui répond ?', croc: 'Passe-le-moi. J\'ai deux mots à lui dire. ... D\'accord, d\'accord. Toi, alors.',
    },
    jardin_pose: {
      persos: { nami: 'Un Eternal Pose. Pour ALABASTA. Il y en a pour une fortune. Et pour une fois, je ne le vendrai pas.', vivi: 'Alabasta... C\'est écrit. C\'est mon écriture préférée au monde.', zoro: 'Une aiguille qui montre toujours la même chose. Il m\'en faudrait une pour le lit.' },
      feu: 'On a le cap ! On a le CAP ! Tout le monde au navire !', glace: 'Un an de gagné. Ne perdons pas la journée.', ruse: 'Il nous envoie lui-même la clé de chez lui. J\'adore les gens organisés.', coeur: 'Regarde, Vivi. Tu rentres à la maison.', croc: 'Merci pour l\'invitation, Mr. 0.',
    },
    jardin_arnote: {
      persos: { nami: 'Il a tout noté, même en ayant peur. C\'est ça, faire une carte.', robin: 'Il suffisait de changer de hauteur. C\'est souvent le cas, avec l\'histoire.', usopp: 'Six jours seul ici ? Et il a ri ? Ce monsieur est un héros.' },
      feu: 'Un petit jardin ! HA ! Vu d\'en haut, c\'est vrai !', glace: 'Il a eu peur, et il a regardé quand même.', ruse: 'La même île, deux tailles. Tout dépend de qui tient la plume.', coeur: 'On remet tout bien en place. Le prochain en aura besoin.', croc: 'Je veux voir un arbre d\'assez haut pour rire, moi aussi.',
    },
    // --- la fin ------------------------------------------------------------------------------------
    jardin_hache: {
      persos: { zoro: 'Une lame qui sait quand ne pas couper. ... On m\'en a parlé, une fois. Je cherche encore.', usopp: 'Il est VIVANT ! Je le savais ! Je n\'ai jamais pleuré ! Ça, c\'est de la cire !', nami: 'Tout ce bruit, toutes ces larmes, et il DORMAIT. Je vais le tuer.', vivi: 'Deux ennemis qui pleurent de joie. Si mon pays pouvait voir ça.' },
      feu: 'IL EST VIVANT ! Faites du bruit ! Encore plus de BRUIT !', glace: 'Cent ans. L\'acier a choisi.', ruse: 'Donc il a gagné, mais il a perdu, mais c\'est nul. Encore. Ils sont incroyables.', coeur: 'Ne pleurez plus. Enfin, si. Mais ensemble.', croc: 'Demain, ils recommencent. Je les adore.',
    },
    jardin_croco: {
      persos: { zoro: 'Un des sept. Comme Mihawk. ... Voilà qui devient intéressant.', usopp: 'Un CORSAIRE ? Comme celui qui a coupé un galion au petit déjeuner ? Je redescends. Je reste avec les dinosaures.', nami: 'Un corsaire, ça veut dire que même le gouvernement préfère l\'avoir de son côté. J\'aurais aimé ne pas le savoir.', crocodile: '... Il a une belle voix, cet homme.', luffy: 'Crocodile ? D\'accord. Je lui botte les fesses, et on mange.' },
      feu: 'Un des sept ? Parfait ! On commence par le haut !', glace: 'Maintenant, il a un nom. C\'est plus facile, avec un nom.', ruse: 'Le héros du pays et son bourreau, dans le même manteau. C\'est du beau travail. Il faudra faire mieux.', coeur: 'Et les enfants l\'applaudissent... On va leur rendre ça aussi.', croc: 'Il a l\'air sûr de lui. J\'ai hâte de le voir douter.',
    },
    jardin_droit: {
      persos: { usopp: 'Des guerriers d\'Elbaf nous font la haie d\'honneur. Si je meurs aujourd\'hui, écrivez-le avec des grosses lettres.', nami: '« Même si vous voyez des dents » ? Pourquoi des dents ? QUELLES dents ?' },
      feu: 'Tout droit ! Ça, je sais faire !', glace: 'Ils ont donné leur parole. Ça me suffit.', ruse: 'Quand un géant te dit de ne pas regarder devant, regarde quand même. Mais n\'en parle à personne.', coeur: 'Au revoir ! Mangez bien ! Et ne vous faites pas TROP mal !', croc: 'Tout droit. C\'est la seule direction que je connaisse.',
    },
    jardin_elbaf: {
      persos: { usopp: 'Un jour, j\'irai à Elbaf. Je le jure. J\'irai, et je leur dirai que je les ai connus.', zoro: 'Ils ont tranché la mer. ... J\'ai encore du chemin.', nami: 'On est VIVANTS. Je n\'y crois pas. Que personne ne me parle avant demain.', shanks: 'Voilà pourquoi j\'aime tant ces gens-là.', luffy: 'Vous avez vu ?! Ils ont coupé la MER ! Je veux apprendre ça !' },
      feu: 'ELBAF ! On ira ! C\'est décidé ! On ira tous à ELBAF !', glace: 'Cent ans d\'usure, et il leur restait ça dans le bras.', ruse: 'Note pour plus tard : ne jamais, jamais fâcher Elbaf.', coeur: 'Ils nous font encore signe. Agitez les bras ! Plus haut !', croc: 'Voilà un coup que je veux savoir donner.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_LITTLE_GARDEN;
