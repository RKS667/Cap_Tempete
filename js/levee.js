// Le suspense d'une affiche : elle s'avance, sa gemme monte de rang en rang, hesite devant le suivant, puis cede ou monte encore. Alors seulement elle se retourne.
// Rien ne trahit la rarete avant : toutes les affiches ont le meme dos. deroule() et etat() sont pures ; montrer() joue la scene.
var LEVEE = (function (T, LUEURS) {
  'use strict';

  // En ms. vol : du comptoir au milieu de l'ecran ; hesite : devant chaque rang, le temps de se demander s'il va ceder ; plein : le dernier rang se savoure ; tourne : l'affiche pivote ; garde : on lit la face ; retour : elle reprend sa place.
  const TEMPS = { vol: 340, pose: 200, hesite: [460, 680, 960, 1300], plein: 620, tourne: 520, garde: 620, retour: 240 }, VITE = 0.55, SEUIL_SCENE = 2, BATTEMENT = 420, PREMIER_CLIC = 120; // le clic qui choisit l'affiche ne doit pas la presser aussitot
  const CENTRE = { x: 640, y: 296 }, TAILLE = { large: 316, haut: 434 }, MONTEE_ECHEC = 0.82; // un rang qui ne cede pas se tait un peu plus tot
  const borne = (v) => Math.max(0, Math.min(1, v)), doux = (p) => p * p * (3 - 2 * p), sortir = (p) => 1 - (1 - p) ** 3;

  /** Les temps d'une affiche : { crans: [quand chaque rang est pris], echec: quand le suivant refuse, ou null, retourne, fin }. vite : quand on les retourne toutes. */
  function deroule(rarete, vite = false) {
    const k = vite ? VITE : 1, haut = T.ORDRE.indexOf(rarete), crans = [(TEMPS.vol + TEMPS.pose) * k];
    for (let n = 0; n < haut; n++) crans.push(crans[n] + TEMPS.hesite[n] * k);
    const dernier = crans[haut], sommet = haut === T.ORDRE.length - 1, retourne = dernier + (sommet ? TEMPS.plein : TEMPS.hesite[haut] * MONTEE_ECHEC) * k;
    return { rarete, haut, crans, echec: sommet ? null : retourne, retourne, fin: retourne + TEMPS.tourne * k, vol: TEMPS.vol * k };
  }
  /** Ou en est l'affiche a l'instant ms : vol, rang pris (-1 : aucun), essai vers le rang suivant, tour (0 a 1), depuis : le temps ecoule depuis le dernier rang. */
  function etat(d, ms) {
    const rang = d.crans.filter((t) => ms >= t).length - 1, dernier = rang < 0 ? 0 : d.crans[rang], suite = d.crans[rang + 1] ?? d.retourne;
    return { vol: sortir(borne(ms / d.vol)), rang, essai: rang < 0 || ms >= d.retourne || rang === T.ORDRE.length - 1 ? 0 : borne((ms - dernier) / (suite - dernier)), tour: doux(borne((ms - d.retourne) / (d.fin - d.retourne))), depuis: rang < 0 ? Infinity : ms - dernier };
  }
  /** Combien de demi-tours : les grands tournoient. Toujours impair, pour finir de face. */
  const demiTours = (haut) => (haut >= SEUIL_SCENE ? 5 : 1);

  const teinte = (n) => T.RARETES[T.ORDRE[Math.max(0, Math.min(T.ORDRE.length - 1, n))]].couleur;
  /** Ce que l'affiche montre de sa rarete a cet instant : son halo et sa gemme. Avant le premier rang, la meme chose pour toutes. pres : le rang suivant palpite. */
  const couleurs = (q, pres = false) => (q.rang < 0 ? { halo: teinte(0), gemme: '' } : { halo: teinte(q.rang + (pres ? 1 : 0)), gemme: teinte(q.rang + (pres ? 1 : 0)) });
  /** La salle derriere l'affiche. Des Élite, elle se tait et s'eteint avant chaque rang : tout se joue dans le noir. */
  function peindre(c, ms, q) {
    c.fillStyle = `rgba(9,3,4,${0.86 * q.vol})`; c.fillRect(0, 0, LUEURS.L, LUEURS.H); if (q.rang < 0) return;
    const ton = teinte(q.rang), clair = LUEURS.eclaircir(ton, 0.55), silence = q.rang >= SEUIL_SCENE ? q.essai : q.essai * 0.4, tons = [ton, clair, '#ffffff', '#ffd36b'];
    LUEURS.halo(c, CENTRE.x, CENTRE.y, 380 + 50 * q.rang, ton, (0.26 + 0.09 * q.rang) * (1 - 0.75 * silence));
    LUEURS.peindre(c, { ...CENTRE, ton, clair, ms, rayons: (0.2 + 0.15 * q.rang) * (1 - 0.9 * silence), vitesse: q.essai > 0.45 && q.rang ? (q.essai - 0.45) * 1.1 : 0, onde: q.depuis < 560 ? q.depuis / 560 : null, portee: 520 + 120 * q.rang });
    LUEURS.braises(c, { x: CENTRE.x, y: 660, large: 760, haut: 620, n: 8 + 9 * q.rang, tons }, ms); LUEURS.gerbe(c, { ...CENTRE, n: 18 + 20 * q.rang, force: 260 + 95 * q.rang, tons }, q.depuis / 1100);
  }

  // Les fissures du dos : des eclats qui partent de la gemme, un peu plus loin a chaque rang.
  const GRAIN = 4, FX = Math.round(TAILLE.large / GRAIN), FY = Math.round(TAILLE.haut / GRAIN), hasard = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
  function fissurer(n, rang, ton) {
    const c = n.getContext('2d'); c.clearRect(0, 0, FX, FY); if (rang < 1) return;
    for (let b = 0; b < 5 + rang * 3; b++) { let x = FX / 2, y = FY / 2, a = (b / (5 + rang * 3)) * Math.PI * 2 + hasard(b) * 0.5; const pas = Math.round((10 + rang * 14) * (0.6 + 0.5 * hasard(b + 30))); for (let k = 0; k < pas; k++) { a += (hasard(b * 40 + k) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a); if (k > 8) { c.fillStyle = k < pas * 0.55 ? '#fffbe8' : ton; c.fillRect(Math.round(x), Math.round(y), 1, 1); } } }
  }

  /**
   * Joue le suspense par-dessus la fenetre. La promesse est tenue quand l'affiche a repris sa place, ou des l'eclair si `scene` : l'entree en scene prend alors le relais.
   * @param {{ rarete: string }} t
   * @param {{ el: Function, dans: HTMLElement, source: HTMLElement, carte: HTMLElement, jouer: (nom: string) => void, vite: boolean, scene: boolean, surRetour: () => void, surPassage: (f: Function) => void }} o source : l'affiche du comptoir ; carte : la meme, en grand ; surRetour : elle est retournee, on peut montrer sa face a sa place
   */
  function montrer(t, { el, dans, source, carte, jouer, vite, scene, surRetour, surPassage }) {
    return new Promise((fini) => {
      const d = deroule(t.rarete, vite), pivot = carte.querySelector('.affiche-pivot'), dos = carte.querySelector('.affiche-dos'), fentes = el('canvas', { classe: 'levee-fentes', 'aria-hidden': 'true' }); fentes.width = FX; fentes.height = FY; dos.append(fentes);
      const etoiles = T.ORDRE.map(() => el('i', {})), mot = el('p', { classe: 'levee-mot' }), eclair = el('i', { classe: 'levee-eclair' }), garde = scene ? 0 : TEMPS.garde * (vite ? VITE : 1), apres = d.fin + garde, tours = demiTours(d.haut);
      const cadre = dans.getBoundingClientRect(), echelle = cadre.width / dans.offsetWidth || 1, r = source.getBoundingClientRect(), depart = { x: (r.left + r.width / 2 - cadre.left - cadre.width / 2) / echelle, y: (r.top + r.height / 2 - cadre.top - cadre.height / 2) / echelle, s: r.width / echelle / TAILLE.large };
      let debut = null, avance = 0, heure = 0, vu = -1, coeur = 0, tourne = false, montre = false, sorti = false; carte.tabIndex = -1; carte.classList.add('la'); source.classList.add('partie');
      const tenter = (q) => { const pres = q.essai > 0.5 && Math.sin(heure / 34) > 0.1, ton = couleurs(q, pres); carte.style.setProperty('--gemme', ton.gemme); carte.style.setProperty('--halo', ton.halo); etoiles.forEach((e, n) => { e.className = n <= q.rang ? 'prise' : n === q.rang + 1 && q.essai > 0.15 ? `tente${pres ? ' vive' : ''}` : ''; }); };
      tenter(etat(d, 0)); // l'affiche arrive avec la couleur de sa vraie rarete : elle la perd avant de se montrer
      const prendre = (q) => { vu = q.rang; coeur = 0; const cle = T.ORDRE[vu]; n.dataset.rang = cle; n.style.setProperty('--halo', teinte(vu)); mot.textContent = T.RARETES[cle].nom; mot.classList.remove('prend'); void mot.offsetWidth; mot.classList.add('prend'); fissurer(fentes, vu, LUEURS.eclaircir(teinte(vu), 0.35)); jouer(`cran_${cle}`); };
      /** Place l'affiche : le vol, le tremblement avant un rang, le sursaut quand il cede, le tour, puis le retour. */
      function placer(q) {
        const p = q.vol * (1 - (scene ? 0 : doux(borne((heure - apres) / (TEMPS.retour * (vite ? VITE : 1)))))), force = q.essai ** 2 * (2 + 2.6 * Math.max(0, q.rang)), sursaut = q.rang < 0 ? 0 : (0.05 + 0.022 * q.rang) * Math.max(0, 1 - q.depuis / 260);
        const x = depart.x * (1 - p) + Math.sin(heure / 13) * force, y = depart.y * (1 - p) + (CENTRE.y - 360) * p + Math.cos(heure / 11) * force * 0.7, s = (depart.s + (1 - depart.s) * p) * (1 + sursaut + 0.045 * q.essai) * (1 + 0.12 * Math.sin(Math.PI * q.tour));
        carte.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${(Math.sin(heure / 19) * force * 0.18).toFixed(2)}deg)`; pivot.style.transform = `perspective(1500px) rotateY(${(180 * tours * q.tour).toFixed(1)}deg)`;
      }
      const toile = LUEURS.animer(el, 'levee-toile', (c) => { const q = etat(d, heure); peindre(c, heure, heure > apres ? { ...q, vol: 1 - borne((heure - apres) / TEMPS.retour) } : q); });
      /** L'affiche avance a chaque image de l'ecran ; les lumieres derriere elle, plus lourdes, vont a leur rythme. */
      function avancer(t) {
        if (sorti) return; debut = debut === null ? t : debut; heure = t - debut + avance; const q = etat(d, heure); if (q.rang > vu) prendre(q); tenter(q); placer(q);
        if (q.rang > 0 && q.essai > 0 && q.depuis > coeur * BATTEMENT + 160) { coeur += 1; jouer('coeur'); }
        if (heure >= d.retourne && !tourne) { tourne = true; n.classList.add('tourne'); if (d.echec !== null && !scene) jouer('souffle'); jouer('retourne'); }
        eclair.style.opacity = scene ? borne((q.tour - 0.45) / 0.5) : 0; if (q.tour >= 0.5 && !montre) { montre = true; surRetour(); }
        if (heure >= (scene ? d.fin : apres + TEMPS.retour * (vite ? VITE : 1))) quitter(); else requestAnimationFrame(avancer);
      }
      const n = el('div', { classe: `levee${scene ? ' mystere' : ''}`, 'aria-hidden': 'true' }, toile.toile, carte, el('div', { classe: 'levee-bas' }, el('p', { classe: 'levee-etoiles' }, ...etoiles), mot), eclair);
      function quitter() { if (sorti) return; sorti = true; if (!montre) surRetour(); toile.arreter(); source.classList.remove('partie'); fini(); if (scene) setTimeout(() => n.remove(), 160); else n.remove(); } // l'entree en scene se pose par-dessus avant que celle-ci parte
      surPassage((net) => { if (net) quitter(); else if (heure < PREMIER_CLIC) return; else if (heure < d.retourne) avance += d.retourne - heure; else if (heure < apres) avance += apres - heure; }); dans.append(n); requestAnimationFrame(avancer);
    });
  }

  return { TEMPS, VITE, deroule, etat, couleurs, demiTours, montrer };
})(typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof LUEURS !== 'undefined' ? LUEURS : require('./lueurs.js'));
if (typeof module !== 'undefined') module.exports = LEVEE;
