// Aide « Comment jouer » : les regles rangees par themes, un theme a la fois. Les conseils de combat (conseils.js) font le reste.
var AIDE = (function (MEMENTO) {
  'use strict';

  /** Themes et regles. annonces : les coups annonces sont actives. notes : le mode notes marche ici (pas en ligne). */
  const themes = (annonces, notes = true) => [
    { nom: 'Les bases', regles: [
      ['Déplace-toi', 'Clique une case bleue. Tu peux annuler tant que tu n\'as pas agi.'], ['Attaque', 'Clique un ennemi : ton combattant s\'approche tout seul s\'il peut l\'atteindre.'],
      ['Bon moment', 'Clique ou appuie sur Espace quand le cercle touche l\'anneau blanc, pour frapper plus fort ou pour parer.'], ['Auto', 'L\'équipage se débrouille seul, et ça suffit contre une bande. Face à un chef, un amiral ou une bête, il se bat beaucoup moins bien sans tes ordres.'], ['Élan', 'Toute l\'équipe partage la même jauge. Elle paie les techniques. Attaques simples, garde et coups parfaits la remplissent.'],
      ['Styles', 'Poigne bat Lame, Lame bat Ruse, Ruse bat Poigne.'], ['Ta formation', 'Écran Équipage, bouton « Préparer les combats » : pose chacun où tu veux sur tes trois premières colonnes. Ça vaut pour tous les combats.'], ['Place-toi bien', 'Dans le dos : +30 %. En hauteur : +20 %. Derrière un abri : 25 % de dégâts en moins. Les braises blessent.'],
    ] },
    { nom: 'Ruser', regles: [
      ...(annonces ? [
        ['Coups annoncés', 'Un ennemi marqué « ! » prépare une grosse attaque : elle tombera sur la zone violette au début de son tour. Sors-en, ou touche-le avec l\'attaque simple : il recule s\'il a la place, et sa zone aussi.'],
        ['Discorde', 'Un coup annoncé blesse aussi son propre camp. L\'ennemi touché par les siens encaisse 25 % de dégâts en plus jusqu\'à la fin du combat, et tu gagnes 1 élan.'],
      ] : []),
      ['Bonus, malus', '▲ aide, ▼ gêne, avec le nombre de tours restants. Un bonus et son contraire s\'annulent. En combat, le petit bouton aux deux flèches, en haut à droite, les explique tous.'], ['Force et faiblesse', 'Chacun en a une de chaque. Survole un combattant pour les lire avant de frapper.'],
      ['Soigneurs', 'Quinze personnages soignent les leurs : une croix blanche à côté de leurs PV, une trousse sur leur tuile, et un filtre dans l\'écran Équipage. Un « Grand soigneur » ne frappe qu\'avec son attaque simple : toutes ses techniques soignent, dont une en zone. L\'attaque simple de Marco soigne aussi deux alliés, où qu\'ils soient, mais ne rapporte pas d\'élan.'],
      ['Liens', 'Deux membres d\'un même groupe au combat se renforcent. Deux ennemis jurés dans ton équipe se gênent.'],
    ] },
    { nom: 'Bonus et malus', regles: MEMENTO.regles(annonces) },
    { nom: 'Le terrain', regles: [
      ['Bousculer', 'Pousse d\'une case un ennemi collé à toi. Contre un obstacle ou quelqu\'un, il se cogne. Les colosses ne bougent pas.'], ['L\'eau', 'Qui tombe à l\'eau boit la tasse et remonte de son côté, ralenti. Ceux qui ont mangé un fruit du démon y perdent bien plus de PV.'],
      ['Canons', 'Frappe un canon chargé depuis la case d\'à côté : le boulet traverse sa rangée vers l\'autre camp. Un seul tir chacun.'], ['Barils', 'Un baril frappé explose et blesse tout le monde autour, amis compris.'],
      ['Glace', 'Poussé dessus, on glisse jusqu\'au premier obstacle.'], ['Drapeaux', 'Ces cases comptent en fin de manche. Selon l\'objectif, il faut les tenir, en barrer l\'accès, ou y amener tous les siens.'], ['Marée', 'Les cases rayées seront noyées à la prochaine manche. Ne finis pas ton tour dans l\'eau.'],
    ] },
    { nom: 'La campagne', regles: [
      ['Débarquer', 'Explore l\'île à pied : ZQSD, flèches ou clic pour marcher, E pour agir. Coffres, croix et bandes donnent berrys, planches et expérience. Un coffre vidé se remplit au bout d\'une heure, même jeu fermé. Touche une bande dans le dos pour gagner de l\'élan.'], ['L\'histoire', 'Chaque île a la sienne, et la flèche te guide. Le gardien ne se bat que lorsque l\'histoire mène à lui, et la mer ne s\'ouvre qu\'à la fin. Le veille-cap montre ensuite les trésors oubliés.'], ['Tes parties', 'Le jeu enregistre tout seul. Dans le menu, « Mes parties » garde quatre parties côte à côte, à copier ou à effacer.'],
      ['Épreuves', 'Chaque île a la sienne, et un habitant l\'explique. La réussir rapporte une pièce pour ton navire. Le journal de bord, touche J, garde tes quêtes et ton sac.'], ['Île complète', 'Finis toutes les quêtes d\'une île : elle te paie une fois dans toutes les monnaies, berrys, planches, pièces d\'évolution, tournées et expérience. Son trophée reste sur la carte.'], ['Objectifs', 'Certaines îles ont un chef couronné : hors combat, les autres se rendent. Ailleurs, il faut tenir, battre le chef à temps, garder un village, prendre un port, ou s\'enfuir. L\'objectif s\'affiche avant chaque combat.'], ['Défis', 'Deux par île, facultatifs, payés une fois chacun. Une île gagnée change d\'adversaires à chaque retour, avec un champion.'],
      ['Ton équipe', 'Quatre membres se battent, dont deux Souverains au plus. Les autres attendent en réserve, où ils apprennent moins vite. Dans l\'écran Équipage, prends quelqu\'un à la souris et pose-le sur la personne à remplacer. Échap te ramène en jeu.'],
      ['Talents', 'Aux niveaux 5, 10, 16, 23, 30, 55 et 70, choisis un talent sur deux, et change quand tu veux. Ceux des niveaux 55 et 70 sont bien plus forts, surtout chez les plus rares.'],
      ['Fruits du démon', 'Il y en a dix, un seul de chaque, cachés dans les coffres des îles. C\'est très rare : un coffre sur deux cents, et deux fois moins souvent dans un coffre qui s\'est rempli. Choisis qui le mange : son pouvoir grandit pour toujours, et rien ne l\'annule. Mais il ne sait plus nager, et on n\'en mange qu\'un dans sa vie.'],
      ['Recruter', 'Les personnages de l\'histoire te rejoignent sur leur île, en leur parlant ou en duel. La carte montre qui, et où le trouver. Les Légendes et les Souverains se défient, mais ne montent pas à bord : seule la taverne les amène. Mihawk fait exception.'],
      ['Plus fort que soi', 'Le Haki grandit face à plus fort que soi. Quand quelqu\'un dépasse ce que la mer peut lui opposer, son expérience est divisée par deux à chaque niveau de trop, et son entraînement coûte d\'autant plus. L\'île suivante de l\'histoire repousse cette limite. Une fois l\'histoire finie, plus rien ne freine jusqu\'au niveau 70.'],
      ['Taverne', 'Paie une tournée : des affiches de prime tombent sur le comptoir. Retourne-les pour voir qui embarque. Ses étoiles s\'allument une à une : tant que ça tremble, ça peut encore monter. Plus il est rare, moins il vient souvent ; les chances sont affichées. S\'il est déjà à bord, il s\'éveille et te laisse des pièces d\'évolution. Chaque île prise t\'en offre une.'], ['Évolutions', 'Les pièces font passer quelqu\'un au moment suivant de son histoire : nouvelle allure, attaque de plus (touche 7), et bien plus de force. Cette force s\'additionne : une évolution ne fait jamais rien baisser. Seul le petit pouvoir écrit « avec cette forme » change quand tu en portes une autre.'], ['Luffy, le héros', 'Il est le seul à pouvoir devenir Souverain en chemin. Ses évolutions coûtent moitié moins. À partir du Gear Fifth, une fois Légende, sa carte d\'équipage propose le sacre : une cinquième étoile, un pouvoir unique et la force des plus grands.'], ['Pouvoirs uniques', 'Chaque Légende et chaque Souverain en a un, que personne d\'autre n\'a. Il agit tout seul, dès le premier jour : son nom doré s\'affiche en plein combat.'], ['Champions', 'Leur nom de couleur dit ce qu\'ils ont de spécial. Ils lâchent des planches.'], ['Progresser', 'Aux niveaux 5, 10, 16, 23 et 30, chacun choisit un talent. Le renom ouvre des rangs, et chaque rang ouvre quelque chose. Une promotion monte quelqu\'un d\'un rang : Recrue, Vétéran, Élite, puis Légende. Pour passer Élite ou Légende, il faut aussi avoir évolué : un ruban marque la forme qui ouvre ce rang. Une attaque souvent réussie fait plus de dégâts. Perdre contre un gardien donne +8 % de PV contre lui, jusqu\'à +40 %.'],
    ] },
    { nom: 'En mer', regles: [
      ['La carte', 'La mer fait plusieurs écrans. Tire-la à la souris, tourne la molette, ou garde les flèches enfoncées. Le trait du bas la montre en entier : clique dessus pour y aller. Un panneau doré, au bord, ramène à l\'île choisie. Clique une île pour la choisir, puis son nom en rouge pour y débarquer.'],
      ['Chantier', 'Berrys et planches agrandissent les salles du navire. Confie chacune à quelqu\'un de la réserve : à sa place, il fait bien mieux. Les pièces gagnées sur les îles se montent ici. Chaque navire a ses salles, sa spécialité et sa rareté : plus il est rare, plus toutes ses salles rapportent.'],
      ['Abordages', 'Des voiles croisent sur la carte. Clique-les pour les aborder : on se bat d\'un pont à l\'autre, avec de l\'eau entre les coques. Une jauge dit le danger : plus un navire est dur à battre, plus il rapporte de berrys, de planches et de pièces d\'évolution.'], ['Toutes les quinze prises', 'La mer se vide dix minutes, le temps de te préparer, puis quelqu\'un vient : un vaisseau de la Marine, ou un roi des mers, chacun son tour. Il est bien plus fort et rapporte bien plus. Battu, il laisse ressortir quinze navires. S\'il gagne, il repart affaibli. Les amiraux ne comptent pas.'], ['Bêtes de mer', 'En route vers une île, une bête peut surgir. Certaines se laissent fuir, d\'autres barrent la route. Abats la plus grosse. Elle paie selon son danger, et la première victoire sur chacune double ses pièces.'], ['Navires amiraux', 'Six grands navires, trois par mer. Chacun garde un ordre de bord et un emblème pour tes voiles.'],
      ['Le donjon d\'Impel Down', 'Il s\'ouvre quand l\'histoire de l\'île est finie. Huit étages : plus tu descends, plus c\'est dur et plus ton sac se remplit. Après chaque étage, remonte avec, ou continue. Une défaite, et il est perdu. Trois descentes, puis une heure d\'attente.'],
      ['Ordre de bord', 'Une aide de ton navire, une fois par combat, avec la touche 6. Elle ne finit pas ton tour. Choisis-la au Chantier.'], ['Naufrage', 'Un abordage qui traîne finit mal : à la longue, l\'eau gagne les ponts.'],
    ] },
    { nom: 'Les autres modes', regles: [
      ['Traversée', 'Un voyage à part, sans fin. Deux routes à chaque étape, un butin à prendre, et des blessures qui restent. La marée noie les bords.'], ['Duel libre', 'Compose les deux équipes et choisis le lieu. Rien à gagner, rien à perdre.'],
      ...(notes ? [['Mode notes', 'Quelque chose te gêne ? Touche N, ou l\'onglet à gauche de l\'écran. Entoure l\'endroit, écris ce qui ne va pas : la note part chez Claude avec l\'endroit exact, et sa réponse s\'affiche dans le jeu. Le mode s\'éteint dans les réglages du menu.']] : []),
    ] },
  ];

  /**
   * Ouvre l'aide. options : { annonces, notes }. revoir() : remontre tous les conseils de combat. refaire() : relance le tutoriel, au menu seulement. Promesse tenue a la fermeture.
   */
  function ouvrir(el, options, revoir, refaire = null) {
    const liste = themes(options.annonces, options.notes), regles = el('dl', {}), onglets = liste.map((t, k) => el('button', { 'aria-pressed': 'false', clic: () => montrer(k) }, t.nom));
    const montrer = (k) => { onglets.forEach((b, n) => b.setAttribute('aria-pressed', String(n === k))); regles.setAttribute('aria-label', liste[k].nom); regles.replaceChildren(...liste[k].regles.map(([titre, texte]) => el('div', {}, el('dt', {}, titre), el('dd', {}, texte)))); regles.scrollTop = 0; };
    const etat = el('span', { role: 'status' }), encore = el('button', { clic: () => { revoir(); encore.disabled = true; etat.textContent = 'Ils reviendront pendant tes prochains combats.'; } }, 'Revoir les conseils de combat');
    const d = el('dialog', { classe: 'aide', 'aria-labelledby': 'aide-titre' }, el('h2', { id: 'aide-titre' }, 'Comment jouer'), el('div', { classe: 'aide-themes', role: 'group', 'aria-label': 'Thèmes' }, ...onglets), regles,
      el('p', { classe: 'touches' }, 'Clavier : flèches et Entrée pour viser, 1 à 7 pour les actions, Échap pour annuler ou revenir en jeu, M pour couper le son' + (options.notes === false ? '' : ', N pour poser une note') + '. Maintiens Espace pendant le tour adverse pour accélérer : tu renonces alors à parer.'), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: () => d.close() }, 'Fermer'), refaire ? el('button', { clic: () => { d.close(); refaire(); } }, 'Refaire le tutoriel') : null, encore, etat));
    montrer(0); document.getElementById('cadre').append(d);
    return new Promise((ok) => { d.addEventListener('close', () => { d.remove(); ok(); }); d.showModal(); onglets[0].focus(); });
  }

  return { themes, ouvrir };
})(typeof MEMENTO !== 'undefined' ? MEMENTO : require('./memento.js'));
if (typeof module !== 'undefined') module.exports = AIDE;
