// L'aura d'Ombre : ce que gagne celui qui va au bout de Thriller Bark (ombres.js, exploits.js). Des flammes noires au bord violet dans son dos, deux rubans d'ombre qui tournent autour de lui, des braises qui montent, et une flaque qui ondule a ses pieds.
// Une planche, faite une fois, pour les deux rendus et pour les menus : N images de large, trois rangees ; ce qui passe derriere lui, ce qui passe devant, et la flaque vue de dessus. La derniere image rejoint la premiere. Ce n'est qu'un dessin : elle ne change rien au combat.
var AURA_OMBRE = (function (VILLES) {
  'use strict';

  const L = 112, H = 132, N = 20, PAS = 74, RANGS = 3, TEINTE = '#5a3be8'; // TEINTE : celle de la couleur Ombre, voir exploits.js ; la taille d'une image, leur nombre, et le temps de chacune en ms
  const PIEDS = 118, TETE = 74, CX = 56, MONTE = 120; // ou sont ses pieds ; combien de pixels fait celui qui la porte ; son milieu ; de combien les flammes montent en une boucle
  const CASE = 58, SOL = 27; // une case de combat, en pixels de la planche, autour de quelqu'un d'ordinaire ; le rayon du cercle a ses pieds : il n'en sort jamais (demande du joueur)
  /** De la plus sombre a la plus vive : le coeur des flammes, leur chair, leur bord, et leur fil. */
  const TONS = { coeur: [9, 5, 26, 212], chair: [36, 17, 98, 206], bord: [92, 58, 236, 232], fil: [196, 172, 255, 255] };
  const SEUILS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], TOUR = Math.PI * 2; // la trame : des points de plus en plus rares, comme les autres lueurs du jeu

  const hasard = (x, y, g) => { let t = Math.imul(x * 374761393 + y * 668265263 + g * 2147483647 | 0, 1274126177); t = (t ^ (t >>> 13)) >>> 0; return (Math.imul(t, 1103515245) >>> 0) / 4294967296; };
  const doux = (t) => t * t * (3 - 2 * t), reste = (a, n) => ((a % n) + n) % n;
  /** Un bruit doux, qui se repete toutes les `tour` cases en hauteur : la boucle se referme. */
  function bruit(x, y, tour, g) {
    const i = Math.floor(x), j = Math.floor(y), u = doux(x - i), v = doux(y - j), a = reste(j, tour), b = reste(j + 1, tour);
    const haut = hasard(i, a, g) * (1 - u) + hasard(i + 1, a, g) * u, bas = hasard(i, b, g) * (1 - u) + hasard(i + 1, b, g) * u; return haut * (1 - v) + bas * v;
  }
  const remous = (x, y, monte, g) => 0.68 * bruit(x / 9, (y + monte) / 24, MONTE / 24, g) + 0.32 * bruit(x / 5, (y + monte) / 12, MONTE / 12, g + 7);

  /** Pose un ton sur l'image. */
  const poser = (px, x, y, [r, v, b, a]) => { if (x < 0 || y < 0 || x >= L || y >= H) return; const i = (y * L + x) * 4; px[i] = r; px[i + 1] = v; px[i + 2] = b; px[i + 3] = a; };
  /** Le ton d'une flamme : force, sa distance au bord ; negative, rien. */
  function tonDe(force, x, y) { const f = force + (SEUILS[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.09; return f < 0 ? null : f < 0.055 ? TONS.fil : f < 0.15 ? TONS.bord : f < 0.34 ? TONS.chair : TONS.coeur; }
  /** Une nappe de flammes. haut : jusqu'ou elle monte ; large : sa demi-largeur, selon la hauteur ; vide : ce qu'on retire au milieu. */
  function flammes(px, phase, { haut, large, g, vide = 0 }) {
    for (let y = Math.max(0, PIEDS - haut); y < PIEDS + 2; y++) {
      const h = Math.max(0, (PIEDS - y) / haut), l = large(h), derive = Math.sin(TOUR * (phase + h * 1.1)) * 6 * h;
      for (let x = Math.max(0, Math.floor(CX - l * 1.7 - 7)); x < Math.min(L, CX + l * 1.7 + 7); x++) {
        const loin = Math.abs(x - CX - derive) / l, force = 0.86 - loin + (remous(x, y, phase * MONTE, g) - 0.5) * (1 + h * 1.7) - h ** 2.4 * 0.9 - Math.max(0, h - 0.7) * 4 - (vide ? Math.max(0, 1 - loin * 1.5) * vide : 0), ton = tonDe(force, x, y);
        if (ton) poser(px, x, y, ton);
      }
    }
  }
  /** Deux rubans qui tournent autour de lui, l'un aux genoux, l'autre a la taille : son visage reste libre. devant : la moitie du tour qui passe devant. */
  function rubans(px, phase, devant) {
    [[13, 25, 0, 1], [33, 24, 0.5, -1]].forEach(([haut, rayon, depart, sens]) => {
      for (let k = 64; k >= 0; k--) {
        const s = k / 64, a = TOUR * (phase + depart) * sens - s * 2.5 * sens; if ((Math.sin(a) > 0) !== devant) continue;
        const x = Math.round(CX + Math.cos(a) * rayon), y = Math.round(PIEDS - haut + Math.sin(a) * 7 - Math.sin(a * 2 + haut) * 3 - s * 5 * sens), e = Math.max(1, Math.round((devant ? 3.3 : 4.4) * (s < 0.16 ? s / 0.16 : (1 - s) / 0.84)));
        for (let j = -e; j <= e; j++) { const bout = Math.abs(j) === e; for (let i = 0; i < 2; i++) poser(px, x + i, y + j - (e >> 1), bout ? (s < 0.4 ? TONS.fil : TONS.bord) : TONS.coeur); }
      }
    });
  }
  /** Des braises d'ombre qui montent en se balancant, et s'eteignent. */
  function braises(px, phase, combien, g) {
    for (let k = 0; k < combien; k++) {
      const age = reste(phase + hasard(k, 1, g), 1), cote = hasard(k, 2, g) * 2 - 1, x = Math.round(CX + cote * 24 + Math.sin(TOUR * (age + hasard(k, 3, g))) * 5), y = Math.round(PIEDS - 4 - age * (62 + 46 * hasard(k, 4, g))), e = age < 0.35 ? 3 : age < 0.72 ? 2 : 1;
      for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) poser(px, x + i, y + j, e === 3 && i === 1 && j === 1 ? TONS.coeur : age < 0.72 ? TONS.fil : TONS.bord);
    }
  }
  /** La flaque, vue de dessus : un bord qui ondule, des bras qui s'etirent, et une onde qui part du milieu. */
  function flaque(px, phase) {
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const dx = x - CX + 0.5, dy = y - CX + 0.5, d = Math.hypot(dx, dy) * 48 / SOL; if (d > 48) continue; const a = Math.atan2(dy, dx);
      const bord = 37 + 3 * Math.sin(3 * a + TOUR * phase) + 3 * Math.sin(5 * a - TOUR * phase * 2) + 5 * Math.max(0, Math.sin(7 * a + 2 * Math.sin(TOUR * phase))) ** 3, force = (bord - d) / 37, onde = Math.abs(d - bord * phase) < 2.2 && phase > 0.25, ton = tonDe(force * 1.25, x, y);
      if (ton) poser(px, x, y, onde && force > 0.16 ? TONS.bord : ton === TONS.coeur ? [9, 5, 26, 178] : ton);
    }
  }
  const DOS = { haut: 112, g: 3, large: (h) => 16 + 11 * Math.sin(Math.PI * Math.min(1, 0.16 + h * 0.9)) }, JAMBES = { haut: 19, g: 11, large: () => 20, vide: 1.15 };
  /** Les points d'une image : L x H, en rouge, vert, bleu, opacite. rang : 0 derriere lui, 1 devant, 2 la flaque. teinte : celle d'une aura de ville (auras_villes.js) ; sinon, Ombre. */
  function points(rang, n, teinte = TEINTE) {
    const px = new Uint8ClampedArray(L * H * 4), phase = reste(n, N) / N;
    if (VILLES.a(teinte)) VILLES.peindre(px, teinte, rang, phase, { L, H, CX, PIEDS, SOL });
    else if (rang === 0) { flammes(px, phase, DOS); rubans(px, phase, false); } else if (rang === 1) { flammes(px, phase, JAMBES); rubans(px, phase, true); braises(px, phase, 13, 5); } else flaque(px, phase);
    return px;
  }

  const faites = {}, adresses = {};
  /** lineaire : pour la 3D, qui melange les couleurs dans une lumiere vraie : sans cela, le noir y devient gris. */
  function planche(lineaire = false, teinte = TEINTE) {
    const nom = teinte + lineaire; if (faites[nom]) return faites[nom]; const faite = document.createElement('canvas'); faites[nom] = faite; faite.width = L * N; faite.height = H * RANGS; const c = faite.getContext('2d');
    for (let rang = 0; rang < RANGS; rang++) for (let n = 0; n < N; n++) { const im = c.createImageData(L, H); im.data.set(points(rang, n, teinte)); if (lineaire) for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255 * (1 - (1 - im.data[i] / 255) ** 2.2); c.putImageData(im, n * L, rang * H); }
    return faite;
  }
  /** Quelle image montrer. decalage : chacun la sienne. */
  const image = (ms, decalage = 0, calme = false) => (calme ? 4 : Math.floor((ms + decalage * 3) / PAS) % N);
  /** La teinte de son aura animee, Ombre ou celle d'une ville ; null s'il n'en a pas. Les ombres prises a Thriller Bark ont la leur (ombres.js). */
  const animee = (teinte) => teinte === TEINTE || VILLES.a(teinte), de = (u) => (animee(u.halo) && !u.ombre ? u.halo : null);
  /** Entre quelles couleurs bat son contour, en 3D. */
  const battement = (teinte) => (VILLES.a(teinte) ? VILLES.LISTE[teinte].bat : ['#4a26d8', '#c4acff']);
  /** Combien de fois la planche s'agrandit pour quelqu'un de cette hauteur ; un : la hauteur d'un corps ordinaire. Autour d'un geant, elle grandit moins que lui : elle ne doit pas cacher ses voisins. */
  const echelle = (haut, un) => haut / TETE * Math.min(1, (un / haut) ** 0.5);
  /** Le cercle au sol ne grandit pas avec lui : une case reste une case. */
  const echelleSol = (haut, un) => echelle(Math.min(haut, un), un);
  /** Pour le rendu classique : la pose autour de quelqu'un qui a les pieds en (x, y) et cette hauteur a l'ecran. La flaque se couche sur le sol. */
  function dessiner(c, { x, y, haut, un, rang, n, teinte = TEINTE, alpha = 1 }) {
    const f = (rang === 2 ? echelleSol : echelle)(haut, un), la = planche(false, teinte); c.save(); c.globalAlpha *= alpha; c.imageSmoothingEnabled = false;
    if (rang === 2) c.drawImage(la, n * L, 2 * H, L, L, x - CX * f, y - CX * f * 0.4, L * f, L * f * 0.4); else c.drawImage(la, n * L, rang * H, L, H, x - CX * f, y - PIEDS * f, L * f, H * f);
    c.restore();
  }
  /** Pour les menus : une image dans son aura, calee sur ses pieds (--axe, pose par sa vignette : voir cadrer.js). Style : horizon.css. */
  function autour(el, noeud, teinte = TEINTE) { const adresse = adresses[teinte] ||= `url(${planche(false, teinte).toDataURL()})`; const voile = (rang) => el('i', { classe: `voile-ombre r${rang}`, 'aria-hidden': 'true' }); return el('span', { classe: 'dans-ombre', style: `--ombre: ${adresse}; --axe: ${noeud.style.getPropertyValue('--axe') || '50%'}` }, voile(2), voile(0), noeud, voile(1)); }
  /** Le meme, seulement si la couleur mise est une aura animee. */
  const parer = (el, noeud, teinte) => (animee(teinte) ? autour(el, noeud, teinte) : noeud);
  return { L, H, N, PAS, RANGS, PIEDS, TETE, CX, CASE, SOL, TEINTE, points, planche, image, animee, de, battement, echelle, echelleSol, dessiner, autour, parer };
})(typeof AURAS_VILLES !== 'undefined' ? AURAS_VILLES : require('./auras_villes.js'));
if (typeof module !== 'undefined') module.exports = AURA_OMBRE;
