// Les oiseaux poses dans les grandes villes : ils picorent, s'envolent quand le capitaine approche, et reviennent quand il est loin. Ailleurs, ce sont des petits poissons ou des macarons. Fonctions pures, et leurs dessins en pixels. Globale NUEES.
var NUEES = (function () {
  'use strict';

  const OISEAU = [
    ['................', '.........ooo....', '........occco...', '........ocecbb..', '........occco...', '...ooooocvvvo...', '..oaaaaaccvvo...', '.oaaaaaacvvvo...', 'oaaooaaccvvo....', '.oo..oooooo.....', '.......p.p......'],
    ['....oo..........', '....oao.........', '....oaao........', '.....oaao.ooo...', '.....oaaaocccoo.', '..oo.oaaacccecbb', '.occoccaaccvco..', '.oocccccvvvvo...', '...ooovvvvoo....', '......oooo......', '................'],
    ['................', '................', '..........ooo...', '..oo.oooooccco..', '.occocccccccecbb', '.oocccaaaccvco..', '...oocaaavvvo...', '.....oaaaooo....', '.....oaao.......', '....oaao........', '....ooo.........'],
  ];
  const POISSON = [
    ['................', '......ooooo.....', '....ooaaacoo....', '.oo.oacaccceco..', '.oaoccacacccccb.', '..occccaccccco..', '.oaovvvvvvvvo...', '.oo.ooovvvoo....', '.......ooo......', '................', '................'],
    ['................', '......ooooo.....', '....ooaaacoo....', 'ooo.oacaccceco..', 'oaaoccacacccccb.', '.oacccccaccccco.', 'oaaovvvvvvvvo...', 'ooo.ooovvvoo....', '.......ooo......', '................', '................'],
  ];
  const MACARON = [
    ['................', '................', '.....oooooo.....', '...ooccccaaoo...', '..occccccccaao..', '..occeccccecco..', '..ovvvvvvvvvvo..', '..occcccccccco..', '...oocccccoo....', '.....ooooo......', '.....p...p......'],
    ['................', '.....oooooo.....', '...ooccccaaoo...', '..occccccccaao..', '..occeccccecco..', '..ovvvvvvvvvvo..', '..occcccccccco..', '...oocccccoo....', '.....ooooo......', '....p.....p.....', '................'],
  ];
  const FORMES = { oiseau: [OISEAU[0], OISEAU[1], OISEAU[2]], poisson: [POISSON[0], POISSON[0], POISSON[1]], macaron: [MACARON[0], MACARON[1], MACARON[0]] };
  // tons : [contour, corps, ventre, aile, bec, oeil, pattes]
  const SORTES = {
    pigeon: { forme: 'oiseau', nombre: 6, tons: [['#3a3c50', '#8c94ac', '#b4bccc', '#6c7490', '#e8b060', '#f07040', '#d87860'], ['#403848', '#a8a0a8', '#dcd4d0', '#7c7480', '#e8b060', '#f07040', '#d87860'], ['#2c3040', '#5c6480', '#849cac', '#444c68', '#d8a050', '#f07040', '#d87860']] },
    colombe: { forme: 'oiseau', nombre: 6, tons: [['#8c8ca0', '#fcfaf4', '#ffffff', '#dcdce8', '#f0b070', '#30303c', '#f09880'], ['#948c98', '#f4ece0', '#fffaf0', '#d8ccc4', '#f0b070', '#30303c', '#f09880']] },
    mouette: { forme: 'oiseau', nombre: 5, tons: [['#5c6478', '#fcfcfc', '#ffffff', '#98a8b8', '#f4b030', '#202430', '#f4a030'], ['#5c6478', '#f4f4f0', '#ffffff', '#7c90a4', '#f4b030', '#202430', '#f4a030']] },
    perruche: { forme: 'oiseau', nombre: 6, tons: [['#1c5038', '#58c468', '#f4e060', '#2c9454', '#f49838', '#181820', '#c87848'], ['#1c4470', '#58b4ec', '#f8f4c0', '#2c74c0', '#f4c838', '#181820', '#c87848'], ['#782038', '#f45c5c', '#fcd070', '#c02c4c', '#f4d868', '#181820', '#c87848']] },
    moineau: { forme: 'oiseau', nombre: 7, tons: [['#40281c', '#a8744c', '#ecd8b4', '#6c4430', '#484040', '#181418', '#a87850'], ['#40281c', '#bc8858', '#f4e4c4', '#805438', '#484040', '#181418', '#a87850']] },
    corbeau: { forme: 'oiseau', nombre: 5, tons: [['#14141e', '#34344a', '#44445c', '#22222f', '#8c8478', '#f4d868', '#585048'], ['#14141e', '#2c3044', '#3c4058', '#1c1e2c', '#8c8478', '#f4d868', '#585048']] },
    poisson: { forme: 'poisson', nombre: 7, nage: true, tons: [['#7c2c1c', '#f88838', '#fcf0d8', '#fcd068', '#f88838', '#181820', '#000000'], ['#1c3c78', '#4c9cf0', '#d8f4fc', '#f8e068', '#4c9cf0', '#181820', '#000000'], ['#6c2060', '#e070c8', '#fce0f4', '#fcc4ec', '#e070c8', '#181820', '#000000']] },
    macaron: { forme: 'macaron', nombre: 5, saute: true, tons: [['#80405c', '#f4a0b8', '#fff4e4', '#fcc8d4', '#f4a0b8', '#301c24', '#80405c'], ['#4c6838', '#a8d088', '#fff4e4', '#ccecb0', '#a8d088', '#301c24', '#4c6838'], ['#7c5c28', '#f0d070', '#fff4e4', '#fceca8', '#f0d070', '#301c24', '#7c5c28'], ['#5c4080', '#b898e0', '#fff4e4', '#d8c0f4', '#b898e0', '#301c24', '#5c4080']] },
  };
  const LARGE = 16, HAUT = 11, LETTRES = 'ocvabep';
  const PRES = 2.7, LOIN = 6, VUE = 15, FUITE = 1700, ABSENCE = 6500, RETOUR = 1500, TOTAL = FUITE + ABSENCE + RETOUR; // PRES : on les effraie ; LOIN : ils osent revenir ; VUE : plus loin, on ne les dessine pas (en cases) ; le reste en ms

  /** Peint une pose dans un contexte 2D. pose : 0 pose, 1 ailes hautes, 2 ailes basses. */
  function peindre(c, sorte, ton, pose) { const { forme, tons } = SORTES[sorte], t = tons[ton % tons.length]; FORMES[forme][pose].forEach((ligne, y) => [...ligne].forEach((l, x) => { const i = LETTRES.indexOf(l); if (i < 0) return; c.fillStyle = t[i]; c.fillRect(x, y, 1, 1); })); }
  function des(nom) { let g = [...nom].reduce((n, l) => (n * 31 + l.charCodeAt(0)) >>> 0, 11); return () => { g = (Math.imul(g, 1103515245) + 12345) >>> 0; return (g >>> 8) % 1000 / 1000; }; }

  /** Les nuees d'un lieu : [{ cle, sorte, x, y, betes: [{ dx, dy, ton, retard, ecart, vite }] }]. */
  function poser(lieu, nuees) {
    if (!nuees) return []; const { sorte, lieux } = nuees, { nombre, tons } = SORTES[sorte];
    return lieux.map(([x, y], i) => { const h = des(`${lieu}${i}`); return { cle: `nuee${i}`, sorte, x, y, betes: Array.from({ length: nombre }, (_, k) => { const a = (k + h() * 0.6) / nombre * 2 * Math.PI, r = k ? 0.75 + h() * 0.35 : 0.1; return { dx: Math.cos(a) * r * 1.5, dy: Math.sin(a) * r * 0.8, ton: Math.floor(h() * tons.length), retard: h() * 260, ecart: (h() - 0.5) * 1.1, vite: 0.85 + h() * 0.3 }; }) }; });
  }
  /** Avance chaque nuee de dt. etats : { cle: { t, cap } }, absent quand elle est posee. Renvoie { etats, effrayees } ; effrayees : combien viennent de partir. */
  function avancer(l, etats, dt, ici) {
    let effrayees = 0;
    const suite = l.map((n) => {
      const e = etats[n.cle], d = Math.hypot(n.x - ici.x, n.y - ici.y); if (!e) { if (d > PRES) return null; effrayees += 1; return [n.cle, { t: dt, cap: Math.atan2((n.y - ici.y) || 0.01, (n.x - ici.x) || 0.01) }]; }
      const attend = e.t < FUITE + ABSENCE && e.t + dt >= FUITE + ABSENCE && d < LOIN, t = attend ? e.t : e.t + dt; return t >= TOTAL ? null : [n.cle, { ...e, t }];
    });
    return { etats: Object.fromEntries(suite.filter(Boolean)), effrayees };
  }
  const borne = (v) => Math.max(0, Math.min(1, v));
  /** Une bete posee : elle se tourne, elle picore. */
  function posee(n, b, i, ms, fige) {
    const { nage } = SORTES[n.sorte], t = fige ? 0 : ms + b.retard * 23, tranche = Math.floor(t / 1900 + i * 0.37), h = Math.sin(tranche * 12.9 + i * 4.1) * 43758.5, k = h - Math.floor(h), sens = k > 0.5 ? 1 : -1, picore = !fige && !nage && (t % 1900) < 700 && k > 0.3 && Math.sin(t / 58) > 0;
    return { x: n.x + b.dx + (nage && !fige ? Math.sin(t / 900 + i) * 0.3 : 0), y: n.y + b.dy, h: nage ? 0.45 + (i % 3) * 0.28 + (fige ? 0 : Math.sin(t / 700 + i * 2) * 0.06) : 0, sens: nage && !fige ? (Math.cos(t / 900 + i) > 0 ? 1 : -1) : sens, penche: picore ? 0.5 : 0, pose: nage && !fige && Math.sin(t / 130 + i) > 0 ? 2 : 0, taille: 1 };
  }
  /** Une bete qui file : k va de 0, au sol, a 1, disparue. */
  function enVol(n, b, i, k, cap, ms, retour) {
    const { nage, saute } = SORTES[n.sorte], a = cap + b.ecart, loin = k * k * (saute ? 3.6 : 7) * b.vite, dx = Math.cos(a), haut = saute ? Math.abs(Math.sin(k * 14 + i)) * 0.35 * (1 - k) : (nage ? 0.5 : 0) + k ** 1.4 * (nage ? 3 : 4.6) * b.vite;
    return { x: n.x + b.dx + dx * loin, y: n.y + b.dy + Math.sin(a) * loin * 0.6, h: haut, sens: (dx >= 0 ? 1 : -1) * (retour ? -1 : 1), penche: 0, pose: Math.floor(ms / (nage ? 110 : 75) + i) % 2 + 1, taille: 1 - borne((k - 0.8) / 0.2) };
  }
  /** Ce qu'il faut dessiner : [{ cle, sorte, ton, pose, x, y, pied: { x, y }, h, sens, penche, taille }]. pied : ou lire la hauteur du sol, la meme pour toute la nuee. fige : animations calmes, tout le monde est pose et tranquille. */
  function betes(l, etats, ms, ici, fige = false) {
    return l.filter((n) => Math.hypot(n.x - ici.x, n.y - ici.y) < VUE).flatMap((n) => { const e = fige ? null : etats[n.cle]; return n.betes.map((b, i) => {
      const parti = e ? (e.t < FUITE + ABSENCE ? borne((e.t - b.retard) / (FUITE - 260)) : borne((TOTAL - e.t - b.retard * 0.5) / (RETOUR - 130))) : 0, retour = Boolean(e) && e.t >= FUITE + ABSENCE, q = parti > 0 ? enVol(n, b, i, parti, e.cap, ms, retour) : posee(n, b, i, ms, fige);
      return { cle: `${n.cle}_${i}`, sorte: n.sorte, ton: b.ton, pied: { x: n.x, y: n.y }, ...q };
    }).filter((b) => b.taille > 0.02); });
  }

  return { SORTES, LARGE, HAUT, PRES, TOTAL, FORMES, peindre, poser, avancer, betes };
})();
if (typeof module !== 'undefined') module.exports = NUEES;
