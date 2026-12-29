// L'annonce d'un chef : une bande de travers fonce depuis la droite, et lui par-dessus, en grand, anime par sa planche. Rien ici ne touche aux regles.
var BANDEAU = (function (D, T, DOSSIERS, PANTIN, LUEURS, FOUDRES) {
  'use strict';

  // En ms. lame : la bande arrive ; ombre : lui, encore noir, la rattrape ; eclat : on le reconnait ; rayons : le choc qui suit ; geste : il frappe dans le vide. tenue, ligne : ce qui reste a l'ecran si l'on ne passe pas.
  const TEMPS = { lame: 240, ombre: 200, eclat: 620, rayons: 460, geste: 1020, tenue: 2000, ligne: 500, sortie: 200 }, PENTE = -0.07, CENTRE = 318, HAUT = 250, LUI = { x: 918, pied: 492, haut: 452, large: 620, bord: 14, moins: 0.72 }, OR = '#e0a63a', NOIR = '#120805', PX = LUEURS.PX;
  const borne = (v) => Math.max(0, Math.min(1, v)), sortieDouce = (p) => 1 - (1 - borne(p)) ** 3, hasard = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 9631.713; return x - Math.floor(x); };
  const duree = (lignes) => TEMPS.tenue + lignes * TEMPS.ligne;
  /** Ce qu'un ecran plus large que la toile en coupe, en haut comme en bas. */
  const coupe = ({ clientWidth: l, clientHeight: h }) => (l && h ? Math.max(0, (LUEURS.H - LUEURS.L * h / l) / 2) : 0);
  /** Sa hauteur au repos : aucun de ses gestes ne sort par le haut. Un geste a trainee immense ne le reduit pas a rien pour autant (moins). */
  function hauteur({ anims }, marge) {
    const f = PANTIN.echelle(anims, LUI.haut, LUI.large), monte = Math.max(...anims.attente.concat(anims.attaque || []).map((q) => q[5])); return anims.attente[0][3] * f * Math.max(LUI.moins, Math.min(1, (LUI.pied - marge - LUI.bord) / (monte * f)));
  }

  /** La bande : du bois presque noir qui vire a la couleur du chef, son nom en tres grand qui defile, des traits de vitesse, deux filets d'or. */
  function lame(c, ms, { ton, nom, police, calme }) {
    const p = calme ? 1 : sortieDouce(ms / TEMPS.lame), t = calme ? 0 : ms; c.save(); c.translate(LUEURS.L / 2 + (1 - p) * 1700, CENTRE); c.rotate(PENTE); c.beginPath(); c.rect(-900, -HAUT / 2, 1800, HAUT); c.save(); c.clip();
    const g = c.createLinearGradient(-640, 0, 700, 0); g.addColorStop(0, '#1b0d08'); g.addColorStop(0.42, '#2a120b'); g.addColorStop(1, ton); c.fillStyle = g; c.fillRect(-900, -HAUT / 2, 1800, HAUT);
    c.font = `400 236px ${police}`; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,236,200,.055)'; const pas = c.measureText(nom).width + 110; for (let x = -900 - (t * 0.09) % pas; x < 900; x += pas) c.fillText(nom, x, 10);
    for (let k = 0; k < 34; k++) { const v = 1.1 + 1.5 * hasard(k), large = 60 + 240 * hasard(k + 30), x = 1000 - (hasard(k + 60) * 2200 + t * v) % 2200, y = Math.round((hasard(k + 90) - 0.5) * HAUT / PX) * PX; c.fillStyle = k % 3 ? 'rgba(255,240,214,.10)' : 'rgba(255,214,120,.24)'; c.fillRect(Math.round(x / PX) * PX, y, large, k % 4 ? PX : PX * 2); }
    c.restore(); [[-HAUT / 2, 1], [HAUT / 2, -1]].forEach(([y, s]) => { [[-10, NOIR, 6], [-4, OR, 8], [4, NOIR, 4]].forEach(([d, couleur, e]) => { c.fillStyle = couleur; c.fillRect(-900, y + (s > 0 ? d : -d - e), 1800, e); }); }); c.restore();
  }
  /** Tout ce que la toile montre a l'instant ms. */
  function peindre(c, ms, o) {
    const { planche, ton, clair, calme, marge, aura } = o, fait = calme ? 1 : sortieDouce((ms - TEMPS.ombre) / (TEMPS.eclat - TEMPS.ombre)), apres = ms - TEMPS.eclat, la = calme || apres >= 0;
    c.fillStyle = `rgba(10,4,6,${0.62 * (calme ? 1 : borne(ms / 200))})`; c.fillRect(0, 0, LUEURS.L, LUEURS.H); c.save(); if (la && !calme && apres < 380) { const f = 13 * (1 - apres / 380); c.translate(Math.sin(ms * 0.09) * f, Math.cos(ms * 0.11) * f * 0.7); }
    lame(c, ms, o); const x = LUI.x + (1 - fait) * 900 - (calme ? 0 : Math.min(26, Math.max(0, apres) * 0.011)), taille = la && !calme ? 1 + 0.09 * Math.max(0, 1 - apres / 200) : 1;
    if (la) { LUEURS.halo(c, x, CENTRE, 430, ton, 0.5); if (!calme && apres < TEMPS.rayons) LUEURS.peindre(c, { x: LUI.x, y: CENTRE, ton, clair, ms, vitesse: 0.75 * (1 - apres / TEMPS.rayons), portee: 620, onde: apres / TEMPS.rayons }); }
    const corps = { x, y: LUI.pied, haut: (PANTIN.prete(planche) ? hauteur(planche, marge) : LUI.haut) * taille, large: LUI.large * taille, ms, sens: -1 }, eclairs = (rang) => { if (aura) FOUDRES.dessiner(c, { x, y: LUI.pied, haut: LUI.haut * 0.8, rang, n: FOUDRES.image(ms, 0, calme), force: aura }); }; if (la) { eclairs(0); PANTIN.dessiner(c, planche, { ...corps, geste: !calme && ms > TEMPS.geste ? ms - TEMPS.geste : null, contour: '#fff3d6', bord: 3 }); eclairs(1); } else if (ms > TEMPS.ombre) PANTIN.dessiner(c, planche, { ...corps, ton: '#0a0304', contour: ton, bord: 3 });
    if (la && !calme) LUEURS.gerbe(c, { x: LUI.x, y: CENTRE + 40, n: 70, force: 520, tons: [ton, clair, '#ffffff', '#ffd36b'] }, apres / 1100); c.restore();
    if (la && !calme && apres < 170) { c.fillStyle = `rgba(255,248,228,${(1 - apres / 170) * 0.8})`; c.fillRect(0, 0, LUEURS.L, LUEURS.H); }
  }

  /**
   * Pose la bande sur l'ecran. nom : celui qu'il porte ici ; lieu : le titre du combat ; lignes : ce qu'il dit, puis ce qu'il faut faire.
   * sous : ce qui remplace son surnom ; ton : la couleur de la bande, a la place de celle de sa rarete ; aura : la force de ses eclairs de Haki, voir foudres.js. Pour un chef qui change de phase, voir phases.js.
   * @param {{ id: string, image: string, nom: string, niveau: number, lieu: string, lignes: { classe: string, texte: string }[] }} chef
   * @param {{ el: Function, dans: HTMLElement, planche: Function, jouer: (nom: string) => void, calme: boolean }} o
   * @returns {{ duree: number, fermer: () => Promise<void> }}
   */
  function poser(chef, { el, dans, planche, jouer, calme }) {
    const p = D.PERSOS[chef.id], r = T.RARETES[p.rarete] || T.RARETES.elite, surnom = chef.sous || (chef.nom === p.nom ? DOSSIERS.surnom(chef.id) : null), ton = chef.ton || r.couleur, police = getComputedStyle(document.documentElement).getPropertyValue('--titre') || 'sans-serif', o = { planche: planche(chef.image), ton, clair: LUEURS.eclaircir(ton, 0.55), aura: chef.aura || 0, nom: chef.nom.toUpperCase(), police, calme }; let eclate = false;
    const scene = LUEURS.animer(el, 'bandeau-toile', (c, ms) => { peindre(c, ms, { ...o, marge: coupe(scene.toile) }); if (!eclate && (calme || ms >= TEMPS.eclat)) { eclate = true; n.classList.add('montre'); jouer('colere'); } });
    const n = el('div', { classe: 'bandeau', role: 'status', style: `--halo:${ton}` }, scene.toile, el('div', { classe: 'bandeau-mots' }, el('p', { classe: 'bandeau-lieu' }, chef.lieu, el('b', {}, `Niv. ${chef.niveau}`)), el('h2', { classe: chef.nom.length > 20 ? 'tres-long' : chef.nom.length > 11 ? 'long' : '' }, chef.nom), surnom ? el('p', { classe: 'bandeau-surnom' }, surnom) : null), el('div', { classe: 'bandeau-lignes' }, ...chef.lignes.map((l) => el('p', { classe: l.classe }, l.texte))));
    if (!calme) jouer('vent'); dans.append(n);
    return { duree: duree(chef.lignes.length), fermer: () => new Promise((ok) => { n.classList.add('sort'); setTimeout(() => { scene.arreter(); n.remove(); ok(); }, calme ? 0 : TEMPS.sortie); }) };
  }

  return { TEMPS, LUI, duree, coupe, hauteur, poser };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof DOSSIERS !== 'undefined' ? DOSSIERS : require('./dossiers.js'), typeof PANTIN !== 'undefined' ? PANTIN : require('./pantin.js'), typeof LUEURS !== 'undefined' ? LUEURS : require('./lueurs.js'), typeof FOUDRES !== 'undefined' ? FOUDRES : require('./foudres.js'));
if (typeof module !== 'undefined') module.exports = BANDEAU;
