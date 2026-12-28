// L'entree en scene de quelqu'un qui se leve : son ombre dans les rayons, l'eclair, puis lui, en grand, qui frappe. Plus il est rare, plus elle dure.
var ENTREE = (function (D, T, FICHES, DOSSIERS, EVOLUTIONS, PANTIN, LUEURS, AFFICHE, POUVOIRS, SOIGNEURS) {
  'use strict';

  // En ms. montee : l'ombre avant l'eclair ; tenue : ce qui reste a l'ecran avant de continuer seul, quand on a tout retourne.
  const MONTEE = { recrue: 420, veteran: 520, elite: 780, legende: 1300, souverain: 1900 }, TENUE = { recrue: 900, veteran: 900, elite: 1300, legende: 2200, souverain: 3000 }, SECOUSSE = { recrue: 0, veteran: 3, elite: 7, legende: 14, souverain: 22 }, CENTRE = { x: 430, y: 372 }, PIED = 604;
  // Le sacre : les tambours de la liberation, de plus en plus vite, puis l'eclair. En ms.
  const TAMBOURS = [80, 720, 1290, 1780, 2190, 2530, 2800, 3010, 3170], SACRE = { montee: 3420, tenue: 0 }, POULS = 300;
  const borne = (v) => Math.max(0, Math.min(1, v)), rebond = (p) => 1 - (1 - borne(p)) ** 3;

  /** Tout ce que la toile montre a l'instant ms. */
  function peindre(c, ms, { planche, ton, clair, montee, choc, calme, tambours }) {
    const p = borne(ms / montee), apres = ms - montee, la = apres >= 0, tons = [ton, clair, '#ffffff', '#ffd36b'], tremble = la && !calme ? choc * Math.max(0, 1 - apres / 520) : 0, coup = tambours && !la ? tambours.filter((t) => t <= ms).pop() : undefined, pouls = coup === undefined ? 0 : Math.max(0, 1 - (ms - coup) / POULS);
    const g = c.createLinearGradient(0, 0, 0, LUEURS.H); g.addColorStop(0, '#120607'); g.addColorStop(0.55, '#24100e'); g.addColorStop(1, '#0c0405'); c.fillStyle = g; c.fillRect(0, 0, LUEURS.L, LUEURS.H);
    c.save(); c.translate(Math.sin(ms / 17) * tremble, Math.cos(ms / 13) * tremble * 0.7);
    LUEURS.halo(c, CENTRE.x, CENTRE.y, 520, ton, la ? 0.55 : 0.2 + 0.3 * p + 0.4 * pouls); LUEURS.peindre(c, { ...CENTRE, ton, clair, ms, rayons: la ? 0.5 + 0.35 * Math.max(0, 1 - apres / 600) : 0.18 * p, vitesse: la || calme ? 0 : 0.25 + 0.6 * p, onde: la && !calme && apres < 620 ? apres / 620 : null, portee: 900, calme });
    c.fillStyle = 'rgba(10,3,3,.5)'; c.beginPath(); c.ellipse(CENTRE.x, PIED + 4, 190, 28, 0, 0, 7); c.fill(); if (!calme) LUEURS.braises(c, { x: CENTRE.x, y: PIED + 20, large: 620, haut: 560, n: la ? 34 : 18, tons }, ms);
    const taille = la ? 1 + 0.1 * Math.max(0, 1 - apres / 220) : 0.9 + 0.1 * p + 0.07 * pouls, o = { x: CENTRE.x, y: PIED, haut: 460 * taille, large: 540 * taille, ms };
    if (la) PANTIN.dessiner(c, planche, { ...o, geste: !calme && apres > 260 ? apres - 260 : null, contour: clair, bord: 3 }); else PANTIN.dessiner(c, planche, { ...o, ton: '#0a0304', contour: ton, bord: 2 + 3 * p + 4 * pouls });
    if (la && !calme) LUEURS.gerbe(c, { x: CENTRE.x, y: CENTRE.y + 30, n: 40 + choc * 6, force: 420 + choc * 16, tons }, apres / 1300); c.restore();
    if (la && !calme && apres < 240) { c.fillStyle = `rgba(255,248,228,${(1 - apres / 240) * 0.95})`; c.fillRect(0, 0, LUEURS.L, LUEURS.H); }
  }

  /** Les mots a droite : rarete, nom, surnom, attaques, chance. */
  function mots(el, t, mot) {
    const p = D.PERSOS[t.id], r = T.RARETES[t.rarete], surnom = DOSSIERS.surnom(t.id), l = AFFICHE.ligne(t.id), attaques = FICHES.attaquesDe(t.id, t.forme).slice(1).map((a) => a.nom), pouvoir = POUVOIRS.de(t.id, t.sacre);
    return el('div', { classe: 'entree-mots' }, el('p', { classe: 'entree-rang' }, AFFICHE.etoiles(el, r.etoiles), el('b', {}, r.nom)), el('h3', { classe: p.nom.length > 11 ? 'long' : '' }, p.nom), surnom ? el('p', { classe: 'entree-surnom' }, surnom) : null,
      el('dl', {}, ...[l.prime ? ['Prime', `${l.texte} berrys`] : null, ['Style', SOIGNEURS.metier(t.id)], t.sacre ? null : ['Attaques', attaques.join(', ')], pouvoir ? ['Pouvoir', t.sacre ? el('span', {}, el('b', {}, pouvoir.nom), ` : ${pouvoir.texte}`) : pouvoir.nom] : null, ...(t.lignes || []), t.chance === undefined ? null : ['Chance', T.pourcent(t.chance)]].filter(Boolean).flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])), el('p', { classe: `entree-mot${t.neuf ? ' neuf' : ''}` }, mot));
  }

  /**
   * Joue l'entree par-dessus la fenetre. t.sacre : c'est un sacre, les tambours le portent. La promesse est tenue quand on passe, ou toute seule si `seule`.
   * @param {{ el: Function, dans: HTMLElement, planche: Function, jouer: (nom: string) => void, son: string, mot: string, battement?: string, calme: boolean, seule: boolean, surPassage: (f: Function) => void }} o surPassage recoit de quoi passer : a l'eclair d'abord, puis a la suite ; tout de suite a la suite si net
   */
  function montrer(t, { el, dans, planche, jouer, son, mot, battement = 'coeur', calme, seule, surPassage }) {
    return new Promise((fini) => {
      const r = T.RARETES[t.rarete], montee = calme ? 0 : t.sacre ? SACRE.montee : MONTEE[t.rarete], tambours = t.sacre && !calme ? TAMBOURS : null, d = { tambours, planche: planche(EVOLUTIONS.image(t)), ton: r.couleur, clair: LUEURS.eclaircir(r.couleur, 0.55), montee, choc: SECOUSSE[t.rarete], calme }; let avance = 0, eclate = false, sorti = false, heure = 0, battus = 0;
      const scene = LUEURS.animer(el, 'entree-toile', (c, ms) => { heure = ms + avance; peindre(c, heure, d); while (tambours && battus < tambours.length && heure >= tambours[battus]) { battus++; if (heure < montee) jouer(battement); } if (!eclate && heure >= montee) { eclate = true; n.classList.add('montre'); jouer(son); } if (seule && heure > montee + TENUE[t.rarete]) sortir(); });
      const n = el('div', { classe: 'entree', 'data-rarete': t.rarete, style: `--halo:${r.couleur}` }, scene.toile, mots(el, t, mot), el('p', { classe: 'entree-suite' }, 'Clique pour continuer'));
      const sortir = () => { if (sorti) return; sorti = true; n.classList.add('sort'); setTimeout(() => { scene.arreter(); n.remove(); fini(); }, calme ? 0 : 180); };
      surPassage((net) => { if (net || eclate) sortir(); else avance += Math.max(0, montee - heure); }); if (!calme && !t.sacre) jouer('montee'); dans.append(n);
    });
  }

  return { MONTEE, TENUE, TAMBOURS, SACRE, montrer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof FICHES !== 'undefined' ? FICHES : null, typeof DOSSIERS !== 'undefined' ? DOSSIERS : require('./dossiers.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'),
  typeof PANTIN !== 'undefined' ? PANTIN : require('./pantin.js'), typeof LUEURS !== 'undefined' ? LUEURS : require('./lueurs.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : require('./affiche.js'), typeof POUVOIRS !== 'undefined' ? POUVOIRS : require('./pouvoirs.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'));
if (typeof module !== 'undefined') module.exports = ENTREE;
