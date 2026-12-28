// La une : la grande annonce qui s'ouvre avant l'ecran titre, comme un numero special du journal de Morgans. Elle met en avant le dernier arrive, puis ce qui a change. La scene est peinte par js/aurore.js. Globale UNE.
var UNE = (function (AURORE, AFFICHE) {
  'use strict';

  /** L'annonce du moment. edition : a changer a chaque grande nouveaute ; qui ne voulait plus voir la precedente verra celle-ci. Rien de faux ici : tests/une.test.js relit chaque promesse dans les regles. */
  const ANNONCE = {
    edition: 'joyboy', id: 'joyboy', etiquette: 'Nouveau Souverain Divin', nom: 'Joy Boy', accroche: ['Neuf cents ans qu\'on l\'attend.', 'Ce soir, il est à la taverne.'],
    atouts: [['epee', 'Frappe plus fort à chaque manche'], ['coeur', 'Empêche un K.-O. par combat'], ['foudre', 'Et Sonne alors tous les ennemis'], ['divin', 'Divin : 2 élan par tour']],
    suite: [{ image: 'zone', nom: 'La Zone', mot: 'Dernier debout\u00a0? Libère-la.' }, { image: 'duo', nom: 'Oden et John', mot: 'Un Souverain, une Légende.' }, { image: 'logpose', nom: 'Log Pose fou', mot: 'Dix îles, un seul équipage.' }, { image: 'dragon', nom: 'Dragon', mot: 'Il peut devenir Souverain.' }],
  };
  // La premiere fois, en ms : les tambours de la liberation, de plus en plus vite ; le soleil monte d'un cran a chaque coup ; puis l'eclair.
  const TAMBOURS = [420, 1060, 1630, 2120, 2530, 2870, 3140, 3350], ECLAIR = 3640, CADENCE = 31, DOSSIER = 'assets/une/';
  const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), adoucir = (p) => 1 - (1 - borne(p)) ** 3;
  /** Ou en est le lever du soleil : 0, la nuit ; 1, il est la. */
  const lever = (ms) => { if (ms >= ECLAIR) return 1; const n = TAMBOURS.filter((t) => t <= ms).length; return n ? (n - 1 + adoucir((ms - TAMBOURS[n - 1]) / 420)) / TAMBOURS.length * 0.86 : 0; };
  /** Les cercles que font les tambours autour du soleil : [[rayon, force]]. */
  const onduler = (ms) => [...TAMBOURS, ECLAIR].filter((t) => ms >= t && ms - t < 1100).map((t) => { const p = (ms - t) / 1100; return [70 + p * 420, (t === ECLAIR ? 0.4 : 0.24) * (1 - p)]; });

  /** masquee : l'edition que le joueur ne veut plus voir. */
  const aVoir = (masquee) => masquee !== ANNONCE.edition;
  let images = null;
  /** Les images de la scene, demandees une seule fois. */
  const charger = () => { if (!images) { images = AURORE.charger(DOSSIER); images.catch(() => { images = null; }); } return images; };

  // --- ce qui s'ecrit par-dessus la scene ------------------------------------------------------------------------
  const image = (el, nom, classe) => el('img', { src: `${DOSSIER}${nom}.webp`, alt: '', classe, draggable: 'false' });
  function mots(el) {
    return el('div', { classe: 'une-mots' }, el('p', { classe: 'une-rang' }, AFFICHE.etoiles(el, 5), el('b', {}, ANNONCE.etiquette)), el('h2', { classe: 'une-nom', 'data-nom': ANNONCE.nom }, el('span', {}, ANNONCE.nom)), el('p', { classe: 'une-accroche' }, ANNONCE.accroche[0], el('b', {}, ANNONCE.accroche[1])),
      el('ul', { classe: 'une-atouts' }, ...ANNONCE.atouts.map(([icone, mot]) => el('li', { 'data-icone': icone }, mot))));
  }
  const cartes = (el) => el('ul', { classe: 'une-cartes', 'aria-label': 'Les autres nouveautés' }, ...ANNONCE.suite.map((c) => el('li', {}, image(el, `carte_${c.image}`), el('b', {}, c.nom), el('span', {}, c.mot))));

  const MUETTES = ['Tab', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'm', 'M']; // les touches qui ne font pas passer ; M coupe le son partout dans le jeu
  const passe = (ev) => !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !MUETTES.includes(ev.key) && !/^(F\d+|Audio|Media|Volume|Dead|Unidentified|Process|Launch|Browser)/.test(ev.key);

  /**
   * Ouvre la une par-dessus le jeu. Un clic ou une touche la passe ; pendant le lever du soleil, le premier mene droit a l'eclair.
   * @param {{ el: Function, dans: HTMLElement, jouer: (nom: string) => void, calme: boolean, entiere: boolean, masquee: boolean, retenir: (masquer: boolean) => void }} o entiere : avec le lever du soleil ; retenir recoit la case « Ne plus l'afficher »
   * @returns {Promise<() => void>} tenue quand le joueur passe : la scene reste a l'ecran jusqu'a ce qu'on appelle la fonction rendue, qui l'efface
   */
  async function ouvrir({ el, dans, jouer, calme, entiere, masquee, retenir }) {
    const vues = await charger(); AURORE.preparer(); return new Promise((fini) => {
      const longue = entiere && !calme, toile = AURORE.toile(), g = toile.getContext('2d'), avant = document.activeElement, case_ = el('input', { type: 'checkbox', checked: masquee }), bouton = el('button', { classe: 'principal une-entrer' }, 'Entrer dans le jeu'), penche = [0, 0]; let vers = [0, 0], debut = null, dernier = -99, avance = longue ? 0 : ECLAIR + 1600, battus = 0, eclate = false, sorti = false, arret = false;
      toile.className = 'une-scene'; toile.setAttribute('aria-hidden', 'true'); const n = el('section', { classe: `une${longue ? '' : ' posee'}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Les nouveautés du jeu' }, toile, el('i', { classe: 'une-voile' }), mots(el), el('p', { classe: 'une-eclat' }, image(el, 'eclat'), el('b', {}, 'BIG', el('br'), 'NEWS\u00a0!')), cartes(el), el('footer', { classe: 'une-pied' }, el('label', { classe: 'une-plus' }, case_, 'Ne plus l\'afficher'), bouton));
      const peindre = (ms) => { const la = ms - ECLAIR, coup = onduler(ms); AURORE.peindre(g, vues, { ms, jour: lever(ms), la, ondes: coup, penche, calme }); if (calme) return; const pouls = coup.reduce((s, [, f]) => s + f, 0), secousse = la >= 0 ? Math.max(0, 1 - la / 480) * 9 : 0; toile.style.transform = `translate(${(Math.sin(ms / 17) * secousse).toFixed(1)}px, ${(Math.cos(ms / 13) * secousse).toFixed(1)}px) scale(${(1.03 + (la < 0 ? 0.1 * (1 - lever(ms)) + 0.05 * pouls : 0.05 * Math.max(0, 1 - la / 420))).toFixed(4)})`; };
      const paraitre = () => { eclate = true; n.classList.add('la'); bouton.focus({ preventScroll: true }); if (longue) jouer('cran_souverain'); };
      const image_ = (t) => { if (arret) return; if (t - dernier >= CADENCE) { dernier = t; debut = debut === null ? t : debut; const ms = t - debut + avance; vers.forEach((v, i) => { penche[i] += (v - penche[i]) * 0.12; }); while (battus < TAMBOURS.length && ms >= TAMBOURS[battus]) { battus++; if (longue && ms < ECLAIR) jouer('coeur'); } if (!eclate && ms >= ECLAIR) paraitre(); peindre(ms); } requestAnimationFrame(image_); };
      const effacer = () => { n.classList.add('sort'); setTimeout(() => { arret = true; n.remove(); if (avant && avant.isConnected) avant.focus({ preventScroll: true }); }, calme ? 0 : 260); };
      const passer = () => { if (sorti) return; if (!eclate) { avance += Math.max(0, ECLAIR - (dernier - (debut === null ? dernier : debut) + avance)); return; } sorti = true; window.removeEventListener('keydown', surTouche, true); retenir(case_.checked); fini(effacer); };
      const surTouche = (ev) => { if (ev.key === 'Tab') { ev.preventDefault(); (document.activeElement === bouton ? case_ : bouton).focus(); return; } if (!passe(ev) || (ev.target === case_ && ev.key === ' ')) return; ev.preventDefault(); ev.stopPropagation(); passer(); };
      n.addEventListener('click', (ev) => { if (!ev.target.closest('.une-plus')) { jouer('clic'); passer(); } }); n.addEventListener('pointermove', (ev) => { const r = n.getBoundingClientRect(); vers = [borne((ev.clientX - r.left) / r.width * 2 - 1, -1), borne((ev.clientY - r.top) / r.height * 2 - 1, -1)]; }); window.addEventListener('keydown', surTouche, true);
      dans.append(n); if (avant) avant.blur(); if (calme) { paraitre(); peindre(ECLAIR + 1600); } else requestAnimationFrame(image_);
    });
  }

  return { ANNONCE, TAMBOURS, ECLAIR, lever, onduler, aVoir, passe, charger, ouvrir };
})(typeof AURORE !== 'undefined' ? AURORE : require('./aurore.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : null);
if (typeof module !== 'undefined') module.exports = UNE;
