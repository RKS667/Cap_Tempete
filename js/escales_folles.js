// Les escales sans combat du Log Pose fou : ce qui arrive en mer, et l'etal des marchands. Rien que des donnees ; les regles sont dans logpose.js.
// Un choix : { nom, chance, prix, oui, non }. chance : de reussir, sure sinon. prix, ecus : en navires, voir LOGPOSE.prixDe. oui, non : { texte, vie, soin, ecus, pieces, vent, suite }. vie : ce que tout le monde gagne ou perd ; soin : le plus blesse guerit ; vent : combien de bonus a choisir ; suite : { danger, butin }, pour l'ile d'apres.
var ESCALES_FOLLES = (function () {
  'use strict';

  const LISTE = {
    rois: { nom: 'La mer dort', texte: 'Des Rois des mers flottent autour du navire, le ventre en l\'air. Ils ronflent. Le plus petit est grand comme un port.', choix: [
      { nom: 'Passer entre eux, sans bruit', chance: 0.6, oui: { texte: 'Personne n\'a respiré pendant une heure. Une épave était prise entre deux dos : la cale se remplit.', ecus: 1.2, pieces: 3 }, non: { texte: 'Quelqu\'un a éternué. Le navire a volé sur trois lieues, et tout le monde avec.', vie: -0.15 } },
      { nom: 'Faire le grand tour', oui: { texte: 'Deux jours de plus, et des siestes. L\'équipage a bonne mine.', vie: 0.08 } }] },
    coffre: { nom: 'Le coffre qui parle', texte: 'Un coffre dérive, avec des cheveux verts qui dépassent. Il demande si vous avez vu une île pleine d\'animaux bizarres. Il ne veut pas qu\'on l\'ouvre.', choix: [
      { nom: 'Le remorquer jusqu\'à son île', oui: { texte: 'Il n\'a pas arrêté de parler. Il connaît trois bons trucs, et il t\'en apprend un.', vent: 1 } },
      { nom: 'Chercher les autres coffres', chance: 0.55, oui: { texte: 'Il y en avait un vrai, juste derrière. Le bonhomme dit que ça lui rappelle quelqu\'un.', ecus: 1.6 }, non: { texte: 'Les autres coffres étaient des crabes.', vie: -0.1 } }] },
    pari: { nom: 'Un Davy Back Fight', texte: 'Deux coups de feu en l\'air. Un pirate au nez rond et au grand chapeau propose une course en barque. Il a l\'air très sûr de lui, et son singe tient déjà une clé à molette.', choix: [
      { nom: 'Miser', prix: 0.8, chance: 0.6, oui: { texte: 'Sa barque s\'est ouverte en deux au départ. Il jure que c\'était prévu. Il paie quand même.', ecus: 2.4 }, non: { texte: 'Le singe avait dévissé votre barque. C\'est dans les règles, paraît-il.' } },
      { nom: 'Refuser poliment', oui: { texte: 'Il s\'assoit, vexé, et vous offre à goûter. Les beignets sont bons.', vie: 0.1 } }] },
    sake: { nom: 'Le tonneau à la dérive', texte: 'Un tonneau de vieux saké flotte tout seul, avec un bouquet attaché dessus. Quelqu\'un l\'a mis à la mer pour un ami.', choix: [
      { nom: 'Trinquer à sa santé', oui: { texte: 'On a chanté l\'air que tout le monde connaît. On a laissé une coupe à la mer.', vie: 0.22 } },
      { nom: 'Le laisser passer', oui: { texte: 'La mer s\'est calmée d\'un coup. Au matin, une bourse pendait à la proue. Personne ne sait d\'où elle vient.', ecus: 0.9, pieces: 2 } }] },
    brume: { nom: 'La brume qui chante', texte: 'On n\'y voit plus rien. Quelqu\'un chante tout près, et joue du violon. Il n\'y a pas de navire.', choix: [
      { nom: 'Chanter avec lui', oui: { texte: 'Vous avez chanté jusqu\'au jour, et dormi une heure. Mais quel air !', vie: -0.08, vent: 1 } },
      { nom: 'Se boucher les oreilles', oui: { texte: 'La voix a eu l\'air déçue. Vous avez bien dormi.', vie: 0.08 } }] },
    colonne: { nom: 'La mer se met à bouillir', texte: 'De grosses bulles montent, et la mer se creuse sous la coque. Dans une minute, une colonne d\'eau partira vers le ciel.', choix: [
      { nom: 'Déployer la voile, et monter', chance: 0.5, oui: { texte: 'Vous avez vu la mer d\'en haut, et l\'île d\'après, et celle d\'encore après. On ne craint plus grand-chose.', vent: 2 }, non: { texte: 'Vous êtes montés. Puis vous êtes redescendus, et le navire est redescendu sur vous.', vie: -0.2 } },
      { nom: 'Ramer très fort', oui: { texte: 'La colonne est partie juste derrière. Il pleut des poissons : on mange.', vie: 0.06 } }] },
    gazette: { nom: 'La mouette de la gazette', texte: 'La mouette se pose et tend son sac. En première page, il y a ton voyage, avec une prime en gros. La prochaine île aura lu le journal.', choix: [
      { nom: 'Signer un autographe', oui: { texte: 'Ils t\'attendront, et mieux armés. Mais ils auront sorti tout ce qu\'ils ont de précieux.', suite: { danger: 1.15, butin: 2 } } },
      { nom: 'Acheter tous les journaux', prix: 0.5, oui: { texte: 'La prochaine île ne sait pas que tu arrives. La mouette prend sa journée.', suite: { danger: 0.82 } } }] },
    medecin: { nom: 'Le navire aux cerisiers', texte: 'Une vieille dame en manteau court le long du bastingage avec une bouteille. Elle dit qu\'elle a 140 ans, qu\'elle est en pleine forme, et que vous, non.', choix: [
      { nom: 'Lui confier le plus mal en point', oui: { texte: 'On a entendu crier toute la nuit. Au matin, plus une égratignure. Et plus un seul biscuit.', soin: true } },
      { nom: 'Lui demander des remèdes', oui: { texte: 'Elle en donne à tout le monde. Ça a un goût de chaussette, et ça marche.', vie: 0.12 } }] },
    coquillages: { nom: 'Le marchand de coquillages', texte: 'Un homme avec deux petites ailes dans le dos vend des coquillages. Il dit qu\'ils retiennent le vent, le feu, et les bruits de ventre.', choix: [
      { nom: 'En acheter un gros', prix: 1, oui: { texte: 'Il siffle quand on le secoue. Deux bonus tenaient dedans.', vent: 2 } },
      { nom: 'Écouter ses histoires', oui: { texte: 'Il parle d\'une cloche en or, là-haut. Il vous donne un petit coquillage pour la route.', pieces: 3 } }] },
    pierre: { nom: 'Une pierre sous l\'eau', texte: 'L\'eau est claire. Dix brasses plus bas, une pierre carrée est couverte de signes que personne ne sait lire.', choix: [
      { nom: 'La calquer vite fait', oui: { texte: 'Le papier est mouillé, mais un archéologue en donnerait cher.', pieces: 5 } },
      { nom: 'Descendre voir ce qu\'elle cache', chance: 0.5, oui: { texte: 'Sous la pierre, il y avait une autre pierre. Et sous l\'autre, un coffre.', pieces: 14, ecus: 0.8 }, non: { texte: 'Sous la pierre, il y avait une murène.', vie: -0.14 } }] },
    geants: { nom: 'Deux géants à table', texte: 'Deux géants se battent sur une île depuis cent ans. C\'est l\'heure du repas : ils posent leurs armes, et vous font signe de venir vous asseoir.', choix: [
      { nom: 'Manger avec eux', oui: { texte: 'Un seul jambon pour tout l\'équipage, et il en reste.', vie: 0.18 } },
      { nom: 'Demander comment ils font', oui: { texte: 'Ils ont oublié pourquoi ils se battent. Mais le coup, lui, est bien resté.', vent: 1, vie: -0.05 } }] },
    typhon: { nom: 'Un typhon droit devant', texte: 'Le ciel devient noir en trois secondes. La navigatrice d\'à côté crie de virer. Il n\'y a pas de navigatrice d\'à côté.', choix: [
      { nom: 'Foncer dedans', chance: 0.55, oui: { texte: 'L\'œil était calme, et plein d\'épaves. Vous avez pris votre temps.', ecus: 1.1, vent: 1 }, non: { texte: 'Le mât a tenu. Vous, un peu moins.', vie: -0.18 } },
      { nom: 'Rouler les voiles', oui: { texte: 'On a eu mal au cœur, et c\'est tout.', vie: -0.04 } }] },
  };
  /** Ce qu'un marchand vend. prix : en navires. vie : ce que tout le monde reprend. */
  const ETAL = {
    repas: { nom: 'Ragoût de Roi des mers', texte: 'Tout le monde reprend 20 % de ses PV.', prix: 0.8, vie: 0.2 },
    banquet: { nom: 'Banquet complet', texte: 'Tout le monde reprend 45 % de ses PV.', prix: 1.7, vie: 0.45 },
    vent: { nom: 'Bonus', texte: '', prix: 1.3 },
  };
  const CLES = Object.keys(LISTE), lire = (cle) => (Object.hasOwn(LISTE, cle || '') ? LISTE[cle] : null);

  return { LISTE, CLES, ETAL, lire };
})();
if (typeof module !== 'undefined') module.exports = ESCALES_FOLLES;
