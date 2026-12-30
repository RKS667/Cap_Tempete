// Les consignes du jeu parlent de souris et de clavier. Ici, on les dit pour un doigt, au moment ou elles s'affichent. Les textes du jeu ne changent pas.
var MOTS_MOBILE = (function () {
  'use strict';

  // [ce qui est ecrit, ce qu'on lit au telephone]. Du plus precis au plus general ; tests/telephone.test.js verifie que chaque phrase existe encore dans le jeu.
  const PHRASES = [
    ['Clique ou appuie sur Espace quand le cercle entre', 'Touche l\'écran quand le cercle entre'],
    ['clique ou appuie sur Espace : le coup', 'touche l\'écran : le coup'],
    ['Clique quand le cercle touche la bande', 'Touche l\'écran quand le cercle est dans la bande'],
    ['Clique une case bleue pour bouger, puis un ennemi pour le frapper.', 'Touche une case bleue pour bouger, un ennemi pour frapper. Garde le doigt posé : tu vois les dégâts avant.'],
    ['Maintiens Espace pour accélérer.', 'Garde le doigt posé pour accélérer.'],
    ['Explore l\'île à pied : ZQSD, flèches ou clic pour marcher, E pour agir.', 'Explore l\'île à pied : le rond en bas à gauche fait marcher. Pour courir, touche un endroit loin. Le bouton doré, à droite, sert à agir.'],
    ['Le journal de bord, touche J, garde', 'Le journal de bord garde'],
    ['prends quelqu\'un à la souris et pose-le sur la personne à remplacer. Échap te ramène en jeu.', 'garde le doigt sur quelqu\'un, puis glisse-le sur la personne à remplacer.'],
    ['Prends quelqu\'un à la souris et pose-le sur une case bleue.', 'Fais glisser quelqu\'un jusqu\'à une case bleue.'],
    ['attaque de plus (touche 7), et', 'attaque de plus, et'],
    ['Tire-la à la souris, tourne la molette, ou garde les flèches enfoncées.', 'Fais-la glisser du doigt.'],
    ['clique dessus pour y aller', 'touche-le pour y aller'],
    ['avec la touche 6. Elle ne finit pas', 'avec le bouton de gauche. Elle ne finit pas'],
    ['donne ton ordre de bord avec la touche 6. Ton tour continue après. Survole-le pour voir', 'donne ton ordre de bord. Ton tour continue après. Garde le doigt dessus pour voir'],
    ['Un ordre par combat, touche 6, sans finir ton tour.', 'Un ordre par combat, sans finir ton tour.'],
    ['En duel, le petit visage en haut à droite, ou la touche E.', 'En duel, le petit visage en haut à droite.'],
    ['Touche N, ou l\'onglet à gauche de l\'écran.', 'Touche l\'onglet à gauche de l\'écran.'],
    ['« Bousculer », touche 5, le pousse', '« Bousculer » le pousse'],
    ['Tes techniques, touches 2 et 3, coûtent', 'Tes techniques coûtent'],
    ['Touche Z : la Zone, sans finir ton tour.', 'Le bouton de gauche ouvre la Zone, sans finir ton tour.'],
    ['La touche M le coupe ou le remet.', 'Musique et bruitages d\'un coup.'],
    ['Plein écran quitté. F11 le remet.', 'Plein écran quitté. Les réglages le remettent.'],
    ['dès le premier clic.', 'dès que tu touches l\'écran.'],
    ['», avec tes téléchargements. Dans l\'autre navigateur :', '». Là où tu veux la reprendre :'],
    ['ou glisse le nouveau dessus.', 'ou garde le doigt sur le nouveau, puis glisse-le dessus.'],
    ['Marche avec ZQSD, les flèches ou un clic. Majuscule pour courir, E pour agir.', 'Le rond en bas à gauche te fait marcher. Pour courir, touche un endroit loin. Le bouton doré sert à agir.'],
    ['Touche N : montre à Claude', 'Montre à Claude'],
    ['Recharge la page pour en profiter.', 'Touche « Recharger » pour en profiter.'],
    ['du jeu. Recharge la page, puis réessaie.', 'du jeu. Touche la flèche ronde de l\'écran titre, puis réessaie.'],
    ['ne s\'affichent pas. Recharge la page.', 'ne s\'affichent pas. Touche la flèche ronde pour actualiser le jeu.'],
  ];
  const SOUPLE = (t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[\\s\\u00a0\\u202f]')); // js/typo soude certains mots avec des espaces qui ne se coupent pas
  const REGLES = [...PHRASES.map(([de, vers]) => [SOUPLE(de), vers]), [/,? ou appuie sur \S+?(?=\.)/, ''], [/\bClique sur\b/g, 'Touche'], [/\bclique sur\b/g, 'touche'], [/\bClique à l/g, 'Touche l'], [/\bClique\b/g, 'Touche'], [/\bclique\b/g, 'touche']];
  const DOUTE = /cliqu|clic\.|souris et|souris,|Espace|\btouches? [A-Z0-9]\b|Touche [A-Z],? |Échap|ZQSD|F11|glisse le nouveau|téléchargements|recharge la page/i, CLAVIER = /^Clavier/;
  const AU_DOIGT = 'Au doigt : touche une case pour agir. Garde le doigt posé pour voir les dégâts sans frapper. Pendant le tour adverse, garde-le posé pour accélérer : l\'anneau s\'arrête quand même, lève le doigt puis touche pour parer.';

  /** Ce qu'on lit au telephone a la place de ce texte. */
  function dire(texte) { if (CLAVIER.test(texte)) return AU_DOIGT; return DOUTE.test(texte) ? REGLES.reduce((t, [de, vers]) => t.replace(de, vers), texte) : texte; }

  /** Un seul mot du combat est peint sur la scene au lieu d'etre ecrit dans la page : celui de l'anneau, quand le doigt accelerait encore. */
  const PEINTS = new Map([['Relâche Espace, puis appuie', 'Lève le doigt, puis touche']]);
  function peindre(pinceau) { ['fillText', 'strokeText'].forEach((nom) => { const avant = pinceau[nom]; pinceau[nom] = function (t, ...ou) { return avant.call(this, PEINTS.get(t) || t, ...ou); }; }); }

  /** Relit tout ce qui s'affiche dans `racine`, maintenant et plus tard. */
  function veiller(racine) {
    const relire = (n) => { const t = n.data, neuf = dire(t); if (neuf !== t) n.data = neuf; };
    const parcourir = (n) => { if (n.nodeType === Node.TEXT_NODE) { relire(n); return; } if (n.nodeType !== Node.ELEMENT_NODE) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) relire(w.currentNode); };
    new MutationObserver((l) => l.forEach((m) => { if (m.type === 'characterData') relire(m.target); else m.addedNodes.forEach(parcourir); })).observe(racine, { childList: true, characterData: true, subtree: true }); parcourir(racine);
  }
  return { PHRASES, PEINTS, dire, peindre, veiller };
})();
if (typeof module !== 'undefined') module.exports = MOTS_MOBILE;
