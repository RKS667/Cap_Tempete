// Les repliques de l'equipage a Jaya, du bar de Mock Town jusqu'au depart vers le haut. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_JAYA = (function () {
  'use strict';
  return {
    jaya_galion: {
      persos: { nami: 'Il est tombé un NAVIRE. Du ciel. Et l\'aiguille de mon Log Pose vient de se mettre toute droite. Vers le haut.', usopp: 'Voilà. C\'est officiel. Même le CIEL nous jette des choses.', robin: 'Deux cents ans. Il a pris la mer il y a deux cents ans, et il coule aujourd\'hui. C\'est un très long voyage.', chopper: 'Il pleut des bateaux ! Est-ce que c\'est fréquent ? Est-ce qu\'il faut un parapluie SPÉCIAL ?' },
      feu: 'Une île dans le ciel ! On y va ! Comment, je m\'en fiche, on y va !', glace: 'L\'aiguille ne ment jamais. Donc il y a quelque chose.', ruse: 'Une route que personne ne connaît, c\'est aussi un trésor que personne n\'a pris.', coeur: 'Vous imaginez ? Des gens, là-haut, qui nous regardent passer.', croc: 'Le prochain qui tombe, je le veux avec sa cargaison.',
    },
    jaya_moquerie: {
      persos: { nami: 'On a PROMIS de ne pas se battre ici. Je retire. Je retire ma promesse ! Cassez-moi cette salle !', zoro: 'On ne bouge pas. Celui-là, il ne vaut pas un coup de sabre.', prince: 'Rire d\'une dame qui pose une question. J\'ai noté ta table, mon grand.' },
      feu: 'Ils RIENT ! Ils rient de NOUS !', glace: 'Du bruit. Rien d\'autre.', ruse: 'Laisse-les rire. On se souvient toujours de la dernière personne qui a ri.', coeur: 'Pourquoi est-ce que ça leur fait autant plaisir ?', croc: 'Une seule chaise. Laissez-moi juste UNE chaise.',
    },
    jaya_promesse: {
      persos: { zoro: 'On n\'avait rien à lui dire. C\'est tout.', nami: 'On pouvait les écraser. Tous. Et personne n\'a bougé. ... Bon. Je ne suis plus en colère. SI.', chopper: 'Ne parlez pas ! Vous avez du verre partout ! Et de la tarte ! Pourquoi est-ce qu\'il y a de la TARTE ?' },
      feu: 'La prochaine fois, je ne promets rien du tout !', glace: 'C\'était la bonne réponse. Ça se voit à leur tête.', ruse: 'Il a frappé quelqu\'un qui ne se défend pas, devant toute la ville. Il vient de perdre, et il ne le sait pas encore.', coeur: 'Ce n\'est pas la joue qui fait mal. C\'est le reste.', croc: 'J\'ai compté les coups. On les rendra un par un, avec les intérêts.',
    },
    jaya_shoujou: {
      persos: { usopp: 'Un singe ! Un singe qui PARLE ! ... Pardon. Un monsieur. Un monsieur très poilu.', prince: 'Ils gardent quelqu\'un. Regarde leurs pieds : ils ne reculent pas d\'un pouce.' },
      feu: 'On venait juste DISCUTER ! Bon, tant pis !', glace: 'Ils défendent une porte. Doucement.', ruse: 'Il a dit « le patron ». Voilà notre rêveur.', coeur: 'On ne veut pas de mal à votre ami !', croc: 'Enfin quelqu\'un à qui on a le droit de répondre.',
    },
    jaya_cricket: {
      persos: { robin: 'Montblanc. Comme Montblanc Noland. L\'homme du conte.', chopper: 'C\'est la maladie des plongeurs. Il a des bulles dans les os. Il faut le tenir au chaud, et il faut qu\'il ARRÊTE de plonger !', usopp: 'Tu cherches un trésor pour prouver que ton ancêtre ne mentait pas ? ... Raconte. Moi, je te crois déjà.' },
      feu: 'Il y croit ! Il y a quelqu\'un qui y CROIT !', glace: 'Il dit vrai. Il a les mains de quelqu\'un qui cherche.', ruse: 'Dix ans à plonger, et il a trouvé de l\'or. Vous l\'écoutez, vous, le mot « or » ?', coeur: 'Tout seul, pendant dix ans. Avec deux amis pour tenir la corde.', croc: 'Un vieux têtu. Je l\'aime bien.',
    },
    jaya_or: {
      persos: { zoro: 'Une seule personne suffira, pour ça.', nami: 'Le courant part à midi. Il faut l\'or avant le matin. TOUT l\'or. Je sais combien il y en avait.', usopp: 'Se moquer d\'un rêve, c\'est une chose. Voler un rêve ! Ça, ça mérite un TRÈS gros coup de poing.' },
      feu: 'Cette fois, il n\'y a plus de promesse !', glace: 'Le rivage, vers l\'ouest. Mock Town est au bout.', ruse: 'Ils fêtent ça, en ce moment. Ils ne regardent pas la porte.', coeur: 'Cricket d\'abord : de l\'eau chaude, des bandages. Et ensuite, cet or.', croc: 'Il ne va pas en rester un gros morceau.',
    },
    jaya_hyenes: {
      persos: { zoro: 'Trois. Tu peux garder celui du milieu.' },
      feu: 'HIER, on avait promis ! Aujourd\'hui, on est AUJOURD\'HUI !', glace: 'Le couteau est à droite.', ruse: 'Il parle beaucoup. Il a déjà peur.', coeur: 'Rends l\'or. Et on oublie le reste.', croc: 'Hier, c\'était gratuit. Aujourd\'hui, on facture.',
    },
    jaya_cloche: {
      persos: { robin: 'Une cloche a toujours une sœur plus grande. Elle attend peut-être, là-haut.', nami: 'Elle est en or MASSIF. Je la garde. Pour lui. Je la garde pour LUI, j\'ai dit.' },
      feu: 'On la fera sonner si fort que tu l\'entendras d\'ici !', glace: 'On ne te racontera rien, si c\'est vide. Ça ne sera pas vide.', ruse: 'De l\'or, il y en a. La question, c\'est : où est passé le reste ?', coeur: 'On y va pour toi aussi, d\'accord ?', croc: 'Garde ton thé au chaud, grand-père.',
    },
    jaya_radeau: {
      persos: { ace: 'Ce drapeau. Je le connais. ... Lâchez-moi ! Je le CONNAIS !', usopp: 'Ils sont sur un RADEAU ! Avec CETTE mer ! Ils sont plus fous que nous !', nami: 'Trois manches, pas une de plus ! Je sens le courant sous la coque !' },
      feu: 'On n\'a pas le temps ! Dépêche-toi de perdre !', glace: 'Le tireur est à trois cents mètres. Il ne rate pas. Bougez.', ruse: 'Il ne veut pas de nous. Il veut la prime. Donc il ne coulera pas le navire.', coeur: 'On ne peut pas partir comme ça, ils bouchent le passage !', croc: 'Je n\'aime pas son rire. Il rit comme quelqu\'un qui sait la suite.',
    },
    jaya_ciel: {
      persos: { usopp: 'ON MONTE ! ON EST DEBOUT ! QUI A EU CETTE IDÉE ?', nami: 'Bâbord ! Prenez le vent ! C\'est un COURANT ! Un courant, ça se NAVIGUE !', chopper: 'Je vois la mer ! Elle est de l\'AUTRE CÔTÉ !', zoro: 'Je dormais.' },
      feu: 'PLUS HAUT ! PLUS HAUT !', glace: 'Tenez le mât. Ne regardez pas derrière.', ruse: 'Je retire tout ce que j\'ai dit sur la poule. Elle vole.', coeur: 'C\'est BEAU !', croc: 'Si je survis, je recommence.',
    },
    jaya_depart: {
      persos: { usopp: 'On peut encore faire demi-tour ! C\'est une très belle côte ! On pourrait y vieillir !', nami: 'Vent, courant, nuage : tout est là. C\'est complètement fou, et c\'est PARFAIT. Barre au sud !', robin: 'Cinq fois par mois, la mer explose. Aujourd\'hui, nous serons assis dessus.', chopper: 'Il paraît qu\'on monte tout droit ! Je me suis attaché. Deux fois. J\'ai attaché mon chapeau aussi.' },
      feu: 'On va dans le CIEL !', glace: 'Accrochez-vous.', ruse: 'Si on meurt, au moins, on sera les premiers à le faire dans ce sens-là.', coeur: 'Au revoir, Cricket ! Écoutez bien le ciel !', croc: 'Si cette poule en bois tombe, je cloue Masira dessus.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_JAYA;
