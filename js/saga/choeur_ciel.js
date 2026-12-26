// Les repliques de l'equipage a Skypiea, de la mer blanche jusqu'a la redescente. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_CIEL = (function () {
  'use strict';
  return {
    ciel_mer: {
      persos: { nami: 'La carte dit vrai. On est sur la mer, et la mer est au-dessus de la mer. Je vais devoir inventer une couleur.', usopp: 'J\'ai voulu nager. Il n\'y a pas de FOND. J\'ai failli tomber DU CIEL en NAGEANT !', chopper: 'J\'ai mal aux oreilles et je suis très heureux ! C\'est normal ? Je suis médecin et je ne SAIS pas !', robin: 'Des gens vivent ici. Regardez, au loin : ce nuage a une porte.' },
      feu: 'On l\'a FAIT ! On est dans le CIEL !', glace: 'L\'air est mince. Respirez lentement.', ruse: 'Une mer que personne n\'a pillée. Je me sens bien.', coeur: 'C\'est tellement beau que j\'ai peur de parler trop fort.', croc: 'Même les nuages, ici, me regardent de haut.',
    },
    ciel_dials: {
      persos: { usopp: 'Un coquillage qui garde le VENT ? J\'en veux dix ! J\'en veux CENT ! Je vais construire des choses TERRIBLES !', nami: 'Une planche qui glisse toute seule, sans rames... Laissez-moi essayer. Juste une fois. Poussez-vous.', robin: 'Elle a eu peur en disant ce nom. Une vraie peur. De celles qu\'on apprend petit.' },
      feu: 'Un endroit INTERDIT ? Eh bien voilà, on sait où on va !', glace: 'Elle a regardé trois fois derrière elle.', ruse: 'Quand on dit « n\'y allez surtout pas », il y a toujours quelque chose qui brille.', coeur: 'Tout le monde sourit, ici. Un peu trop fort.', croc: 'Un dieu. Avec une adresse. Très pratique.',
    },
    ciel_berets: {
      persos: { nami: 'Dix MILLIARDS ? Le combat, alors. C\'est moins cher.', zoro: 'Ils rampent. Ils sont arrivés en RAMPANT.', prince: 'Un crime de deuxième catégorie, pour avoir dit bonjour à une dame ? J\'assume.' },
      feu: 'Deuxième catégorie ! Il y en a combien ? On vise la première !', glace: 'Leurs flèches sont attachées à des nuages. Curieux.', ruse: 'Une amende qu\'on ne peut pas payer, ce n\'est pas une amende. C\'est un piège.', coeur: 'On ne savait pas ! On peut s\'expliquer, non ?', croc: 'J\'ai déjà payé. Avec le poing. Gardez la monnaie.',
    },
    ciel_satori: {
      persos: { zoro: 'Il lit les coups avant qu\'ils partent. Bien. Alors on frappe sans y penser.', usopp: 'Il a dit « dix chances sur cent ». DIX ! J\'ai toujours été très mauvais en chance !', robin: 'Il ne prédit rien. Il écoute. C\'est très différent, et très intéressant.' },
      feu: 'Il sait où on frappe ? On va frapper PARTOUT !', glace: 'Il parle trop pour bien écouter.', ruse: 'S\'il entend ce qu\'on pense... pensez à de la soupe.', coeur: 'Ne touchez pas aux boules ! Aucune ! Même les jolies !', croc: 'Il est rond, il rit, il roule. Je vais adorer.',
    },
    ciel_camp: {
      persos: { robin: 'La moitié d\'une île, posée sur un nuage. Noland a cherché dans la mer. Il fallait lever la tête.', nami: 'De l\'or. Une CITÉ. Demain. Dormez, tous. Dormez VITE.', prince: 'C\'est prêt ! Bouillon de noix, viande de crevette géante, et un caillou chaud pour la digestion.', chopper: 'On campe ! On campe POUR DE VRAI ! Est-ce qu\'on raconte des histoires qui font peur ?', usopp: 'Moi, ce navire, je le connais clou par clou. Il tiendra. Il tiendra encore, vous verrez.' },
      feu: 'On ne va PAS se coucher sans un feu de camp !', glace: 'Des yeux, dans les fourrés. Ils ont faim, c\'est tout.', ruse: 'De l\'or que tout le monde croit au fond de l\'eau. C\'est le mieux gardé du monde.', coeur: 'Il faudra le lui dire, à Cricket. D\'une façon ou d\'une autre.', croc: 'Quatre cents ans qu\'on se bat pour ce caillou. Demain, ce sera vite réglé.',
    },
    ciel_wyper: {
      persos: { zoro: 'Il ne se bat pas pour gagner. Il se bat pour rentrer chez lui. Méfiance.', robin: 'Il protège une ville qu\'il n\'a jamais vue. J\'ai de la peine à lui en vouloir.', calgara: 'Ce regard-là. Je l\'ai vu dans l\'eau de la rivière, il y a très longtemps. C\'était le mien.' },
      feu: 'On n\'est pas venus la PRENDRE, ta ville ! On est venus la VOIR !', glace: 'Il est blessé, et il tient debout. Attention au canon.', ruse: 'L\'ennemi de notre ennemi... nous tire dessus quand même. Bon.', coeur: 'On veut la même chose, lui et nous ! Il ne le sait pas encore !', croc: 'Celui-là, il a de vraies dents. Enfin.',
    },
    ciel_kamakiri: {
      persos: { zoro: 'Des gens qui obéissent à une promesse. Ce sont les plus durs à arrêter.', robin: 'Ils ne sont pas en colère. Ils sont perdus. Personne ne leur a dit que la guerre pouvait finir.' },
      feu: 'On ne vient rien vous prendre ! On vient voir la VILLE !', glace: 'Des arbalètes dans les ruines. Restez à couvert.', ruse: 'Se faire tirer dessus par la famille. Ça me rappelle les repas de fête.', coeur: 'Personne ne veut vous faire de mal ! Vraiment personne !', croc: 'Ils tremblent, mais ils visent. Respect.',
    },
    ciel_nola: {
      persos: { usopp: 'Il est plus long que la RUE ! Il est plus long que les VACANCES !', chopper: 'Il ne dit pas « je vais te manger ». Il dit « où êtes-vous ? ». Il le répète. Il pleure !', zoro: 'Ça se coupe ? ... Quoi ? Je demande.' },
      feu: 'Tenez bon ! Il va se fatiguer avant nous !', glace: 'Il ne vise personne. Il se cogne. Restez loin de la queue.', ruse: 'S\'il a avalé la moitié de la ville, il a avalé la moitié de l\'or. Je réfléchis à voix haute.', coeur: 'Ne lui faites pas de mal ! Regardez ses yeux !', croc: 'Pleure un bon coup, le ver de terre. On est là.',
    },
    ciel_dieu: {
      persos: { nami: 'La LUNE ? Tout cet or, pour aller sur la LUNE ?', zoro: 'Un dieu qui compte ses victimes. J\'ai connu des bouchers mieux élevés.', robin: 'L\'histoire est pleine de gens qui se prenaient pour Dieu. On ne les retrouve que dans les ruines.', wyper: 'ENERU ! Regarde-moi. Regarde-moi bien. Je suis celui que tu as oublié de compter.' },
      feu: 'Je n\'ai jamais vu un dieu avec une tête aussi agaçante !', glace: 'La foudre va plus vite que le regard. Mais il parle, avant. Il parle toujours, avant.', ruse: 'Il ment sur un point : un dieu n\'aurait pas besoin d\'un bateau.', coeur: 'Il y a des gens, là-bas ! Des enfants ! Il ne peut pas !', croc: 'Yaha-quoi ? Rends-moi ce rire, il ne te va pas.',
    },
    ciel_cloche: {
      persos: { nami: 'Elle sonne. Elle SONNE ! Tu l\'entends, Cricket ? Vieux têtu ! TU L\'ENTENDS ?', robin: '« La vérité, au son de la grande cloche. » Quatre cents ans de silence, et ça tient en une note.', usopp: 'Je pleure pas. C\'est le ciel. C\'est très HUMIDE, le ciel.', chopper: 'Tout le monde pleure ! Moi aussi ! C\'est contagieux ! C\'est une bonne maladie !' },
      feu: 'PLUS FORT ! Il faut qu\'on l\'entende d\'en BAS !', glace: '... Voilà. C\'est dit.', ruse: 'C\'est l\'or le plus bruyant du monde. Je ne regrette même pas de le laisser. Presque pas.', coeur: 'Écoutez. Plus personne ne se bat.', croc: 'Il a eu la sonnette. Je préfère ça à une amende.',
    },
    ciel_depart: {
      persos: { nami: 'Ils ont une colonne en or grande comme le mât. Et ils COURENT vers nous. Ils sont furieux. On court. On court !', zoro: 'On a pris combien ? ... Tout ça ? Bon. Courez.' },
      feu: 'On reviendra ! Je ne sais pas comment, mais on reviendra !', glace: 'La sortie est à l\'est. Elle est en pente.', ruse: 'Le sac est plein. On sourit, on salue, on marche. Puis on ne marche plus du tout.', coeur: 'Merci pour les nuages. Merci pour la harpe. Merci pour tout.', croc: 'Un dieu en moins. Bonne semaine.',
    },
    ciel_retour: {
      persos: { usopp: 'Le Merry a VOLÉ. Vous avez vu ? Il a volé deux fois. Il est un peu fatigué, c\'est tout. C\'est normal, d\'être fatigué.', nami: 'L\'aiguille s\'est remise à plat. La prochaine île... elle est droit devant. Et j\'ai de quoi refaire tout le navire à neuf.', prince: 'On entend encore la cloche. Mangeons en silence, pour une fois.' },
      feu: 'ENCORE ! On remonte et on RECOMMENCE !', glace: 'Le Merry grince. Un peu plus qu\'avant.', ruse: 'Un sac d\'or, un navire à réparer. Il nous faut une ville de charpentiers.', coeur: 'Je l\'entends encore. Et vous ?', croc: 'Enfin une mer qui mouille.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_CIEL;
