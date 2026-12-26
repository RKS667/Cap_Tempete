// Les repliques d'Amazon Lily. L'equipage est disperse : c'est le capitaine qui parle, seul. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Voir choeur.js. Textes originaux.
var CHOEUR_AMAZON_LILY = (function () {
  'use strict';
  return {
    lily_chute: {
      persos: { luffy: 'J\'ai faim. ... Je n\'ai pas faim. C\'est bizarre.', zoro: 'Tout droit. C\'est la première fois que je vais tout droit aussi longtemps.', nami: 'Trois jours. Nord-nord-est, puis plus rien. Je n\'ai même pas de carte à tenir.', usopp: 'Je n\'ai PAS peur ! ... Il n\'y a personne pour me croire. Ce n\'est pas pareil.', prince: 'Il restait du riz, dans la cambuse. Personne ne l\'aura mangé.', chopper: 'Est-ce que quelqu\'un a pensé à prendre ses médicaments ?', robin: 'Cette fois, ce n\'est pas moi qui suis partie.', franky: 'Pas de moteur, pas d\'ailes. Qu\'est-ce qui me tient en l\'air ?', brook: 'Le silence. Je le reconnais. J\'avais espéré ne plus le croiser.', vivi: 'Ils ont levé le bras, eux aussi. J\'en suis sûre.', hancock: 'Je connais cette mer. Personne n\'y arrive jamais par le ciel.', ace: 'Je n\'ai pas eu le temps de dire merci. J\'oublie toujours de le faire avant.' },
      feu: 'JE REVIENDRAI ! VOUS M\'ENTENDEZ ? ... Non. Bien sûr que non.', glace: 'Il fait froid, ici. Je ne l\'avais jamais remarqué, à plusieurs.', ruse: 'Il y a forcément un moyen. Il y a toujours un moyen. Réfléchis.', coeur: 'J\'espère qu\'il y en a au moins deux qui sont tombés ensemble.', croc: 'Quelqu\'un va payer pour ça. Je ne sais pas encore qui. J\'ai trois jours pour y penser.',
    },
    lily_pierre: {
      persos: { zoro: 'Qu\'on me donne un sabre. N\'importe lequel.', prince: 'Trois dames ont pris ma défense. Je ne me le pardonnerai jamais.', nami: 'J\'ai connu quelqu\'un qui riait comme ça. Sur mon île.', robin: 'Elles ont dit que ce n\'était pas juste. À voix haute. Je sais ce que ça coûte.', chopper: 'Leur cœur ! Est-ce que leur cœur bat encore ? LAISSEZ-MOI ÉCOUTER !', hancock: 'Alors c\'est à ça que je ressemblais. Vue d\'en bas.', marguerite: 'C\'était ma place, là. Au milieu.' },
      feu: 'Elles avaient RAISON ! Elles l\'ont dit, et elles avaient RAISON !', glace: 'Je ne me battrai pas tant qu\'elles seront au milieu.', ruse: 'Si une seule tombe, elle se brise. Alors aucune ne tombera.', coeur: 'Elles me connaissaient depuis hier. Depuis HIER.', croc: 'Riez encore une fois. Une seule.',
    },
    lily_soeurs: {
      persos: { zoro: 'Deux serpents. J\'en couperais bien dix.', usopp: 'Elles sont GRANDES ! Elles étaient déjà grandes AVANT !', prince: 'Je ne lève pas la main sur une dame. ... Mais je peux esquiver très longtemps.', nami: 'Je n\'ai pas le temps. J\'ai un bateau à prendre, et trois personnes à réveiller.', hancock: 'Sonia. Mari. Vous me reconnaîtrez aux coups.' },
      feu: 'D\'accord. Mais si je gagne, vous arrêtez de RIRE.', glace: 'À gauche, ça mord. À droite, ça serre. Bien.', ruse: 'Plus c\'est long, plus ça fait des nœuds.', coeur: 'Je ne vous en veux pas. Je veux juste passer.', croc: 'J\'ai toujours voulu une ceinture en serpent.',
    },
    lily_journal: {
      persos: { luffy: 'C\'est mon ami. On a mangé ensemble. ... J\'y vais.', zoro: 'L\'équipage attendra. Il sait attendre. Lui, non.', nami: 'Une prison dont personne n\'est jamais sorti. C\'est de la folie. Il part quand, ce bateau ?', usopp: 'Un héros irait. ... Je déteste être un héros.', prince: 'Il avait dit merci pour le repas. Les gens qui disent merci, on va les chercher.', chopper: 'Six jours. On a sauvé des gens en moins que ça.', robin: 'On est venu me chercher, moi. Au bout du monde. C\'est mon tour.', brook: 'J\'ai laissé partir des amis, autrefois. Je n\'ai pas pu faire autrement. Là, je peux.', vivi: 'Il a traversé mon désert sans rien demander. J\'y vais.', ace: 'Deuce. Espèce d\'idiot. ... Tiens bon. J\'arrive.', hancock: 'Un ami. Je ne connaissais pas ce mot-là. Je veux voir comment ça finit.' },
      feu: 'IMPEL DOWN ? C\'est où ? C\'est PAR OÙ ?', glace: 'Une prison sous la mer. Bien. Par le haut, alors.', ruse: 'Personne n\'en sort. Mais personne n\'a jamais essayé d\'y ENTRER.', coeur: 'Il m\'a donné ce papier pour qu\'on se revoie. Alors on va se revoir.', croc: 'Ils l\'ont annoncé dans le journal. Quelle politesse. J\'ai l\'heure et l\'adresse.',
    },
    lily_depart: {
      persos: { zoro: 'En bas. Même moi, je ne peux pas me perdre.', nami: 'Quatre jours. Je dessine la route. Pour le retour. On sera deux.', robin: 'Descendre. J\'ai passé ma vie à remonter.', brook: 'Yohohoho... Tiens. Ça résonne, quand on rit tout seul.', ace: 'J\'ai deux jours d\'avance sur ma propre exécution. C\'est un bon début.' },
      feu: 'Plus vite. PLUS VITE !', glace: 'Dors. Demain, il n\'y aura pas de nuit.', ruse: 'J\'entre avec elle. Je ressors avec lui. Le milieu, je verrai sur place.', coeur: 'Tiens bon. Encore un peu. Je descends.', croc: 'Six étages. J\'espère qu\'ils ont des portes solides. J\'ai besoin de casser quelque chose.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_AMAZON_LILY;
