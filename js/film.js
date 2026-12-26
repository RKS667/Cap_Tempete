// Les films : une vraie video, posee dans assets/videos, prend la place de quelques plans d'une scene animee. Sans le fichier, la scene se joue comme avant.
// YouTube refuse d'etre lu depuis un jeu ouvert comme un fichier (erreur 153) : il faut donc le fichier lui-meme.
var FILM = (function (SONS, TEMOIN) {
  'use strict';

  const DOSSIER = 'assets/videos/', FORMATS = ['mp4', 'webm'], PATIENCE = 4000, FIGE = 6000, COUPE = 40; // en ms : pour ouvrir un fichier, pour une image qui n'avance plus, et entre deux regards sur l'heure de coupe

  /** Essaie un fichier. La promesse donne la video prete a partir, ou null. */
  function essayer(adresse) {
    return new Promise((ok) => {
      const v = document.createElement('video'); let dit = false; const rendre = (r) => { if (dit) return; dit = true; clearTimeout(limite); ok(r); }, limite = setTimeout(() => rendre(null), PATIENCE);
      v.playsInline = true; v.preload = 'auto'; v.addEventListener('canplay', () => rendre(v), { once: true }); v.addEventListener('error', () => rendre(null), { once: true }); v.src = adresse; v.load();
    });
  }
  /** La video de ce nom, ou null si elle n'est pas dans le dossier ou ne se lit pas. */
  async function charger(nom) { for (const f of FORMATS) { const v = await essayer(`${DOSSIER}${nom}.${f}`); if (v) return v; } return null; }

  /**
   * Joue la video dans `plateau`, au volume du jeu, un morceau apres l'autre ; sans morceaux, en entier. La promesse dit vrai si elle est allee au bout ou si on l'a passee, faux si elle n'a pas pu se lire.
   * @param {HTMLVideoElement} v @param {HTMLElement} plateau @param {[number, number][]} morceaux debut et fin, en s @param {(passer: Function) => void} surPassage recoit de quoi l'arreter
   */
  function jouer(v, plateau, morceaux, surPassage) {
    return new Promise((fini) => {
      let dit = false, vu = 0, quand = Date.now(), k = 0; const rendre = (r) => { if (dit) return; dit = true; clearInterval(garde); clearInterval(coupe); document.removeEventListener('visibilitychange', suivreOnglet); v.pause(); v.remove(); v.removeAttribute('src'); v.load(); fini(r); };
      const lancer = () => TEMOIN.fige() || v.play().catch((err) => { if (dit || document.hidden) return; console.warn('Film refusé', err); rendre(false); });
      const suivreOnglet = () => { if (document.hidden) v.pause(); else lancer(); }; document.addEventListener('visibilitychange', suivreOnglet); // onglet cache, ou note en cours : le film attend, et la garde le relance
      const garde = setInterval(() => { if (document.hidden || TEMOIN.fige() || v.currentTime !== vu) { vu = v.currentTime; quand = Date.now(); } else if (v.paused) { quand = Date.now(); lancer(); } else if (Date.now() - quand > FIGE) rendre(vu > 0); }, 500);
      const coupe = setInterval(() => { if (!morceaux.length || v.seeking || v.currentTime < morceaux[k][1]) return; k += 1; if (k < morceaux.length) [v.currentTime] = morceaux[k]; else rendre(true); }, COUPE);
      if (morceaux.length && morceaux[0][0]) [[v.currentTime]] = morceaux; v.className = 'theatre-film'; v.volume = SONS.volumeFilm(); v.addEventListener('ended', () => rendre(true)); v.addEventListener('error', () => rendre(false)); surPassage(() => rendre(true)); plateau.append(v);
      lancer();
    });
  }

  return { charger, jouer };
})(typeof SONS !== 'undefined' ? SONS : null, typeof TEMOIN !== 'undefined' ? TEMOIN : require('./temoin.js'));
if (typeof module !== 'undefined') module.exports = FILM;
