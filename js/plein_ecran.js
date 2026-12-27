// Le plein ecran. Un navigateur ne l'accorde qu'a la suite d'un geste : le jeu le prend donc au premier clic ou a la premiere touche.
// Echap en fait sortir dans tous les navigateurs. Or c'est aussi la touche « retour » du jeu : la ou c'est permis (Chrome, Edge, Opera), on la garde pour le jeu, et c'est la maintenir qui fait sortir.
// Qui en sort l'a voulu : on n'y retourne plus tout seul avant le prochain lancement.
var PLEIN_ECRAN = (function () {
  'use strict';

  const TOUCHES_MORTES = ['Escape', 'F11', 'Tab', 'Shift', 'Control', 'Alt', 'Meta']; // celles-la ne disent pas « je joue »
  let quitte = false, attendu = false; // quitte : le joueur en est sorti de lui-meme ; attendu : c'est nous qui sortons

  const possible = () => typeof document !== 'undefined' && document.fullscreenEnabled === true;
  /** Vrai si le jeu prend deja tout l'ecran, par nous ou par F11. */
  const actif = () => possible() && (Boolean(document.fullscreenElement) || window.matchMedia('(display-mode: fullscreen)').matches);

  async function entrer() {
    if (!possible() || actif()) return false;
    try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (err) { console.info('Plein écran refusé par le navigateur :', err.message); return false; }
    quitte = false; if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch((err) => console.info('Échap reste au navigateur :', err.message)); return true;
  }
  async function sortir() { if (!possible() || !document.fullscreenElement) return; attendu = true; try { await document.exitFullscreen(); } catch (err) { attendu = false; console.info('Sortie du plein écran refusée :', err.message); } }

  /** Prend tout l'ecran au premier geste du joueur. voulu() : son reglage. surSortie() : il vient de le quitter lui-meme. surChangement() : dedans ou dehors, ca vient de changer. */
  function veiller({ voulu, surSortie, surChangement }) {
    if (!possible()) return;
    const geste = (ev) => { if (quitte || !voulu() || (ev.type === 'keydown' && TOUCHES_MORTES.includes(ev.key))) return; entrer(); };
    ['click', 'keydown'].forEach((type) => window.addEventListener(type, geste, { capture: true }));
    document.addEventListener('fullscreenchange', () => {
      const dehors = !document.fullscreenElement; if (dehors && navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock();
      // Echap maintenu passe aussi les scenes : en sortir pendant l'une d'elles n'est pas un choix, on y revient au prochain clic.
      if (dehors && !attendu && !document.querySelector('dialog.theatre[open]')) { quitte = true; surSortie(); } attendu = false; surChangement();
    });
  }
  /** Le joueur le demande, par le bouton ou le reglage. */
  const vouloir = (oui) => { quitte = !oui; return oui ? entrer() : sortir(); };

  return { possible, actif, entrer, sortir, vouloir, veiller };
})();
if (typeof module !== 'undefined') module.exports = PLEIN_ECRAN;
