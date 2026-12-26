// Les repliques de l'equipage a Water Seven. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_EAU = (function () {
  'use strict';
  return {
    eau_aokiji: {
      persos: { robin: '... (Elle a reculé d\'un pas. Elle n\'a jamais reculé d\'un pas, devant personne.)', usopp: 'Un AMIRAL ? À VÉLO ? On salue ? On fuit ? On fait les DEUX ?', zoro: 'Personne ne bouge. Celui-là, il n\'est pas comme les autres.', chopper: 'Il a les pieds nus sur la GLACE ! Il va attraper froid ! ... Il EST le froid ?' },
      feu: 'Il a l\'air sympa ! Il a l\'air TRÈS dangereux et sympa !', glace: 'La mer a gelé. Sur des kilomètres. Sans qu\'il y pense.', ruse: 'Un amiral ne se promène pas. Un amiral ne se promène JAMAIS.', coeur: 'Il a les yeux de quelqu\'un qui n\'a pas dormi depuis vingt ans.', croc: 'Vas-y, l\'ancien. Descends de ta bicyclette.',
    },
    eau_ville: {
      persos: { nami: 'Trois cents millions en or, et la meilleure ville du monde pour les dépenser. RAISONNABLEMENT.', usopp: 'Tu entends, Merry ? Les MEILLEURS charpentiers ! Tu seras comme neuf ! Mieux que neuf !', robin: 'Une ville qui s\'enfonce, et qui se construit par-dessus. Il y a peut-être dix villes, là-dessous.', prince: 'Des dames masquées, des canaux, du poisson frais. Je crois que je vais m\'installer ici.', chopper: 'Les chevaux sont des POISSONS ! Est-ce qu\'ils toussent ?' },
      feu: 'On monte sur les Yagara ? On fait la COURSE ?', glace: 'Il a regardé la coque avant de regarder les gens.', ruse: 'Tout le monde sourit, tout le monde construit. Il y a forcément un sous-sol.', coeur: 'Il lui a parlé gentiment. Au bateau. Je l\'aime bien.', croc: 'Des charpentiers qui cognent des pirates. Voilà une ville bien tenue.',
    },
    eau_quille: {
      persos: { usopp: 'Pourquoi il enlève sa casquette ? On n\'enlève pas sa casquette pour une bonne nouvelle.', nami: 'Dites un chiffre. On a de quoi payer. Dites n\'importe quel chiffre.', zoro: '... (Il a compris. Il regarde ailleurs.)' },
      feu: 'Bon ! Alors on commence quand ?', glace: 'Il a pris dix minutes. Il en fallait deux. Il a vérifié.', ruse: 'Je n\'aime pas quand un vendeur ne sourit plus.', coeur: 'Dites-le doucement, s\'il vous plaît.', croc: 'Accouche, long nez.',
    },
    eau_verdict: {
      persos: { usopp: 'Vérifiez encore. Vous avez mal regardé. VÉRIFIEZ ENCORE !', nami: 'Kaya nous l\'a donné. Je ne sais pas comment on écrit ça, dans une lettre.', chopper: 'On ne peut pas le soigner ? Pas même un peu ? Je suis médecin. Je peux aider. Je peux...', prince: 'J\'ai cuisiné pour cinquante repas dans cette cale. Elle ne m\'a jamais laissé tomber une assiette.', zoro: 'Un navire qui coule, c\'est un équipage qui se noie. Il faut choisir. Et ce sera moche.' },
      feu: 'Non. Non, non, non. Il est COSTAUD, le Merry.', glace: 'Il ne ment pas. J\'aurais préféré.', ruse: 'Il y a toujours un moyen. ... D\'habitude, il y a toujours un moyen.', coeur: 'Est-ce qu\'il a mal ? Est-ce qu\'un bateau a mal ?', croc: 'Saleté de quille.',
    },
    eau_famille: {
      persos: { zoro: 'Trois fois. Il est revenu trois fois. Seul. ... Laissez-moi la porte de gauche.', prince: 'Je prends le côté cuisine. Après, il n\'y aura plus de côté cuisine.', chopper: 'Il avait deux côtes cassées. DEUX ! Je ne suis pas en colère. Je suis TRÈS en colère.', nami: 'Mon or. Et mon ami. Dans cet ordre-là, ils ne vont pas y croire. Dans l\'autre non plus.' },
      feu: 'On ne prend même pas la porte.', glace: 'Une maison en bois sec. Elle ne tiendra pas longtemps.', ruse: 'Ils rient. Profitez-en bien.', coeur: 'Il voulait juste sauver son bateau !', croc: 'Je n\'ai pas besoin qu\'on me donne un signal.',
    },
    eau_dispute: {
      persos: { nami: 'Arrêtez. S\'il vous plaît. Arrêtez, tous les deux, avant de dire quelque chose qui ne s\'efface pas.', chopper: 'Il ne faut pas crier ! Il est BLESSÉ ! Vous êtes AMIS !', zoro: 'Laissez-les. Si quelqu\'un s\'en mêle maintenant, plus personne ne pourra se regarder en face.', prince: 'Il a tort. Et il a raison. C\'est la pire sorte de dispute.' },
      feu: 'On ne va pas se battre ENTRE NOUS, quand même ?', glace: 'Il ne parle pas que du bateau.', ruse: 'Quelqu\'un a une phrase intelligente ? Moi, je n\'en ai plus.', coeur: 'Non. Non, pas ça. On a tout traversé ensemble.', croc: 'Qu\'ils règlent ça. Je ne regarde pas.',
    },
    eau_dispute_barre: {
      persos: { nami: 'Il sent encore les mandarines, dans la cale.', chopper: 'C\'était mon premier bateau. C\'était mon premier TOUT.', zoro: 'Il a bien navigué. On ne peut pas dire mieux de quelqu\'un.', prince: 'Je lui ai fait à manger. À lui. Je sais, c\'est idiot. J\'ai mis une assiette sur la proue.' },
      feu: 'On pourrait le tirer ! On pourrait le PORTER !', glace: 'Il a tenu jusqu\'ici. Il a attendu qu\'on arrive.', ruse: 'Pour une fois, je n\'ai pas envie d\'être ailleurs.', coeur: 'On ne le laisse pas tout seul cette nuit. D\'accord ? On reste.', croc: 'J\'ai une poussière dans l\'œil. Une GROSSE.',
    },
    eau_franky: {
      persos: { nami: 'Il PLEURE ? C\'est nous qu\'on a volés, et c\'est LUI qui pleure ?', zoro: 'Il a du métal sous la peau. Ça sonne bizarre, quand il marche.', chopper: 'Il a une étoile sur chaque bras ! ... Pardon. C\'est l\'ennemi. Mais il a des ÉTOILES !', prince: 'Il se promène en caleçon. Dans une VILLE. Il y a des DAMES.' },
      feu: 'Il est SUPER bizarre ! J\'aime bien ses cheveux !', glace: 'Il a tout dépensé. Ça se voit : il n\'a pas honte, il est soulagé.', ruse: 'Deux cents millions en une nuit. Pour acheter QUOI ?', coeur: 'Il défend ses petits frères. On aurait fait pareil.', croc: 'Enfin quelqu\'un qui a envie de cogner autant que moi.',
    },
    eau_agents: {
      persos: { nami: 'Des plans ? Quels plans ? Il y a des choses qu\'on ne nous a pas dites, je crois.', zoro: 'Costume noir, chaussures propres. Des tueurs qui remplissent des papiers.', robin: 'Le Gouvernement ne cherche qu\'une sorte de dessin. Celui d\'une arme.' },
      feu: 'Personne ne parle comme ça à quelqu\'un de chez nous !', glace: 'Ils sont trois. Il y en a deux autres sur le toit.', ruse: 'Ils demandent poliment. C\'est très mauvais signe.', coeur: 'Il a dit « non ». Ça devrait suffire, non ?', croc: 'Ils ont dit « une fois ». Moi, je n\'en ai pas besoin d\'autant.',
    },
    eau_robin: {
      persos: { zoro: 'Trois mois que je la surveille. Elle n\'a pas trahi. Quelqu\'un qui trahit ne vient pas dire au revoir.', nami: 'Elle a dit « merci ». Elle a dit merci comme on dit ADIEU. Je connais cette voix. J\'ai eu la même.', prince: 'Une dame qui pleure sans pleurer. Quelqu\'un va payer pour ça. Très cher.', chopper: 'Elle ment ! Elle sent la PEUR ! Elle a peur, et ce n\'est pas de NOUS !' },
      feu: 'Je n\'ai rien compris ! Je sais juste qu\'on va la CHERCHER !', glace: 'Un homme se tenait derrière elle. Trop près.', ruse: 'Elle joue mal la comédie. Elle, qui la joue si bien d\'habitude.', coeur: 'Elle ne savait pas quoi faire de ses mains. Vous avez vu ?', croc: 'Si elle veut partir, elle nous le dira en face. Pas avec un chien de garde.',
    },
    eau_robin_barre: {
      persos: { zoro: 'Dix navires. Bon. Ça fait trois chacun, et un pour s\'échauffer.', nami: 'Personne ne se vend, sur ce bateau. J\'ai déjà essayé. Ça ne marche pas.', prince: 'On n\'échange pas une dame. On ne l\'échange contre RIEN.', chopper: 'On est tes amis ! C\'est NOUS, tes amis ! Tu ne peux pas décider ça sans tes amis !' },
      feu: 'Qu\'ils viennent, leurs dix navires ! Je les ATTENDS !', glace: 'Il a pâli. Il ne s\'attendait pas à un non.', ruse: 'On ne négocie pas avec quelqu\'un qui commence par une menace.', coeur: 'Plus jamais toute seule. C\'est dit.', croc: 'Retouche à cette manche, pour voir.',
    },
    eau_charpentiers: {
      persos: { zoro: 'Il a des cordes, et des larmes plein les yeux. Je ne frapperai pas trop fort.', nami: 'Il ne nous croira pas. À sa place, je ne nous croirais pas.', prince: 'Des gens bien, du mauvais côté de la porte. Ça arrive.' },
      feu: 'On n\'a RIEN fait ! Bon, on a cassé une maison. Mais PAS LUI !', glace: 'Il n\'écoutera qu\'après. Quand il sera assis par terre.', ruse: 'Quelqu\'un veut très fort qu\'on se batte entre nous. Et on y va quand même.', coeur: 'Il l\'aime, son patron. Ne lui faites pas trop mal.', croc: 'Pousse-toi, l\'homme aux ficelles.',
    },
    eau_masques: {
      persos: { zoro: 'Le type au chapeau. Depuis le premier jour, il me hérisse les poils.', nami: 'La secrétaire. Le barman. Ils étaient PARTOUT.', prince: 'Même elle ? ... Non. Je ne frapperai pas une dame. Je vais avoir un problème, ce soir.', chopper: 'Ils ne sentent rien. Rien du tout. Comme des gens qui n\'existent pas.' },
      feu: 'VOUS avez pris Robin !', glace: 'Cinq ans. Et pas un seul ami, dans cette ville. Pas un seul vrai.', ruse: 'Un pigeon. Il faisait parler un PIGEON, et personne n\'a trouvé ça louche.', coeur: 'Ils vous ont fait confiance ! Vous avez mangé à leur table !', croc: 'Le grand, là. Il est à moi. ... Bon. À nous.',
    },
    eau_verite: {
      persos: { nami: 'Elle a cru qu\'on valait plus cher qu\'elle. Il faudra lui expliquer. Avec des CRIS.', zoro: 'Voilà. C\'était donc ça. On y va.', prince: 'Un train. Il est parti il y a combien de temps ? Dans quelle direction ? Quelqu\'un a une corde ?', chopper: 'Elle a pleuré dans mes bras, une fois. Elle a dit que c\'était un rhume. J\'aurais dû SAVOIR !', vivi: 'Quand j\'étais perdue, vous n\'avez pas réfléchi une seule seconde. Alors ne commencez pas maintenant.' },
      feu: 'On y va. Je m\'en FICHE, que personne n\'en revienne !', glace: 'Une île du Gouvernement. Dix mille gardes. Bien. Il nous faut un train.', ruse: 'Ils ont pris quelqu\'un à nous. Ils vont regretter le voyage.', coeur: 'Elle est toute seule, là-bas. Encore.', croc: 'Le monde entier d\'un côté, elle de l\'autre. Facile.',
    },
    eau_verite_barre: { // Robin tient la barre : c'est Franky qu'ils ont pris
      persos: { robin: 'Vingt ans que je cours. Cette fois, je vais courir dans l\'autre sens. Vers eux.', nami: 'Ils ont pris quelqu\'un qu\'on connaît depuis trois jours. Oui. Et alors ? On y va !', zoro: 'Il cogne bien, le type au nez de métal. Ce serait dommage.', prince: 'Un train. Il est parti il y a combien de temps ? Dans quelle direction ?', chopper: 'Il n\'avait plus de cola ! Il ne peut rien faire, sans cola !' },
      feu: 'On y va. Je m\'en FICHE, que personne n\'en revienne !', glace: 'Une île du Gouvernement. Dix mille gardes. Bien. Il nous faut un train.', ruse: 'Ils ont cru nous prendre quelqu\'un en échange. Mauvais calcul.', coeur: 'Il est tout seul, là-bas. On ne laisse personne tout seul.', croc: 'Ça tombe bien. J\'avais justement envie de casser une île.',
    },
    eau_depart: {
      persos: { zoro: 'Un train sans frein. Personne ne pourra me dire que je me suis trompé de route.', nami: 'Cent mètres de vague, une heure de retard, pas de frein. J\'ai déjà navigué dans pire. Non. C\'est faux.', prince: 'Des sandwichs pour soixante. J\'ai eu dix minutes. Prenez, et ne remerciez pas.', chopper: 'J\'ai pris TOUS les bandages de la ville ! Tous !' },
      feu: 'PLUS VITE ! ... Comment ça, on n\'est pas encore partis ?', glace: 'Ils viennent tous. Même ceux qu\'on a assommés hier.', ruse: 'Une seule question : comment on s\'arrête ? ... Personne ? Très bien.', coeur: 'On arrive, Robin. On ARRIVE.', croc: 'Accrochez-vous. Ça va secouer, et ça va me plaire.',
    },
    eau_depart_barre: {
      persos: { robin: 'Le dernier train que j\'ai pris, je me cachais dans la réserve. Aujourd\'hui, je monte sur le toit.', zoro: 'Un train sans frein. Personne ne pourra me dire que je me suis trompé de route.', nami: 'Cent mètres de vague, une heure de retard, pas de frein. J\'ai déjà navigué dans pire. Non. C\'est faux.' },
      feu: 'PLUS VITE ! ... Comment ça, on n\'est pas encore partis ?', glace: 'Ils viennent tous. Même ceux qu\'on a assommés hier.', ruse: 'Une seule question : comment on s\'arrête ? ... Personne ? Très bien.', coeur: 'Tenez bon, là-bas. On ARRIVE.', croc: 'Une vague ? Quelle vague ? Je ne vois qu\'un mur à traverser.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_EAU;
