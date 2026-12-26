// Ce que dit chacun quand on le croise sur une ile. Phrases originales, ecrites pour ce jeu : aucune replique du manga.
// defi : il garde l'ile. duel : il cherche un bord et veut d'abord se mesurer a l'equipage.
var VOIX = (function (GENS) {
  'use strict';

  const DEFI = {
    marine_recrue: 'Halte ! Le règlement dit... attendez. Je l\'ai sur moi. Halte quand même !', marine_sabreur: 'J\'ai reçu l\'ordre de tenir l\'île. Personne ne m\'a donné l\'ordre d\'être aimable.',
    pirate_recrue: 'Le drapeau, c\'est moi qui l\'ai hissé. Ça m\'a pris la matinée. Alors non.', pirate_tireur: 'Tu es à trente pas. À trente pas, je ne rate que les gens que j\'aime bien.',
    hache: 'J\'ai un plan. Il commence par toi, et il finit juste après.', arbalete: 'On m\'a payé pour surveiller ce mât. Pas pour discuter.',
    revolutionnaire: 'Frappe, je t\'en prie. Chaque coup me rend plus grand. Je parle littéralement.', revo_tireur: '(Une voix très basse.) Tu n\'as pas entendu ? Je disais : va-t\'en.',
    luffy: 'C\'est toi le nouveau ? Super ! On se bat, et après on mange. Dans cet ordre, sinon je m\'endors.', zoro: 'Je cherchais la sortie depuis hier. Mais puisque tu es là, autant s\'échauffer.',
    nami: 'Le péage est de deux mille berrys. Trois mille si tu poses des questions.', prince: 'Garde tes mains pour la vaisselle, moi je règle ça avec les pieds.',
    bellamy: 'J\'ai pris mon élan contre des murs plus solides que toi.', smoker: 'Pose ton arme, jette ta barre et range ton sourire. Dans l\'ordre que tu veux.',
    crocodile: 'Le sable finit toujours par recouvrir ceux qui parlent trop. Tu parles trop.', sabo: 'Je n\'ai rien contre toi. J\'ai quelque chose contre les drapeaux qu\'on plante chez les autres.',
    ace: 'Désolé, je m\'étais assoupi. On en était où ? Ah oui. Le feu.', law: 'Ne bouge pas trop. Ça ne fait pas mal, mais après, il faut tout ranger.',
    marco: 'Je préfère soigner. Mais il faut bien, de temps en temps, fournir la clientèle.', ivankov: 'Un visiteur ! Entre, entre ! La douleur est offerte, le maquillage est en supplément.',
    katakuri: 'Tu vas faire un pas à gauche, puis regretter d\'être venu. J\'ai vu les deux.', kuma: 'Si tu pouvais partir en voyage, là, tout de suite... tu n\'aurais pas à me le demander deux fois.',
    dragon: 'Le vent te portait jusqu\'ici. Il peut aussi bien te reporter ailleurs.', mihawk: 'Je cherchais un peu de calme. Montre-moi que tu vaux la peine de le perdre.',
    shanks: 'Range ton drapeau et viens boire un verre. Non ? Dommage. Alors on fera l\'inverse.', rayleigh: 'À mon âge, on ne se bat plus. On corrige.',
    garp: 'Encore un pirate ! Attends que je finisse ce biscuit, et je suis tout à toi.', sengoku: 'J\'ai prévu douze façons de te refouler. Je regrette que la première suffise.',
    akainu: 'Il n\'y a pas d\'île pour les pirates. Pas même celle-ci.', barbe_blanche: 'Tu as du cran, gamin. Voyons si tu tiens debout quand la terre bouge.',
    big_mom: 'C\'est l\'heure du goûter, et tu arrives les mains vides ?', roger: 'Enfin quelqu\'un ! Je commençais à me battre contre les vagues.',
    kaido: 'Sers-toi à boire. Ce sera plus facile pour tomber.', loki: 'Les géants ont peur de moi. Toi, tu n\'as même pas la taille pour ça.', ...GENS.paroles,
  };
  const DUEL = {
    revolutionnaire: 'Le ciel m\'ennuyait, la mer m\'amuse. Frappe-moi un peu, que je voie si ton équipage tape assez fort pour moi.', revo_tireur: '(À peine un souffle.) Je cherche un navire discret. Le tien fait un bruit affreux. Montre-moi qu\'il vaut mieux que ça.',
    luffy: 'Ton bateau a une cuisine ? Alors il me plaît. Bats-toi avec moi, je monte à bord avec qui me fait rire !', zoro: 'On m\'a dit que le port était tout droit. Ça fait trois jours. Bats-moi, et je te suis : tu as l\'air de savoir où tu vas.',
    nami: 'Tes cartes sont fausses, ta barre est tordue et tu dérives d\'un quart. Gagne contre moi, et je répare tout ça.', prince: 'J\'ai senti ta cambuse depuis la plage. C\'est une urgence. Un combat, et je prends les fourneaux.',
    bellamy: 'Avant, je me moquais des gens comme toi. Aujourd\'hui, je préfère vérifier. En garde.', smoker: 'Je te poursuis depuis deux îles. Si tu me bats, j\'aurai au moins une bonne raison de rester sur ton pont : te surveiller.',
    crocodile: 'Je ne suis pas les gens. Je place mes intérêts. Prouve-moi que tu en es un.', sabo: 'J\'ai perdu assez de temps à chercher les miens tout seul. Un duel, et on cherche à plusieurs ?',
    ace: 'Tu as un bon feu de camp ? Sinon j\'apporte le mien. Bats-toi, et on partage le dîner.', law: 'J\'ai besoin d\'un navire. Tu as besoin d\'un médecin. Réglons d\'abord qui donne les ordres.',
    marco: 'Ton équipage boite, tousse et rit trop fort. Ça me rappelle quelqu\'un. Montre-moi ce qu\'il vaut.', ivankov: 'Ton navire manque de panache ! De couleur ! De MOI ! Un combat, et j\'arrange tout ça.',
  };
  const PAR_DEFAUT = { defi: 'Le drapeau de l\'île est derrière moi. Il faudra me passer sur le corps.', duel: 'Je cherche un bord. Pas n\'importe lequel. Battez-moi à la loyale et je prends mon sac.' };

  return { DEFI, DUEL, defi: (id) => DEFI[id] || PAR_DEFAUT.defi, duel: (id) => DUEL[id] || DEFI[id] || PAR_DEFAUT.duel };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = VOIX;
