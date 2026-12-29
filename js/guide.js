// Le guide : affiche les lecons de tutoriel.js par-dessus le combat. Une bulle, un voile troue autour de ce qu'on montre, et une fleche.
var GUIDE = (function (TUTORIEL) {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg', L = 1280, H = 720;
  const LENTEUR = 2, LENTS = 2; // l'anneau tourne deux fois moins vite pour les premiers coups de chaque sorte
  const FLECHE = 'M-6 -44H6V-20H18V-14H12V-8H6V-2H-6V-8H-12V-14H-18V-20H-6Z', BAS = 560; // BAS : sous cette ligne, ce sont les boutons d'action
  const RECTANGLE = (x, y, l, h) => `M${x} ${y}h${l}v${h}h${-l}Z`, r1 = (n) => Math.round(n * 10) / 10;
  /** Aucun « ! » ni guillemet ne se retrouve seul au bout d'une ligne. */
  const souder = (t) => t.replace(/ (?=[!?:;»%])/g, '\u00a0').replace(/« /g, '«\u00a0');
  const svg = (nom, attributs = {}) => { const n = document.createElementNS(SVG, nom); Object.entries(attributs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  const el = (nom, classe, texte) => { const n = document.createElement(nom); if (classe) n.className = classe; if (texte) n.textContent = texte; return n; };

  /**
   * Le guide d'un combat.
   * @param {{ actif: boolean|null, faites: string[] }} memoire garde d'un essai a l'autre, voir TUTORIEL.memoire
   * @param {object} S la scene du combat
   * @param {{ vignette: Function, refuser: Function, viser: Function, vu: Function, son: Function }} outils
   */
  function creer(memoire, S, { vignette, refuser, viser, vu, son }) {
    const racine = S.hud.racine, voile = svg('svg', { class: 'tuto-voile', viewBox: `0 0 ${L} ${H}`, 'aria-hidden': 'true' }), ombre = svg('path', { class: 'ombre', 'fill-rule': 'evenodd' }), trait = svg('path', { class: 'trait' }), fleche = svg('g', { class: 'fleche' }), pointe = svg('path', { d: FLECHE }), ici = svg('text', { 'text-anchor': 'middle' });
    fleche.append(pointe, ici); voile.append(ombre, trait, fleche); voile.style.display = 'none'; racine.prepend(voile);
    let bulle = null, montre = null, attente = null, geste = null, trace = '', note = null; const anneaux = { attaque: 0, defense: 0 };
    const actif = () => memoire.actif === true && !S.auto && !S.quitte, contexte = () => ({ minutage: Boolean(S.options.minutage), note });
    const noter = (cle) => { if (memoire.faites.includes(cle)) return; memoire.faites = [...memoire.faites, cle]; const c = TUTORIEL.conseils(cle); if (c.length) vu(c); };

    // --- la bulle --------------------------------------------------------------
    const boutonDe = (texte, classe, action) => { const b = el('button', classe, texte); b.type = 'button'; b.addEventListener('click', () => { son('clic'); action(); }); return b; };
    function cacher() { if (bulle) bulle.remove(); bulle = null; montre = null; trace = ''; voile.style.display = 'none'; }
    /** Ecrit une lecon. boutons : ce qu'on peut cliquer dans la bulle. */
    function ecrire(m, boutons) {
      cacher(); const texte = el('div', 'tuto-texte'), rangee = el('div', 'tuto-boutons'), n = TUTORIEL.LECONS.length; bulle = el('aside', 'tuto'); bulle.dataset.lecon = m.cle; bulle.setAttribute('role', 'status');
      texte.append(el('small', '', TUTORIEL.VOIX.nom + (m.rang ? `, leçon ${m.rang} sur ${n}` : '')), el('b', '', m.titre), el('p', '', souder(m.texte))); rangee.append(...boutons); bulle.append(vignette(TUTORIEL.VOIX.id, 84, 84, 'tete'), texte, rangee);
      if (m.rang) { const pas = el('span', 'tuto-pas'); pas.setAttribute('aria-hidden', 'true'); pas.append(...TUTORIEL.LECONS.map((_, i) => el('i', i < m.rang ? 'fait' : ''))); rangee.prepend(pas); }
      racine.append(bulle); montre = m; ici.textContent = m.attend ? 'Clique ici' : ''; placer(); dessiner(); const b = rangee.querySelector('.principal'); if (b) b.focus({ preventScroll: true });
    }
    /** La bulle se met la ou elle ne cache pas ce qu'elle montre. */
    function placer() {
      const c = cadre(montre.vise); bulle.classList.toggle('sous-la-file', Boolean(c && c.y + c.h < 130)); if (!c || c.y > BAS || c.y + c.h < 130) return;
      bulle.classList.add(c.x + c.l / 2 < L / 2 ? 'a-droite' : 'a-gauche');
    }
    const passer = () => { memoire.actif = false; noter('salut'); geste = null; const a = attente; attente = null; cacher(); if (a) a(); }, sortie = () => boutonDe('Passer le tutoriel', 'tuto-passer', passer);
    const suite = () => { if (!attente) return; const a = attente; attente = null; cacher(); a(); };
    /** Montre une page et attend qu'on l'ait lue. */
    function lire(m) {
      const boutons = m.choix && memoire.actif === null ? [boutonDe('Je sais me battre', '', passer), boutonDe('Guide-moi', 'principal', () => { memoire.actif = true; noter('salut'); suite(); })] : [sortie(), boutonDe(m.cle === 'fin' ? 'Au combat !' : 'Suite', 'principal', suite)];
      if (!m.choix || memoire.actif) noter(m.cle); // le choix du debut se repose tant qu'on n'a pas repondu
      return new Promise((ok) => { attente = ok; ecrire(m, boutons); });
    }
    async function lireTout(pages) { for (const m of pages) { if (memoire.actif === false || S.auto || S.quitte) return; await lire(m); } }

    /** Le plus petit rectangle qui contient tous ces elements. */
    function boite(liste) { const r = liste.map((n) => n.getBoundingClientRect()), left = Math.min(...r.map((q) => q.left)), top = Math.min(...r.map((q) => q.top)); return { left, top, width: Math.max(...r.map((q) => q.right)) - left, height: Math.max(...r.map((q) => q.bottom)) - top }; }

    // --- le voile et la fleche ---------------------------------------------------
    /** Ou se trouve ce qu'on montre, en pixels de la scene : { x, y, l, h, forme }. */
    function cadre(v) {
      if (!v) return null;
      if (v.uid) { const u = S.e.unites.find((x) => x.uid === v.uid), q = u && S.vue.tete(v.uid); return q ? { x: q.x - 46, y: q.y - q.h - 34, l: 92, h: q.h + 46 } : null; }
      if (v.x !== undefined) { const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => S.vue.sol(v.x + a * 0.47, v.y + b * 0.47)), xs = p.map((q) => q.x), ys = p.map((q) => q.y), x = Math.min(...xs), y = Math.min(...ys); return { x, y, l: Math.max(...xs) - x, h: Math.max(...ys) - y, forme: 'M' + p.map((q) => `${r1(q.x)} ${r1(q.y)}`).join('L') + 'Z', pied: true }; }
      const n = racine.querySelector(v.action ? `[data-action="${v.action}"]` : v.sel); if (!n) return null;
      const b = boite(v.dedans ? [...n.querySelectorAll(v.dedans)] : [n]), s = racine.getBoundingClientRect(), k = s.width / L; return { x: (b.left - s.left) / k - 7, y: (b.top - s.top) / k - 7, l: b.width / k + 14, h: b.height / k + 14 };
    }
    /** A chaque image : le trou et la fleche suivent ce qu'ils montrent. */
    function dessiner() {
      if (attente && (S.auto || S.quitte)) { suite(); return; } if (geste && S.auto) { geste = null; cacher(); return; }
      if (!montre) return; const c = cadre(montre.vise); voile.style.display = '';
      const forme = c ? c.forme || RECTANGLE(r1(c.x), r1(c.y), r1(c.l), r1(c.h)) : ''; if (forme === trace && forme) return; trace = forme;
      ombre.setAttribute('d', RECTANGLE(0, 0, L, H) + forme); trait.setAttribute('d', forme); fleche.style.display = c ? '' : 'none'; voile.classList.toggle('leger', Boolean(montre.attend)); if (!c) return;
      const cote = Boolean(montre.vise.uid && montre.attend), dessous = !cote && c.y < 60; voile.classList.toggle('de-cote', cote); // de cote : elle ne cache pas les degats prevus, au-dessus de la tete
      const [x, y] = cote ? [c.x + c.l + 6, c.y + c.h * 0.45] : [c.x + c.l / 2, dessous ? c.y + c.h + 6 : c.pied ? c.y + c.h / 2 : c.y - 4];
      fleche.setAttribute('transform', `translate(${r1(x)} ${r1(y)})`); pointe.setAttribute('transform', cote ? 'rotate(90)' : dessous ? 'scale(1 -1)' : ''); ici.setAttribute('x', cote ? 100 : 0); ici.setAttribute('y', cote ? 7 : dessous ? 66 : -54);
    }

    // --- ce que le combat appelle -------------------------------------------------
    /** Avant le premier tour : on demande, puis on presente. */
    async function ouvrir() { if (memoire.actif === false) return; await lireTout(TUTORIEL.accueil(S.e).filter((m) => !memoire.faites.includes(m.cle))); }
    /** Au tour de uid : ce qu'il y a a lire, puis le geste a faire. T : ce qu'il a deja fait, ou null pour un ennemi. */
    async function tour(uid, T) {
      geste = null; if (!actif()) return; if (!T || !(T.bouge || T.cle)) await lireTout(TUTORIEL.mots(S.e, uid, memoire.faites, contexte())); if (!T || !actif()) return;
      if (T.bouge) noter('bouger'); geste = TUTORIEL.geste(S.e, uid, T, memoire.faites, contexte()); if (!geste) return;
      ecrire(geste, [sortie()]); if (geste.vise.uid) viser({ x: geste.attend.x, y: geste.attend.y }); // les degats prevus s'affichent sans survoler
    }
    /** Vrai si la commande peut passer. Sinon la fleche insiste. */
    function permet(c) {
      if (!geste || !actif()) return true;
      if (!TUTORIEL.convient(geste, c)) { voile.classList.remove('insiste'); void voile.getBoundingClientRect(); voile.classList.add('insiste'); refuser('Suis la flèche : clique là où elle pointe.'); return false; }
      if (geste.dernier && c.type === 'case') noter(geste.cle); geste = null; cacher(); return true;
    }
    /** La case attendue, si le point est dans le cadre jaune : elle passe devant tout corps qui la cache. Sinon null. */
    function sous(px, py) {
      const c = geste && geste.attend.type === 'case' && actif() ? cadre(geste.vise) : null; return c && px >= c.x && px <= c.x + c.l && py >= c.y && py <= c.y + c.h ? { x: geste.attend.x, y: geste.attend.y } : null;
    }
    /** L'anneau va tourner : renvoie combien de fois moins vite, et rappelle quoi faire. */
    function anneau(defense) {
      if (!actif()) return 1; const sorte = defense ? 'defense' : 'attaque'; anneaux[sorte] += 1; if (anneaux[sorte] > LENTS) return 1;
      bulle = el('aside', 'tuto tuto-anneau', defense ? 'Pare ! Clique quand le cercle entre dans la bande dorée.' : 'Clique quand le cercle entre dans la bande dorée !'); racine.append(bulle); return LENTEUR;
    }
    const apresAnneau = (r, defense) => { if (bulle && bulle.classList.contains('tuto-anneau')) cacher(); if (!defense) note = r; };
    /** Le clavier, tant qu'une page attend. Renvoie vrai si la touche est pour lui. */
    function touche(ev) {
      if (!attente || document.querySelector('dialog[open]')) return false; if (ev.code !== 'Enter' && ev.code !== 'Space') return false;
      ev.preventDefault(); if (ev.repeat) return true; const b = document.activeElement; (b && bulle.contains(b) ? b : bulle.querySelector('.principal')).click(); return true;
    }
    /** Ce que la lecon attend, { type: 'cle', cle } ou { type: 'case', x, y }, ou null : la manette va droit dessus. */
    const veut = () => (geste && actif() ? geste.attend : null);
    return { actif, veut, ouvrir, tour, permet, sous, anneau, apresAnneau, dessiner, touche };
  }

  return { creer };
})(typeof TUTORIEL !== 'undefined' ? TUTORIEL : require('./tutoriel.js'));
if (typeof module !== 'undefined') module.exports = GUIDE;
