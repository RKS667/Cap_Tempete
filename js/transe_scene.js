// L'entree dans la Zone : l'ecran s'assombrit, son regard fend l'image, puis lui, en grand, avec son titre. Les regles sont dans transe.js.
// Le combat donne l'heure : la scene ne fait que se peindre a l'instant demande.
var TRANSE_SCENE = (function (LUEURS) {
  'use strict';

  const REGARD = 780, POSE = 1320, CALME = 1500; // en ms : la bande du regard, puis lui ; CALME : tout d'un coup, sans mouvement
  const BANDE = { y: 330, pente: -0.085, demi: 130 }, FINESSE = 1.5; // FINESSE : px de toile, et px des images de pose, par px d'ecran
  // Ou se tient chacun. x : son milieu, ou droite : ce qui depasse du bord droit, quand son dessin s'y arrete ; pied : son bas. Au-dela de 720, le bord de l'ecran cache l'endroit ou le dessin s'arrete.
  const PLACES = {
    akainu: { x: 902, pied: 710 }, garp: { x: 908, pied: 748 }, doflamingo: { x: 925, pied: 748 }, ace: { x: 930, pied: 748 }, roger: { x: 925, pied: 738 }, teach: { droite: 16, pied: 712 }, loki: { droite: 16, pied: 748 },
    barbe_blanche: { x: 866, pied: 738 }, kaido: { x: 920, pied: 712 }, big_mom: { x: 925, pied: 710 }, imu: { x: 930, pied: 748 }, sommers: { x: 915, pied: 753 },
    luffy: { x: 930, pied: 710 }, shanks: { x: 900, pied: 710 }, mihawk: { x: 950, pied: 748 }, dragon: { x: 930, pied: 738 }, killingham: { x: 930, pied: 714 }, katakuri: { x: 920, pied: 712 },
    xebec: { x: 930, pied: 690 }, harald: { x: 930, pied: 712 }, oden: { x: 930, pied: 712 }, joyboy: { x: 930, pied: 712 } // tirees de leurs planches de combat, en attendant leurs vraies images
  };
  const borne = (v) => Math.max(0, Math.min(1, v)), freine = (p) => 1 - (1 - borne(p)) ** 3, hasard = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 24634.6345; return x - Math.floor(x); };

  // --- les images ------------------------------------------------------------------------------------------
  const images = new Map(), halos = new Map();
  /** Charge d'avance les images de ceux qui pourraient y entrer. */
  function appreter(ids) { ids.forEach((id) => ['regard', 'pose'].forEach((quoi) => { const cle = `${id}_${quoi}`; if (images.has(cle)) return; const i = new Image(); i.src = `assets/transe/${cle}.webp`; images.set(cle, i); })); }
  const image = (cle) => { const i = images.get(cle); return i && i.complete && i.naturalWidth ? i : null; };
  /** Lui, avec sa lueur autour : peint une fois, garde ensuite. */
  function pose(id, ton) {
    const cle = `${id}|${ton}`, i = image(`${id}_pose`); if (!i || halos.has(cle)) return halos.get(cle) || null;
    const m = 60, t = document.createElement('canvas'), c = t.getContext('2d'); t.width = i.naturalWidth + m * 2; t.height = i.naturalHeight + m * 2; c.shadowColor = ton; c.shadowBlur = 50; c.drawImage(i, m, m); c.shadowBlur = 15; c.drawImage(i, m, m); c.shadowBlur = 0; c.drawImage(i, m, m);
    const r = { toile: t, marge: m, l: i.naturalWidth, h: i.naturalHeight }; halos.set(cle, r); return r;
  }

  // --- la peinture -----------------------------------------------------------------------------------------
  const { L, H } = LUEURS, noircir = (ton, p) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(ton.slice(i, i + 2), 16) * p)).join(',')})`;
  /** Toute la place : le cadre de 1280 x 720, et ce qui depasse autour. bords : de combien l'ecran est plus large et plus haut que lui, de chaque cote. */
  const remplir = (c, { x, y }, style) => { c.fillStyle = style; c.fillRect(-x, -y, L + x * 2, H + y * 2); };
  /** Ou viser dans les lueurs, qui font 1280 x 720, pour qu'agrandies k fois autour de ou, haut elles couvrent toute la place. */
  function viser(ou, haut, { x, y }) {
    const k = 1 + Math.max(2 * x / L, 2 * y / H), entre = (v, a, b) => Math.max(a, Math.min(b, v)); return { k, u: entre(ou, (ou + x) / k, L - (L + x - ou) / k), v: entre(haut, (haut + y) / k, H - (H + y - haut) / k) };
  }
  /** Des traits de vitesse, dans une bande haute de `haut` de part et d'autre de zero. */
  function traits(c, ms, haut, n, couleur, force) {
    c.fillStyle = couleur; for (let k = 0; k < n; k++) { const long = 140 + 380 * hasard(k), vite = 1.6 + 2.4 * hasard(k + 60), x = 900 - ((ms * vite + hasard(k + 20) * 2200) % 2200), y = (hasard(k + 40) * 2 - 1) * haut; c.globalAlpha = force * (0.25 + 0.75 * hasard(k + 80)); c.fillRect(x, y, long, 1.5 + 3.5 * hasard(k + 100)); } c.globalAlpha = 1;
  }
  /** Son regard, dans une bande penchee qui s'ouvre d'un coup, puis avale l'ecran. */
  function peindreRegard(c, ms, { id, ton, clair, bords }) {
    const long = 900 + bords.x, ouvre = freine((ms - 40) / 210), avale = borne((ms - (REGARD - 110)) / 110) ** 2, demi = 3 + (BANDE.demi + ms * 0.012) * ouvre + 420 * avale, i = image(`${id}_regard`);
    remplir(c, bords, `rgba(7,4,12,${0.8 * borne(ms / 130)})`); c.save(); c.translate(L / 2, BANDE.y); c.rotate(BANDE.pente);
    c.fillStyle = ton; c.fillRect(-long, -demi - 13, long * 2, demi * 2 + 26); c.fillStyle = '#fff'; c.fillRect(-long, -demi - 5, long * 2, demi * 2 + 10); c.beginPath(); c.rect(-long, -demi, long * 2, demi * 2); c.clip();
    const g = c.createLinearGradient(0, -demi, 0, demi); g.addColorStop(0, noircir(ton, 0.12)); g.addColorStop(0.5, noircir(ton, 0.5)); g.addColorStop(1, noircir(ton, 0.12)); c.fillStyle = g; c.fillRect(-long, -demi, long * 2, demi * 2); traits(c, ms, demi, 54, clair, 0.75);
    // Il arrive de cote et de pres, puis se cale : son image couvre toujours la bande, on n'en voit jamais le bord.
    if (i) { const elan = 1 - freine((ms - 70) / 260), k = Math.max(290, demi * 2 + 8, (L + bords.x * 2 + 100) * i.naturalHeight / i.naturalWidth) * (1 + 0.34 * elan) / i.naturalHeight, x = 240 * elan - ms * 0.03; c.drawImage(i, x - i.naturalWidth * k / 2, -i.naturalHeight * k / 2, i.naturalWidth * k, i.naturalHeight * k); }
    traits(c, ms * 1.3 + 700, demi, 16, '#ffffff', 0.5); c.restore();
    const blanc = Math.max(0.55 * (1 - borne((ms - 60) / 130)) * borne(ms / 60), avale); if (blanc > 0) remplir(c, bords, `rgba(255,255,255,${blanc})`);
  }
  /** Lui, en grand, dans les rayons de sa couleur. Sur un ecran plus large il glisse un peu a droite, ou reste colle au bord ; sur un ecran plus haut, il descend avec le bas. */
  function peindrePose(c, ms, { id, ton, clair, calme, bords }) {
    const { x, droite = 0, pied } = PLACES[id], q = pose(id, ton), choc = calme ? 0 : 14 * Math.max(0, 1 - ms / 340), taille = (calme ? 1 : 1 + 0.16 * (1 - freine(ms / 200)) + ms * 0.000015) / FINESSE, bout = L + bords.x + droite, ou = x ? x + bords.x / 2 : bout - (q ? q.l : 900) / FINESSE / 2, haut = 330 + bords.y / 2, { k, u, v } = viser(ou, haut, bords);
    const g = c.createRadialGradient(ou, haut, 40, ou, haut, 820); g.addColorStop(0, noircir(ton, 0.42)); g.addColorStop(0.5, noircir(ton, 0.16)); g.addColorStop(1, '#07040c'); remplir(c, bords, g);
    c.save(); c.translate(Math.sin(ms / 16) * choc, Math.cos(ms / 12) * choc * 0.7); c.save(); c.translate(ou - u * k, haut - v * k); c.scale(k, k); LUEURS.peindre(c, { x: u, y: v, ton, clair, ms, rayons: 0.7, vitesse: calme ? 0 : 0.42, onde: !calme && ms < 640 ? ms / 640 : null, portee: 900, calme }); c.restore();
    if (!calme) LUEURS.braises(c, { x: ou, y: 730 + bords.y, large: 760, haut: 640, n: 40, tons: [ton, clair, '#ffffff'] }, ms + 900);
    if (q) { const l = (q.l + q.marge * 2) * taille, h = (q.h + q.marge * 2) * taille; c.drawImage(q.toile, x ? ou - l / 2 : bout + q.marge * taille - l, pied + bords.y - (q.h / FINESSE + h) / 2, l, h); } // il grandit depuis son milieu : ni la tete ni les pieds ne sortent
    if (!calme) LUEURS.gerbe(c, { x: ou, y: haut + 50, n: 70, force: 640, tons: [ton, clair, '#ffffff'] }, ms / 900); c.restore();
    const ombre = c.createLinearGradient(-bords.x, 0, 620, 0); ombre.addColorStop(0, 'rgba(7,4,12,.86)'); ombre.addColorStop(1, 'rgba(7,4,12,0)'); remplir(c, bords, ombre);
    const blanc = calme ? 0 : 1 - borne(ms / 230); if (blanc > 0) remplir(c, bords, `rgba(255,255,255,${blanc})`);
  }

  /**
   * Prepare la scene d'un combattant. noeud(balise, classe, texte) : comme dans combat.js. nom : le sien ; zone, titre, effets : ce qu'on ecrit a gauche ; ton : la couleur de sa Zone ; bords : ce que l'ecran a de plus que 1280 x 720, de chaque cote.
   * Rend { noeud, duree, eclat, peindre(ms) } : eclat, l'instant ou il apparait en entier.
   */
  function monter({ noeud, id, nom, zone, titre, effets, ton, calme, bords = { x: 0, y: 0 } }) {
    const n = noeud('div', 'transe-scene' + (calme ? ' calme' : '')), toile = noeud('canvas', ''), c = toile.getContext('2d'), mots = noeud('div', 'transe-mots'), o = { id, ton, clair: LUEURS.eclaircir(ton, 0.6), calme, bords }, eclat = calme ? 0 : REGARD; toile.width = Math.round((L + bords.x * 2) * FINESSE); toile.height = Math.round((H + bords.y * 2) * FINESSE);
    const liste = noeud('ul', ''); liste.append(...effets.map((t) => noeud('li', '', t))); mots.append(noeud('p', 'transe-nom', nom), noeud('strong', '', zone), noeud('p', 'transe-titre', titre), liste); n.style.setProperty('--ton', ton); n.setAttribute('role', 'status'); n.append(toile, mots); pose(id, ton); // sa lueur est longue a peindre : avant que la scene parte, pas au milieu
    const peindre = (ms) => { c.setTransform(FINESSE, 0, 0, FINESSE, bords.x * FINESSE, bords.y * FINESSE); c.clearRect(-bords.x, -bords.y, L + bords.x * 2, H + bords.y * 2); if (ms < eclat) peindreRegard(c, ms, o); else { n.classList.add('eclate'); peindrePose(c, ms - eclat, o); } }; peindre(0);
    return { noeud: n, duree: calme ? CALME : REGARD + POSE, eclat, peindre };
  }

  return { REGARD, POSE, CALME, FINESSE, PLACES, viser, appreter, monter };
})(typeof LUEURS !== 'undefined' ? LUEURS : require('./lueurs.js'));
if (typeof module !== 'undefined') module.exports = TRANSE_SCENE;
