// Le tutoriel : le combat contre Alvida, explique pas a pas a qui n'a jamais joue. Quelle lecon donner, ou montrer, quel geste attendre. Fonctions pures ; guide.js les affiche.
// Celui qui parle est le mousse d'Alvida, son prisonnier : il souffle ses conseils depuis l'autre pont.
var TUTORIEL = (function (D, R) {
  'use strict';

  const VOIX = { id: 'coby', nom: 'Le mousse d\'Alvida' };
  const TOUCHES = { garde: '4', bousculer: '5', techniques: ['2', '3', '7'] }, OFFENSIVES = ['cible', 'ligne', 'zone', 'tour', 'charge'];
  /** Les lecons numerotees, dans l'ordre ou on les donne. conseil : les conseils de combat qu'elles rendent inutiles. */
  const LECONS = [
    { cle: 'chef' }, { cle: 'file' }, { cle: 'bouger', conseil: ['bouger'] }, { cle: 'frapper' }, { cle: 'elan' }, { cle: 'technique', conseil: ['technique'] }, { cle: 'bousculer', conseil: ['eau'] },
    { cle: 'parer', conseil: ['parer'] }, { cle: 'styles', conseil: ['styles'] }, { cle: 'garde' }, { cle: 'terrain', conseil: ['relief', 'dos'] },
  ];
  const HORS_COMPTE = { annonce: ['annonce'] };
  const conseils = (cle) => (LECONS.find((l) => l.cle === cle) || {}).conseil || HORS_COMPTE[cle] || [];

  // --- mots ------------------------------------------------------------------
  const grand = (t) => t[0].toUpperCase() + t.slice(1);
  /** « Luffy », ou « le pirate d'Alvida » : un surnom prend un article dans une phrase. */
  const SIENS = { pirate_recrue: 'ta recrue', pirate_tireur: 'ton tireur' };
  const nommer = (u) => (u.camp === 'joueur' && SIENS[u.id] ? SIENS[u.id] : u.surnom ? 'le ' + u.surnom[0].toLowerCase() + u.surnom.slice(1) : D.PERSOS[u.id].nom);
  const NOTES = {
    parfait: ['Parfait !', 'Pile au bon moment : 30 % de dégâts en plus, et 1 élan offert.'], bon: ['Bien joué !', 'Presque pile : 12 % de dégâts en plus.'], rate: ['Ça viendra !', 'Le coup est parti quand même, mais sans bonus.'],
  };

  // --- ou se mettre, qui viser -----------------------------------------------
  const touche = (e, u, cle, c) => (cle === 'bousculer' ? R.bousculables(e, u).some((b) => b.uid === c.uid) && R.prevoir(e, u.uid, cle, c.x, c.y).impacts.some((i) => i.uid === c.uid && i.plouf)
    : R.viseesUtiles(e, u, cle).some((v) => R.ciblesTouchees(e, u, cle, v.x, v.y).some((x) => x.uid === c.uid)));
  const abrite = (e, c) => R.terrainEn(e, c.x, c.y) === 'abri';
  /** Quelqu'un se tient juste devant : son corps cacherait la case a cliquer. */
  const cachee = (e, uid, c) => R.vivants(e).some((u) => u.uid !== uid && u.x === c.x && u.y === c.y + 1);
  /** Le meilleur plan pour frapper avec cle : { cible, pied }. pied : la case ou aller d'abord, ou null si on peut deja. bouger : il faut un pas, meme inutile. */
  function plan(e, uid, cle, { bouge = false, bouger = false } = {}) {
    const u = R.unite(e, uid), pas = bouge ? [] : Object.values(R.deplacements(e, u)).filter((c) => c.chemin.length && R.terrainEn(e, c.x, c.y) !== 'passerelle');
    const eux = R.vivants(e, 'ennemi').sort((a, b) => R.distance(u, a) - R.distance(u, b));
    for (const cible of eux) {
      if (!bouger && touche(e, u, cle, cible)) return { cible, pied: null };
      const bons = pas.filter((c) => { const f = R.deplacer(e, uid, c.x, c.y); return touche(f, R.unite(f, uid), cle, R.unite(f, cible.uid)); });
      if (bons.length) return { cible, pied: bons.sort((a, b) => cachee(e, uid, a) - cachee(e, uid, b) || abrite(e, b) - abrite(e, a) || a.chemin.length - b.chemin.length)[0] };
    }
    return null;
  }
  /** Une technique qui blesse, qu'on peut payer et placer ce tour-ci. */
  const montrable = (e, u, cle, bouge) => { const t = R.technique(cle, u); return OFFENSIVES.includes(t.forme) && t.puissance && e.elan.joueur >= t.cout && plan(e, u.uid, cle, { bouge }); };
  /** Celle que le joueur a deja choisie si elle convient, sinon la premiere qui convient. */
  const payable = (e, u, T) => [T.cle, ...u.techniques].find((cle) => u.techniques.includes(cle) && montrable(e, u, cle, T.bouge));

  // --- les gestes : une fleche, et un seul geste accepte -----------------------
  const rang = (cle) => LECONS.findIndex((l) => l.cle === cle) + 1;
  const versCase = (cle, c, titre, texte) => ({ cle, rang: rang(cle), titre, texte, vise: { x: c.x, y: c.y }, attend: { type: 'case', x: c.x, y: c.y } });
  const versBouton = (cle, action, titre, texte) => ({ cle, rang: rang(cle), titre, texte, vise: { action }, attend: { type: 'cle', cle: action } });
  const versCible = (cle, c, titre, texte) => ({ cle, rang: rang(cle), titre, texte, vise: { uid: c.uid }, attend: { type: 'case', x: c.x, y: c.y }, dernier: true });

  const GESTES = {
    bouger(e, u, T) {
      if (T.bouge) return null; const p = plan(e, u.uid, 'attaque', { bouger: true }), nom = grand(nommer(u)), debut = `C'est au tour de ${nommer(u)}. Les cases bleues sont celles où aller.`;
      if (p) return versCase('bouger', p.pied, 'Se déplacer', `${debut} Clique celle que montre la flèche : de là, ${nommer(p.cible)} sera à portée.${abrite(e, p.pied) ? ' Et c\'est un abri : les coups y font 25 % de moins.' : ''}`);
      const c = Object.values(R.deplacements(e, u)).filter((q) => q.chemin.length).sort((a, b) => cachee(e, u.uid, a) - cachee(e, u.uid, b) || abrite(e, b) - abrite(e, a) || b.x - a.x)[0]; return c ? versCase('bouger', c, 'Se déplacer', `${debut} Clique celle que montre la flèche. ${nom} pourra encore agir ensuite.`) : null;
    },
    frapper(e, u, T, { minutage }) {
      const p = plan(e, u.uid, 'attaque', { bouge: T.bouge }); if (!p) return null;
      return versCible('frapper', p.cible, 'Frapper', `Clique ${nommer(p.cible)}. Le chiffre au-dessus de sa tête dit combien il va perdre.${minutage ? ' Un cercle va se refermer sur lui : clique encore, pile quand il entre dans la bande dorée.' : ''}`);
    },
    technique(e, u, T) {
      const cle = payable(e, u, T); if (!cle) return null; const p = plan(e, u.uid, cle, { bouge: T.bouge }), t = R.technique(cle, u); if (!p) return null;
      if (p.pied) return versCase('technique', p.pied, 'S\'approcher d\'abord', `Au tour de ${nommer(u)}, qui a une technique à montrer. Mais il faut être plus près : va sur la case que montre la flèche.`);
      if (T.cle !== cle) return versBouton('technique', cle, 'Une technique', `L'élan sert à ça : les gros coups. « ${t.nom} » coûte ${t.cout} élan, et tu en as ${e.elan.joueur}. Clique cette action, ou appuie sur ${TOUCHES.techniques[u.techniques.indexOf(cle)]}.`);
      return versCible('technique', p.cible, 'Viser', `Les cases rouges sont celles que la technique peut toucher. Clique ${nommer(p.cible)}.`);
    },
    bousculer(e, u, T) {
      const p = plan(e, u.uid, 'bousculer', { bouge: T.bouge }); if (!p) return null;
      if (p.pied) return versCase('bousculer', p.pied, 'À la mer !', `${grand(nommer(p.cible))} a l'eau juste dans le dos. Va au contact : clique la case que montre la flèche.`);
      if (T.cle !== 'bousculer') return versBouton('bousculer', 'bousculer', 'À la mer !', `${grand(nommer(p.cible))} a l'eau juste dans le dos. « Bousculer » pousse d'une case, sans dépenser d'élan. Clique cette action, ou appuie sur ${TOUCHES.bousculer}.`);
      return versCible('bousculer', p.cible, 'Et hop, à l\'eau', `Clique ${nommer(p.cible)}. Tomber à l'eau fait perdre des PV, et renvoie de l'autre côté qui tient encore debout. Ceux qui ont mangé un fruit du démon y perdent bien plus de PV.`);
    },
  };
  const ORDRE = ['bouger', 'frapper', 'technique', 'bousculer'];
  /**
   * Le geste a montrer maintenant, ou null si l'on joue librement.
   * @param {object} e etat du combat
   * @param {string} uid celui qui joue
   * @param {{ cle: string|null, bouge: boolean }} T ce qu'il a deja fait ce tour-ci
   * @param {string[]} faites lecons deja donnees
   * @param {{ minutage?: boolean }} contexte
   */
  function geste(e, uid, T, faites, contexte = {}) {
    const u = R.unite(e, uid); if (!u || u.camp !== 'joueur') return null;
    for (const cle of ORDRE) { const g = faites.includes(cle) ? null : GESTES[cle](e, u, T, contexte); if (g) return T.cle && g.attend.type === 'case' && !g.dernier ? null : g; } // une action deja choisie : on ne peut plus marcher, la lecon attendra
    return null;
  }
  /** Vrai si la commande c est celle qu'on attend. Annuler reste toujours permis. */
  const convient = (g, c) => c.type === 'annuler' || (c.type === g.attend.type && (c.type === 'case' ? c.x === g.attend.x && c.y === g.attend.y : c.cle === g.attend.cle));

  // --- les mots : on lit, puis « Suite » ---------------------------------------
  const mot = (cle, titre, texte, vise = null) => ({ cle, rang: rang(cle) || null, titre, texte, vise });
  function accueil(e) {
    const chef = R.unite(e, e.but && e.but.uid), intrus = R.vivants(e, 'ennemi').find((u) => u.x < R.COLS / 2);
    return [
      { ...mot('salut', 'Psst ! Par ici !', 'C\'est moi, le mousse ! Deux ans que je lave ce pont : je connais leurs combats par cœur. Suis mes conseils, et on s\'en sortira.'), choix: true },
      ...(chef ? [mot('chef', 'Ton but', `La couronne, c'est ${nommer(chef)}. Quand son chef est K.O., toute la bande se rend.${intrus ? ` Mais ${nommer(intrus)} a déjà sauté sur ton pont : on commence par lui.` : ''}`, { uid: chef.uid })] : []),
      mot('file', 'Qui joue, et quand', 'Ces portraits donnent l\'ordre des tours, de gauche à droite. Cadre bleu : ton équipage. Cadre rouge : sa bande. Le premier, plus grand, est en train de jouer.', { sel: '.file', dedans: 'li' }),
    ];
  }
  /** Ce qu'il faut dire avant que uid joue. note : ce qu'a donne le dernier coup au bon moment. */
  function mots(e, uid, faites, { minutage = false, note = null } = {}) {
    const u = R.unite(e, uid), neuf = (cle) => !faites.includes(cle); if (!u) return [];
    if (u.camp === 'ennemi') return neuf('parer') ? [mot('parer', 'À eux de jouer', minutage ? 'Leur élan est en haut à droite : eux aussi ont des techniques. Quand un coup part sur l\'un des tiens, l\'anneau apparaît aussi. Clique au bon moment, et le coup fait jusqu\'à moitié moins mal.' : 'Eux aussi se déplacent, frappent et gagnent de l\'élan : le leur est en haut à droite. Le nom de chaque coup s\'affiche au-dessus de celui qui le porte.', { uid })] : [];
    const gros = R.menaces(e).find((m) => !m.allie);
    if (neuf('annonce') && gros) { const x = R.unite(e, gros.par); return [mot('annonce', 'Attention, gros coup !', `${grand(nommer(x))} prépare « ${R.technique(x.annonce.cle, x).nom} ». Le coup tombera sur les cases violettes à son prochain tour. Sors-en, ou touche ${nommer(x)} avec l'attaque simple : s'il y a la place, la zone recule aussi.`, { uid: x.uid })]; }
    if (neuf('elan') && faites.includes('frapper')) { const [titre, bilan] = (minutage && NOTES[note]) || ['L\'élan', '']; return [mot('elan', titre, `${bilan ? bilan + ' ' : ''}Chaque attaque simple remplit cette jauge : l'élan. Toute l'équipe la partage.`, { sel: '.elan-joueur' })]; }
    if (!faites.includes('parer')) return [];
    if (neuf('styles')) { const s = D.STYLES[u.style], proie = R.vivants(e, 'ennemi').find((c) => s.bat === c.style); return [mot('styles', 'Qui bat qui', `Poigne bat Lame, Lame bat Ruse, Ruse bat Poigne. ${grand(nommer(u))} se bat en ${s.nom}${proie ? ` : c'est très bon contre ${nommer(proie)}` : ''}. Le petit carré à côté des PV donne le style de chacun.`, proie ? { uid: proie.uid } : { sel: '.fiche' })]; }
    if (neuf('garde')) return [mot('garde', 'Se protéger', `Personne à portée, ou presque plus de PV ? « Garde » finit le tour : les coups font 40 % de moins jusqu'au prochain, et tu gagnes 1 élan. C'est la touche ${TOUCHES.garde}.`, { action: 'garde' })];
    if (neuf('terrain')) { const abris = Object.keys(e.terrain).filter((k) => e.terrain[k] === 'abri').map((k) => k.split(',').map(Number)), pris = ([a, b]) => R.vivants(e).filter((q) => q.x === a && (q.y === b || q.y === b + 1)).length, c = abris.sort((a, b) => pris(a) - pris(b))[0], [x, y] = c || []; return [mot('terrain', 'Bien se placer', `Un coup dans le dos fait 30 % de plus.${c ? ' Derrière un abri, comme ici, les coups font 25 % de moins.' : ''} Et si un ennemi a l'eau derrière lui, pense à le bousculer !`, c ? { x, y } : null), mot('fin', 'À toi la barre', 'Tu sais l\'essentiel. Le reste s\'apprend en mer, et « Aide », dans le menu, rappelle tout. Maintenant, débarrasse-nous de cette bande !')]; }
    return [];
  }

  /** Ce que le tutoriel retient d'un essai a l'autre. actif : null tant qu'on n'a pas demande. */
  const memoire = (actif = null) => ({ actif, faites: [] });

  return { VOIX, LECONS, conseils, memoire, plan, geste, convient, accueil, mots };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = TUTORIEL;
