// La carte marine est plus large que l'ecran : ce qu'on en voit, et ce qui la fait glisser. Une mer se suit de gauche a droite, sur plusieurs ecrans.
// Places en % d'ecran, comme partout sur la carte (cap.js). Les calculs du haut sont purs ; en bas, la souris, la molette et les fleches.
var HUBLOT = (function (CAP) {
  'use strict';

  const { PX, PY } = CAP, ECRAN = { l: 1280, h: 720 }, VUE = { x: 0, y: 64, l: 950, h: 656 }, MI = 50; // VUE : la mer dans l'ecran ; MI : la moitie d'une vue, en %

  // --- l'oeil du rendu HD : on voit la mer d'en haut et de biais, le fond est donc un peu plus petit que le devant -----------------
  const OEIL = { haut: 15.5, recul: 12.8, vise: 0.6, champ: 30, eau: -1.35 }, LONG = Math.hypot(OEIL.haut, OEIL.recul - OEIL.vise), AVANT = { y: -OEIL.haut / LONG, z: -(OEIL.recul - OEIL.vise) / LONG }, FOYER = ECRAN.h / 2 / Math.tan(OEIL.champ * Math.PI / 360);
  /** La ligne d'eau a la hauteur y : { z: sa place dans le monde, pas: pixels par unite du monde }. */
  function ligne(y) { const v = (ECRAN.h / 2 - VUE.y - y * PY) / FOYER, ry = AVANT.y - v * AVANT.z, rz = AVANT.z + v * AVANT.y, t = (OEIL.haut - OEIL.eau) / -ry; return { z: OEIL.recul + t * rz, pas: FOYER / t }; }
  const REPERE = ligne(MI).pas;
  /** Combien le relief grossit ce qui est a la hauteur y : 1 au milieu de l'ecran. */
  const grossir = (y) => ligne(y).pas / REPERE;
  /** Place d'un point dans le monde du rendu HD. milieu : le % pose a l'origine. */
  const monde = (q, milieu) => ({ x: (q.x - milieu) * PX / REPERE, z: ligne(q.y).z });
  /** Place d'un point sur la mer affichee, en pixels, quand la vue est centree en `centre`. */
  const versEcran = (q, centre, relief) => ({ x: VUE.l / 2 + (q.x - centre) * PX * (relief ? grossir(q.y) : 1), y: q.y * PY });
  /** Le centre que la vue peut prendre : jamais au-dela des bords de la mer. */
  const borner = (x, large) => Math.max(MI, Math.min(Math.max(MI, large - MI), x));

  // --- le geste -------------------------------------------------------------------------------------------------------------------
  const DOUX = 150, VITE = 270, FROTTE = 240, MARCHE = 125, CRAN = 0.15, SEUIL = 5, AISE = 27, PAGE = 72, REPOS = 0.05; // ms, % par seconde, ms, % par seconde, % par point de molette, pixels, %, %, %
  // AISE : a cette distance du milieu, une ile se lit bien ; au-dela, la vue vient a elle. PAGE : ce qu'avance un clic sur une fleche du bord.

  /** @param {{ el: Function, animees: () => boolean }} outils */
  function creer({ el, animees }) {
    let large = 100, x = MI, but = null, elan = 0, relief = false, mer = 0, montre = null, noeuds = [], nappe = null, bords = null, reglette = null, vises = [], fin = null, dernier = 0, tourne = false; const vues = new Map(), touches = new Set(); let tenu = null; // tenu : la main tient la mer
    const loin = (q) => Math.abs((q.x - x) * (relief ? grossir(q.y) : 1)), cachee = (q) => loin(q) > MI - 4;

    function placer() {
      noeuds.forEach(({ n, q }) => { const e = versEcran(q, x, relief); n.style.translate = `${Math.round(e.x)}px ${Math.round(e.y)}px`; }); if (nappe) nappe.style.transform = `translateX(${Math.round((MI - x) * PX)}px)`;
      if (reglette) reglette.vue.style.left = `${(x - MI) / large * 100}%`; if (bords) border(); vues.set(mer, x);
    }
    /** Les fleches du bord : elles disent ou est l'ile qui compte quand on ne la voit pas. */
    function border() {
      const but1 = vises.find(({ q }) => cachee(q));
      [[bords.gauche, x > MI + REPOS, (q) => q.x < x], [bords.droite, x < large - MI - REPOS, (q) => q.x > x]].forEach(([b, reste, cote]) => { const v = but1 && cote(but1.q) ? but1 : null, dit = v ? v.nom : ''; b.n.hidden = !reste; b.vers = v ? v.q : null; if (b.dit !== dit) { b.dit = dit; b.mot.textContent = dit; b.n.classList.toggle('nommee', Boolean(dit)); } });
    }
    const aller = (cible) => { but = borner(cible, large); elan = 0; if (!animees()) { x = but; but = null; placer(); return; } lancer(); };
    /** Amene un point sous les yeux. centrer : au milieu, meme s'il se voit deja. */
    function viser(q, centrer = false) { if (centrer) { aller(q.x); return; } const e = (q.x - x) * (relief ? grossir(q.y) : 1); if (Math.abs(e) > AISE) aller(x + (e - Math.sign(e) * AISE)); }

    /** Un instant de plus. Le rendu HD l'appelle avant chaque image, la carte classique depuis sa propre boucle : deux fois au meme instant ne comptent qu'une. */
    function avancer(ms) {
      if (ms === dernier) return x; const dt = Math.max(0, Math.min(50, ms - dernier)); dernier = ms; if (tenu && tenu.glisse) return x; const avant = x, sens = (touches.has('droite') ? 1 : 0) - (touches.has('gauche') ? 1 : 0);
      if (sens) { but = null; elan += (sens * MARCHE - elan) * (1 - Math.exp(-dt / DOUX)); } else if (elan) { elan *= Math.exp(-dt / FROTTE); if (Math.abs(elan) < 1) elan = 0; }
      if (elan) x = borner(x + elan * dt / 1000, large); if (but !== null) { const pas = (but - x) * (1 - Math.exp(-dt / DOUX)), max = VITE * dt / 1000; x += Math.max(-max, Math.min(max, pas)); if (Math.abs(but - x) < REPOS) { x = but; but = null; } }
      if (x !== avant) placer(); return x;
    }
    const bouge = () => but !== null || elan !== 0 || touches.size > 0;
    function lancer() { if (tourne) return; tourne = true; dernier = performance.now(); const pas = (ms) => { avancer(ms); if (bouge() && !fin.signal.aborted) requestAnimationFrame(pas); else tourne = false; }; requestAnimationFrame(pas); }

    /** Les pixels de la souris, a la taille du cadre du jeu. */
    const echelle = (n) => n.getBoundingClientRect().width / n.offsetWidth || 1;
    /** La mer suit la main. Un petit tremblement reste un clic ; au-dela, on glisse et le clic est perdu. */
    function saisir(n, signal) {
      const lache = () => { if (!tenu) return; const t = tenu; tenu = null; n.classList.remove('tenue'); if (t.glisse && animees() && performance.now() - t.ms < 80) { elan = Math.max(-VITE, Math.min(VITE, t.v)); lancer(); } };
      n.addEventListener('pointerdown', (ev) => { if (ev.button || ev.target.closest('.reglette, .vers')) return; but = null; elan = 0; tenu = { x0: ev.clientX, x: ev.clientX, v: 0, ms: performance.now(), glisse: false, pas: PX * echelle(n) * (relief ? grossir((ev.clientY - n.getBoundingClientRect().top) / echelle(n) / PY) : 1) }; }, { signal });
      window.addEventListener('pointermove', (ev) => {
        if (!tenu) return; if (!ev.buttons) { lache(); return; } if (!tenu.glisse && Math.abs(ev.clientX - tenu.x0) < SEUIL) return; if (!tenu.glisse) { tenu.glisse = true; tenu.x = ev.clientX; n.classList.add('tenue'); }
        const d = (tenu.x - ev.clientX) / tenu.pas, ms = performance.now(), dt = Math.max(1, ms - tenu.ms); tenu.v = tenu.v * 0.6 + d / dt * 1000 * 0.4; tenu.x = ev.clientX; tenu.ms = ms; x = borner(x + d, large); placer();
      }, { signal });
      window.addEventListener('pointerup', lache, { signal }); window.addEventListener('pointercancel', lache, { signal });
      let perdu = false; n.addEventListener('pointerup', () => { perdu = Boolean(tenu && tenu.glisse); if (perdu) setTimeout(() => { perdu = false; }, 0); }, { signal }); n.addEventListener('click', (ev) => { if (perdu) { ev.stopPropagation(); ev.preventDefault(); } }, { signal, capture: true });
      n.addEventListener('wheel', (ev) => { ev.preventDefault(); const d = (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY) * (ev.deltaMode ? 33 : 1); aller((but === null ? x : but) + d * CRAN); }, { signal, passive: false });
    }
    const COTES = { ArrowLeft: 'gauche', KeyA: 'gauche', ArrowRight: 'droite', KeyD: 'droite' };
    function ecouter(n, signal) {
      window.addEventListener('keydown', (ev) => {
        const c = COTES[ev.code]; if (!c || !n.isConnected || ev.ctrlKey || ev.altKey || ev.metaKey || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return; ev.preventDefault(); if (!animees()) { aller(x + (c === 'droite' ? 1 : -1) * CRAN * 60); return; } touches.add(c); lancer();
      }, { signal });
      window.addEventListener('keyup', (ev) => touches.delete(COTES[ev.code]), { signal }); window.addEventListener('blur', () => touches.clear(), { signal });
      n.addEventListener('focusin', (ev) => { const v = noeuds.find((k) => k.n === ev.target); if (v && (ev.target.matches(':focus-visible') || document.documentElement.classList.contains('au-pad'))) viser(v.q); }, { signal }); // au clavier ou a la manette, la vue suit l'ile ou l'on passe
    }
    function fleche(cote, nom) { const mot = el('span', {}), n = el('button', { classe: 'vers ' + cote, 'aria-label': nom, title: nom, clic: () => { const b = bords[cote]; if (b.vers) aller(b.vers.x); else aller((but === null ? x : but) + (cote === 'droite' ? PAGE : -PAGE)); } }, mot); return { n, mot, dit: '', vers: null }; }
    /** La mer entiere, en un trait : un point par ile, et la fenetre de ce qu'on voit. On clique ou on glisse pour y aller. */
    function regle(points, signal) {
      const vue = el('i', { classe: 'fenetre-mer', style: `width:${100 / large * 100}%` }), n = el('div', { classe: 'reglette', 'aria-hidden': 'true' }, ...points.map(({ q, classe }) => el('i', { classe: 'point ' + classe, style: `left:${q.x / large * 100}%` })), vue);
      const aLa = (ev) => { const r = n.getBoundingClientRect(); return (ev.clientX - r.left) / r.width * large; }; let tient = false;
      n.addEventListener('pointerdown', (ev) => { if (ev.button) return; tient = true; aller(aLa(ev)); }, { signal }); window.addEventListener('pointermove', (ev) => { if (!tient) return; if (!ev.buttons) { tient = false; return; } but = null; elan = 0; x = borner(aLa(ev), large); placer(); }, { signal }); window.addEventListener('pointerup', () => { tient = false; }, { signal });
      return { n, vue };
    }

    /**
     * Prend en main la mer qu'on vient d'afficher. page : le noeud .mer. o : { mer, large, relief, nappe: ce qui glisse d'un bloc, reperes: [{ n, q }], points: [{ q, classe }], vises: [{ q, nom }], montre: ou regarder }.
     * Une mer deja vue se retrouve ou on l'a laissee, puis la vue vient a ce qu'on montre, si ce n'est pas ce qu'on montrait deja.
     */
    function ouvrir(page, o) {
      if (fin) fin.abort(); fin = new AbortController(); tourne = false; tenu = null; touches.clear(); const { signal } = fin, premiere = mer !== o.mer || !vues.has(o.mer); mer = o.mer; large = o.large; relief = o.relief; nappe = o.nappe || null; noeuds = o.reperes; vises = o.vises; elan = 0; but = null; const neuve = premiere || montre !== o.montre.id; montre = o.montre.id;
      x = borner(premiere ? (vues.has(mer) ? vues.get(mer) : o.montre.x) : x, large); bords = null; reglette = null;
      if (large > 100) { bords = { gauche: fleche('gauche', 'Voir plus à gauche'), droite: fleche('droite', 'Voir plus à droite') }; reglette = regle(o.points, signal); page.append(bords.gauche.n, bords.droite.n, reglette.n); saisir(page, signal); ecouter(page, signal); }
      placer(); if (neuve) viser(o.montre);
    }
    /** Le prochain lieu montre sera amene sous les yeux, meme si c'est le meme. */
    const rappeler = () => { montre = null; };
    /** Une autre partie commence : plus rien n'a ete vu. */
    const oublier = () => { vues.clear(); mer = 0; montre = null; x = MI; but = null; elan = 0; };
    return { ouvrir, viser, avancer, rappeler, oublier, centre: () => x };
  }

  return { VUE, OEIL, ligne, grossir, monde, versEcran, borner, creer };
})(typeof CAP !== 'undefined' ? CAP : require('./cap.js'));
if (typeof module !== 'undefined') module.exports = HUBLOT;
