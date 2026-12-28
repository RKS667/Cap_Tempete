// L'entree dans la Zone : l'ecran s'assombrit, son regard fend l'image, puis lui, en grand, avec son titre. Les regles sont dans transe.js.
// Le combat donne l'heure : la scene ne fait que se peindre a l'instant demande.
var TRANSE_SCENE = (function (LUEURS) {
  'use strict';

  const REGARD = 780, POSE = 1320, CALME = 1500; // en ms : la bande du regard, puis lui ; CALME : tout d'un coup, sans mouvement
  const BANDE = { y: 330, pente: -0.085, demi: 130 }, PIED = 724, CENTRE = 905;
  // Ou se tient chacun, quand la place de tous ne lui va pas. x : son milieu ; k : sa taille ; bord : colle a droite, son dessin s'y arrete ; regard : de combien decaler le sien.
  const PLACES = { barbe_blanche: { x: 880, k: 0.84 }, big_mom: { bord: true, k: 1.1 }, killingham: { x: 870, k: 1 }, teach: { x: 900, k: 1.08 }, garp: { x: 900, k: 1.04, bas: -44 }, luffy: { bas: -30 }, loki: { regard: -150 }, roger: { k: 1.06 } };
  const borne = (v) => Math.max(0, Math.min(1, v)), freine = (p) => 1 - (1 - borne(p)) ** 3, hasard = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 24634.6345; return x - Math.floor(x); };

  // --- les images ------------------------------------------------------------------------------------------
  const images = new Map(), halos = new Map();
  /** Charge d'avance les images de ceux qui pourraient y entrer. */
  function appreter(ids) { ids.forEach((id) => ['regard', 'pose'].forEach((quoi) => { const cle = `${id}_${quoi}`; if (images.has(cle)) return; const i = new Image(); i.src = `assets/transe/${cle}.webp`; images.set(cle, i); })); }
  const image = (cle) => { const i = images.get(cle); return i && i.complete && i.naturalWidth ? i : null; };
  /** Lui, avec sa lueur autour : peint une fois, garde ensuite. */
  function pose(id, ton) {
    const cle = `${id}|${ton}`, i = image(`${id}_pose`); if (!i || halos.has(cle)) return halos.get(cle) || null;
    const m = 40, t = document.createElement('canvas'), c = t.getContext('2d'); t.width = i.naturalWidth + m * 2; t.height = i.naturalHeight + m * 2; c.shadowColor = ton; c.shadowBlur = 34; c.drawImage(i, m, m); c.shadowBlur = 10; c.drawImage(i, m, m); c.shadowBlur = 0; c.drawImage(i, m, m);
    const r = { toile: t, marge: m, l: i.naturalWidth, h: i.naturalHeight }; halos.set(cle, r); return r;
  }

  // --- la peinture -----------------------------------------------------------------------------------------
  const { L, H } = LUEURS, noircir = (ton, p) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(ton.slice(i, i + 2), 16) * p)).join(',')})`;
  /** Des traits de vitesse, dans une bande haute de `haut` de part et d'autre de zero. */
  function traits(c, ms, haut, n, couleur, force) {
    c.fillStyle = couleur; for (let k = 0; k < n; k++) { const long = 140 + 380 * hasard(k), vite = 1.6 + 2.4 * hasard(k + 60), x = 900 - ((ms * vite + hasard(k + 20) * 2200) % 2200), y = (hasard(k + 40) * 2 - 1) * haut; c.globalAlpha = force * (0.25 + 0.75 * hasard(k + 80)); c.fillRect(x, y, long, 1.5 + 3.5 * hasard(k + 100)); } c.globalAlpha = 1;
  }
  /** Son regard, dans une bande penchee qui s'ouvre d'un coup, puis avale l'ecran. */
  function peindreRegard(c, ms, { id, ton, clair }) {
    const ouvre = freine((ms - 40) / 210), avale = borne((ms - (REGARD - 110)) / 110) ** 2, demi = 3 + (BANDE.demi + ms * 0.012) * ouvre + 420 * avale, i = image(`${id}_regard`);
    c.fillStyle = `rgba(7,4,12,${0.8 * borne(ms / 130)})`; c.fillRect(0, 0, L, H); c.save(); c.translate(L / 2, BANDE.y); c.rotate(BANDE.pente);
    c.fillStyle = ton; c.fillRect(-900, -demi - 13, 1800, demi * 2 + 26); c.fillStyle = '#fff'; c.fillRect(-900, -demi - 5, 1800, demi * 2 + 10); c.beginPath(); c.rect(-900, -demi, 1800, demi * 2); c.clip();
    const g = c.createLinearGradient(0, -demi, 0, demi); g.addColorStop(0, noircir(ton, 0.12)); g.addColorStop(0.5, noircir(ton, 0.5)); g.addColorStop(1, noircir(ton, 0.12)); c.fillStyle = g; c.fillRect(-900, -demi, 1800, demi * 2); traits(c, ms, demi, 54, clair, 0.75);
    if (i) { const k = Math.max(BANDE.demi * 2 + 16, demi * 2 * (avale ? 0.9 : 0)) / i.naturalHeight, x = 260 * (1 - freine((ms - 70) / 260)) - ms * 0.03 + ((PLACES[id] || {}).regard || 0); c.drawImage(i, x - i.naturalWidth * k / 2, -i.naturalHeight * k / 2, i.naturalWidth * k, i.naturalHeight * k); }
    traits(c, ms * 1.3 + 700, demi, 16, '#ffffff', 0.5); c.restore();
    const blanc = Math.max(0.55 * (1 - borne((ms - 60) / 130)) * borne(ms / 60), avale); if (blanc > 0) { c.fillStyle = `rgba(255,255,255,${blanc})`; c.fillRect(0, 0, L, H); }
  }
  /** Lui, en grand, dans les rayons de sa couleur. */
  function peindrePose(c, ms, { id, ton, clair, calme }) {
    const { x = CENTRE, k = 1, bord = false, bas = 0 } = PLACES[id] || {}, q = pose(id, ton), choc = calme ? 0 : 14 * Math.max(0, 1 - ms / 340), taille = k * (calme ? 1 : 1 + 0.16 * (1 - freine(ms / 200)) + ms * 0.00002), ou = q && bord ? L - q.l * k / 2 : x;
    const g = c.createRadialGradient(ou, 330, 40, ou, 330, 820); g.addColorStop(0, noircir(ton, 0.42)); g.addColorStop(0.5, noircir(ton, 0.16)); g.addColorStop(1, '#07040c'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    c.save(); c.translate(Math.sin(ms / 16) * choc, Math.cos(ms / 12) * choc * 0.7); LUEURS.peindre(c, { x: ou, y: 330, ton, clair, ms, rayons: 0.7, vitesse: calme ? 0 : 0.42, onde: !calme && ms < 640 ? ms / 640 : null, portee: 900, calme });
    if (!calme) LUEURS.braises(c, { x: ou, y: 730, large: 760, haut: 640, n: 40, tons: [ton, clair, '#ffffff'] }, ms + 900);
    if (q) { const l = (q.l + q.marge * 2) * taille, h = (q.h + q.marge * 2) * taille; c.drawImage(q.toile, bord ? L + q.marge * taille - l : ou - l / 2, PIED + bas + q.marge * taille - h, l, h); }
    if (!calme) LUEURS.gerbe(c, { x: ou, y: 380, n: 70, force: 640, tons: [ton, clair, '#ffffff'] }, ms / 900); c.restore();
    const ombre = c.createLinearGradient(0, 0, 620, 0); ombre.addColorStop(0, 'rgba(7,4,12,.86)'); ombre.addColorStop(1, 'rgba(7,4,12,0)'); c.fillStyle = ombre; c.fillRect(0, 0, 620, H);
    const blanc = calme ? 0 : 1 - borne(ms / 230); if (blanc > 0) { c.fillStyle = `rgba(255,255,255,${blanc})`; c.fillRect(0, 0, L, H); }
  }

  /**
   * Prepare la scene d'un combattant. noeud(balise, classe, texte) : comme dans combat.js. nom : le sien ; zone, titre, effets : ce qu'on ecrit a gauche ; ton : la couleur de sa Zone.
   * Rend { noeud, duree, eclat, peindre(ms) } : eclat, l'instant ou il apparait en entier.
   */
  function monter({ noeud, id, nom, zone, titre, effets, ton, calme }) {
    const n = noeud('div', 'transe-scene' + (calme ? ' calme' : '')), toile = noeud('canvas', ''), c = toile.getContext('2d'), mots = noeud('div', 'transe-mots'), o = { id, ton, clair: LUEURS.eclaircir(ton, 0.6), calme }, eclat = calme ? 0 : REGARD, finesse = 1.5; toile.width = L * finesse; toile.height = H * finesse;
    const liste = noeud('ul', ''); liste.append(...effets.map((t) => noeud('li', '', t))); mots.append(noeud('p', 'transe-nom', nom), noeud('strong', '', zone), noeud('p', 'transe-titre', titre), liste); n.style.setProperty('--ton', ton); n.setAttribute('role', 'status'); n.append(toile, mots);
    const peindre = (ms) => { c.setTransform(finesse, 0, 0, finesse, 0, 0); c.clearRect(0, 0, L, H); if (ms < eclat) peindreRegard(c, ms, o); else { n.classList.add('eclate'); peindrePose(c, ms - eclat, o); } }; peindre(0);
    return { noeud: n, duree: calme ? CALME : REGARD + POSE, eclat, peindre };
  }

  return { REGARD, POSE, CALME, PLACES, appreter, monter };
})(typeof LUEURS !== 'undefined' ? LUEURS : require('./lueurs.js'));
if (typeof module !== 'undefined') module.exports = TRANSE_SCENE;
