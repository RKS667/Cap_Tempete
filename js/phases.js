// Les grands chefs seuls sur le terrain : trois phases, une par tiers de leur barre de vie. A chaque passage, il change d'allure, se debarrasse de ses malus et frappe plus fort.
// Un ennemi les a quand il porte la marque c_trois (dons.js) et qu'il est ecrit ici. Aucune regle de combat : regles.js les applique, combat.js les montre. Mesures : recherche/79-boss-en-trois-phases.md.
var PHASES = (function () {
  'use strict';

  const N = 3, MARQUE = 'c_trois', OMBRES = ['imu']; // OMBRES : ceux qui s'enfoncent dans leur ombre au lieu de tomber
  // forme, stade : l'evolution qu'il montre, voir evolutions.js ; son attaque s'ajoute aux siennes. coups : ce qui multiplie son attaque de depart. etats : ceux qu'il prend en passant. vit, mouvement, portee, elan : ce qu'il gagne en passant.
  // Kaido garde pour la fin sa forme la plus terrible, mi-homme mi-dragon, comme sur le toit d'Onigashima : l'ordre n'est pas celui de ses evolutions.
  // aura : la force de ses eclairs de Haki, de 0 a 3, voir foudres.js. halo : la couleur de son contour. attaque : une attaque de plus, quand l'evolution qu'il montre n'en donne pas. ton : la couleur de sa bande. titre, dit : ce que la bande annonce.
  const GENS = Object.freeze({
    kaido: [
      { forme: 'soi', stade: 1, coups: 0.8, titre: 'La créature la plus forte' },
      { forme: 'chef', stade: 3, coups: 1, etats: ['bouclier'], elan: 1, aura: 1, ton: '#ff6a2a', titre: 'Le roi des bêtes', dit: 'Worororo ! Enfin quelqu\'un qui me réveille !' },
      { forme: 'kanabo', stade: 2, coups: 1.25, etats: ['elan', 'bouclier'], elan: 2, vit: 3, mouvement: 1, aura: 3, ton: '#7a5cf0', titre: 'Mi-homme, mi-dragon', dit: 'On verra lequel des deux est encore debout !' },
    ],
    akainu: [
      { forme: 'amiral', stade: 1, coups: 0.8, titre: 'Le Chien rouge' },
      { forme: 'justice', stade: 2, coups: 1, etats: ['bouclier'], elan: 1, ton: '#e04a24', titre: 'Justice sans compromis', dit: 'Un pirate reste un pirate. On n\'en laisse aucun partir.' },
      { forme: 'magma', stade: 3, coups: 1.25, etats: ['elan', 'bouclier'], elan: 2, vit: 3, mouvement: 1, ton: '#ff8a1c', titre: 'Magma en éruption', dit: 'Assez. Je vais faire fondre toute la place.' },
    ],
    imu: [
      { forme: 'soi', stade: 0, coups: 0.8, aura: 1, titre: 'Le trône vide' },
      { forme: 'soi', stade: 0, coups: 1, attaque: 'imu_apogee', etats: ['bouclier'], elan: 1, aura: 2, ton: '#b01c40', titre: 'L\'ombre se lève', dit: 'Tu as osé me faire plier un genou.' },
      { forme: 'soi', stade: 0, coups: 1.25, etats: ['elan', 'bouclier'], elan: 2, vit: 3, mouvement: 1, portee: 1, aura: 3, halo: '#ff2a4c', ton: '#ff1c40', titre: 'Le roi du monde', dit: 'Alors que le monde entier s\'éteigne avec toi.' },
    ],
  });

  // Leur revanche se joue seul a seul aussi. part : ce qui multiplie leur danger ; danger.js ne voit ni leurs deux tours par manche, ni les phases. corps : ce qui passe de leurs coups a leurs PV ; toute la force d'une troupe dans un seul poing mettait K.O. du premier coup. Regle pour qu'un bon joueur gagne deux fois sur trois a la premiere etoile.
  const REVANCHES = { kaido: { part: 0.55, corps: 1.3 }, akainu: { part: 0.55, corps: 2.4 }, imu: { part: 0.4, corps: 1.8 } }, TROUPE = { part: 1, corps: 1 };
  // Avant la fin de l'histoire, il n'y a pas d'etoiles : ils suivent alors le joueur, par son alerte (partie.js), bien plus vite qu'une troupe. Seuls, ils tiennent tout entiers a l'equipe d'en face : le meme reglage se gagnait toujours avec l'une et jamais avec l'autre. pas : ce que chaque cran ajoute a leur danger. Mesures : recherche/79-boss-en-trois-phases.md.
  const SUIVI = { pas: 0.13, min: -4, max: 12 }, suivre = (alerte) => 1 + SUIVI.pas * Math.min(SUIVI.max, Math.max(SUIVI.min, alerte));

  const de = (id) => (Object.hasOwn(GENS, id) ? GENS[id] : null);
  /** Vrai pour un ennemi qui se bat en trois phases. m : { id, dons }. */
  const siennes = (m) => Boolean(de(m.id) && (m.dons || []).includes(MARQUE));
  /** L'allure d'une phase : ce qui ne sert qu'au dessin. */
  const allure = ({ forme, stade, aura = 0, halo = null }) => ({ forme, stade, rois: aura, halo });
  /** Avant le combat : il entre dans sa premiere phase. m : un membre, comme pour REGLES.creerUnite. */
  function entamer(m, camp) { if (camp !== 'ennemi' || !siennes(m)) return m; const x = de(m.id)[0]; return { ...m, ...allure(x), hargne: (m.hargne || 1) * x.coups, phase: 1 }; }
  /** Les PV sous lesquels ce combattant passe a la phase suivante, ou null s'il est a la derniere. */
  const seuil = (u) => (u.phase && u.phase < N ? Math.ceil(u.pvMax * (N - u.phase) / N) : null);
  /** La phase ou il vient de tomber : { rang, seuil, coups, ... }, ou null. coups : ce qui multiplie son attaque d'avant. */
  function suivante(u) { const s = seuil(u); if (s === null || u.pv > s) return null; const l = de(u.id), x = l[u.phase]; return { vit: 0, mouvement: 0, portee: 0, elan: 0, etats: [], ...x, rang: u.phase + 1, seuil: s, coups: x.coups / l[u.phase - 1].coups }; }
  /** Vrai si l'un d'eux nous attend seul. */
  const revientSeul = (l) => Boolean(l.length === 1 && l[0].seul && siennes(l[0]) && REVANCHES[l[0].id]);
  /** Le reglage d'une revanche contre ces ennemis : { part, corps }. */
  const justeRevanche = (l) => (revientSeul(l) ? REVANCHES[l[0].id] : TROUPE);
  /** Ce que l'ecran dit d'une phase : { rang, titre, dit, ton, aura, ombre }, ou null. */
  const lire = (u) => { const x = u.phase ? de(u.id)[u.phase - 1] : null; return x && { rang: u.phase, titre: x.titre, dit: x.dit || '', ton: x.ton || null, aura: x.aura || 0, ombre: OMBRES.includes(u.id) }; };
  /** Toutes les allures qu'il prendra, pour preparer ses images : [{ id, forme }]. */
  const allures = (m) => (siennes(m) ? de(m.id).map(({ forme, stade }) => ({ ...m, forme, stade })) : [m]);

  return { N, MARQUE, GENS, de, siennes, allure, entamer, seuil, suivante, lire, allures, REVANCHES, SUIVI, suivre, revientSeul, justeRevanche };
})();
if (typeof module !== 'undefined') module.exports = PHASES;
