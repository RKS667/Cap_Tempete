// Les betes de mer : elles surgissent quand le navire fait route vers une ile. Mini-boss au combat, jamais membres de l'equipage. Fonctions pures.
// p.betes : { trajets, prochaine, port, vaincues, attend }. prochaine : a quel trajet la suivante surgit. attend : celle qui barre encore la route, { cle, niveau, sel }. La fenetre de rencontre est dans surgir.js.
var MONSTRES = (function (D, R, P, N, ARENES, EVOLUTIONS, SAGA, DANGER) {
  'use strict';

  // carrure : sa taille a l'ecran, en mini-boss ; suite : celle qu'elle a quand elle en accompagne une autre. des : niveau a partir duquel on la croise. forcee : elle ne laisse pas passer, il faut se battre.
  const LISTE = [
    { cle: 'calmar', id: 'calmar', carrure: 1.25, suite: 0.55, des: 1, titre: 'Dix bras sur la coque', texte: 'Le pont penche. Dix bras gluants montent le long de la coque et tâtent les cordages un par un.' },
    { cle: 'chat_mer', id: 'chat_mer', carrure: 1.25, suite: 0.55, des: 1, titre: 'Le gros dos de la mer', texte: 'Une île de fourrure se retourne devant la proue et bâille. Elle a faim, et vous sentez le poisson.' },
    { cle: 'momoo', id: 'momoo', carrure: 1.65, suite: 0.75, des: 3, titre: 'Celle qui broute les épaves', texte: 'Deux cornes percent la vague, puis un mufle grand comme une porte de grange. Elle regarde votre garde-manger.' },
    { cle: 'seigneur_cote', id: 'seigneur_cote', carrure: 1.8, des: 5, forcee: true, titre: 'Le mangeur de barques', texte: 'L\'eau devient noire sous la quille. La gueule s\'ouvre déjà plus large que le pont : trop tard pour virer.' },
    { cle: 'laboon', id: 'laboon', carrure: 1.8, suite: 0.85, des: 9, titre: 'Un chant sous la coque', texte: 'Un chant fait vibrer les planches. La baleine barre la route et baisse son front couvert de cicatrices.' },
    { cle: 'nola', id: 'nola', carrure: 1.75, des: 12, forcee: true, titre: 'Les anneaux du ciel', texte: 'Des écailles bleues défilent le long du bord, encore et encore. Quand la tête arrive enfin, le navire est encerclé.' },
    { cle: 'kraken', id: 'kraken', carrure: 1.35, des: 15, titre: 'Il veut jouer', texte: 'Huit bras se referment autour du mât, sans serrer. Il a trouvé un jouet, et il ne compte pas le rendre.' },
    { cle: 'kraken_nord', id: 'kraken', carrure: 1.4, forme: 'nord', des: 19, forcee: true, titre: 'La fureur du Nord', texte: 'La mer gèle, puis se brise. Des bras barbelés crèvent la glace des deux côtés du navire à la fois.' },
  ];
  const PREMIERE = 1, ECART = [3, 3], SUITE = [6, 14]; // en trajets : la premiere surgit vite, puis une tous les 3 a 5. SUITE : niveaux ou elle vient avec une, puis deux autres betes
  const BUTIN = { pieces: [20, 30, 40, 50, 60], premiere: 2, ecus: [45, 12], planches: 7, part: 1.1 }, // pieces : selon le cran du danger, de Facile a Terrible. Le reste : ce que rapporte un danger moyen, voir danger.js. La premiere victoire sur chacune double ses pieces, sans depasser le dernier cran
    ECART_NIVEAU = 1, MANCHE_NAUFRAGE = 14;

  const lire = (cle) => LISTE.find((b) => b.cle === cle) || null, nomDe = (b) => (b.forme ? EVOLUTIONS.trouver(b.id, b.forme).nom : D.PERSOS[b.id].nom), imageDe = (b) => EVOLUTIONS.image(b);
  const etatDe = (p) => ({ trajets: 0, prochaine: PREMIERE, port: null, vaincues: [], attend: null, ...p.betes });
  const hasard = (p, sel) => R.tirage((p.graine + sel * 7919) | 0).valeur;

  /** Niveau de la bete : un de plus que le palier de l'ile ou l'on va. */
  const niveauVers = (i) => Math.min(P.PALIERS.plafond, P.palier(i) + ECART_NIVEAU);

  /** Qui surgit : d'abord celles que l'on n'a jamais vaincues. */
  function choisir(p, niveau, sel) {
    const l = LISTE.filter((b) => b.des <= P.surEchelle(niveau)), { vaincues } = etatDe(p), neuves = l.filter((b) => !vaincues.includes(b.cle)), parmi = neuves.length ? neuves : l; return parmi[Math.floor(hasard(p, sel) * parmi.length)];
  }
  /** Ses pieces d'evolution, de 20 a 60. neuve : jamais vaincue. */
  const piecesDe = (danger, neuve) => Math.min(BUTIN.pieces[BUTIN.pieces.length - 1], BUTIN.pieces[danger.cran - 1] * (neuve ? BUTIN.premiere : 1));
  /** la : vrai si elle surgit au Nouveau Monde. */
  function preparer(p, b, niveau, sel, la = false) {
    const petites = LISTE.filter((x) => x.id !== b.id && x.suite && x.des <= P.surEchelle(niveau)), nombre = SUITE.filter((n) => P.surEchelle(niveau) >= n).length, suite = Array.from({ length: Math.min(nombre, petites.length) }, (_, k) => petites[(Math.floor(hasard(p, sel + 1) * petites.length) + k) % petites.length]);
    const chef = P.marquer({ id: b.id, niveau, carrure: b.carrure, ...(b.forme ? { surnom: nomDe(b), stade: EVOLUTIONS.trouver(b.id, b.forme).rang, forme: b.forme } : {}) }, 'b_geante');
    const meute = [chef, ...suite.map((x, k) => P.marquer({ id: x.id, niveau: Math.max(1, niveau - 2), carrure: x.suite }, null, k))], ennemis = la ? DANGER.relever(p, meute, P.LA_BAS.bete, niveau, { bete: true }) : meute, danger = DANGER.mesurer(p, ennemis, { bete: true }), payer = (n) => DANGER.payer(n, danger);
    return { ...b, nom: nomDe(b), image: EVOLUTIONS.image(b), niveau, graine: Math.floor(hasard(p, sel + 2) * 1e9), danger, ecus: payer(BUTIN.ecus[0] + niveau * BUTIN.ecus[1]), planches: payer(BUTIN.planches), pieces: piecesDe(danger, !etatDe(p).vaincues.includes(b.cle)), ennemis };
  }

  /** Le navire fait route vers une ile. Renvoie { p, bete } : bete est null quand la mer reste calme. Revenir a l'ile que l'on vient de quitter ne compte pas. */
  function naviguer(p, idIle) {
    const e = etatDe(p), garde = e.attend && lire(e.attend.cle); if (garde) return { p, bete: preparer(p, garde, e.attend.niveau, e.attend.sel, P.auNouveauMonde(e.port)) }; // ni l'abandon ni le rechargement ne la font partir
    if (!SAGA.prises(p).length || e.port === idIle) return { p: e.port === idIle ? p : { ...p, betes: { ...e, port: idIle } }, bete: null };
    const trajets = e.trajets + 1; if (trajets < e.prochaine) return { p: { ...p, betes: { ...e, trajets, port: idIle } }, bete: null };
    const niveau = niveauVers(P.ile(idIle)), prochaine = trajets + ECART[0] + Math.floor(hasard(p, trajets) * ECART[1]);
    const b = choisir(p, niveau, trajets * 5), attend = { cle: b.cle, niveau, sel: trajets * 5 + 1 }; return { p: { ...p, betes: { ...e, trajets, prochaine, port: idIle, attend } }, bete: preparer(p, b, niveau, attend.sel, P.auNouveauMonde(idIle)) };
  }
  /** On vire de bord : elle s'en va. */
  const fuir = (p) => ({ ...p, betes: { ...etatDe(p), attend: null } });
  /** Elle a gagne. A force, elle se blesse, voir PARTIE.faiblesse : un niveau de moins. On ne reste jamais coince. */
  function resister(p) { const e = etatDe(p), a = e.attend; if (!a) return p; const revers = (a.revers || 0) + 1; return { ...p, betes: { ...e, attend: { ...a, revers, niveau: Math.max(1, a.niveau - (P.faiblit(revers) ? 1 : 0)) } } }; }
  /** Vrai si notre derniere defaite l'a blessee. */
  const blessee = (p) => P.faiblit((etatDe(p).attend || {}).revers || 0);

  /** Reglages du combat : elle s'est hissee sur une epave, bord a bord avec le navire. */
  function combat(p, bete) {
    const canons = [N.niveauDe(p, 'canons') >= 2 ? 2 : 1, 0];
    return { joueurs: p.equipe.map((id) => P.combattant(p, id)), ennemis: bete.ennemis, haki: P.auNouveauMonde(etatDe(p).port) ? P.hakiAuLarge(p, 2) : 0, boss: true, vagues: [], but: 'chef', barils: 0, maree: MANCHE_NAUFRAGE, faveurs: N.faveurs(p), ordre: p.ordre || null, large: true, biome: bete.forcee ? 'largesoir' : 'large', livrees: [N.couleurs(p), { teinte: '#3c4a44', embleme: 'aucun' }], terrain: ARENES.pont({ graine: bete.graine, canons }) };
  }
  /** Est-ce la premiere fois qu'on peut la vaincre ? */
  const neuve = (p, bete) => !etatDe(p).vaincues.includes(bete.cle);
  /** Victoire : { partie, bilan }. */
  function vaincre(p, bete, { etat }) {
    const { pieces } = bete, { partie, bilan } = P.escarmouche(p, bete.ennemis, { etat, ecus: bete.ecus, planches: bete.planches, part: DANGER.partDe(BUTIN.part, bete.danger) }), e = etatDe(p);
    const apres = P.gagnerPieces({ ...partie, betes: { ...e, attend: null, vaincues: [...new Set([...e.vaincues, bete.cle])] } }, pieces); return { partie: apres, bilan: { ...bilan, pieces, bete: true, renom: [N.renom(p), N.renom(apres)] } };
  }

  return { LISTE, lire, nomDe, imageDe, preparer, naviguer, fuir, resister, blessee, combat, neuve, vaincre };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'));
if (typeof module !== 'undefined') module.exports = MONSTRES;
