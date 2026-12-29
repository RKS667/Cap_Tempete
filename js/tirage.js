// Mise en scene d'une tournee : les chopes claquent sur le comptoir, les affiches de prime s'abattent face cachee, et on les retourne une a une : chacune a son suspense (levee.js), et les plus rares leur entree en scene (entree.js).
// derouler() est une fonction pure (les temps) ; montrer() construit la scene. Qui se leve est deja decide : voir taverne.js.
var TIRAGE = (function (D, T, P, DONS, AFFICHE, ENTREE, LEVEE) {
  'use strict';

  // En millisecondes. Les chopes d'abord, puis une affiche apres l'autre ; cadence : entre deux affiches quand on les retourne toutes.
  const TEMPS = { chopes: 700, ecart: 80, vol: 320, cadence: 170 }, GRANDS = ['elite', 'legende', 'souverain'];
  const SONS_DE = { recrue: 'clic', veteran: 'recrue', elite: 'cristal', legende: 'parfait', souverain: 'victoire' };

  /** Quand chaque affiche part et se pose : [{ part, pose }]. calme : tout est deja la. */
  const derouler = (tirages, calme = false) => tirages.map((_, i) => { const part = calme ? 0 : TEMPS.chopes + i * TEMPS.ecart; return { part, pose: calme ? 0 : part + TEMPS.vol }; });
  /** A-t-il droit a son entree ? Toujours quand il est seul ; sinon a partir d'Elite. */
  const enScene = (t, seul) => seul || GRANDS.includes(t.rarete);

  /** Le temps que prend un lot si l'on retourne tout d'un coup, sans rien passer : les petits se retournent sur le comptoir, les grands gardent leur suspense. */
  function duree(tirages) { const l = derouler(tirages), seul = tirages.length === 1; return l[l.length - 1].pose + tirages.reduce((s, t) => s + TEMPS.cadence + (enScene(t, seul) ? LEVEE.deroule(t.rarete, true).fin + ENTREE.MONTEE[t.rarete] + ENTREE.TENUE[t.rarete] : 0), 0); }

  /** Les affiches en deux rangees au plus : combien par rangee, et de combien les reduire pour tenir dans l'ecran. */
  const LARGE = 196, ECART = 24, PLACE = 1200, PAR_RANG = 5;
  function ranger(n) { const colonnes = Math.min(n, Math.max(PAR_RANG, Math.ceil(n / 2))); return { colonnes, zoom: Math.min(1, PLACE / (colonnes * (LARGE + ECART) - ECART)) }; }

  const plusRare = (tirages) => T.ORDRE[Math.max(...tirages.map((t) => T.ORDRE.indexOf(t.rarete)))];
  /** Le son de ceux qui se montrent au meme instant : celui du plus rare, seul. */
  const son = (tirages) => SONS_DE[plusRare(tirages)];

  /** Ce que ce tirage apporte, en quelques mots. */
  const apport = ({ neuf, pieces, ecus, niveau, enPlus }) => (enPlus ? `En plus : ${neuf ? `niveau ${niveau}` : `+${pieces} pièces`}` : neuf ? `Nouveau à bord, niveau ${niveau}` : ecus ? `Déjà à bord : +${ecus} berrys` : `+${pieces} pièces d'évolution`);
  /** La meme chose, avec ce que l'eveil change et ce qu'il manque pour evoluer. */
  function detail(t) {
    const fin = t.eveil ? `. Éveil ${t.eveil} sur ${P.EVEIL_MAX} : ses deux talents du niveau ${DONS.PALIERS[t.eveil - 1]} comptent.` : ''; const mots = `${apport({ ...t, enPlus: false })}${t.neuf ? '' : fin}`; return t.enPlus ? `En plus, grâce à ton navire. ${mots}` : mots;
  }
  const annonce = (tirages) => tirages.map((t) => `${D.PERSOS[t.id].nom}, ${T.RARETES[t.rarete].nom}. ${detail(t)}`).join(' ');

  /** Une phrase de bilan, d'apres le meilleur du lot. */
  function resumer(tirages) {
    const neufs = tirages.filter((t) => t.neuf).length, haut = plusRare(tirages);
    if (haut === 'souverain') return 'Toute la salle se tait.';
    if (haut === 'legende') return 'Une légende s\'est levée !';
    if (haut === 'elite') return 'Une élite s\'est levée !';
    return neufs > 1 ? `${neufs} nouveaux montent à bord` : neufs ? 'Un nouveau monte à bord' : 'De vieilles connaissances';
  }

  /**
   * Joue la scene par-dessus l'ecran. Un clic retourne une affiche ; Espace ou Entree, la suivante ; « Tout retourner » les enchaine ; Echap finit d'un coup.
   * @param {{ el: Function, vignette: Function, planche: Function, jouer: (nom: string) => void, calme: boolean, encore: { texte: string, faire: () => void } | null, fermer: () => void }} outils
   */
  function montrer(tirages, { el, vignette, planche, jouer, calme, encore, fermer, entete = null }) {
    const seul = tirages.length === 1, une = tirages.filter((t) => !t.enPlus).length === 1, { colonnes, zoom } = ranger(tirages.length), temps = derouler(tirages, calme), vues = tirages.map(() => false); let posees = calme, occupe = false, tout = false, passer = null, image = 0, debut = null, saut = false, fini = false, posee = 0;
    const attendre = (ms) => new Promise((ok) => { if (saut) ok(); else setTimeout(ok, ms); });
    const affiches = tirages.map((t, i) => AFFICHE.creer(t, i, { el, vignette, grand: seul, mot: seul ? detail(t) : apport(t), clic: () => { if (!posees) hater(); else if (!occupe) retourner(i); } }));
    const titre = el('h2', {}, entete || (une ? 'Une tournée pour la salle !' : 'Dix tournées pour la salle !')), dire = el('p', { classe: 'hors-champ', role: 'status' }), pied = el('div', { classe: 'tirage-pied' });
    const service = el('div', { classe: 'service', 'aria-hidden': 'true' }, ...Array.from({ length: seul ? 1 : 7 }, (_, i) => el('i', { style: `--rang:${i}` })));
    const d = el('dialog', { classe: `tirage${seul ? ' seul' : ''}${calme ? ' calme' : ''}`, 'aria-label': 'Tournée' }, titre, el('ol', { classe: 'affiches', style: `--colonnes:${colonnes};--zoom:${zoom.toFixed(3)}` }, ...affiches.map((a) => el('li', {}, a))), calme ? null : service, pied, dire);
    const finir = (action) => { if (fini) return; fini = true; cancelAnimationFrame(image); d.close(); d.remove(); action(); };
    const clore = el('button', { classe: 'principal', clic: () => finir(fermer) }, 'Continuer');

    function decouvrir(i) { const t = tirages[i]; vues[i] = true; affiches[i].classList.add('montre'); affiches[i].setAttribute('aria-label', `${D.PERSOS[t.id].nom}, ${T.RARETES[t.rarete].nom}. ${detail(t)}`); }
    function conclure() { titre.textContent = resumer(tirages); d.classList.add('fini'); pied.replaceChildren(...(encore ? [el('button', { classe: 'dore', clic: () => finir(encore.faire) }, encore.texte)] : []), clore); dire.textContent = annonce(tirages); clore.focus({ preventScroll: true }); }
    /** Retourne une affiche ; attend la fin de son entree en scene, s'il en a une. */
    async function retourner(i) {
      if (vues[i] || occupe || fini) return; const t = tirages[i], scene = enScene(t, seul), passage = (f) => { passer = f; }; occupe = true;
      if (saut) decouvrir(i); else if (tout && !scene) { jouer('retourne'); decouvrir(i); } else await LEVEE.montrer(t, { el, dans: d, source: affiches[i], carte: AFFICHE.creer(t, i, { el, vignette, grand: true, mot: seul ? detail(t) : apport(t), clic: () => {} }), jouer, vite: tout, scene, surRetour: () => decouvrir(i), surPassage: passage });
      if (scene && !saut) { if (!fini) await ENTREE.montrer(t, { el, dans: d, planche, jouer, son: son([t]), mot: detail(t), calme, seule: tout, surPassage: passage }); } else if (!saut) jouer(son([t]));
      passer = null; occupe = false; if (fini) return; if (vues.every(Boolean)) conclure(); else if (!tout) { dire.textContent = annonce([t]); viser(i); }
    }
    /** Le clavier va a la premiere affiche encore cachee. */
    const viser = (i) => { const k = vues.findIndex((v, n) => !v && n > i), j = k < 0 ? vues.indexOf(false) : k; if (j >= 0) affiches[j].focus({ preventScroll: true }); };
    async function toutRetourner() { if (tout || !posees) return; tout = true; pied.replaceChildren(boutonPasser); d.focus({ preventScroll: true }); while (occupe) await attendre(60); for (let i = 0; i < tirages.length && !fini; i++) { if (vues[i]) continue; await retourner(i); await attendre(TEMPS.cadence); } }
    /** Tout, tout de suite. */
    function sauter() { saut = true; hater(); if (passer) passer(true); tirages.forEach((_, i) => { if (!vues[i]) decouvrir(i); }); if (!d.classList.contains('fini') && !occupe) conclure(); }
    const boutonPasser = el('button', { clic: sauter }, 'Passer');

    function installer() { if (posees) return; posees = true; cancelAnimationFrame(image); affiches.forEach((a) => a.classList.add('la')); d.classList.add('servi'); titre.textContent = seul ? 'Qui s\'est levé ? Retourne l\'affiche' : 'Retourne les affiches !'; pied.replaceChildren(...(seul ? [] : [el('button', { classe: 'dore', clic: toutRetourner }, 'Tout retourner')]), boutonPasser); affiches[0].focus({ preventScroll: true }); }
    const hater = () => { if (!posees) installer(); };
    const servir = (ms) => {
      debut = debut === null ? ms : debut; const t = ms - debut; if (t > TEMPS.chopes * 0.55 && !d.classList.contains('claque')) { d.classList.add('claque'); jouer('chope'); } if (t > TEMPS.chopes) d.classList.add('servi');
      temps.forEach(({ part, pose }, i) => { if (t >= part) affiches[i].classList.add('la'); if (t >= pose && posee <= i) { posee = i + 1; jouer('affiche'); } }); if (t >= temps[temps.length - 1].pose + 60) installer(); else image = requestAnimationFrame(servir);
    };
    pied.addEventListener('click', (e) => { if (e.detail > 1 && e.target.closest('.dore')) e.stopPropagation(); }, true); // le second coup d'un double clic ne paie pas une tournee de plus
    d.addEventListener('click', (e) => { if (passer && !e.target.closest('.tirage-pied button')) passer(); else if (!posees && !e.target.closest('button')) hater(); });
    d.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; if (e.repeat) { e.preventDefault(); return; } /* une touche tenue ne retourne ni ne paie rien */ if (e.target === boutonPasser) return; if (passer) { e.preventDefault(); passer(); } else if (!posees) { e.preventDefault(); hater(); } else if (occupe) e.preventDefault(); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); if (!vues.every(Boolean) || occupe) sauter(); else finir(fermer); });
    d.addEventListener('close', () => finir(fermer)); // au second Echap de suite, le navigateur ferme sans demander
    document.getElementById('cadre').append(d); d.showModal(); d.tabIndex = -1; d.focus();
    if (calme) { affiches.forEach((a) => a.classList.add('la')); d.classList.add('servi'); tirages.forEach((_, i) => decouvrir(i)); jouer(son(tirages)); conclure(); } else { jouer('porte'); image = requestAnimationFrame(servir); } return d;
  }

  return { TEMPS, derouler, ranger, enScene, duree, son, apport, detail, annonce, resumer, montrer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : require('./affiche.js'), typeof ENTREE !== 'undefined' ? ENTREE : require('./entree.js'), typeof LEVEE !== 'undefined' ? LEVEE : require('./levee.js'));
if (typeof module !== 'undefined') module.exports = TIRAGE;
