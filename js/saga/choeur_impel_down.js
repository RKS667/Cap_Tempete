// Les repliques d'Impel Down. L'equipage est disperse : c'est le capitaine qui parle, seul. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Voir choeur.js. Textes originaux.
var CHOEUR_IMPEL_DOWN = (function () {
  'use strict';
  return {
    impel_gorilles: {
      persos: { zoro: 'Des haches. Ça change.', nami: 'Je m\'attendais à des gardes. Pas à des gorilles. Pourquoi est-ce que ce sont TOUJOURS des gorilles ?', usopp: 'Bonjour, messieurs ! Inspection des haches ! ... Non ? Ça ne prend pas ?', prince: 'Si vous voyez ma cuisinière, dites-lui... Non. Je n\'ai pas le temps.', chopper: 'Ils disent qu\'ils ont mal aux pieds. ... Moi aussi.', brook: 'Yohoho ! Vos cagoules me vont mieux qu\'à vous ! Je n\'ai pas d\'oreilles !', buggy: 'ALERTE ? Non non non. PAS d\'alerte. On discute. ON DISCUTE !' },
      feu: 'POUSSEZ-VOUS ! JE DESCENDS !', glace: 'Vous gardez un trou. Je vais tomber dedans. On peut faire simple.', ruse: 'Ils sont lourds. Les trous n\'aiment pas les gens lourds.', coeur: 'Je n\'ai rien contre vous. Mais j\'ai quelqu\'un à voir, tout en bas.', croc: 'Enfin quelqu\'un à qui parler.',
    },
    impel_debout: {
      persos: { luffy: 'ENCORE ! Il reste de la viande ? ... Merci à tous. Je vous entendais. Tout le temps.', zoro: 'J\'ai connu pire réveil. ... Non. En fait, non.', nami: 'Dix ans. Tu as intérêt à en valoir la peine, toi, là-dessous.', prince: 'C\'est trop salé. ... C\'est le meilleur repas de ma vie.', chopper: 'Je veux comprendre comment vous avez fait ! ... APRÈS ! Après, je veux comprendre !', robin: 'Vous avez crié avec moi. Des gens que je ne connais pas. Je m\'en souviendrai.', brook: 'Dix ans de moins ? Yohohoho ! Faites-moi un reçu !', ace: 'Je dormais ? ... Il en reste ? Merci pour le repas.' },
      feu: 'JE SUIS DEBOUT ! OÙ EST L\'ESCALIER ?', glace: 'Dix ans contre vingt heures. J\'ai fait de moins bonnes affaires.', ruse: 'Il me fallait deux jours. Je n\'avais pas deux jours.', coeur: 'Je vous entendais. À travers la porte. Je ne vous oublierai pas.', croc: 'Son poison ne prend plus sur moi. Il va être déçu.',
    },
    impel_vide: {
      persos: { zoro: 'En haut. ... Lequel de vous connaît le chemin ? Vite.', nami: 'Marineford. Je l\'ai sur ma carte. Je l\'avais entouré de rouge, pour ne JAMAIS y aller.', usopp: 'Bon. Il n\'est plus dans la prison. Il est au milieu de toute l\'armée. C\'est... C\'est BEAUCOUP plus simple, hein ?', robin: 'Ils l\'exécutent à trois heures. Il est neuf heures. J\'ai déjà vu un monde finir en moins de temps que ça.', ace: 'Il croit que je suis libre. Il croit que ça valait le coup. Je vais lui expliquer ce que j\'en pense.', crocodile: 'Une guerre. J\'avais dit que plus rien ne m\'amusait.' },
      feu: 'ALORS ON VA À MARINEFORD !', glace: 'On remonte. On prend un navire. On y va. Il n\'y a rien d\'autre à dire.', ruse: 'Une prison pleine de gens en colère. Et moi qui cherchais une armée.', coeur: 'Il a eu tort sur un point. On est venu. Et on vient encore.', croc: 'Ils l\'ont changé de place. Ils ont peur. C\'est bon signe.',
    },
    impel_hannyabal: {
      persos: { zoro: 'Lui, je le respecte. C\'est embêtant.', nami: 'Il a raison. Je sais qu\'il a raison. ... Pousse-toi quand même.', robin: 'Il protège des gens qui ne sauront jamais son nom. Pardon, monsieur.', chopper: 'Il est blessé, et il ne bouge pas ! Pourquoi est-ce que ce sont toujours les gentils qui ne bougent pas ?', brook: 'Belle garde, monsieur. Je vous saluerais, si j\'avais un chapeau.', hannyabal: 'C\'est exactement ce que j\'aurais dit. Avec le même poing en l\'air.' },
      feu: 'JE SAIS ! MAIS IL Y A QUELQU\'UN QUI VA MOURIR LÀ-HAUT !', glace: 'Tu fais ton métier. Je fais le mien.', ruse: 'Il tient tout le pont à lui seul. Je n\'ai pas de ruse contre ça.', coeur: 'Tu es quelqu\'un de bien. Pardon. Vraiment. Pardon.', croc: 'Enfin un garde qui sait pourquoi il garde.',
    },
    impel_portes: {
      persos: { zoro: 'Il tournait le dos à la mer. Pour qu\'on ne voie pas sa tête. Je connais cette façon de se tenir.', nami: 'Il ne nous devait RIEN. Rien du tout !', usopp: 'Un jour, je raconterai cette histoire. Et pour une fois, je n\'inventerai rien.', prince: 'Un ami, qu\'il disait. On s\'était vus deux fois.', chopper: 'IL FAUT Y RETOURNER ! IL FAUT... il...', robin: 'Il a dit « entre amis ». Il n\'a même pas ajouté « si je meurs ».', brook: 'Je jouerai pour lui. Une danse. Une très longue.' },
      feu: 'JE REVIENDRAI TE CHERCHER ! TU M\'ENTENDS ? JE REVIENDRAI !', glace: 'On ne pleure pas. Pas encore. Il a ouvert la porte pour qu\'on arrive à l\'heure.', ruse: 'Il avait tout prévu. Depuis le début. Il nous avait comptés, et il s\'était enlevé.', coeur: 'Merci. Merci, merci, merci.', croc: 'Celui qui touche à un cheveu de sa tête, je reviendrai lui parler.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_IMPEL_DOWN;
