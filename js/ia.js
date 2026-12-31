// Cerveau des ennemis : note chaque couple (case, action) et garde le meilleur.
var IA = (function (R, B, D, TRANSE) {
  'use strict';

  const POIDS = { ko: 60, choc: 6, soin: 0.9, danger: 0.12, approche: 2.2, allie: -20, elan: 2.5, menace: 0.8, retour: 0.8, chef: 1.5, borne: 16, quai: 40, versQuai: 9, plouf: 12, bord: -3, bordFruit: -7, meute: 0.7, urgence: 0.5, purge: 5 }; // meute : s'acharner a plusieurs sur le meme, plutot que d'egratigner tout le monde
  const EGRATIGNE = 0.08, ANNONCES_MAX = 2, NOTE_ANNONCE_MIN = 8; // peu de coups prepares a la fois, pour que le terrain reste lisible
  // interet de poser chaque etat, en points de degats
  const VALEUR_ETAT = { elan: 14, bouclier: 14, esquive: 13, regen: 8, endurci: 5, rapide: 6, affaibli: 11, brise: 10, sonne: 11, brule: 9, saigne: 9, ralenti: 7 };
  const VALEUR_TERRAIN = { hauteur: 6, abri: 7, piege: -16, eau: -20 }, MAREE_PROCHE = -9; // l'eau arrive a la prochaine manche

  // Ce que change un pacte (Domi Reversi), en points de degats : une part de ce que chacun frapperait encore. tours : ce qu'il reste a jouer ; frappe : ce que l'armure laisse passer.
  const PACTE = { tours: 4, frappe: 0.6 };
  function noterPacte(u, c, t) {
    const allie = c.camp === u.camp, bouge = Math.abs(R.pacteApres(c, allie ? t.pacte : -t.pacte) - (c.pacte || 0)), malus = !allie && t.etat && R.etatUtile(c, t.etat) ? (1 - (B.ETATS[t.etat].inflige || 1)) * B.ETATS[t.etat].duree : 0;
    return c.atk * PACTE.frappe * (bouge * PACTE.tours + malus) + (allie && t.rend ? R.soinDe({ soin: t.rend, mixte: true }, c) * POIDS.soin : 0);
  }

  const valeurEtat = (c, nom) => (nom && R.etatUtile(c, nom) ? VALEUR_ETAT[nom] : 0);

  /** Degats a venir des coups annonces, comptes en faveur du camp : ceux de l'adversaire moins les siens. */
  const bilan = (e, camp) => R.menaces(e).reduce((s, m) => { const c = R.unite(e, m.uid); return s + Math.min(m.montant, c.pv) * (c.camp === camp ? -1 : 1); }, 0);

  /** Interet de deplacer quelqu'un quand des coups sont annonces : le mettre dans une zone, ou devier celle d'un lanceur. */
  function noterDeviation(e, u, cle, vise) {
    const t = R.technique(cle, u), c = R.uniteEn(e, vise.x, vise.y);
    if (!e.annonces || !(t.pousse || t.forme === 'permute' || (c && R.reculDe(t, cle, u, c)))) return 0;
    return (bilan(R.prevoir(e, u.uid, cle, vise.x, vise.y).etat, u.camp) - bilan(e, u.camp)) * POIDS.retour;
  }

  const barilsPresents = (e) => Object.values(e.terrain).some((t) => t === 'baril' || t === 'canon');
  /** Interet de faire sauter les barils touches, ou ceux que la cible percute en reculant : ce que l'adversaire y perd, moins ce que son camp y perd. */
  function noterBarils(e, u, cle, vise) {
    if (!barilsPresents(e)) return 0; const t = R.technique(cle, u), c = R.uniteEn(e, vise.x, vise.y), recule = t.pousse || (c && R.reculDe(t, cle, u, c)); if (!recule && !R.barilsTouches(e, u, cle, vise.x, vise.y).length) return 0;
    return R.prevoir(e, u.uid, cle, vise.x, vise.y).impacts.filter((i) => i.baril).reduce((s, i) => { const c = R.unite(e, i.uid); return s + (Math.min(i.montant, c.pv) + (i.ko ? POIDS.ko : 0)) * (c.camp === u.camp ? -1.2 : 1); }, 0);
  }

  /** Sur un terrain accidente : ce que coutent vraiment les chocs et les chutes a l'eau de cette action. */
  function noterChute(e, u, cle, vise) {
    return R.prevoir(e, u.uid, cle, vise.x, vise.y).impacts.reduce((s, i) => {
      const perdu = (i.choc || 0) + (i.bu || 0), c = R.unite(e, i.uid); if (!perdu) return s;
      return s + (perdu * (e.but && e.but.uid === i.uid ? POIDS.chef : 1) + (i.ko ? POIDS.ko : 0) + (i.plouf ? POIDS.plouf : 0)) * (c.camp === u.camp ? -1 : 1);
    }, 0);
  }

  /** Un ennemi frappe de preference celui que les siens ont deja entame. vigueur.meute : 0 en Brise, ou chacun joue pour soi. */
  const acharnement = (e, u, c, montant) => (u.camp === 'ennemi' && e.vigueur && e.vigueur.meute ? Math.min(montant, c.pv) * POIDS.meute * e.vigueur.meute * (1 - Math.max(0, c.pv - montant) / c.pvMax) : 0);

  /** Un soin vaut ce qu'il rend, et plus encore a celui qui va tomber. Son bonus ne compte que pour un blesse : on ne soigne pas quelqu'un d'indemne pour lui en donner un. */
  function noterSoin(t, c) {
    const rendu = R.soinDe(t, c), malus = t.purge ? Object.keys(c.etats).filter((k) => B.ETATS[k].type === 'malus').length : 0;
    return rendu * POIDS.soin * (1 + POIDS.urgence * (1 - c.pv / c.pvMax)) + (rendu > c.pvMax * EGRATIGNE ? valeurEtat(c, t.etat) / 2 : 0) + malus * POIDS.purge;
  }

  function noterAction(e, u, cle, vise) {
    const t = R.technique(cle, u), cibles = R.ciblesTouchees(e, u, cle, vise.x, vise.y), barils = noterBarils(e, u, cle, vise);
    if (!cibles.length && barils <= 0) return -Infinity;
    if (cle === 'bousculer') { const gain = noterChute(e, u, cle, vise) + barils; return gain > 0 ? gain : -Infinity; }
    const chute = t.pousse && R.accidente(e) ? noterChute(e, u, cle, vise) : 0;
    return cibles.reduce((note, c) => {
      if ((t.forme === 'soin' || t.secours) && c.camp === u.camp) return note + noterSoin(t, c);
      if (t.pacte) return note + noterPacte(u, c, t);
      if (t.forme === 'cri') return note + valeurEtat(c, t.etat);
      if (c.camp === u.camp) return note + (t.recoud && c.pv < c.pvMax ? noterSoin({ soin: t.recoud }, c) : POIDS.allie);
      const { montant } = R.estimer({ ...e, touches: R.fouleDe(t, u, cibles) }, u, c, cle), ko = montant >= c.pv;
      const prime = e.but && e.but.uid === c.uid ? POIDS.chef : 1; // le chef a terre, le combat est gagne
      return note + Math.min(montant, c.pv) * prime + acharnement(e, u, c, montant) + (ko ? POIDS.ko : valeurEtat(c, t.etat)) + (t.pousse && !B.possede(c, 'inebranlable') ? POIDS.choc : 0);
    }, (cibles.length ? valeurEtat(u, t.soi) + noterDeviation(e, u, cle, vise) : 0) - t.cout * POIDS.elan + barils + chute);
  }

  /** Degats annonces sur la case de u. */
  const menaceSur = (e, u) => (e.annonces ? R.menaces(e).filter((m) => m.uid === u.uid).reduce((s, m) => s + Math.min(m.montant, u.pv) + (m.montant >= u.pv ? POIDS.ko : 0), 0) : 0);

  /** Interet d'une case pour l'objectif : tenir une borne, entrer dans le lieu defendu, ou se rapprocher du quai quand le navire arrive. */
  function noterDrapeau(e, u, c) {
    if (!e.but || !['prise', 'garde', 'sortie'].includes(e.but.type)) return 0; const dessus = R.terrainEn(e, c.x, c.y) === 'borne';
    if (e.but.type === 'prise') return dessus ? POIDS.borne : 0;
    if (e.but.type === 'garde') return dessus && u.camp === 'ennemi' ? POIDS.borne : 0;
    return u.camp === 'ennemi' || e.manche < e.but.arrivee - 2 ? 0 : dessus ? POIDS.quai : -(R.COLS - 2 - c.x) * POIDS.versQuai;
  }

  /** Qui se bat seul va a ses adversaires : sans cela, il restait a l'abri toute la partie pendant qu'on le frappait de loin. */
  const ELAN_SEUL = 4; // ce qui multiplie son envie d'approcher : un pas vaut alors plus qu'un abri
  function noterCase(e, u, c) {
    const adversaires = R.vivants(e).filter((v) => v.camp !== u.camp), aDistance = u.portee > 1;
    const proche = Math.min(...adversaires.map((v) => R.distance(v, c)));
    const menaces = adversaires.filter((v) => R.distance(v, c) <= v.portee + 1).length;
    const ecart = aDistance ? Math.abs(proche - u.portee) : proche - 1;
    const noyee = e.maree && R.casesMaree(e).some((k) => k.x === c.x && k.y === c.y) ? MAREE_PROCHE : 0;
    const borne = noterDrapeau(e, u, c);
    const chute = R.accidente(e) && !B.possede(u, 'inebranlable') && R.auBord(e, c.x, c.y) ? (u.fruit ? POIDS.bordFruit : POIDS.bord) : 0;
    return (VALEUR_TERRAIN[R.terrainEn(e, c.x, c.y)] || 0) + borne + noyee + chute - ecart * POIDS.approche * (u.seul ? ELAN_SEUL : 1)
      - (u.seul ? 0 : menaces * u.pvMax * POIDS.danger * (aDistance ? 0.5 : 0.1)) - menaceSur(e, u) * POIDS.menace;
  }

  /** Renvoie { case: {x, y, chemin}, action: {cle, x, y} | null }. surPlace : il a deja marche ce tour-ci. */
  function choisir(e, surPlace = false) {
    const u = R.unite(e, e.actif), prepare = e.annonces && u.camp === 'ennemi'; if (!R.vivant(u)) return { case: { x: u.x, y: u.y, chemin: [] }, action: null };
    const cles = ['attaque', ...u.techniques, ...(R.accidente(e) ? ['bousculer'] : [])].filter((cle) => R.technique(cle, u).cout <= e.elan[u.camp] && !(u.muet && u.techniques.includes(cle)) && !(prepare && R.annoncable(R.technique(cle, u))));
    const options = Object.values(R.deplacements(e, u)).filter((c) => !surPlace || !c.chemin.length).flatMap((c) => {
      const la = R.deplacer(e, u.uid, c.x, c.y), moi = R.unite(la, u.uid), base = noterCase(la, moi, c);
      const actions = cles.flatMap((cle) => R.casesVisables(la, moi, cle)
        .map((v) => ({ note: base + noterAction(la, moi, cle, v), case: c, action: { cle, x: v.x, y: v.y } })));
      return [{ note: base, case: c, action: null }, ...actions];
    });
    return options.reduce((mieux, o) => (o.note > mieux.note ? o : mieux));
  }

  /** En fin de tour, un ennemi peut preparer une grosse attaque. Renvoie { cle, x, y } ou null. */
  function annonce(e) {
    const u = R.unite(e, e.actif);
    if (!e.annonces || e.fini || !R.vivant(u) || u.camp !== 'ennemi' || u.annonce || u.muet || R.vivants(e, u.camp).filter((v) => v.annonce).length >= ANNONCES_MAX) return null;
    const options = u.techniques.filter((cle) => R.annoncable(R.technique(cle, u)) && R.technique(cle, u).cout <= e.elan[u.camp]).flatMap((cle) => R.casesVisables(e, u, cle).map((v) => {
      const touches = R.casesTouchees(e, u, cle, v.x, v.y).map((c) => R.uniteEn(e, c.x, c.y)), siens = touches.filter((c) => c && c.uid !== u.uid && c.camp === u.camp).length;
      return { cle, x: v.x, y: v.y, note: noterAction(e, u, cle, v) + siens * POIDS.allie * 2 };
    }));
    const mieux = options.reduce((a, b) => (a && a.note >= b.note ? a : b), null);
    return mieux && mieux.note >= NOTE_ANNONCE_MIN ? { cle: mieux.cle, x: mieux.x, y: mieux.y } : null;
  }

  /** Vrai si celui qui joue entre dans la Zone maintenant : son second souffle lui sert en entier, ou il a quelqu'un a frapper ce tour-ci. */
  const oser = (e) => TRANSE.possible(e) && (R.unite(e, e.actif).pv <= R.unite(e, e.actif).pvMax * (1 - TRANSE.SOUFFLE) || Boolean(choisir(e).action));

  return { choisir, annonce, oser };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof TRANSE !== 'undefined' ? TRANSE : require('./transe.js'));
if (typeof module !== 'undefined') module.exports = IA;
