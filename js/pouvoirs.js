// Les pouvoirs uniques : un par Legende et par Souverain, que personne d'autre n'a. Il est la des le premier jour, sans palier ni choix.
// sacre : celui-la ne vient qu'avec le rang de Souverain, voir EVOLUTIONS.sacre. Pour qui avait deja un pouvoir, il le remplace : « <id>_sacre », et plus dit en quelques mots ce qui change.
// texte : ce que lit le joueur ; il doit dire exactement ce que fait le code a cote.
// Chaque reaction est une fonction pure (e, u, x, O) => e : u porte le pouvoir, x dit ce qui vient d'arriver, O sont les outils de regles.js.
//   manche : une manche commence. tour : son tour commence. annonce : un adversaire (x.par) prepare un coup. apres : il vient d'agir (x.cle, x.touches, x.ko, x.avant ; x.quart : son coup a fait passer un ennemi seul sous un quart de ses PV de plus).
//   riposte : un adversaire (x.a) vient de finir une attaque (x.cle) qui a blesse les siens, de x.total en tout.
//   touche : il vient d'etre frappe par x.a. allieTouche : un des siens, ou lui (x.c), vient d'etre frappe. allieFrappe : un autre des siens vient de blesser x.c.
//   inflige, subit : ce qui multiplie ses degats contre x.c, ou ceux qu'il recoit. efface : ce qu'il laisse d'une technique ennemie contre l'un des siens, une fois par manche. plafond, partage, sauve, relance, tient, noeud : lus un par un dans regles.js.
// compte : { nom, sur }, pour un pouvoir qui se charge coup apres coup dans u.memo.charge : le combat l'affiche. son : ce qu'on entend quand il agit, a la place du cristal.
// u.memo : ce qu'il retient d'un moment a l'autre du combat. u.fleche : l'uid de celle qui a pose une fleche sur lui, voir gunko.
var POUVOIRS = (function () {
  'use strict';

  const LECONS = ['elan', 'bouclier', 'esquive'], EFFACER = ['affaibli', 'brise', 'ralenti', 'brule'];
  const retenir = (e, u, champs, O) => O.maj(e, u.uid, { memo: { ...O.unite(e, u.uid).memo, ...champs } });
  const adverses = (e, u, O) => O.vivants(e).filter((v) => v.camp !== u.camp), siens = (e, u, O) => O.vivants(e, u.camp).filter((v) => v.uid !== u.uid);
  const parDistance = (u, O) => (a, b) => O.distance(u, a) - O.distance(u, b);
  const enVie = (e, uid, O) => { const c = O.unite(e, uid); return c && O.vivant(c) ? c : null; };
  /** L'orage de Loki : un coup sur `tous` fait tomber la foudre sur tous les ennemis, pour `part` du coup. gel : elle les ralentit aussi. */
  function foudroyer(e, u, { touches, montant }, O, { tous, part, gel = false }) {
    if (!touches.length) return e; const n = (u.memo.charge || 0) + 1; if (n < tous) return retenir(e, u, { charge: n }, O);
    const f = O.montrer(retenir(e, u, { charge: 0 }, O), u); return adverses(f, u, O).reduce((s, c) => { const q = O.infliger(s, u, c.uid, montant * part); return gel && enVie(q, c.uid, O) ? O.poser(q, u, c.uid, 'ralenti') : q; }, f);
  }
  /** Les PV dont on prend un pourcentage : ceux du combattant, sauf pour un colosse, dont les PV sont demesures (masse, voir colosse.js). */
  const assise = (u) => u.pvMax / (u.masse || 1);
  /** Une fois par manche, pas plus. */
  const uneFois = (e, u) => u.memo.manche !== e.manche;
  const galop = (u, O) => Boolean(u.memo.depart) && O.distance(u, u.memo.depart) >= 3;

  // Un pouvoir doit servir dans tous les modes : pas de coups prepares en duel, et un seul ennemi contre les grands chefs. D'ou, pour certains, une seconde facon d'agir.
  const SIMPLES = ['attaque', 'bousculer'], REGARD = { part: 0.5, prepares: 3 }; // le regard de Shanks : ce qu'il laisse d'une technique, et toutes les combien de manches il annule un coup prepare
  const SEUL = { fil: 0.4, morsure: 0.3 }; // contre un ennemi seul : la part de sa force dont il se frappe lui-meme (Doflamingo), et la part du coup dont il est mordu a nouveau (Shamrock)
  const COLERE = { tous: 2, part: 0.3 }; // la foudre de Loki sacre : tous les combien de coups, et quelle part du dernier. A 0,4 il depasse Luffy sacre
  const RENVOI = 0.3; // ce que Gunko renvoie a un ennemi seul, en part du coup qu'il vient de lui porter
  /** La sentence de Garling : quand un ennemi vient de tomber, ou qu'un ennemi seul vient de perdre un quart de ses PV. */
  const condamner = (e, u, { ko, quart }, O) => (ko || quart ? adverses(e, u, O).reduce((s, c) => O.poser(O.poser(s, u, c.uid, 'affaibli'), u, c.uid, 'brise'), O.montrer(e, u)) : e);
  /** La main du Bouddha : sous quelle part de ses PV elle se referme, ce qu'elle rend, et sa force, en attaques de base de Sengoku. Mesures : recherche/115-la-main-du-bouddha.md */
  const MAIN = { seuil: 0.5, soin: 0.1, force: 1.5 };
  function refermer(e, u, v, a, O) {
    const garde = O.soigner(O.poser(e, u, v.uid, 'bouclier'), u, v.uid, assise(v) * MAIN.soin), f = enVie(garde, a.uid, O); if (!f) return garde;
    const frappe = O.infliger(garde, u, f.uid, O.estimer(garde, u, f, 'attaque').montant * MAIN.force); return enVie(frappe, f.uid, O) ? O.pousser(frappe, v, f.uid, 1) : frappe;
  }
  const LECTURE = 1.4; // ce que Katakuri gagne sur un ennemi dont il a lu le coup
  const TEMPETE = 0.05; // la part de ses PV que la tempete de Dragon enleve a ceux qu'elle repousse
  const TOUS = {
    // --- legendes
    katakuri: { nom: 'L\'avenir d\'avance', texte: 'Une manche sur deux, il lit une technique qui frappe les siens : il devient Insaisissable, et fait +40 % à cet ennemi au coup suivant. Il lit toujours un coup préparé.',
      annonce: (e, u, x, O) => O.montrer(O.poser(e, u, u.uid, 'esquive'), u), inflige: (e, u, { c }) => (c.annonce || (u.memo.lus || []).includes(c.uid) ? LECTURE : 1),
      riposte: (e, u, { a, cle }, O) => (SIMPLES.includes(cle) || e.manche < (u.memo.lit || 0) || !enVie(e, a.uid, O) ? e : O.poser(O.montrer(retenir(e, u, { lit: e.manche + 2, lus: [...new Set([...(u.memo.lus || []), a.uid])] }, O), u), u, u.uid, 'esquive')),
      apres: (e, u, { touches }, O) => (touches.some((uid) => (u.memo.lus || []).includes(uid)) ? retenir(e, u, { lus: u.memo.lus.filter((uid) => !touches.includes(uid)) }, O) : e) },
    kuma: { nom: 'Coussinets', texte: 'Une fois par manche, il renvoie ce qui le touche : il récupère le tiers du coup et repousse de 2 cases celui qui l\'a donné.',
      touche: (e, u, { a, montant }, O) => (uneFois(e, u) ? O.pousser(O.soigner(O.montrer(retenir(e, u, { manche: e.manche }, O), u), u, u.uid, montant / 3), u, a.uid, 2) : e) },
    dragon: { nom: 'Vent de la révolution', texte: 'À chaque manche, le vent emporte un malus de chaque allié et repousse d\'une case l\'ennemi le plus proche.',
      manche: (e, u, x, O) => { const libere = O.vivants(e, u.camp).reduce((s, v) => O.oterMalus(s, v.uid), e), c = adverses(e, u, O).sort(parDistance(u, O))[0]; return O.pousser(O.montrer(libere, u), u, c.uid, 1); } },
    mihawk: { nom: 'Le premier échange', texte: '+35 % de dégâts la première fois qu\'il frappe chaque ennemi : un seul coup d\'œil lui a suffi.',
      inflige: (e, u, { c }) => ((u.memo.vus || []).includes(c.uid) ? 1 : 1.35), apres: (e, u, { touches }, O) => retenir(e, u, { vus: [...new Set([...(u.memo.vus || []), ...touches])] }, O) },
    rayleigh: { nom: 'Deux ans de leçons', texte: 'À chacun de ses tours, l\'allié le plus proche apprend : Galvanisé, puis Protégé, puis Insaisissable, et on recommence.',
      tour: (e, u, x, O) => { const eleve = siens(e, u, O).sort(parDistance(u, O))[0], n = u.memo.lecon || 0; return eleve ? O.poser(O.montrer(retenir(e, u, { lecon: n + 1 }, O), u), u, eleve.uid, LECONS[n % LECONS.length]) : e; } },
    sengoku: { nom: 'La main du Bouddha', texte: 'La première fois que chacun des siens passe sous 50 % de ses PV, il devient Protégé et en récupère 10 %. La main frappe l\'attaquant à 150 % et le repousse d\'une case.',
      allieTouche: (e, u, { c, a }, O) => { const v = enVie(e, c.uid, O), vus = u.memo.vus || []; return v && v.pv < v.pvMax * MAIN.seuil && !vus.includes(v.uid) ? refermer(O.montrer(retenir(e, u, { vus: [...vus, v.uid] }, O), u), u, v, a, O) : e; } },
    akainu: { nom: 'Tout devient magma', texte: 'Sous chaque ennemi qu\'il frappe, le sol se change en braises. +25 % de dégâts sur ceux qui ont les pieds dedans.', inflige: (e, u, { c }, O) => (O.terrain(e, c.x, c.y) === 'piege' ? 1.25 : 1),
      apres: (e, u, { touches }, O) => { const l = touches.map((uid) => enVie(e, uid, O)).filter((c) => c && !O.terrain(e, c.x, c.y)); return l.length ? l.reduce((s, c) => O.poserSol(s, c.x, c.y, 'piege'), O.montrer(e, u)) : e; } },
    loki: { nom: 'L\'orage de Ragnir', texte: 'Tous les 3 coups portés, la foudre tombe sur tous les ennemis pour 30 % des dégâts du dernier coup.', compte: { nom: 'Orage', sur: 3 },
      apres: (e, u, x, O) => foudroyer(e, u, x, O, { tous: 3, part: 0.3 }) },
    aokiji: { nom: 'Glace jusqu\'au cœur', texte: 'Tous ses coups ralentissent. Frapper un ennemi déjà Ralenti le gèle : Sonné à coup sûr, une fois par ennemi.',
      apres: (e0, u, { touches, avant }, O) => touches.filter((uid) => enVie(e0, uid, O) && O.unite(avant, uid).etats.ralenti && !(u.memo.vus || []).includes(uid)).reduce((s, uid) => O.poser(O.montrer(retenir(s, u, { vus: [...(O.unite(s, u.uid).memo.vus || []), uid] }, O), u), u, uid, 'sonne'), touches.reduce((s, uid) => (enVie(s, uid, O) && !O.unite(s, uid).etats.ralenti ? O.poser(s, u, uid, 'ralenti') : s), O.montrer(e0, u))) },
    kizaru: { nom: 'Vitesse de la lumière', texte: 'À la première manche, puis une manche sur trois, il joue une seconde fois après tout le monde.',
      manche: (e, u, x, O) => (e.manche % 3 === 1 ? O.montrer({ ...e, file: [...e.file, u.uid] }, u) : e) },
    fujitora: { nom: 'Le poids du ciel', texte: 'À chaque manche, l\'ennemi le plus proche est écrasé : Ralenti, et blessé comme par une demi-attaque simple.',
      manche: (e, u, x, O) => { const c = adverses(e, u, O).sort(parDistance(u, O))[0]; return O.poser(O.infliger(O.montrer(e, u), u, c.uid, O.estimer(e, u, c, 'attaque').montant * 0.5, true), u, c.uid, 'ralenti'); } },
    zephyr: { nom: 'Granit marin', texte: 'Ses coups Affaiblissent les mangeurs de fruit du démon, et brisent la défense des autres.',
      apres: (e, u, { touches }, O) => { const l = touches.filter((uid) => enVie(e, uid, O)); return l.length ? l.reduce((s, uid) => O.poser(s, u, uid, O.unite(s, uid).fruit ? 'affaibli' : 'brise'), O.montrer(e, u)) : e; } },
    doflamingo: { nom: 'Marionnettes', texte: 'Après une technique, l\'ennemi touché frappe malgré lui le plus proche des siens, à 3 cases ou moins, à 80 % de sa force. Seul, il se frappe lui-même, à 40 %.',
      apres: (e, u, { touches, cle }, O) => { if (cle === 'attaque') return e; const seul = touches.map((uid) => enVie(e, uid, O)).find((c) => c && !siens(e, c, O).length); if (seul) return O.infliger(O.montrer(e, u), u, seul.uid, O.estimer(e, seul, seul, 'attaque').montant * SEUL.fil);
        const paires = touches.map((uid) => enVie(e, uid, O)).filter(Boolean).flatMap((c) => siens(e, c, O).filter((v) => O.distance(c, v) <= 3).sort(parDistance(c, O)).slice(0, 1).map((v) => [c, v])); if (!paires.length) return e; const [c, v] = paires[0]; return O.infliger(O.montrer(e, u), u, v.uid, O.estimer(e, c, v, 'attaque').montant * 0.8); } },
    vegapunk: { nom: 'Les six satellites', texte: 'À chaque manche, un satellite se branche sur l\'allié le plus blessé, lui compris : il récupère 5 % de ses PV et perd un malus.',
      manche: (e, u, x, O) => { const c = O.vivants(e, u.camp).filter((v) => v.pv < v.pvMax || O.malade(v)).sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax)[0]; return c ? O.soigner(O.oterMalus(O.montrer(e, u), c.uid), u, c.uid, assise(c) * 0.05) : e; } },
    gaban: { nom: 'Prendre en tenaille', texte: '+40 % de dégâts sur un ennemi qu\'un autre des tiens tient déjà au contact.',
      inflige: (e, u, { c }, O) => (siens(e, u, O).some((v) => O.distance(v, c) === 1) ? 1.4 : 1) },
    bullet: { nom: 'Fusion de ferraille', texte: 'Chaque coup reçu l\'épaissit, six fois au plus : +7 % de dégâts et 5 % de dégâts reçus en moins à chaque fois.',
      touche: (e, u, x, O) => ((u.memo.charge || 0) < 6 ? O.montrer(retenir(e, u, { charge: (u.memo.charge || 0) + 1 }, O), u) : e), inflige: (e, u) => 1 + 0.07 * (u.memo.charge || 0), subit: (e, u) => 1 - 0.05 * (u.memo.charge || 0) },
    shiki: { nom: 'Tout ce qu\'il touche flotte', texte: 'Au début de son tour, l\'ennemi le plus loin de lui flotte de 2 cases dans sa direction, et il est Ralenti.',
      tour: (e, u, x, O) => { const c = adverses(e, u, O).sort(parDistance(u, O)).pop(); return c && O.distance(u, c) > 2 ? O.poser(O.attirer(O.montrer(e, u), u, c.uid, 2), u, c.uid, 'ralenti') : e; } },
    beckman: { nom: 'Tir de couverture', texte: 'Une fois par manche, quand un autre des tiens blesse un ennemi à 5 cases ou moins de lui, il tire aussi, à moitié force.',
      allieFrappe: (e, u, { c }, O) => { const v = enVie(e, c, O); return v && uneFois(e, u) && O.distance(u, v) <= 5 ? O.infliger(O.montrer(retenir(e, u, { manche: e.manche }, O), u), u, v.uid, O.estimer(e, u, v, 'attaque').montant * 0.5) : e; } },
    king: { nom: 'La flamme du dos', texte: 'Manches impaires, la flamme brûle : 35 % de dégâts reçus en moins. Manches paires, elle s\'éteint : +35 % de dégâts.',
      inflige: (e) => (e.manche % 2 ? 1 : 1.35), subit: (e) => (e.manche % 2 ? 0.65 : 1) },
    yamato: { nom: 'Le loup gardien', texte: 'Quand un autre des tiens est frappé, le loup gronde : la prochaine attaque de Yamato fait 30 % de dégâts en plus, et ralentit ceux qu\'elle touche.',
      allieTouche: (e, u, { c }, O) => (c.uid !== u.uid && !u.memo.gronde ? O.montrer(retenir(e, u, { gronde: true }, O), u) : e), inflige: (e, u) => (u.memo.gronde ? 1.3 : 1),
      apres: (e, u, { touches }, O) => (u.memo.gronde && touches.length ? touches.filter((uid) => enVie(e, uid, O)).reduce((s, uid) => O.poser(s, u, uid, 'ralenti'), O.montrer(retenir(e, u, { gronde: false }, O), u)) : e) },
    saturn: { nom: 'Le sang de Gyuki', texte: 'Celui qui le frappe au contact Saigne et devient Ralenti.',
      touche: (e, u, { a }, O) => (O.distance(u, a) === 1 && enVie(e, a.uid, O) ? O.poser(O.poser(O.montrer(e, u), u, a.uid, 'saigne'), u, a.uid, 'ralenti') : e) },
    ju_peter: { nom: 'Avalé tout rond', texte: 'Un ennemi qu\'il laisse sous 15 % de ses PV est avalé : K.O., et il récupère 20 % de ses propres PV.',
      apres: (e, u, { touches }, O) => touches.map((uid) => enVie(e, uid, O)).filter((c) => c && c.pv < c.pvMax * 0.15).reduce((s, c) => O.soigner(O.infliger(O.montrer(s, u), u, c.uid, Math.min(c.pv, assise(c) * 0.15)), u, u.uid, assise(u) * 0.2), e) },
    warcury: { nom: 'Le cuir du sanglier', texte: 'Aucun coup ne peut lui prendre plus de 18 % de ses PV.', plafond: 0.18 },
    nusjuro: { nom: 'Le galop du squelette', texte: 'S\'il a parcouru 3 cases ou plus avant de frapper : +30 % de dégâts, et la cible est Ralentie.',
      tour: (e, u, x, O) => retenir(e, u, { depart: { x: u.x, y: u.y } }, O), inflige: (e, u, x, O) => (galop(u, O) ? 1.3 : 1),
      apres: (e, u, { touches }, O) => { const l = galop(u, O) ? touches.filter((uid) => enVie(e, uid, O)) : []; return l.length ? l.reduce((s, uid) => O.poser(s, u, uid, 'ralenti'), O.montrer(e, u)) : e; } },
    garling: { nom: 'Sentence publique', texte: 'Dès que les siens ou lui mettent un ennemi K.O., tous les autres deviennent Affaiblis, défense brisée. Un ennemi seul le devient à chaque quart de ses PV perdu.',
      apres: (e, u, x, O) => condamner(e, u, x, O), allieFrappe: (e, u, x, O) => condamner(e, u, x, O) },
    shamrock: { nom: 'Trois têtes', texte: 'Chacune de ses attaques mord aussi les deux ennemis les plus proches, à 3 cases ou moins, pour 40 % des dégâts. Un ennemi seul est mordu à nouveau, pour 30 %.',
      apres: (e, u, { touches, montant }, O) => { if (!montant) return e; const seul = enVie(e, touches[0], O); if (seul && !siens(e, seul, O).length) return O.infliger(O.montrer(e, u), u, seul.uid, montant * SEUL.morsure); const l = adverses(e, u, O).filter((c) => !touches.includes(c.uid) && O.distance(u, c) <= 3).sort(parDistance(u, O)).slice(0, 2); return l.length ? l.reduce((s, c) => O.infliger(s, u, c.uid, montant * 0.4), O.montrer(e, u)) : e; } },

    john: { nom: 'Tout l\'or vient à lui', texte: 'À chaque manche, il attire d\'une case les deux ennemis les plus proches et leur prend leurs bonus. Chacun qui finit à son contact : +6 % de dégâts, jusqu\'à +30 %.', compte: { nom: 'Butin', sur: 5 },
      manche: (e, u, x, O) => {
        const pris = adverses(e, u, O).sort(parDistance(u, O)).slice(0, 2).map((c) => c.uid), f = pris.reduce((s, uid) => O.volerBonus(O.attirer(s, u, uid, 1), u, uid), O.montrer(e, u)), colles = pris.filter((uid) => enVie(f, uid, O) && O.distance(O.unite(f, u.uid), O.unite(f, uid)) === 1).length;
        return retenir(f, u, { charge: Math.min(5, (u.memo.charge || 0) + colles) }, O); }, inflige: (e, u) => 1 + 0.06 * (u.memo.charge || 0) },

    gunko: { nom: 'Demi-tour', texte: 'Un ennemi touché prend le malus Flèche : un tiers de sa prochaine attaque va à son allié le plus proche. Seul, il reprend aussitôt 30 % de chaque coup qu\'il lui porte.',
      touche: (e, u, { a, montant }, O) => (montant && enVie(e, a.uid, O) && !siens(e, a, O).length ? O.infliger(O.montrer(e, u), u, a.uid, RENVOI * montant) : e), // au moment meme ou il la frappe
      apres: (e, u, { touches }, O) => {
        const l = touches.map((uid) => enVie(e, uid, O)).filter((c) => c && !c.fleche && siens(e, c, O).length).map((c) => c.uid); return l.length ? l.reduce((s, uid) => O.maj(s, uid, { fleche: u.uid }), O.montrer(e, u, l.map((uid) => ({ uid, fleche: true })))) : e; },
      riposte: (e, u, { a, total }, O) => { if (a.fleche !== u.uid) return e; const c = siens(e, a, O).sort(parDistance(a, O))[0]; return !c ? e : O.infliger(O.maj(O.montrer(e, u), a.uid, { fleche: null }), u, c.uid, total / 3); } }, // une attaque de zone compte en entier

    // --- souverains
    garp: { nom: 'Le poing du héros', texte: 'Chaque coup de suite sur le même ennemi fait 20 % de dégâts de plus, jusqu\'à +80 %. Au troisième coup de suite, le Haki des rois le sonne, une fois par ennemi.',
      inflige: (e, u, { c }) => (u.memo.sur === c.uid ? 1 + 0.2 * Math.min(4, u.memo.serie) : 1),
      apres: (e, u, { touches }, O) => {
        const c = touches.includes(u.memo.sur) ? u.memo.sur : touches[0]; if (!c) return e; const serie = c === u.memo.sur ? u.memo.serie + 1 : 1, vus = u.memo.vus || [], f = retenir(e, u, { sur: c, serie }, O);
        return serie >= 3 && !vus.includes(c) && enVie(f, c, O) ? O.poser(O.montrer(retenir(f, u, { vus: [...vus, c] }, O), u), u, c, 'sonne') : f; } },
    shanks: { nom: 'Il efface l\'avenir', texte: 'Une fois par manche, il brise une technique qui frappe les siens : moitié moins de dégâts, et l\'ennemi devient Affaibli. Toutes les 3 manches, il annule un coup préparé.', efface: REGARD.part,
      annonce: (e, u, { par }, O) => (e.manche >= (u.memo.pret || 0) ? O.poser(O.maj(O.montrer(retenir(e, u, { pret: e.manche + REGARD.prepares }, O), u), par, { annonce: null }), u, par, 'affaibli') : e),
      riposte: (e, u, { a, cle }, O) => (uneFois(e, u) && !SIMPLES.includes(cle) ? O.poser(O.montrer(retenir(e, u, { manche: e.manche }, O), u), u, a.uid, 'affaibli') : e) },
    barbe_blanche: { nom: 'On ne touche pas à ses fils', texte: 'Deux fois par combat, un allié qui allait tomber se relève avec 30 % de ses PV. Chaque fois, Barbe Blanche donne 10 % des siens.', sauve: { fois: 2, part: 0.3, prix: 0.1 } },
    big_mom: { nom: 'Des années de vie', texte: 'Au début de son tour, elle aspire la vie de chaque ennemi qui a un malus : une demi-attaque simple, rendue en PV.',
      tour: (e, u, x, O) => { const l = adverses(e, u, O).filter((c) => O.malade(c)); return l.length ? l.reduce((s, c) => { const pris = O.estimer(e, u, c, 'attaque').montant * 0.5; return O.soigner(O.infliger(s, u, c.uid, pris, true), u, u.uid, pris); }, O.montrer(e, u)) : e; } },
    roger: { nom: 'Son équipage d\'abord', texte: 'Une fois par manche, l\'un des siens, lui compris, qui met un ennemi K.O. rejoue aussitôt. Contre un ennemi seul, chaque quart de ses PV perdu compte aussi.', relance: true },
    kaido: { nom: 'Forme hybride', texte: 'Une fois par combat, sous la moitié de ses PV : il en récupère 15 %, puis +20 % de dégâts et 15 % de dégâts reçus en moins jusqu\'au bout.',
      touche: (e, u, x, O) => (u.pv < u.pvMax * 0.5 && !u.memo.hybride ? O.soigner(O.montrer(retenir(e, u, { hybride: true }, O), u), u, u.uid, assise(u) * 0.15) : e), inflige: (e, u) => (u.memo.hybride ? 1.2 : 1), subit: (e, u) => (u.memo.hybride ? 0.85 : 1) },
    teach: { nom: 'Les ténèbres annulent tout', texte: 'Le premier ennemi touché à chaque manche perd ses bonus et ses techniques jusqu\'à la fin de son prochain tour. +25 % sur les mangeurs de fruit.',
      inflige: (e, u, { c }) => (c.fruit ? 1.25 : 1),
      apres: (e, u, { touches }, O) => { const c = uneFois(e, u) && touches.find((uid) => enVie(e, uid, O)); return c ? O.maj(O.oterBonus(O.montrer(retenir(e, u, { manche: e.manche }, O), u, [{ uid: c, muet: true }]), c), c, { muet: true, annonce: null }) : e; } },
    xebec: { nom: 'Le monde lui appartient', texte: 'Chaque attaque qui touche vole 1 élan à l\'ennemi et le donne aux tiens. Chaque élan volé lui vaut +6 % de dégâts, jusqu\'à +48 %.',
      inflige: (e, u) => 1 + 0.06 * (u.memo.charge || 0),
      apres: (e, u, { touches }, O) => { const eux = u.camp === 'joueur' ? 'ennemi' : 'joueur'; return touches.length && e.elan[eux] > 0 ? O.gagnerElan(O.gagnerElan(O.montrer(retenir(e, u, { charge: Math.min(8, (u.memo.charge || 0) + 1) }, O), u), eux, -1), u.camp, 1) : e; } },
    imu: { nom: 'Effacé de l\'histoire', texte: 'À chaque manche, l\'ennemi qui a le plus de PV reçoit un malus : Affaibli, puis Défense brisée, puis Ralenti, puis Brûle.',
      manche: (e, u, x, O) => { const c = adverses(e, u, O).sort((a, b) => b.pv - a.pv)[0]; return O.poser(O.montrer(e, u), u, c.uid, EFFACER[(e.manche - 1) % EFFACER.length]); } },
    harald: { nom: 'Le bouclier d\'Elbaf', texte: 'Quand un allié à 2 cases ou moins de lui est frappé, il prend 40 % du coup à sa place, et n\'en sent que la moitié.', partage: { part: 0.4, sent: 0.5 } },

    // tient : le coup de trop le laisse a 1 PV, et rien ne l'abat jusqu'a la fin de la n-ieme manche apres celle-la ; une fois par combat, voir tenirBon dans regles.js
    oden: { nom: 'Né pour bouillir', texte: 'Une fois par combat, le coup de trop le laisse à 1 PV, et rien ne l\'abat avant la fin de la manche suivante. +25 % de dégâts sur un ennemi qui a plus de PV que lui.', tient: 1,
      inflige: (e, u, { c }) => (c.pv > u.pv ? 1.25 : 1) },
    joyboy: { nom: 'Tambours de la libération', texte: 'Chaque manche, +6 % de dégâts, jusqu\'à +30 %. Une fois par combat, lui ou un allié garde 1 PV au lieu de tomber : l\'attaquant est Sonné, les ennemis perdent leurs bonus.', compte: { nom: 'Tambours', sur: 5 }, son: 'coeur', noeud: true,
      manche: (e, u, x, O) => ((u.memo.charge || 0) < 5 ? retenir(O.montrer(e, u), u, { charge: (u.memo.charge || 0) + 1 }, O) : e), inflige: (e, u) => 1 + 0.06 * (u.memo.charge || 0) },

    // --- ceux qui le deviennent
    dragon_sacre: { sacre: true, nom: 'Tempête de la révolution', texte: 'À chaque manche, il efface tous les malus des alliés, repousse d\'une case les deux ennemis les plus proches et leur enlève 5 % de leurs PV.', plus: 'le vent efface tous les malus, repousse deux ennemis et leur enlève 5 % de leurs PV.', // a tous les ennemis, il passait devant les deux Divins ; mesures : recherche/53-dragon-souverain.md
      manche: (e, u, x, O) => { const libere = O.vivants(e, u.camp).reduce((s, v) => O.purger(s, v.uid), e), proches = adverses(e, u, O).sort(parDistance(u, O)).slice(0, 2), souffle = proches.reduce((s, c) => O.pousser(s, u, c.uid, 1), O.montrer(libere, u)); return proches.reduce((s, c) => (enVie(s, c.uid, O) ? O.infliger(s, u, c.uid, assise(c) * TEMPETE) : s), souffle); } },
    loki_sacre: { sacre: true, nom: 'La colère de Nidhogg', texte: 'Tous les 2 coups portés, la foudre glacée tombe sur tous les ennemis : 30 % des dégâts du dernier coup, et ils sont Ralentis.', plus: 'la foudre tombe tous les 2 coups au lieu de 3, et ralentit tous les ennemis.', compte: { nom: 'Orage', sur: 2 },
      apres: (e, u, x, O) => foudroyer(e, u, x, O, { tous: COLERE.tous, part: COLERE.part, gel: true }) },
    luffy: { sacre: true, nom: 'Tout devient caoutchouc', texte: 'Une fois par manche, le coup qu\'il reçoit rebondit : il n\'en sent que la moitié, l\'attaquant prend l\'autre. Chaque rebond : +8 % de dégâts, cinq fois au plus.',
      subit: (e, u) => (uneFois(e, u) ? 0.5 : 1), inflige: (e, u) => 1 + 0.08 * (u.memo.charge || 0),
      touche: (e, u, { a, montant }, O) => (uneFois(e, u) ? O.infliger(O.montrer(retenir(e, u, { manche: e.manche, charge: Math.min(5, (u.memo.charge || 0) + 1) }, O), u), u, a.uid, montant) : e) },
  };

  /** Le pouvoir de quelqu'un, ou null. sacre : est-il devenu Souverain ? */
  const celui = (id, sacre) => (sacre && TOUS[`${id}_sacre`] ? `${id}_sacre` : TOUS[id] && (sacre || !TOUS[id].sacre) ? id : null), de = (id, sacre = false) => TOUS[celui(id, sacre)] || null;
  const CLE = 'pouvoir', cleDe = (id, sacre) => (celui(id, sacre) ? `${celui(id, sacre)}:${CLE}` : null), lire = (cle) => { const [id, mot] = String(cle).split(':'); return mot === CLE ? TOUS[id] || null : null; };
  /** Le pouvoir que donnent ces cles de dons : sa cle dans TOUS, ou null. */
  const parmi = (cles) => { const cle = (cles || []).find((c) => lire(c)); return cle ? cle.split(':')[0] : null; };
  return { TOUS: Object.freeze(TOUS), REGARD, uneFois, assise, de, cleDe, lire, parmi };
})();
if (typeof module !== 'undefined') module.exports = POUVOIRS;
