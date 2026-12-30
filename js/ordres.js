// Ordres de bord : une aide du navire, donnee une fois par combat au tour d'un des tiens, sans finir ce tour. Fonctions pures.
var ORDRES = (function (R, B, DONS) {
  'use strict';

  const ELAN_TOURNEE = 3, PART_SOIN = 0.2, VAGUE_UTILE = 2, PV_BAS = 0.6;
  const equipe = (e) => R.vivants(e, 'joueur'), eux = (e) => R.vivants(e, 'ennemi');

  /** Pose un etat sur chacun. Renvoie { etat, impacts }. */
  function poser(e0, cibles, nom) {
    return cibles.reduce(({ etat, impacts }, c) => { const p = R.poserEtat(etat, c, c.uid, nom); return { etat: p.etat, impacts: [...impacts, { uid: c.uid, notes: [], allie: c.camp === 'joueur', ...p.suite }] }; }, { etat: e0, impacts: [] });
  }
  function soigner(e0) {
    return equipe(e0).reduce(({ etat, impacts }, u) => {
      const etats = B.sansType(u, 'malus'), soin = Math.min(u.pvMax - u.pv, Math.round(u.pvMax * PART_SOIN));
      return { etat: R.maj(etat, u.uid, { pv: u.pv + soin, etats }), impacts: [...impacts, { uid: u.uid, soin, allie: true, notes: [] }] };
    }, { etat: e0, impacts: [] });
  }
  /** Une vague pousse tout le camp adverse : vers la droite a terre, en travers du pont sur un navire. Le plus loin bouge d'abord, pour laisser la place aux autres. */
  function balayer(e0) {
    const [dx, dy] = e0.large ? [0, 1] : [1, 0], loin = (u) => u.x * dx + u.y * dy;
    const nous = equipe(e0), atk = nous.reduce((s, u) => s + u.atk, 0) / Math.max(1, nous.length); // la vague a la force moyenne de l'equipe
    const r = eux(e0).sort((a, b) => loin(b) - loin(a)).reduce(({ etat, impacts }, c) => {
      const p = R.repousser(etat, { x: c.x - dx, y: c.y - dy, camp: 'joueur', dons: DONS.NEUTRE, atk }, c, 1), { etat: apres, ...suite } = p;
      return { etat: apres, impacts: [...impacts, { uid: c.uid, montant: 0, notes: [], allie: false, ...suite, ko: R.unite(apres, c.uid).pv <= 0 }] };
    }, { etat: e0, impacts: [] });
    const feu = R.exploser(r.etat, r.impacts.map((i) => i.contre).filter(Boolean), 'joueur'); return { ...feu, impacts: [...r.impacts, ...feu.impacts] };
  }

  // faire(e) : ce que l'ordre change. utile(e) : bon moment pour l'ordinateur, quand il joue a la place du joueur.
  const MODELES = {
    tournee: { nom: 'Tournée générale', court: '+3 élan', texte: `Donne ${ELAN_TOURNEE} élan à l'équipe.`, faire: (e) => ({ etat: R.gagnerElan(e, 'joueur', ELAN_TOURNEE), impacts: [] }), utile: (e) => e.elan.joueur <= 4 },
    filet: { nom: 'Filets lestés', court: 'ralentit tout le monde', texte: 'Tous les ennemis sont Ralentis : 2 cases en moins, et ils jouent plus tard.', faire: (e) => poser(e, eux(e), 'ralenti'), utile: (e) => eux(e).length > 1 || e.manche > 2 },
    deferlante: { nom: 'Déferlante', court: 'repousse tout le monde', texte: 'Une vague repousse tous les ennemis d\'une case, par-dessus bord sur un navire. Les colosses tiennent bon.', faire: balayer, utile: (e) => e.manche > 3 || balayer(e).impacts.filter((i) => i.choc || i.bu).length >= VAGUE_UTILE },
    fumee: { nom: 'Rideau de fumée', court: 'moitié moins de dégâts', texte: 'Toute l\'équipe devient Insaisissable : le prochain coup reçu fait moitié moins mal.', faire: (e) => poser(e, equipe(e), 'esquive'), utile: (e) => e.manche > 1 || R.menaces(e).some((m) => !m.allie) },
    infirmerie: { nom: 'Infirmerie de bord', court: 'soigne tout le monde', texte: `Chacun récupère ${Math.round(PART_SOIN * 100)} % de ses PV et perd ses malus.`, faire: soigner, utile: (e) => { const l = equipe(e); return l.reduce((s, u) => s + u.pv / u.pvMax, 0) / l.length < PV_BAS; } },
    doublon: { nom: 'Encore toi !', court: 'rejoue juste après', texte: 'Celui qui joue rejouera juste après son tour.', faire: (e) => ({ etat: { ...e, file: [e.actif, ...e.file] }, impacts: [] }), utile: (e) => e.manche > 1 },
  };

  /** Vrai si l'ordre equipe peut etre donne maintenant. */
  const possible = (e) => { const u = R.unite(e, e.actif); return Boolean(e.ordre && !e.fini && u && R.vivant(u) && u.camp === 'joueur'); };
  /** Donne l'ordre equipe. Renvoie { etat, impacts, barils, tirs }, comme REGLES.agir. */
  function donner(e) {
    if (!possible(e)) return { etat: e, impacts: [], barils: [], tirs: [] };
    const r = MODELES[e.ordre].faire({ ...e, ordre: null }); return { barils: [], tirs: [], ...r, etat: R.verifierFin(r.etat) };
  }
  const utile = (e) => MODELES[e.ordre].utile(e);
  const lire = (cle) => { const { nom, court, texte } = MODELES[cle]; return { cle, nom, court, texte }; };

  return { MODELES, possible, donner, utile, lire };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'));
if (typeof module !== 'undefined') module.exports = ORDRES;
