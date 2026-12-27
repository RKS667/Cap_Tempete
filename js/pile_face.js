// Le berry qu'on lance avant un duel classe : chacun prend une face, et celui dont la face sort ouvre le combat (`ouvre`, regles.js).
// Entre deux joueurs, aucun ne peut choisir le resultat. Chacun tire un nombre et n'en envoie d'abord que l'empreinte ; les nombres se decouvrent une fois les deux faces prises, et c'est leur melange qui fait tomber la piece.
// Messages : scelle { h }, face { f }, nombre { s }.
var PILE_FACE = (function (MESSAGER) {
  'use strict';

  const FACES = ['pile', 'face'], NOMS = { pile: 'Pile', face: 'Face' }, CHOIX = 10, PATIENCE = 40000, VOL = 1900, LIRE = 1900; // CHOIX : en s, pour prendre une face ; PATIENCE : en ms, au-dela l'autre n'est pas venu ; VOL, LIRE : en ms, la piece en l'air, puis le resultat
  const { hasard, enHexa } = MESSAGER, autre = (f) => (f === 'pile' ? 'face' : 'pile'), auHasard = () => FACES[hasard(1)[0] % 2];
  const empreinte = async (texte) => enHexa(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte)))), estHexa = (s, n) => typeof s === 'string' && s.length === n && /^[0-9a-f]+$/.test(s);

  /** Contre l'ordinateur : il prend la face qui reste. Rend { choisir(f), fini }, comme aDeux. */
  function seul(surFaces = () => {}) { let rendre; const fini = new Promise((ok) => { rendre = ok; }); return { fini, choisir(f) { const tombe = auHasard(); surFaces(f, autre(f)); rendre({ tombe, mienne: f, commence: tombe === f }); } }; }

  /**
   * Contre quelqu'un. canal : celui de rencontre.js, rendu libre a la fin. cote : 0 ou 1. garde : vrai si c'est nous qui gardons notre face quand les deux ont pris la meme au meme instant.
   * surFaces(mienne, sienne) : des qu'on les connait. fini : { tombe, mienne, commence }, ou { rate } : 'jamais' (il n'est pas venu), 'coupure' (la notre), 'desaccord' (son jeu ne suit pas les regles).
   */
  function aDeux({ canal, cote, garde, surFaces = () => {}, patience = PATIENCE }) {
    const nombre = enHexa(hasard(16)); let rendre, mienne = null, sienne = null, scelle = null, clos = false, parti = false, voulue = null; const fini = new Promise((ok) => { rendre = ok; });
    const fermer = () => { clos = true; clearTimeout(minuteur); canal.brancher(null, null); }, rater = (rate) => { if (clos) return; fermer(); if (rate === 'desaccord') canal.envoyer({ t: 'conteste' }); rendre({ rate }); };
    const minuteur = setTimeout(() => rater('jamais'), patience), finale = () => (mienne !== sienne || garde ? mienne : autre(mienne));
    function devoiler() { if (!mienne || !sienne) return; surFaces(finale(), autre(finale())); canal.envoyer({ t: 'nombre', s: nombre }); }
    function choisir(f) { if (mienne || clos) return; mienne = sienne ? autre(sienne) : f; canal.envoyer({ t: 'face', f: mienne }); devoiler(); }
    async function tomber(s) { fermer(); if (await empreinte(s) !== scelle) { canal.envoyer({ t: 'conteste' }); rendre({ rate: 'desaccord' }); return; } const tombe = FACES[parseInt((await empreinte(cote ? s + nombre : nombre + s)).slice(0, 2), 16) % 2]; rendre({ tombe, mienne: finale(), commence: tombe === finale() }); }
    canal.brancher((m) => {
      if (clos || !m) return; if (m.t === 'scelle' && !scelle && estHexa(m.h, 64)) { scelle = m.h; return; }
      if (m.t === 'face' && scelle && !sienne && FACES.includes(m.f)) { sienne = m.f; if (mienne) devoiler(); else if (parti) choisir(autre(sienne)); else voulue = autre(sienne); return; } // il a pris la sienne : il nous reste l'autre
      if (m.t === 'nombre' && mienne && sienne && estHexa(m.s, 32)) { tomber(m.s); return; } rater('desaccord');
    }, (cause) => rater(cause === 'coupure' ? 'coupure' : 'jamais'));
    empreinte(nombre).then((h) => { parti = true; canal.envoyer({ t: 'scelle', h }); if (voulue) choisir(voulue); });
    return { fini, choisir: (f) => { if (parti) choisir(f); else voulue = f; } }; // l'empreinte part toujours avant la face
  }

  /** Joue le lancer au milieu du face-a-face. nom : l'autre. ouvrir(surFaces) : seul ou aDeux. Rend ce que rend `fini`. */
  async function jouer({ el, milieu, nom, ouvrir, son = () => {}, calme = false }) {
    const dormir = (ms) => new Promise((ok) => { setTimeout(ok, ms); }), titre = el('h2', { role: 'status' }, 'Pile ou face ?'), mot = el('p', {}, 'Prends une face. Si elle sort, tu commences.'), piece = el('div', { classe: 'berry', 'aria-hidden': 'true' }, el('i', { classe: 'berry-pile' }), el('i', { classe: 'berry-face' })), barre = el('i', {});
    const prendre = (f) => { if (pris) return; pris = true; clearInterval(pas); son('clic'); lancer.choisir(f); }, choix = FACES.map((f) => el('button', { classe: 'berry-choix', 'data-berry': f, clic: () => prendre(f) }, el('i', { classe: `berry-${f}`, 'aria-hidden': 'true' }), el('b', {}, NOMS[f]), el('small', {}, ''))); let pris = false;
    const surFaces = (mienne) => { pris = true; clearInterval(pas); choix.forEach((b) => { const amoi = b.dataset.berry === mienne; b.disabled = true; b.classList.add(amoi ? 'mienne' : 'sienne'); b.lastChild.textContent = amoi ? 'Toi' : nom; }); mot.textContent = `Tu as ${NOMS[mienne]}. ${nom} a ${NOMS[autre(mienne)]}.`; };
    const debut = Date.now(), temps = el('div', { classe: 'col-temps' }, barre), lancer = ouvrir(surFaces), pas = setInterval(() => { const s = (Date.now() - debut) / 1000; barre.style.width = `${Math.max(0, 100 - 100 * s / CHOIX)}%`; if (s >= CHOIX) prendre(auHasard()); }, 100);
    milieu.replaceChildren(piece, titre, el('div', { classe: 'berry-choisir' }, ...choix), mot, temps); choix[0].focus({ preventScroll: true });
    const r = await lancer.fini; clearInterval(pas); if (r.rate) return r; temps.style.visibility = 'hidden'; titre.textContent = 'Le berry vole…'; son('cristal'); piece.classList.add('vole', `tombe-${r.tombe}`); await dormir(calme ? 500 : VOL);
    son(r.commence ? 'parfait' : 'parade'); titre.textContent = `${NOMS[r.tombe]} !`; mot.textContent = r.commence ? 'Tu commences !' : `${nom} commence.`; mot.classList.add(r.commence ? 'gagne' : 'perdu'); choix.forEach((b) => b.classList.add(b.dataset.berry === r.tombe ? 'sortie' : 'tombee')); await dormir(LIRE); return r;
  }

  return { FACES, NOMS, CHOIX, autre, empreinte, seul, aDeux, jouer };
})(typeof MESSAGER !== 'undefined' ? MESSAGER : require('./messager.js'));
if (typeof module !== 'undefined') module.exports = PILE_FACE;
