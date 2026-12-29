// Les eclairs du Haki, qui claquent autour de quelqu'un : noirs cernes de rouge pour les Rois, au retour de Laugh Tale (rire.js) et chez certains chefs (phases.js) ; noirs pour l'Armement eveille, jaunes pour l'Observation (haki_eveille.js). Une planche par force, faite une fois, pour les deux rendus : une rangee qui passe derriere lui, une devant.
// Un combattant les porte quand son unite a `eclairs` : « armement », « observation » ou « deux » ; ou `rois` : true, comme au retour de Laugh Tale, ou une force de 1 a 3. Ce n'est qu'un dessin : elle ne change rien au combat.
var FOUDRES = (function () {
  'use strict';

  const L = 104, H = 120, N = 16, PAS = 82; // la taille d'une image, leur nombre, et le temps de chacune en ms
  const PIEDS = 108, CORPS = { x: 52, y: 66, l: 19, h: 38 }; // ou sont ses pieds, et la place qu'il prend au milieu
  const TETE = 74; // combien de pixels de la planche fait celui qui la porte, des pieds a la tete
  /** coeur : le milieu du trait ; bord : son contour ; vif : l'eclat de la premiere image ; braise : ce qui en reste. fil : l'epaisseur du coeur, puis du trait entier, quand il claque et quand il tient. */
  const TONS = {
    rois: { coeur: '#12060c', bord: '#d81f38', vif: '#ff7a78', braise: '#7c0f26', fil: [[3, 5], [2, 4]] },
    armement: { coeur: '#07060d', bord: '#8f8bc4', vif: '#e6e4ff', braise: '#2a2740', fil: [[4, 6], [3, 5]] },
    observation: { coeur: '#fff7c4', bord: '#ffc21c', vif: '#ffffff', braise: '#c8860c', fil: [[2, 5], [2, 4]] },
  }, MELES = { deux: ['armement', 'observation'] };
  const VIE = 3, FORCES = { 1: { derriere: 7, devant: 2, taille: 0.95 }, 2: { derriere: 13, devant: 5, taille: 1 }, 3: { derriere: 26, devant: 12, taille: 1.24 } }; // VIE : combien d'images dure un eclair ; derriere, devant : combien il y en a dans la boucle ; taille : celle de l'aura entiere
  /** La force d'une aura : celle que porte `rois`. */
  const forceDe = (rois) => (FORCES[rois] ? rois : 2);
  const des = (g) => { let s = g >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /** Le trajet brise d'un eclair : il part du bord du corps, s'ecarte, et se dedouble parfois. [[x, y]...], et sa branche. */
  function trajet(alea, devant) {
    const cote = alea() < 0.5 ? -1 : 1, haut = alea() * 2 - 1, k = devant ? 0.72 : 0.9; let x = CORPS.x + cote * CORPS.l * k * Math.sqrt(1 - haut * haut * 0.7), y = CORPS.y + haut * CORPS.h, cap = Math.atan2(haut * 0.7 - 0.25, cote) + (alea() - 0.5) * 0.7;
    const points = [[x, y]], n = devant ? 4 : 5 + Math.floor(alea() * 3);
    for (let i = 0; i < n; i++) { const vire = (i % 2 ? 1 : -1) * (0.5 + alea() * 0.75), long = (devant ? 5 : 6) + alea() * 6; x += Math.cos(cap + vire) * long; y += Math.sin(cap + vire) * long; points.push([Math.max(4, Math.min(L - 5, x)), Math.max(4, Math.min(PIEDS, y))]); }
    let branche = null; if (alea() < (devant ? 0.3 : 0.65)) { const [a, b] = points[2], s = cap + (alea() < 0.5 ? 1.15 : -1.15); branche = [[a, b], [a + Math.cos(s) * 8, b + Math.sin(s) * 8], [a + Math.cos(s - 0.7) * 15, b + Math.sin(s - 0.7) * 15]].map(([u, v]) => [Math.max(4, Math.min(L - 5, u)), Math.max(4, Math.min(PIEDS, v))]); }
    return { points, branche };
  }
  /** Une ligne en gros pixels, d'epaisseur e. */
  function trait(c, points, e, couleur) {
    c.fillStyle = couleur; const d = Math.floor(e / 2);
    for (let i = 1; i < points.length; i++) { const [a, b] = points[i - 1], [x, y] = points[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b)))); for (let k = 0; k <= n; k++) c.fillRect(Math.round(a + (x - a) * k / n) - d, Math.round(b + (y - b) * k / n) - d, e, e); }
  }
  /** Un eclair a cet age : il claque, il tient, il s'effiloche. */
  function eclair(c, { points, branche }, age, { coeur, bord, vif, braise, fil }) {
    const l = [points, ...(branche ? [branche] : [])]; if (age === VIE - 1) { l.forEach((q) => trait(c, q.slice(1), 1, braise)); points.slice(1).forEach(([x, y]) => { c.fillStyle = bord; c.fillRect(Math.round(x), Math.round(y), 2, 2); }); return; }
    const [mince, large] = fil[age ? 1 : 0]; l.forEach((q, i) => trait(c, q, i ? 3 : large, bord)); if (!age) points.forEach(([x, y]) => { c.fillStyle = vif; c.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6); }); l.forEach((q, i) => trait(c, q, i ? 1 : mince, coeur));
  }
  const faites = {};
  /** La planche : N images de large ; en haut, ce qui passe derriere lui ; en bas, ce qui passe devant. */
  function planche(force = 2, sorte = 'rois') {
    const cle = force + sorte, tons = (MELES[sorte] || [sorte]).map((k) => TONS[k]); if (faites[cle]) return faites[cle]; const faite = document.createElement('canvas'), { derriere, devant } = FORCES[force]; faites[cle] = faite; faite.width = L * N; faite.height = H * 2; const c = faite.getContext('2d'), alea = des(20271);
    [[derriere, 0], [devant, 1]].forEach(([combien, rang]) => { for (let k = 0; k < combien; k++) { const e = trajet(alea, rang === 1), debut = Math.floor((k + alea() * 0.6) * N / combien); for (let age = 0; age < VIE; age++) { c.save(); c.translate(((debut + age) % N) * L, rang * H); c.beginPath(); c.rect(0, 0, L, H); c.clip(); eclair(c, e, age, tons[k % tons.length]); c.restore(); } } });
    return faite;
  }
  /** Quelle image montrer. decalage : chacun la sienne. */
  const image = (ms, decalage = 0, calme = false) => (calme ? 3 : Math.floor((ms + decalage * 3) / PAS) % N);
  /** Pour le rendu classique : la pose sur la toile, autour de quelqu'un qui a les pieds en (x, y) et cette hauteur a l'ecran. rang : 0 derriere lui, 1 devant. */
  function dessiner(c, { x, y, haut, rang, n, alpha = 1, force = 2, sorte = 'rois' }) { const f = haut / TETE * FORCES[force].taille; c.save(); c.globalAlpha *= alpha; c.imageSmoothingEnabled = false; c.drawImage(planche(force, sorte), n * L, rang * H, L, H, x - CORPS.x * f, y - PIEDS * f, L * f, H * f); c.restore(); }
  /** Ce que porte un combattant : { force, sorte }, ou null. */
  const de = (u) => (u.eclairs ? { force: 2, sorte: u.eclairs } : u.rois ? { force: forceDe(u.rois), sorte: 'rois' } : null);
  const adresses = {}, adresse = (sorte) => (adresses[sorte] ||= `url(${planche(2, sorte).toDataURL()})`);
  /** Pour les menus : une image et ses eclairs, un rang derriere, un devant. sorte « aucun » : l'image seule. Style : rire.css. */
  function autour(el, noeud, sorte) { if (sorte === 'aucun') return noeud; const voile = (rang) => el('i', { classe: `eclair-rois r${rang}`, 'aria-hidden': 'true' }); return el('span', { classe: 'rire-aura', style: `--foudres: ${adresse(sorte)}; --images: ${N}` }, voile(0), noeud, voile(1)); }
  return { L, H, N, PAS, PIEDS, CORPS, TETE, FORCES, TONS, forceDe, de, planche, image, dessiner, autour };
})();
if (typeof module !== 'undefined') module.exports = FOUDRES;
