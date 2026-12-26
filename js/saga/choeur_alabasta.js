// Les repliques de l'equipage a Alabasta, de la croix au bras jusqu'a la nouvelle passagere. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_ALABASTA = (function () {
  'use strict';
  return {
    alabasta_croix: {
      persos: { zoro: 'Une croix, et un bandage par-dessus. S\'il copie le bandage, il ne saura pas ce qu\'il y a dessous.', usopp: 'C\'est MOI qui ai fourni l\'encre ! Elle tient trois ans ! Enfin, trois jours. Sûr.', nami: 'Moi aussi, il a touché ma joue. Donc quelque part, il y a un danseur qui a ma figure. Ça se paie, ça.', chopper: 'On a tous le même dessin ! Même moi ! J\'ai dû raser un petit peu !' },
      feu: 'Plus gros ! Fais-la PLUS GROS, la croix !', glace: 'Bien. On ne se croira plus sur parole.', ruse: 'Et on ne dit à personne ce qu\'il y a dessous. Même pas entre nous. Surtout pas entre nous.', coeur: 'Ça chatouille. ... Je crois que je vais la garder longtemps.', croc: 'Si je croise ma propre tête, je cogne. Croix ou pas.',
    },
    alabasta_marines: {
      persos: { smoker: 'Ce sont MES hommes. ... Vous avez trois secondes pour ne pas m\'avoir vu.', nami: 'On n\'a même pas eu le temps de faire les courses ! Dix minutes, c\'est trop demander ?', usopp: 'Je m\'occupe des trois du fond ! Il n\'y en a pas ? Parfait ! Alors je m\'en occupe !' },
      feu: 'Trois semaines de mer pour nous voir ? On va leur en donner pour leur argent !', glace: 'Vite. Les autres arrivent.', ruse: 'Ils bloquent le quai et pas les toits. Notez-le pour plus tard.', coeur: 'Ils ont l\'air malades, les pauvres. On frappe doucement ?', croc: 'Encore de la fumée. Je déteste la fumée.',
    },
    alabasta_poudre: {
      persos: { chopper: 'Sans pluie, il n\'y a pas de plantes. Sans plantes, pas de remèdes. Il n\'a pas volé que l\'eau.', nami: 'Une poudre qui force le nuage à lâcher sa pluie trop tôt. Celle des autres. C\'est du vol à main levée. Dans le CIEL.', zoro: 'On lui serre la main dans la rue, à ce type. Moi, je lui serrerai autre chose.' },
      feu: 'Il est où, ce héros ? Il est OÙ ?', glace: 'Une ville entière. Et pas un coup de feu.', ruse: 'Accuser l\'autre de ce qu\'on fait soi-même. C\'est vieux, et ça marche toujours.', coeur: 'Il y a encore des dessins d\'enfants sur les murs.', croc: 'Même moi, je n\'aurais pas osé la soif. C\'est long, la soif.',
    },
    alabasta_billions: {
      persos: { usopp: 'Dix millions par tête ? La mienne vaut CENT ! Je veux dire : zéro ! ZÉRO, messieurs !', prince: 'Messieurs, vous marchez sur un jardin. Il est sec, mais c\'est un jardin.', zoro: 'Ils sont trois. J\'ai trois sabres. Quelqu\'un a bien fait les choses.' },
      feu: 'Venez tous en même temps, ça ira plus vite !', glace: 'Trois. Le tireur d\'abord.', ruse: 'Ils nous attendaient. Donc quelqu\'un leur a dit par où on passerait.', coeur: 'On n\'a pas le temps de se battre. ... On va le prendre quand même.', croc: 'Un acompte. Gentil de leur part.',
    },
    alabasta_toto: {
      persos: { chopper: 'Il a les mains en sang, et il ne le sait même pas. Donnez-moi mon sac.', zoro: 'Donne ta pelle, grand-père. Va t\'asseoir.', prince: 'Il a refait les lits pour des gens qui ne viennent plus. ... Je fais la cuisine, ce soir.' },
      feu: 'On creuse ! On creuse jusqu\'à la MER s\'il faut !', glace: 'Le sable est plus sombre, au fond. Il a raison.', ruse: 'Un million d\'hommes suivent son fils, et c\'est le père qui a compris. Quelle misère.', coeur: 'Asseyez-vous, Toto. C\'est notre tour.', croc: 'Vieux fou. ... Passe-moi cette pelle.',
    },
    alabasta_dispute: {
      persos: { zoro: 'Enfin. Elle a crié. Il était temps que quelqu\'un le fasse.', nami: 'Elle porte son pays toute seule depuis deux ans. Ce soir, on est plusieurs à porter.', usopp: 'J\'ai peur. Mais je viens. C\'est ma spécialité : avoir peur, et venir.', chopper: 'Il ne faut pas se battre entre amis ! ... Ah. C\'était ÇA, être amis ?' },
      feu: 'Rainbase ! Tout droit ! On ne s\'arrête plus !', glace: 'Une journée de marche. On part maintenant, avant le soleil.', ruse: 'Il attend une armée et une révolte. Il n\'attend pas une poignée de pirates en colère.', coeur: 'Allez, viens là. On pleure un coup, et après, on y va.', croc: 'Voilà. ÇA, c\'est un plan. On va le chercher chez lui.',
    },
    alabasta_fleches: {
      persos: { nami: 'Ne me dites pas que vous allez suivre la flèche. NE ME DITES PAS que vous allez suivre la flèche.', zoro: 'À droite. ... C\'est par où, la droite ?', usopp: 'C\'est un piège. C\'est écrit « piège » avec d\'autres lettres. Personne ne m\'écoute. J\'arrive.', luffy: 'Pirates ! C\'est NOUS ! Ils nous connaissent déjà, ici ! Trop sympa !' },
      feu: 'Il y a une flèche exprès pour nous ! On y va !', glace: 'Deux portes. Il se moque de nous.', ruse: 'Soit c\'est très bête, soit c\'est très malin. Le problème, c\'est que ça marche dans les deux cas.', coeur: 'Il y a un tapis tout propre. Vous êtes sûrs, pour les bottes ?', croc: 'Je n\'aime pas qu\'un mur me dise où aller.',
    },
    alabasta_piege: {
      persos: { nami: 'J\'avais DIT de ne pas suivre la flèche !', zoro: 'Le granit marin, ça ne se coupe pas. Pas encore.', usopp: 'Au moins, on est tous ensemble ! ... C\'est exactement ÇA, le problème !' },
      feu: 'Sors-nous de là et viens te battre ! LÂCHE !', glace: 'L\'eau monte d\'un doigt par minute. On a une heure.', ruse: 'Il a dit « huit heures ». Quand on est sûr de gagner, on parle trop. Retenez tout.', coeur: 'Il a affamé tout un pays, et il SOURIT.', croc: 'Je vais lui faire manger sa clé. Et son crocodile. Et sa banane.',
    },
    alabasta_cire: {
      persos: { zoro: 'Je peux te couper un tout petit bout. Pour t\'aider à réfléchir.', nami: 'Écoute-moi bien, la coiffure. L\'eau monte. Tu ne sais pas nager non plus.', usopp: 'Un grand artiste comme toi ? Je ne te crois pas capable. Non, vraiment. Une clé, c\'est TROP dur.' },
      feu: 'Allez, tu es fort pour les clés, non ? Une CLÉ !', glace: 'Il a deux minutes. Nous aussi.', ruse: 'Il t\'a jeté aux crocodiles. Tu ne voudrais pas voir sa figure, quand il trouvera la cage vide ?', coeur: 'S\'il te plaît. Des gens vont mourir, dehors.', croc: 'La clé. Ou je te rends au crocodile. Il a l\'air d\'avoir encore faim.',
    },
    alabasta_croco: {
      persos: { zoro: 'Trois minutes, c\'est ce qu\'il faut aux autres pour passer la dune. On les lui prend.', robin: 'Il ne se bat jamais au hasard. Regardez sa main droite. Pas le crochet : la DROITE.', smoker: 'Il est en sable. Je suis en fumée. On pourrait y passer dix ans.', crocodile: 'Ce type a mon manteau, mon cigare et mon sourire. Il ne les mérite pas.' },
      feu: 'Personne ne passe ! On te tient ici, et les autres courent !', glace: 'Il ne saigne pas. On frappe pour gagner du temps, pas pour gagner.', ruse: 'On n\'a pas besoin de le battre. Juste de l\'agacer très fort, pendant trois manches.', coeur: 'Courez, vous autres ! Ne vous retournez pas !', croc: 'Quatre minutes de retard ? Compte-m\'en DIX.',
    },
    alabasta_mr2: {
      persos: { prince: 'Un danseur qui se bat avec les pieds. Il touche à MON domaine. Je suis vexé.', usopp: 'Il avait MON nez ! Il l\'avait très bien fait ! C\'est ça, le pire !', nami: 'Il a dansé avec nous, il a ri avec nous. Je déteste quand ils sont gentils.' },
      feu: 'On danse ? D\'accord ! Mais c\'est moi qui mène !', glace: 'Il frappe toujours sur le troisième temps.', ruse: 'S\'il prend la figure d\'un ami, regardez le bras. Pas les yeux. LE BRAS.', coeur: 'On n\'est pas obligés. Il pourrait juste... changer de camp ? Non ? Non.', croc: 'Je vais lui froisser les cygnes.',
    },
    alabasta_mr1: {
      persos: { zoro: 'De l\'acier. Depuis le temps que j\'attends d\'apprendre à le couper. Laissez-moi passer devant.', tashigi: 'Tout son corps est une lame, et il n\'en respecte aucune. C\'est triste.', prince: 'L\'acier, ça chauffe, ça se plie. J\'ai cassé des casseroles plus dures que lui.' },
      feu: 'Il est en métal ? Alors ça va sonner !', glace: 'Il respire. Donc il y a un endroit où ce n\'est pas de l\'acier.', ruse: 'Un mur, ça ne se contourne pas. Un homme qui se prend pour un mur, si.', coeur: 'Il ne nous en veut même pas. Il fait son travail. C\'est ça qui me fait froid.', croc: 'Je n\'ai jamais mangé de sabre. Il y a un début à tout.',
    },
    alabasta_tour: {
      persos: { nami: 'Les nuages sont hauts, le vent est à l\'ouest. Si ça explose ici, il n\'y a plus de ville. MONTEZ !', prince: 'Je te lance. Je vise bien. Ne regarde pas en bas.', zoro: 'Grimpe sur ma lame. Je te relance. Ne discute pas.', chopper: 'Je peux grandir et te porter ! Mets ton pied sur ma tête ! Sur ma TÊTE !' },
      feu: 'Trois minutes ? C\'est LARGE ! Accroche-toi !', glace: 'Vingt-deux mètres. Trois relais suffisent.', ruse: 'L\'escalier est de l\'autre côté. Donc on ne prend pas l\'escalier.', coeur: 'Fais attention à toi. FAIS ATTENTION À TOI !', croc: 'Je te lance. Si tu tombes, je te relance.',
    },
    alabasta_courte: {
      persos: { usopp: 'C\'est mon plan ! Je l\'appelle « l\'escalier humain d\'Usopp » ! Aïe. C\'est moi, l\'escalier.', chopper: 'Encore un peu ! Je te tiens ! JE TE TIENS !', prince: 'Bon vol, capitaine.' },
      feu: 'VAS-Y !', glace: 'Maintenant.', ruse: 'Le cadran s\'ouvre vers l\'extérieur. Tire, ne pousse pas !', coeur: 'On est tous en dessous ! On te rattrape !', croc: 'Dépêche-toi, tu pèses une TONNE !',
    },
    alabasta_tombeau: {
      persos: { robin: 'Tu m\'as promis une pierre, Crocodile. Tu n\'as jamais tenu une seule promesse. Pas une.', pell: 'J\'ai volé assez haut pour voir tout ce que tu as pris. On vient le reprendre.', ace: 'J\'ai un frère qui aurait dit : je vais te botter les fesses. Je trouve que ça résume.', koza: 'J\'ai levé une armée contre le mauvais homme. À CAUSE DE TOI.', crocodile: 'Me regarder perdre. Voilà un spectacle que je ne paierai pas deux fois.' },
      feu: 'Moi, je les entends, ses cris ! Et je suis venu lui répondre !', glace: 'Le sable mouillé garde la forme. Même la sienne.', ruse: 'Une heure pour vider un homme. Une seconde pour renverser un tonneau. Il a mal calculé.', coeur: 'Tu lui as tout pris. Son père, son peuple, sa pluie. Rends-les.', croc: 'Je n\'ai pas dormi, je n\'ai pas bu, et j\'ai du sable PARTOUT. À nous deux.',
    },
    alabasta_bonclay: {
      persos: { usopp: 'Il a pris MA figure ! Il a pris ma figure pour avoir l\'air COURAGEUX ! ... Bon Claaaay !', chopper: 'On ne t\'oubliera PAS ! JAMAIS !', prince: 'Quel type. Il danse mal, et c\'est le plus beau départ que j\'aie jamais vu.', zoro: '... Un homme.', mr2: 'Ce numéro ! CE NUMÉRO ! J\'en ai les cils qui coulent !' },
      feu: 'BON CLAAAY !', glace: 'Il savait en partant.', ruse: 'Il a choisi son camp au pire moment possible. C\'est comme ça qu\'on reconnaît les bons.', coeur: 'Merci. MERCI !', croc: 'J\'ai une poussière dans l\'œil. Une GROSSE.',
    },
    alabasta_robin: {
      persos: { zoro: 'Non. Elle était de leur côté. Je la garde à l\'œil. Les deux yeux.', nami: 'On ne garde pas une criminelle à bord ! ... Ce sont des bijoux ? De CROCODILE ? Bienvenue, grande sœur !', prince: 'Mademoiselle, ma cuisine, mon cœur et ma réserve de thé sont à vous.', usopp: 'Question numéro un ! Votre métier ! « Archéologue » ? Très bien. Numéro deux ! « Assassinats » ? ... Question numéro TROIS !', chopper: 'Il y a des mains qui poussent sur la table ! Elles me CHATOUILLENT !' },
      feu: 'Elle n\'est pas méchante, ça se voit ! Allez, à table !', glace: 'Elle aurait pu nous tuer deux fois. Elle ne l\'a pas fait.', ruse: 'Quelqu\'un qui n\'a nulle part où aller ne ment pas sur ça.', coeur: 'Tu as mangé ? Assieds-toi. On parlera après.', croc: 'Une seule feuille de travers, et tu nages.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_ALABASTA;
