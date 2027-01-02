// La Zone : quand un tres grand nom reste seul debout de son camp, il peut se donner tout entier au combat, une fois. Fonctions pures.
// Dans le code elle s'appelle « transe » : « zone » y designe deja un coin de carte et les cases d'un coup.
var TRANSE = (function (R, B, EVOLUTIONS) {
  'use strict';

  const SOUFFLE = 0.3; // part de ses PV qu'il retrouve en y entrant

  // Ceux qui ont une Zone. profil : ce qu'elle lui donne, un des etats transe_* de bonus.js. titre : ce que dit l'ecran quand il y entre. sacre : seulement une fois Souverain. equipage : elle ne sert qu'aux joueurs, dans une equipe ou en duel ; les bandes de l'ordinateur ou il se bat sont reglees sans elle.
  const GENS = Object.freeze({
    barbe_blanche: { profil: 'roc', titre: 'L\'homme le plus fort du monde' },
    kaido: { profil: 'roc', titre: 'La créature la plus forte du monde' },
    big_mom: { profil: 'roc', titre: 'L\'Impératrice que rien n\'entaille' },
    imu: { profil: 'roc', titre: 'Celui que le monde ne doit pas voir' },
    sommers: { profil: 'roc', titre: 'Les ronces des Chevaliers Divins' },
    harald: { profil: 'roc', titre: 'Le roi guerrier d\'Elbaf' },
    garp: { profil: 'force', titre: 'Le héros de la Marine' },
    akainu: { profil: 'force', titre: 'La Justice absolue' },
    ace: { profil: 'force', titre: 'Ace aux poings ardents', equipage: true },
    roger: { profil: 'force', titre: 'Le Roi des pirates' },
    teach: { profil: 'force', titre: 'L\'homme aux deux fruits' },
    loki: { profil: 'force', titre: 'Le Prince maudit d\'Elbaf' },
    xebec: { profil: 'force', titre: 'Le capitaine des Rocks' },
    oden: { profil: 'force', titre: 'Le daimyo de Kuri' },
    luffy: { profil: 'eclair', titre: 'Le Guerrier de la Libération', sacre: true },
    shanks: { profil: 'eclair', titre: 'Le Roux' },
    mihawk: { profil: 'eclair', titre: 'Le meilleur sabreur du monde' },
    dragon: { profil: 'eclair', titre: 'L\'homme le plus recherché du monde' },
    killingham: { profil: 'eclair', titre: 'Le dragon des Chevaliers Divins' },
    katakuri: { profil: 'eclair', titre: 'L\'homme qui voit l\'avenir' },
    joyboy: { profil: 'eclair', titre: 'Le premier pirate' },
    doflamingo: { profil: 'eclair', titre: 'Le démon céleste', equipage: true },
  });

  /** L'etat que donne sa Zone, ou null. m : { id, grade }, un membre ou un combattant. */
  const etatDe = (m) => { const g = Object.hasOwn(GENS, m.id) ? GENS[m.id] : null; return g && (!g.sacre || EVOLUTIONS.sacre(m)) ? `transe_${g.profil}` : null; };
  /** L'etat de Zone que ce combattant porte en ce moment, ou null. */
  const enCours = (u) => Object.keys(u.etats).find((k) => B.ETATS[k].type === 'transe') || null;

  /** Vrai si celui qui joue peut entrer dans la Zone : il est le dernier debout de son camp, l'un des siens au moins vient de tomber, et personne ne viendra l'aider. */
  function possible(e) {
    const u = R.unite(e, e.actif); if (e.fini || !u || !R.vivant(u) || u.enTranse || u.seul || !etatDe(u) || (GENS[u.id].equipage && u.camp === 'ennemi' && !e.egal)) return false;
    const seul = R.vivants(e, u.camp).length === 1 && e.unites.some((v) => v.camp === u.camp && v.uid !== u.uid); return seul && !(u.camp === 'ennemi' && e.vagues.length);
  }
  const souffleDe = (u) => Math.min(u.pvMax - u.pv, Math.round(u.pvMax * SOUFFLE));

  /** Il y entre, sans finir son tour. Renvoie { etat, impacts }, comme REGLES.agir. */
  function entrer(e) {
    if (!possible(e)) return { etat: e, impacts: [] };
    const u = R.unite(e, e.actif), cle = etatDe(u), soin = souffleDe(u), moitie = Math.ceil(e.file.length / 2), file = e.file.length && !e.file.includes(u.uid) ? [...e.file.slice(0, moitie), u.uid, ...e.file.slice(moitie)] : e.file; // il rejoue des cette manche-ci
    return { etat: R.maj({ ...e, file }, u.uid, { pv: u.pv + soin, enTranse: true, etats: { ...u.etats, [cle]: B.ETATS[cle].duree } }), impacts: soin ? [{ uid: u.uid, soin, allie: true, notes: [] }] : [] };
  }

  /** Ce qu'on en dit : { cle, nom, couleur, titre, texte, duree }, ou null pour qui n'en a pas. */
  function lire(m) { const cle = etatDe(m); if (!cle) return null; const { nom, couleur, texte, duree } = B.ETATS[cle]; return { cle, nom, couleur, titre: GENS[m.id].titre, texte, duree }; }

  return { GENS, SOUFFLE, etatDe, enCours, possible, souffleDe, entrer, lire };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = TRANSE;
