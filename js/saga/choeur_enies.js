// Les repliques de l'equipage a Enies Lobby. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_ENIES = (function () {
  'use strict';
  return {
    enies_train: {
      persos: { zoro: 'Trois murs. Un seul train. C\'est honnête.', nami: 'Je ne reprendrai plus JAMAIS le train. Jamais. Bon. Par où ?', prince: 'Tenez bon, là-bas. Votre chevalier arrive. Avec soixante imbéciles.', chopper: 'Personne n\'est blessé ? PERSONNE ? On a traversé un MUR !', vivi: 'Dix mille gardes. À Alabasta, ils étaient un million. On s\'habitue.' },
      feu: 'ON EST LÀ ! VOUS NOUS ENTENDEZ ? ON EST LÀ !', glace: 'Une grande porte, une place, un tribunal, une tour. Tout droit.', ruse: 'La surprise a duré quatre secondes. Il aurait fallu en profiter.', coeur: 'Tenez bon, là-bas. On arrive.', croc: 'Dix mille. Il faudra faire la queue.',
    },
    enies_porte: {
      persos: { zoro: 'Il parle beaucoup, pour quelqu\'un qui est sur mon chemin.', nami: 'Poussez-vous. S\'il vous plaît. Je suis de TRÈS mauvaise humeur.', chopper: 'Il a l\'air fatigué. Il ne fait jamais nuit, ici : ils ne doivent jamais DORMIR !' },
      feu: 'On n\'est pas venus pour LUI ! Allez, on passe !', glace: 'Ils tremblent. Ils ont vu le train.', ruse: 'Imprenable depuis huit cents ans. Ça se fête.', coeur: 'On cherche juste nos amis. C\'est TOUT ce qu\'on veut.', croc: 'Le règlement. J\'ai toujours détesté le règlement.',
    },
    enies_toit: {
      persos: { zoro: 'Encore des portes. J\'en ai assez, des portes.', prince: 'Il m\'a servi un verre, il y a trois jours. Il était bon, en plus.', chopper: 'Il ne sent rien ! Il sort de NULLE PART et il ne sent RIEN !' },
      feu: 'Je la vois ! Là-bas ! Elle est dans la TOUR !', glace: 'Le toit est glissant à gauche. Le vent vient de derrière.', ruse: 'Un barman qui ferme tôt. Je me méfie.', coeur: 'Elle est tellement près. Juste en face.', croc: 'Fermé ? On va frapper, alors.',
    },
    enies_vivre: {
      persos: { zoro: 'Voilà. Il ne fallait pas plus long que ça.', nami: 'ENFIN ! Enfin, espèce d\'idiote ! Bouge pas ! On ARRIVE !', prince: 'Vous avez entendu ? Elle a dit « avec vous ». Elle a dit AVEC VOUS !', chopper: 'ROBIIIIN ! On vient ! On vient TOUT DE SUITE !', vivi: 'Moi aussi, un jour, j\'ai crié comme ça. Quelqu\'un m\'a entendue. C\'était vous.' },
      feu: 'OUAAAAIS ! VOILÀ ! C\'EST ÇA QU\'IL FALLAIT DIRE !', glace: 'Le monde entier, donc. Bien. C\'est noté.', ruse: 'On vient de déclarer la guerre à tout le monde. Je suis étonnamment calme.', coeur: '... (Quelqu\'un renifle. Puis tout le monde renifle.)', croc: 'C\'est tout ? C\'est TOUT ce qu\'elle voulait ? Alors on y va, bon sang !',
    },
    enies_vivre_barre: { // Robin tient la barre : c'est elle qui l'a crie
      persos: { zoro: 'Voilà. Il ne fallait pas plus long que ça.', nami: 'ENFIN ! Enfin ! Vingt ans pour dire trois mots !', prince: 'Vous avez entendu ? Elle a dit « avec vous ». Elle a dit AVEC VOUS !', chopper: 'Moi aussi ! Moi aussi, je veux qu\'on VIVE ! TOUS !' },
      feu: 'OUAAAAIS ! VOILÀ ! C\'EST ÇA QU\'IL FALLAIT DIRE !', glace: 'Le monde entier, donc. Bien. C\'est noté.', ruse: 'On vient de déclarer la guerre à tout le monde. Je suis étonnamment calme.', coeur: '... (Quelqu\'un renifle. Puis tout le monde renifle.)', croc: 'C\'est tout ? Alors on casse tout, et on rentre VIVANTS. Facile.',
    },
    enies_clef: {
      persos: { prince: 'Je ne frappe pas les dames. Je ne frappe PAS les dames. Quelqu\'un d\'autre, vite.', nami: 'Du savon ? Très bien. Laissez-moi celle-là.', chopper: 'Mes sabots GLISSENT !', zoro: 'Une clef par agent. On en prend une, on recommence.' },
      feu: 'La clef ! Je veux la CLEF !', glace: 'Ne touchez pas ses mains.', ruse: 'Et si c\'est la mauvaise clef ? ... Évidemment, que ce sera la mauvaise.', coeur: 'Vite. Elle nous attend.', croc: 'Je suis déjà propre. J\'ai pris un bain. Au printemps.',
    },
    enies_oups: {
      persos: { nami: 'Il a appelé DIX NAVIRES DE GUERRE. Contre lui-même. Par ERREUR.', zoro: 'Un idiot avec un escargot. C\'est pire qu\'un sabreur.', chopper: 'Il y a dix mille personnes, sur cette île ! Il faut les PRÉVENIR !', robin: 'Un Buster Call ne laisse rien. Ni les pierres. Ni les noms.' },
      feu: 'Raison de plus pour se DÉPÊCHER !', glace: 'Dix navires. Une demi-heure, peut-être moins.', ruse: 'Et moi qui croyais avoir déjà vu un mauvais chef.', coeur: 'Mais... ses propres soldats sont ici !', croc: 'Bon. Un pont, dix navires, et un crétin. Dans cet ordre.',
    },
    enies_clic: {
      persos: { robin: '... Merci. (Cette fois, ce n\'est pas un adieu.)', franky: 'AOW ! Du granit marin, et tu tiens encore debout ! SUPER !', zoro: 'Une bonne chose de faite. Derrière toi.', nami: 'Ne refaites JAMAIS ça. JAMAIS. Venez là.', chopper: 'Elle est froide ! Elle est maigre ! Elle est LÀ ! (Il ne lâche plus sa manche.)', prince: 'J\'ai gardé un repas au chaud. Trois jours que je le garde au chaud.' },
      feu: 'ÇA Y EST ! ÇA Y EST ! ON L\'A !', glace: 'Pas le temps. Il y a quelqu\'un, au bout du pont.', ruse: 'La troisième. C\'est TOUJOURS la dernière.', coeur: 'C\'est fini. C\'est fini, on est là.', croc: 'J\'ai de la poudre dans les yeux. C\'est de la POUDRE.',
    },
    enies_clic_barre: { // c'est Franky qu'on libere
      persos: { franky: 'AOW ! LIBRE ! Mes bras ! Ils ne m\'avaient jamais autant manqué !', zoro: 'Une bonne chose de faite. Derrière toi.', nami: 'Il pleure. Il pleure, et il dit que c\'est l\'huile.', chopper: 'Vite, du cola ! Il est tout PLAT !' },
      feu: 'ÇA Y EST ! ÇA Y EST ! ON L\'A !', glace: 'Pas le temps. Il y a quelqu\'un, au bout du pont.', ruse: 'La troisième. C\'est TOUJOURS la dernière.', coeur: 'C\'est fini. C\'est fini, on est là.', croc: 'J\'ai de la poudre dans les yeux. C\'est de la POUDRE.',
    },
    enies_merry: {
      persos: { nami: 'Il n\'y a personne à la barre. Il n\'y a PERSONNE à la barre !', zoro: '... Je savais qu\'il n\'avait pas fini.', prince: 'Même les hommes ne tiennent pas leurs promesses comme ça.', chopper: 'MERRY ! C\'est MERRY ! Il est VENU !', robin: 'Il est venu me chercher, moi aussi ? ... Lui aussi ?', franky: 'Un bateau qui vient chercher son équipage. Tom... Tom, tu aurais dû voir ça.' },
      feu: 'MERRYYYY ! SAUTEZ TOUS ! SAUTEZ !', glace: 'Il ne devrait même plus flotter.', ruse: 'Je n\'ai plus rien à dire. C\'est bien la première fois.', coeur: 'Bravo. Bravo, mon grand. Bravo.', croc: 'Le plus brave de nous tous, c\'est un MOUTON.',
    },
    enies_retour: {
      persos: { zoro: 'Il s\'est excusé d\'abord. C\'est bien. Maintenant, qu\'il monte.', nami: 'Tu nous as manqué, espèce de menteur ! Et tu me dois douze berrys !', prince: 'Il y a une assiette de trop depuis cinq jours. Elle va enfin servir.', chopper: 'USOOOOPP ! Tu sais, on a rencontré Sogeking ! Il était TROP FORT !', robin: 'Le tireur masqué m\'a sauvé la vie. Quelqu\'un pourrait le lui dire, s\'il le croise ?', franky: 'Je ne pleure PAS ! C\'est un trop-plein de COLA !' },
      feu: 'IL EST REVENU ! FESTIN ! FESTIN SUR L\'HERBE !', glace: 'Huit. Le compte est bon. Presque.', ruse: 'Très émouvant. Quelqu\'un surveille la Marine, derrière ?', coeur: 'Bienvenue à la maison.', croc: 'Bon. On peut y aller, maintenant ? J\'ai encore de la poudre dans les yeux.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_ENIES;
