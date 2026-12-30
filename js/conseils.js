// Conseils de combat : un mot court quand la situation se presente pour la premiere fois. Le choix du conseil est pur ; `monter` l'affiche.
var CONSEILS = (function (D, R, ORDRES) {
  'use strict';

  const cases = (e) => Object.entries(e.terrain).map(([cle, t]) => { const [x, y] = cle.split(',').map(Number); return { x, y, t }; });
  const eux = (e) => R.vivants(e, 'ennemi');
  const aTerrain = (e, ...noms) => cases(e).some((c) => noms.includes(c.t));
  /** Un ennemi a cote de u, avec l'eau juste derriere lui. */
  const auBordDeLeau = (e, u) => R.bousculables(e, u).some((c) => R.prevoir(e, u.uid, 'bousculer', c.x, c.y).impacts.some((i) => i.uid === c.uid && i.plouf));
  const barilUtile = (e) => cases(e).some((c) => c.t === 'baril' && eux(e).some((u) => R.distance(u, c) === 1));
  const technique = (e, u) => u.techniques.some((cle) => e.elan.joueur >= R.technique(cle, u).cout && R.viseesUtiles(e, u, cle).length);

  // Du plus rare au plus courant : le premier qui convient s'affiche. base : connu de qui a deja joue. rythme : suite du texte quand les coups se jouent au bon moment.
  const LISTE = [
    { cle: 'bouger', base: true, titre: 'À toi de jouer', texte: 'Clique une case bleue pour bouger, puis un ennemi pour le frapper.', rythme: ' Quand le cercle entre dans la bande dorée de l\'anneau, clique ou appuie sur Espace : le coup fait plus mal.', quand: () => true },
    { cle: 'haki', titre: 'Ici, ils ont le Haki', texte: 'Dans le Nouveau Monde, un coup mal placé glisse sur leur armure, et une parade manquée coûte cher. Vise bien l\'anneau, regarde les zones, garde ton élan. Contre un boss, l\'Auto est affaibli.', quand: (e, u, c) => c.haki > 0 },
    { cle: 'annonce', titre: 'Un gros coup se prépare', texte: 'Il tombera sur la zone violette au prochain tour de celui qui porte le « ! ». Sors-en, ou frappe-le avec l\'attaque simple : il recule, et sa zone avec lui.', quand: (e) => R.menaces(e).some((m) => !m.allie) },
    { cle: 'eau', titre: 'Jette-le à l\'eau', texte: 'Il est dos à l\'eau. « Bousculer », touche 5, le pousse d\'une case. Il en ressort affaibli, et ceux qui ont mangé un fruit du démon coulent à pic.', quand: auBordDeLeau },
    { cle: 'discorde', titre: 'Ils se sont blessés entre eux', texte: 'Un des leurs a pris un coup de son propre camp. Il ne sait plus de qui se garder : il encaisse 25 % de dégâts en plus jusqu\'à la fin du combat. C\'est le moment.', quand: (e) => eux(e).some((c) => c.discorde) },
    { cle: 'baril', titre: 'Un baril à côté d\'un ennemi', texte: 'Frappe le baril : il explose et blesse tout le monde autour. Tes amis aussi, alors regarde qui est à côté.', quand: barilUtile },
    { cle: 'canon', titre: 'Un canon chargé', texte: 'Place-toi à côté et frappe-le : le boulet traverse toute sa rangée. Survole-le pour voir qui serait touché.', quand: (e) => aTerrain(e, 'canon') },
    { cle: 'ordre', titre: 'Ton navire peut t\'aider', texte: 'Une fois par combat, donne ton ordre de bord avec la touche 6. Ton tour continue après. Survole-le pour voir ce qu\'il ferait.', quand: (e) => ORDRES.possible(e) },
    { cle: 'glace', titre: 'La glace', texte: 'Qui est poussé sur la glace glisse jusqu\'au bout, ou jusqu\'au premier obstacle. Ça marche aussi contre toi.', quand: (e) => aTerrain(e, 'glace') },
    { cle: 'borne', titre: 'Tiens les drapeaux', texte: 'Finir une manche sur un drapeau rapporte un point à ton camp. Le premier au compte gagne, même si tout le monde est debout. Pousse ceux qui sont dessus.', quand: (e) => Boolean(e.but && e.but.type === 'prise') },
    { cle: 'garde', titre: 'Barre-leur la route', texte: 'Les drapeaux, derrière toi, marquent l\'entrée. Chaque ennemi qui finit une manche dessus compte. Reste devant, et repousse qui passe.', quand: (e) => Boolean(e.but && e.but.type === 'garde') },
    { cle: 'sortie', titre: 'Passe derrière eux', texte: 'Les drapeaux marquent le quai. Quand le navire est là, tous les tiens encore debout doivent y finir la même manche. Pousse ceux qui gênent.', quand: (e) => Boolean(e.but && e.but.type === 'sortie') },
    { cle: 'chrono', titre: 'Le temps est compté', texte: 'Le compteur de manches, en haut, dit combien il t\'en reste. Garde ton élan pour le chef : lui à terre, tout s\'arrête.', quand: (e) => Boolean(e.but && e.but.type === 'chrono') },
    { cle: 'maree', titre: 'L\'eau monte', texte: 'Les cases rayées seront noyées à la prochaine manche. Finir son tour dans l\'eau coûte des PV.', quand: (e) => R.casesMaree(e).length > 0 },
    { cle: 'champion', titre: 'Un champion', texte: 'Son nom de couleur dit ce qu\'il a de spécial. Survole-le avant de l\'approcher. Le battre donne des planches pour ton navire.', quand: (e) => eux(e).some((u) => u.marques.length > 0) },
    { cle: 'technique', base: true, titre: 'Tu as assez d\'élan', texte: 'Tes techniques, touches 2 et 3, coûtent de l\'élan. Toute l\'équipe partage la même jauge, en haut à gauche. Attaquer et se mettre en garde la remplissent.', quand: technique },
    { cle: 'parer', base: true, titre: 'Pare les coups', texte: 'Quand on te frappe, l\'anneau apparaît aussi. Clique au bon moment pour encaisser moins.', quand: (e, u, c) => Boolean(c.minutage) && e.manche >= 2 },
    { cle: 'dos', base: true, titre: 'Contourne-les', texte: 'Un coup dans le dos fait 30 % de dégâts en plus. Survole un ennemi : le jeu montre les dégâts avant que tu frappes.', quand: (e) => e.manche >= 2 },
    { cle: 'styles', base: true, titre: 'Choisis ta cible', texte: 'Poigne bat Lame, Lame bat Ruse, Ruse bat Poigne. Le petit carré à côté des PV donne le style de chacun.', quand: (e, u) => eux(e).some((c) => D.STYLES[u.style].bat === c.style) },
    { cle: 'relief', base: true, titre: 'Sers-toi du terrain', texte: 'En hauteur, tu frappes 20 % plus fort. Derrière un abri, tu encaisses 25 % de moins. Les braises brûlent.', quand: (e) => aTerrain(e, 'hauteur', 'abri', 'piege') },
  ];
  const BASES = LISTE.filter((c) => c.base).map((c) => c.cle);

  /**
   * Conseil a montrer au tour du combattant uid, ou null.
   * @param {object} e etat du combat
   * @param {string} uid celui qui joue
   * @param {string[]} vus cles deja montrees
   * @param {{ minutage?: boolean, haki?: number }} contexte ce que ce combat permet
   */
  function prochain(e, uid, vus, contexte = {}) {
    const u = R.unite(e, uid), c = LISTE.find((x) => !vus.includes(x.cle) && x.quand(e, u, contexte)); return c ? { ...c, texte: c.texte + ((contexte.minutage && c.rythme) || '') } : null;
  }

  /** Relit les conseils vus dans les reglages sauves. connaisseur : a deja joue avant que les conseils existent. */
  const lire = (vus, connaisseur) => (Array.isArray(vus) ? vus.filter((cle) => LISTE.some((c) => c.cle === cle)) : connaisseur ? BASES : []);

  /** Affiche un conseil dans hote. Renvoie de quoi le retirer. */
  function monter(hote, conseil) {
    const n = document.createElement('aside'), titre = document.createElement('b'), texte = document.createElement('p'), ok = document.createElement('button');
    n.className = 'hud-conseil'; n.setAttribute('role', 'note'); n.dataset.conseil = conseil.cle; titre.textContent = conseil.titre; texte.textContent = conseil.texte; ok.type = 'button'; ok.textContent = 'Compris';
    ok.addEventListener('click', () => n.remove()); n.append(titre, texte, ok); hote.append(n); return () => n.remove();
  }

  return { LISTE, BASES, prochain, lire, monter };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof ORDRES !== 'undefined' ? ORDRES : require('./ordres.js'));
if (typeof module !== 'undefined') module.exports = CONSEILS;
