// « Actualiser » : recharge le jeu avec ce que le site a de plus neuf, comme le bouton d'un navigateur. Pose sur l'ecran d'accueil, un telephone n'a pas ce bouton-la : il fallait fermer l'appli et la rouvrir.
// Il n'est que sur l'ecran-titre : en plein combat, recharger ferait perdre le combat. Se charge juste avant js/ecrans.js, qui met en route le bandeau « Nouvelle version ».
var ACTUALISER = (function () {
  'use strict';

  const PATIENCE = 8000, LIRE = 4200; // en ms : ce qu'on laisse au site pour repondre ; le temps de lire l'avis
  const TEXTES = { nom: 'Actualiser le jeu', absent: 'Le site du jeu ne répond pas. Vérifie ta connexion, puis réessaie.' };

  /** Redemande la page au site, sans se contenter de la copie que garde le telephone, et remplace cette copie. Faux s'il ne repond pas : recharger laisserait alors une page d'erreur, sans bouton pour en sortir. */
  async function joindre() {
    if (!/^https?:$/.test(location.protocol)) return true; // le jeu ouvert depuis un dossier
    const fin = new AbortController(), minuterie = setTimeout(() => fin.abort(), PATIENCE);
    try { const r = await fetch(location.href, { cache: 'reload', signal: fin.signal }); await r.text(); return r.ok; } catch (err) { console.info('Site injoignable :', err.message); return false; } finally { clearTimeout(minuterie); }
  }

  let enCours = false, avis = null;
  const marquer = () => document.querySelectorAll('.actualiser').forEach((b) => b.setAttribute('aria-busy', String(enCours)));
  /** Sous le bouton ; ailleurs que sur l'ecran-titre, a la place habituelle des avis du jeu. */
  function avertir() { const a = document.createElement('div'); a.className = 'avis'; a.setAttribute('role', 'alert'); a.textContent = TEXTES.absent; (document.querySelector('.titre') || document.getElementById('cadre')).append(a); avis = a; setTimeout(() => a.remove(), LIRE); }
  /** Recharge si le site repond. Sinon le dit, et le jeu reste ouvert. */
  async function recharger() {
    if (enCours) return; enCours = true; marquer(); if (avis) avis.remove();
    if (await joindre()) { location.reload(); return; } // le bouton tourne jusqu'a ce que la page neuve arrive
    enCours = false; marquer(); avertir();
  }

  function bouton() { const b = document.createElement('button'); b.type = 'button'; b.className = 'roue actualiser'; b.title = TEXTES.nom; b.setAttribute('aria-label', TEXTES.nom); b.addEventListener('click', () => { SONS.jouer('clic'); recharger(); }); return b; }
  /** A cote des autres boutons ronds de l'ecran-titre. Le jeu refait cet ecran a chaque retour : le bouton s'y remet a chaque fois. */
  function installer(scene) {
    const poser = () => { const titre = scene.querySelector('.titre'); if (titre && !titre.querySelector('.actualiser')) titre.append(bouton()); };
    new MutationObserver(poser).observe(scene, { childList: true }); poser();
  }

  /** Le bandeau « Nouvelle version » du jeu recharge par le meme chemin. */
  if (typeof NOUVEAUTE !== 'undefined') { const { veiller } = NOUVEAUTE; NOUVEAUTE.veiller = (o) => veiller({ ...o, recharger }); }
  return { TEXTES, joindre, recharger, installer };
})();
if (typeof module !== 'undefined') module.exports = ACTUALISER;
