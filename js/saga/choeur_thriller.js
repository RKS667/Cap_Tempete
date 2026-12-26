// Les repliques de l'equipage a Thriller Bark. Une occasion par cle ; persos : celles de quelqu'un en particulier, sinon une par temperament.
// Personne n'est jamais suppose present : voir choeur.js. Textes originaux.
var CHOEUR_THRILLER = (function () {
  'use strict';
  return {
    bark_brook: {
      persos: { zoro: 'Un squelette. Avec un parapluie. ... D\'accord.', nami: 'NON. Non, non, non. On ne ramasse pas les squelettes !', usopp: 'UN FANTÔME ! Quelqu\'un a du sel ? Une croix ? Une AUTRE MER ?', prince: 'Il a demandé à voir la culotte de ces dames. Mort ou pas, je vais le tuer.', chopper: 'Il n\'a pas de muscles ! Comment il tient sa tasse ? COMMENT IL TIENT SA TASSE ?', robin: 'Il est mort depuis longtemps. Il se tient très bien.', franky: 'Pas d\'estomac, et il a mangé trois assiettes ! C\'est SUPER... et je ne veux pas savoir où ça va.' },
      feu: 'Un squelette qui CHANTE ! On le garde ! Dites oui !', glace: 'Il n\'a pas d\'ombre. Regardez sous la lampe.', ruse: 'Je propose qu\'on dorme à tour de rôle. Et qu\'on ferme la cuisine à clef.', coeur: 'Il rit beaucoup. Trop. Comme quelqu\'un qui n\'a parlé à personne depuis longtemps.', croc: 'Je n\'ai pas peur. J\'ai juste reculé de six pas.',
    },
    bark_chien: {
      persos: { zoro: 'Lequel des trois je dois regarder ?', chopper: 'Il dit qu\'il est très méchant. La tête du milieu dit qu\'elle a faim. Le renard dit qu\'il est un chien.', robin: 'Comme c\'est mignon. J\'ai envie de le caresser. Trois fois.' },
      feu: 'Il a TROIS TÊTES ! Trois ! On peut lui lancer trois bâtons !', glace: 'Les coutures sont récentes.', ruse: 'Techniquement, celui de droite est un renard.', coeur: 'Personne ne le caresse jamais, on dirait.', croc: 'S\'il mord, je mords.',
    },
    bark_zombies: {
      persos: { zoro: 'Ils sont déjà morts. Je n\'ai pas à me retenir.', nami: 'Dites-moi que ce sont des acteurs. DITES-LE-MOI.', usopp: 'J\'ai la maladie-du-cimetière-qui-bouge ! Ça se soigne très loin d\'ici !', chopper: 'Je suis médecin ! Restez COUCHÉS ! C\'est un ORDRE !', prince: 'Celui-là a ma taille, mon âge, et pas de tabac. Quelle tristesse.' },
      feu: 'ILS BOUGENT ! ILS BOUGENT POUR DE VRAI !', glace: 'Ils sentent la terre et le fil à coudre.', ruse: 'On pourrait juste courir. Ils ont des jambes de tailles différentes.', coeur: 'Excusez-nous de vous réveiller. Vraiment.', croc: 'Je vais les renterrer. Plus profond.',
    },
    bark_salon: {
      persos: { chopper: 'Le docteur HOGBACK ! J\'ai lu tous ses livres ! ... Pourquoi il ne parle jamais de ceux qu\'il a guéris ?', prince: 'La soupe est froide, et elle a une couture.', nami: 'Quelqu\'un vient de respirer dans mon cou. Il n\'y a PERSONNE derrière moi.', zoro: 'Il y a quelqu\'un sur cette chaise.' },
      feu: 'Qui a mangé mon pain ? QUI A MANGÉ MON PAIN ?', glace: 'Sept chaises. Il y a une septième respiration.', ruse: 'Un médecin qui préfère ses patients muets. Je n\'ai plus très faim.', coeur: 'La dame aux assiettes a l\'air si triste.', croc: 'Il rit encore une fois, et je renverse la table.',
    },
    bark_laboon: {
      persos: { zoro: 'Cinquante ans. ... Il a de la parole, ce tas d\'os.', nami: 'Je ne pleure PAS. C\'est le brouillard.', usopp: 'Une baleine... qui attend... depuis CINQUANTE ANS... (Il se mouche dans la voile.)', prince: 'Bon. On récupère son ombre. Et qu\'on ne me parle plus de culottes.', chopper: 'Il a répété sa promesse tous les jours. Tout seul. TOUS LES JOURS.', robin: 'Vivre, parce que quelqu\'un nous attend. Je connais.', franky: 'ARRÊTEZ ! Arrêtez, je ne peux pas ! AOW ! Cette BALEINE !' },
      feu: 'On va lui rendre son ombre ! TOUT DE SUITE !', glace: 'Une promesse de cinquante ans. On ne laisse pas ça par terre.', ruse: 'Je déteste les histoires vraies. On ne peut rien leur répondre.', coeur: 'Quelqu\'un l\'attend encore. Alors on n\'a pas le droit de perdre.', croc: 'Où est-il, ce Moria ? Je veux juste lui parler. Avec les poings.',
    },
    bark_laboon_barre: { // Brook tient la barre : c'est sa promesse
      persos: { zoro: 'Cinquante ans. ... Ça a de la parole, un tas d\'os.', nami: 'Je ne pleure PAS. C\'est le brouillard.', usopp: 'Une baleine... qui attend... depuis CINQUANTE ANS... (Il se mouche dans la voile.)', chopper: 'Tous les jours... Tout seul... TOUS LES JOURS...', franky: 'ARRÊTEZ ! Arrêtez, je ne peux pas ! AOW ! Cette BALEINE !' },
      feu: 'On va la reprendre, cette ombre ! TOUT DE SUITE !', glace: 'Une promesse de cinquante ans. On ne laisse pas ça par terre.', ruse: 'Je déteste les histoires vraies. On ne peut rien leur répondre.', coeur: 'Quelqu\'un attend encore. Alors on n\'a pas le droit de perdre.', croc: 'Où est-il, ce Moria ? Je veux juste lui parler. Avec les poings.',
    },
    bark_perona: {
      persos: { usopp: 'Un fantôme de déprime ? Sur MOI ? Mais je suis DÉJÀ comme ça ! TOUS LES MATINS !', zoro: '... Pardon à la terre que je piétine. (Il est à quatre pattes.) Personne n\'a rien vu.', prince: '... J\'aurais voulu être une moule. (Il se relève d\'un bond.) QUI A DIT ÇA ?', nami: '... Je n\'aurais pas dû compter les pièces. Je ne mérite pas les pièces.', franky: '... Je ne suis pas super du tout.' },
      feu: '... Je voudrais renaître en caillou.', glace: '... Je fais trop de bruit en respirant. Pardon.', ruse: '... Je suis désolé pour toutes mes idées.', coeur: '... Excusez-moi de prendre de la place.', croc: '... Je n\'ai même pas de vraies dents.',
    },
    bark_ryuma: {
      persos: { zoro: 'Laissez-moi celui-là. S\'il vous plaît. (C\'est la première fois qu\'il dit « s\'il vous plaît ».)', chopper: 'Il bouge comme un vivant. Il a même le rire de quelqu\'un.', robin: 'Ryuma. Il est dans les vieux livres de Wano. Il mérite mieux que ça.' },
      feu: 'Je n\'ai même pas vu la lame SORTIR !', glace: 'Un seul geste. Il ne gaspille rien.', ruse: 'Quelqu\'un a le sel ? Quelqu\'un a BIEN le sel ?', coeur: 'C\'est l\'ombre d\'un ami. Allons-y doucement. Enfin, vite.', croc: 'Un sabre noir. J\'en veux un pareil.',
    },
    bark_soleil: {
      persos: { zoro: 'Tiens. Mes pieds ont quelqu\'un.', nami: 'Le SOLEIL ! Je ne râlerai plus JAMAIS contre les coups de soleil !', usopp: 'Mon ombre ! Tu m\'as manqué ! Tu as MAIGRI !', chopper: 'Tout le monde a une ombre ? UNE CHACUN ? Comptez-vous !', robin: 'Cent ombres qui rentrent chez elles. On dirait des oiseaux.' },
      feu: 'ON A GAGNÉ ! IL FAIT JOUR ! ON A GAGNÉ !', glace: 'Elle a exactement ma taille. C\'est bien la mienne.', ruse: 'Je propose de dormir. En plein soleil. Pendant deux jours.', coeur: 'Regardez-les. Ils dansent avec.', croc: 'La prochaine fois, je l\'attache.',
    },
    bark_silence: {
      persos: { prince: '... (Il a tout vu. Il ne dira rien.)', robin: '... (Elle a tout entendu. Elle ne dira rien.)', chopper: 'Il y a trop de SANG ! À qui il est, tout ce sang ?', nami: 'Une minute. On compte tout le monde. ... Où est passé le dernier ?' },
      feu: 'Je me sens en pleine FORME ! C\'est bizarre, non ?', glace: '... Il manque quelqu\'un.', ruse: '... Pourquoi est-ce qu\'on est tous vivants ?', coeur: 'Quelqu\'un a veillé sur nous. Je ne sais pas qui.', croc: 'Je n\'ai plus mal nulle part. Ce n\'est pas normal.',
    },
    bark_piano: {
      persos: { zoro: 'Un musicien. ... Il chante faux, au moins ?', nami: 'Bienvenue à bord. Une question sur ma culotte, et tu repars à la nage.', usopp: 'On a un SQUELETTE dans l\'équipage ! ... Il dort loin de moi, hein ?', prince: 'Je lui fais des os à moelle, ou c\'est vexant ?', chopper: 'Je n\'aurai jamais besoin de le soigner ! Enfin si ! Enfin, je ne sais PAS !', robin: 'Un compagnon de plus à qui raconter des histoires. Il en a cinquante ans d\'avance.', franky: 'SUPER concert ! Je pleure ! C\'est la SCIURE !' },
      feu: 'UN MUSICIEN ! On a ENFIN un musicien !', glace: 'Il joue bien. On peut le garder.', ruse: 'Il ne mange presque rien. Je retire ce que j\'ai dit. J\'ai vu son assiette.', coeur: 'Il ne sera plus jamais tout seul.', croc: 'Encore une ! Une qui BOUGE !',
    },
    bark_piano_barre: { // Brook tient la barre : c'est lui qui vient de jouer
      persos: { zoro: 'Une autre. ... S\'il vous plaît.', nami: 'C\'était beau. Une question sur ma culotte, et tout est gâché.', usopp: 'Je n\'ai PAS pleuré. C\'est le piano. Il coule.', prince: 'Je vous fais du thé. Le bon.', franky: 'SUPER concert ! Je pleure ! C\'est la SCIURE !' },
      feu: 'ENCORE ! ENCORE UNE !', glace: 'Ils auraient été contents.', ruse: 'Cinquante ans, et pas une fausse note. Je m\'incline.', coeur: 'Ils chantaient aussi. Je l\'ai entendu.', croc: 'Encore une ! Une qui BOUGE !',
    },
  };
})();
if (typeof module !== 'undefined') module.exports = CHOEUR_THRILLER;
