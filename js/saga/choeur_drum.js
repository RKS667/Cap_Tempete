// Les repliques de l'equipage, de la fievre de Nami jusqu'aux cerisiers de Drum. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_DRUM = (function () {
  'use strict';
  return {
    drum_fievre: {
      persos: { prince: 'J\'ai fait onze bouillons. ONZE. Aucun ne fait baisser la fièvre. Je ne sais rien faire d\'autre, moi.', zoro: 'Je monte la garde. Contre quoi ? Je ne sais pas. Mais je la monte.', usopp: 'J\'ai la maladie de « quand-quelqu\'un-est-malade-j\'ai-peur ». Elle est vraie, celle-là.', luffy: 'On lui donne de la viande ? La viande, ça soigne tout ! ... Non ? Alors on trouve un médecin !', chopper: 'Quarante et un, ce n\'est PAS une piqûre de moustique ! De l\'eau, du froid, et on ne la bouge plus !' },
      feu: 'Un médecin ! N\'importe lequel ! Même un mauvais ! On en trouvera un, je le JURE !', glace: 'Le cap est bon. Le vent aussi. Il ne manque que du temps.', ruse: 'Ça fait trois îles qu\'on passe sans se demander qui soigne qui. On a été idiots. Moi compris.', coeur: 'Changez l\'eau. Doucement. Et parlez-lui, même si elle dort. Ça compte.', croc: 'Personne ne meurt sur ce navire sans demander la permission.',
    },
    drum_fusils: {
      persos: { usopp: 'Vingt fusils ! Je les ai comptés ! Vingt et un ! Il y en avait un derrière l\'arbre !', zoro: 'Trois sabres, vingt fusils. Ça se fait. ... Mais ce n\'est pas ce qu\'on est venus faire.', prince: 'Ils ont touché Vivi. Retenez-moi. ... Non. Ne me retenez pas. Je me retiens tout seul.', vivi: 'Si on se bat ici, qui la soignera ? Baissez vos armes. S\'il vous plaît. Je vais bien.' },
      feu: 'On n\'est pas venus se battre ! ... On PEUT, hein ! Mais on n\'est pas venus pour ça !', glace: 'Leurs mains tremblent. Ils ont plus peur que nous.', ruse: 'Ils visent mal exprès. Regardez les canons : trop hauts. Ils veulent qu\'on parte, pas qu\'on meure.', coeur: 'Ils ont perdu quelque chose, ces gens. Ça se voit à leur façon de tenir la porte.', croc: 'Un mot, et je les couche. ... D\'accord. PAS un mot, alors.',
    },
    drum_medecin: {
      persos: { usopp: 'Au sommet de la PLUS HAUTE ? Il n\'y en avait pas une au sommet d\'un escalier ?', prince: 'Cent quarante ans passés... Une dame est une dame. J\'apporterai des fleurs.', zoro: 'Une falaise. Bien. Ça fera un entraînement.', vivi: 'Un roi qui a fui le premier... Mon père dort devant sa porte quand le peuple a soif. Ce n\'est pas le même métier.' },
      feu: 'Alors on GRIMPE ! C\'est où, le début ?', glace: 'Trois jours. On en mettra un.', ruse: 'Un pays où un seul homme a gardé tous les médecins. Pas bête, si on n\'a pas de cœur.', coeur: 'Et vous tenez debout, vous, depuis tout ce temps ? Qui s\'occupe de VOUS, Dalton ?', croc: 'Un roi qui court. J\'ai hâte de le voir s\'essouffler.',
    },
    drum_eclaireurs: {
      persos: { prince: 'Ils ont marché sur la soupe d\'une vieille dame. C\'est noté.', zoro: 'Enfin quelqu\'un qu\'on a le droit de frapper.', usopp: 'Je vous couvre ! De loin ! De TRÈS loin !' },
      feu: 'Personne ne mange les maisons des gens ! PERSONNE !', glace: 'Trois. Ce sera court.', ruse: 'Ils avancent droit dans la neige fraîche. On voit leurs pas, ils ne voient pas les nôtres.', coeur: 'Rentrez, tous ! Fermez les volets ! On s\'en occupe !', croc: 'Des éclaireurs ? Parfait. J\'avais envie d\'éteindre quelque chose.',
    },
    drum_corde: {
      persos: { prince: 'Je monte aussi. Si tu tombes, je serai dessous. C\'est tout ce que j\'ai à dire.', zoro: 'Je garde le navire. Serre bien le nœud. ... Serre-le encore.', usopp: 'Je monte avec vous. Jusqu\'à la paroi. Après, quelqu\'un devra surveiller le bas. Quelqu\'un de COURAGEUX.', luffy: 'Moi, je peux grimper avec les dents ! J\'ai déjà essayé !' },
      feu: 'On sera en haut avant la nuit ! Et on redescendra en luge !', glace: 'Un seul choc, et c\'est fini. Alors pas un seul choc.', ruse: 'Deux tours sous les bras, un sous les genoux. Et le nœud devant, que tu puisses le voir.', coeur: 'Mets aussi mon écharpe. Oui, j\'ai froid. Mets-la quand même.', croc: 'Si la montagne râle, dis-lui que je passe après.',
    },
    drum_lapahn: {
      persos: { prince: 'Un lapin pareil, c\'est un civet pour quarante. ... Il m\'a entendu. Il m\'a ENTENDU.', usopp: 'Un lapin, ça mange de la salade ! Pourquoi il a des BRAS ?', luffy: 'Trop bien ! Un lapin qui fait du karaté !' },
      feu: 'Il a mordu ma botte ! Il est minuscule et il a mordu ma BOTTE ! Je l\'adore !', glace: 'Ne bougez plus. Écoutez la neige.', ruse: 'Une pente, de la neige fraîche, et vingt lapins de trois cents kilos qui sautent. Qui a compris ?', coeur: 'Il ne fallait pas pousser le petit. On aurait fait pareil, à leur place.', croc: 'Des lapins ! Je ne vais pas courir devant des LAPINS ! ... Je cours.',
    },
    drum_creuser: {
      persos: { zoro: 'Il respire. Il va être insupportable quand il saura qu\'on l\'a sorti de là.', luffy: 'Je l\'ai ! Je le tiens ! On ne lâche pas ! On ne lâche JAMAIS !' },
      feu: 'Allez, debout ! Tu dormiras en haut ! Il y a un CHÂTEAU !', glace: 'Il a le dos touché. Ne le plie pas.', ruse: 'Il l\'a fait exprès. Il a compté les pas, il a compté les gens, et il a su qu\'il en manquait un.', coeur: 'Tout va bien, on est là. On est là. Frottez-lui les mains !', croc: 'Crétin. ... Doucement, avec sa tête.',
    },
    drum_oreilles: {
      persos: { usopp: 'On ne va pas... Si. On va le faire. Je le savais. On fait TOUJOURS ça.', zoro: 'Fais vite.' },
      feu: 'Il a un petit qui pleure ! On ne va pas le laisser comme ça !', glace: 'Dix secondes. Pas une de plus.', ruse: 'Il va nous mordre pour nous remercier. Je prends les paris.', coeur: 'Un parent, c\'est un parent. Tire !', croc: 'Il nous a jeté une montagne dessus. ... Bon. Il a du style.',
    },
    drum_barrage: {
      persos: { wapol: 'Ce gros type... Quelle prestance. Quelle mâchoire. ... Attendez.', zoro: 'Avance. Ne le regarde même pas.' },
      feu: 'Pousse-toi, gros plein de soupe ! On n\'a PAS LE TEMPS !', glace: 'Il parle. Nous, on marche.', ruse: 'Il a besoin qu\'on ait peur. Ne lui donne pas ça.', coeur: 'Vous avez vu qui il porte ? Vous l\'avez VU ? Laissez passer !', croc: 'Retiens bien ta figure, le roi. Je reviendrai la chercher.',
    },
    drum_kureha: {
      persos: { usopp: 'La moitié du TRÉSOR ? On a un trésor ? Depuis QUAND on a un trésor ?', prince: 'Madame. Vous ne les faites pas. Pas du tout. Cent dix, au plus.', zoro: 'On paiera. Un jour.' },
      feu: 'Vous l\'avez SAUVÉE ! Vous êtes la meilleure sorcière du monde !', glace: 'Elle vivra. Le reste se discute.', ruse: 'La moitié d\'un trésor qu\'on n\'a pas. Le compte est vite fait. Topez là.', coeur: 'Merci. Merci. Je ne trouve rien de mieux. Merci.', croc: 'La vieille a un couteau dans chaque main. Je l\'aime bien.',
    },
    drum_renne: {
      persos: { prince: 'De la viande de renne. En civet. Avec des airelles. ... Il parle ? Ah. Alors sans airelles.', luffy: 'Un renne qui PARLE ! C\'est décidé, il vient avec nous !', usopp: 'Un... un MONSTRE ! ... Pardon. Non. Attends. Il pleure ? Oh non. Je voulais dire : un monstre GÉNIAL !', robin: 'Il est adorable. Je me demande ce qu\'il y a à l\'intérieur.' },
      feu: 'Tu as le nez BLEU ! C\'est trop bien ! Moi aussi, j\'en veux un !', glace: 'Les bandages sont bien faits. C\'est toi ? ... Beau travail.', ruse: 'Il se cache du mauvais côté. Personne ne lui dit rien, d\'accord ?', coeur: 'N\'aie pas peur. Regarde : je m\'assois. Je suis tout petit, maintenant.', croc: 'Je t\'ai vu, l\'œil. ... Tu fais bien de garder tes distances. Mais pas trop.',
    },
    drum_hiriluk: {
      persos: { usopp: 'Un menteur qui n\'a jamais menti à personne... Moi, je l\'aurais bien aimé, ton docteur.', prince: 'Il a fini son bol. ... On ne laisse jamais une assiette pleine à quelqu\'un qui a cuisiné pour vous. Lui, il savait.', zoro: 'Il est mort debout. C\'est rare.', luffy: 'J\'aime bien ce vieux. Et j\'aime bien son drapeau.', hiriluk: 'Allons, allons. On ne pleure pas. J\'ai eu une vie formidable. Et la soupe était vraiment bonne.' },
      feu: 'Il avait raison ! Des cerisiers dans la neige ! Bien sûr que ça existe !', glace: 'Zéro patient guéri. Il en avait un.', ruse: 'Trente ans à fabriquer de la poudre rose. Et il n\'a jamais essayé d\'en vendre. Je n\'aurais pas pu.', coeur: 'Le petit croit que c\'est lui. Il le croit depuis six ans. Il faut que quelqu\'un lui dise.', croc: 'Celui qui a tiré. C\'est le gros, en bas ? ... Bien.',
    },
    drum_drapeau: {
      persos: { prince: 'Je suis debout ! Je me bats ! Lâchez-moi, docteure ! ... Aïe. D\'accord. Je regarde.', zoro: 'Un drapeau, ça se défend. Tout le reste, ça se discute.' },
      feu: 'TIENS BON ! Il ne tombera pas ! Il ne tombera JAMAIS !', glace: 'Il ne tombera pas.', ruse: 'Il a deux canons et pas une seule idée. On a une chance.', coeur: 'Regarde, petit. Regarde bien. Il est toujours là-haut.', croc: 'Tirer sur un mort. Je vais lui apprendre la politesse avec les pieds.',
    },
    drum_garde: {
      persos: { zoro: 'Je tape avec le dos de la lame. Vous me remercierez demain.', usopp: 'Vous préférez tomber sur le dos ou sur le ventre ? On s\'arrange, entre gens raisonnables !' },
      feu: 'Vous voulez perdre ? Ça tombe bien ! On est les MEILLEURS pour ça !', glace: 'Restez au sol. C\'est tout ce qu\'on vous demande.', ruse: 'Criez un peu fort, tombez un peu loin. Il n\'y verra rien.', coeur: 'Personne ne vous mangera. C\'est promis. Allez, en garde, pour la forme.', croc: 'Une bonne excuse ? J\'en ai deux. Une dans chaque main.',
    },
    drum_wapol: {
      persos: { prince: 'Il parle de manger tout le temps, et il n\'a jamais goûté quoi que ce soit. Ça, un roi ?', usopp: 'Vise la mâchoire ! Non, pas la mâchoire ! Il va MANGER le boulet !', chopper: 'Tu ne monteras plus jamais ici. Tu n\'auras plus jamais personne à faire pleurer. Va-t\'en !', wapol: 'Quelle ressemblance ! Mais MOI, j\'ai plus de classe. Mahaha.', nami: 'Pardon, Sire, vous avez perdu une petite clé ? Non, rien. Continuez.' },
      feu: 'Un roi, ça PROTÈGE les gens ! Toi, tu es juste un gros monsieur avec un chapeau !', glace: 'Un pays n\'est pas un repas.', ruse: 'Il a tout mangé : ses murs, ses hommes, ses excuses. Il n\'a plus rien derrière lui.', coeur: 'Vingt médecins sous clé, et des enfants qui toussent en bas. Vous dormiez bien, la nuit ?', croc: 'Regarde l\'horizon, le gros. Choisis bien ton coin. C\'est là que tu atterris.',
    },
    drum_invitation: {
      persos: { usopp: 'Un monstre ? Tu as vu l\'équipage ? On a un type qui parle à ses SABRES !', zoro: 'Un nez bleu. Et alors ? L\'autre, là, il a un nez long.', luffy: 'Tu soignes, tu te bats, et tu te transformes SEPT fois ! C\'est trop bien ! Allez, viens !', prince: 'Un monstre ? Non. Un médecin. J\'ai le dos qui tient. Je sais de quoi je parle.', nami: 'On cherche un médecin. Tu en es un. Pour le reste, le règlement ne dit rien.', brook: 'Un monstre ? Yohoho ! Je suis un squelette ! On va très bien s\'entendre !' },
      feu: 'Un monstre ? GÉNIAL ! On en voulait un !', glace: 'On ne t\'a pas demandé ce que tu es. On t\'a demandé si tu viens.', ruse: 'Tu as lu tous les livres de Kureha ? Et tu ne coûtes que du sucre ? Je signe.', coeur: 'Tu ne seras plus jamais tout seul. Même quand tu voudras. Surtout quand tu voudras.', croc: 'Un monstre, toi ? Tu as vu MA tête ? Allez, grimpe.',
    },
    drum_cerisiers: {
      persos: { usopp: 'J\'ai raconté mille histoires. Aucune n\'était aussi belle que ça. ... Je pleure, et alors ?', zoro: '... Il faut trinquer à ça.', prince: 'Des cerisiers. En hiver. Le vieux, chapeau.', nami: 'De la neige rose... Aucun livre ne parle de ça. Aucun. Je vais l\'écrire.', vivi: 'Un pays qui recommence. Regardez-le bien. C\'est possible. C\'est donc POSSIBLE.', luffy: 'WOUAH ! C\'est ÉNORME ! Il l\'a fait ! Le vieux, il l\'a FAIT !', hiriluk: 'Trente ans ! TRENTE ANS ! Et regardez-moi ça ! Je vous l\'avais DIT !' },
      feu: 'REGARDEZ ! Des fleurs ! Des fleurs PARTOUT !', glace: '... Oui. Ça valait trente ans.', ruse: 'De la poudre, un canon, un nuage. Je sais comment ça marche. ... Et ça ne change rien. C\'est magnifique.', coeur: 'Laisse, pleure. Il te voit. Ça, je te le promets.', croc: 'J\'ai de la neige dans l\'œil. Le premier qui rigole nage.',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_DRUM;
