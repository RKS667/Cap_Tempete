// Les repliques de l'equipage a Sabaody. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_SABAODY = (function () {
  'use strict';
  return {
    saba_large: {
      persos: { nami: 'Des arbres. Sans terre. ... Ça ne va pas être pratique, pour la carte.', usopp: 'Une grande roue ! Avec des BULLES ! Je retire ce que j\'ai dit sur la mort !', chopper: 'De la barbe à papa ! Je sens de la BARBE À PAPA !', robin: 'La moitié de la Grand Line. Peu de gens peuvent en dire autant.', brook: 'Cinquante-deux ans pour arriver ici ! Yohohoho ! J\'ai bien cru que j\'y laisserais ma peau !', franky: 'Des vélos à bulles ? Je veux en démonter un. Un seul. Dix.', prince: 'Des sirènes. On va vers des SIRÈNES. Que personne ne me réveille.', zoro: 'C\'est où, le nord ? ... Tout droit, alors.' },
      feu: 'Je peux m\'asseoir dedans ? JE M\'ASSOIS DEDANS !', glace: 'Onze têtes à plus de cent millions, sur la même île. Restons groupés.', ruse: 'Ça sent l\'argent, ici. Et ce n\'est pas une bonne odeur.', coeur: 'Regardez, les bulles montent toutes. Pas une ne redescend.', croc: 'Un mur jusqu\'au ciel, et on passe DESSOUS ? Très bien. Je le mords au passage.',
    },
    saba_dragons: {
      persos: { zoro: '(Il a fermé les yeux. Sa main est restée sur la poignée du sabre. Tout le temps.)', nami: 'On en a eu un, chez nous, qui possédait des gens. Il avait un nom, au moins, pour ce qu\'il était.', robin: 'Ils descendent des rois qui ont fondé le monde. Voilà ce qu\'ils en ont fait.', chopper: 'Il saigne ! Je suis médecin ! Laissez-moi... Laissez-moi PASSER...', prince: 'Je n\'ai jamais refusé un repas à personne. ... Eux, je les laisserais avoir faim.' },
      feu: 'Pourquoi personne ne fait RIEN ? POURQUOI PERSONNE NE FAIT RIEN ?', glace: 'Regarde les gens. Ils savaient à quel moment se coucher.', ruse: 'J\'ai connu des monstres. Ils avaient au moins la politesse d\'en avoir l\'air.', coeur: 'Cet homme avait un nom. Quelqu\'un doit bien le savoir.', croc: 'La prochaine fois, je ne m\'agenouille pas.',
    },
    saba_vente: {
      persos: { zoro: '... J\'allais le faire. À une seconde près.', nami: 'Un amiral arrive. Un AMIRAL. ... Il aurait fallu taper plus fort.', usopp: 'On va tous MOURIR ! ... C\'était MAGNIFIQUE ! On va tous MOURIR !', robin: 'Le monde vient de changer un peu de forme.', prince: 'Bien. Maintenant, qui a la clef de ce collier ?', franky: 'Vous avez entendu ce BRUIT ? Ça, c\'était un coup de poing SUPER !', brook: 'J\'en ai eu la chair de poule ! ... Vous m\'avez compris.', chopper: 'Hachi ! Hachi, tiens bon ! Laissez passer, je suis MÉDECIN !' },
      feu: 'OUAIS ! ENCORE ! Il y en a DEUX autres !', glace: 'Dix minutes avant la Marine. Trente avant l\'amiral. On y va.', ruse: 'Cinq cents millions pour elle. Et nous, maintenant, on vaut combien ?', coeur: 'Merci. Quelqu\'un devait le faire. Merci.', croc: 'ENFIN.',
    },
    saba_rayleigh: {
      persos: { usopp: 'Le trésor ! Est-ce qu\'il existe ? Est-ce qu\'il est vraiment AU BOUT ? Dites-le ! ... Non ! Ne dites RIEN !', nami: 'Il sait TOUT. Il est assis là, il boit du rhum, et il sait tout.', robin: 'Le Siècle perdu. Vous savez ce qui s\'est passé. ... Non. Merci. Je préfère le lire moi-même.', zoro: 'Le bras droit du Roi. ... Il a une bonne garde, même assis.', brook: 'Je n\'étais déjà plus tout jeune quand cet homme a pris la mer. C\'est très vexant.' },
      feu: 'Il a vu la DERNIÈRE ÎLE ! Il l\'a VUE ! Et il triche aux DÉS !', glace: 'Il s\'est rendu. On nous a raconté l\'inverse toute notre vie.', ruse: 'Un homme qui connaît la fin du livre, et qui ne la raconte pas. C\'est rare.', coeur: 'Il sourit, quand il parle de lui. Comme si c\'était hier.', croc: 'Pas besoin qu\'on me dise ce qu\'il y a au bout. J\'irai voir.',
    },
    saba_rayleigh_barre: { // Rayleigh tient la barre : c'est lui qui vient de raconter
      persos: { usopp: 'Et... et le TRÉSOR ? Est-ce qu\'il... NON ! Rien ! Personne n\'a rien demandé !', nami: 'Tout ce temps. Tout ce temps à la même table, et pas UN mot.', robin: 'Le Siècle perdu, aussi ? ... Non. Merci. Je préfère le lire moi-même.', zoro: 'Le bras droit du Roi. ... Je me disais bien, pour la garde.', brook: 'Moi aussi, j\'étais jeune à cette époque. Personne ne me demande jamais rien.' },
      feu: 'ON A NAVIGUÉ AVEC LUI ! Depuis le DÉBUT ! Et personne n\'a rien DIT !', glace: 'Ça explique le calme.', ruse: 'Et nous qui lui faisions éplucher les patates.', coeur: 'Ça a dû être lourd, de garder ça pour soi.', croc: 'Pas besoin qu\'on me dise ce qu\'il y a au bout. J\'irai voir.',
    },
    saba_px_barre: { // Kuma tient la barre : la machine a son visage
      persos: { chopper: 'Il n\'a pas d\'odeur ! Il sent le MÉTAL ! Ce n\'est PAS notre capitaine !', franky: 'Le même visage ! La même taille ! Et des rayons, par la BOUCHE ! ... Oh. Il nous vise.', usopp: 'Il y en a DEUX ! Lequel est le nôtre ? CELUI QUI NE TIRE PAS ! D\'accord !' },
      feu: 'Il a tiré un RAYON ! Avec la BOUCHE !', glace: 'Il recharge entre deux tirs. Comptez.', ruse: 'S\'il y a un PX-4, je préfère ne pas penser aux trois premiers.', coeur: 'Le même visage. Et personne dedans.', croc: 'Du métal ? Ça se plie.',
    },
    saba_px: {
      persos: { chopper: 'Il n\'a pas d\'odeur ! Il sent le MÉTAL ! Ce n\'est pas lui !', franky: 'Des rayons ! Par la BOUCHE ! C\'est du travail de GÉNIE ! ... Oh. Il nous vise.', usopp: 'Encore LUI ? Une deuxième fois ? Il est venu nous RÉCLAMER ?' },
      feu: 'Il a tiré un RAYON ! Avec la BOUCHE !', glace: 'Il recharge entre deux tirs. Comptez.', ruse: 'S\'il y a un PX-4, je préfère ne pas penser aux trois premiers.', coeur: 'Il ne cligne pas des yeux. Le vrai non plus. Mais ce n\'est pas pareil.', croc: 'Du métal ? Ça se plie.',
    },
    saba_fuite: {
      persos: { zoro: '(Il ne tient plus debout. Il a rouvert toutes ses blessures. Il cherche encore son sabre par terre.)', usopp: 'Courir ! Je sais faire ! Suivez-moi ! JE SAIS FAIRE !', nami: 'Dans trois jours ! Tous ! J\'ai dit TOUS !', prince: 'Prenez les blessés. Je vous rattrape. Je vous rattrape TOUJOURS.', chopper: 'Personne ne reste derrière ! PERSONNE !' },
      feu: 'On va se retrouver ! Hein ? HEIN ?', glace: 'Trois directions. Ils ne peuvent pas suivre tout le monde.', ruse: 'Pour une fois, tout le monde est d\'accord avec mon plan.', coeur: 'Ne regardez pas en arrière. Tenez-vous la main.', croc: 'Je déteste courir. ... Je cours.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_SABAODY;
