// En ligne : previent le joueur quand une nouvelle version du jeu est sortie depuis qu'il a ouvert la page.
// La page porte sa version (balise « version-du-jeu ») et le site celle du jour (version.json) : les deux sont ecrites par recherche/outils/publier.py.
var NOUVEAUTE = (function () {
  'use strict';

  const CHAQUE = 3 * 60e3, OCCUPE = 5e3, PLUS_TARD = 30 * 60e3, AU_RETOUR = 20e3; // en ms : entre deux regards, tant qu'il se bat, apres « Plus tard », et le moins entre deux regards en revenant sur l'onglet
  const FICHIER = 'version.json';
  /** La version que porte cette page. null hors ligne : rien a surveiller. */
  const mienne = (doc) => { const m = doc.querySelector('meta[name="version-du-jeu"]'); return m ? m.content : null; };
  /** Vrai si le site en est a une autre version. Une reponse illisible ne dit rien. */
  const depassee = (ici, recue) => Boolean(ici && recue && typeof recue.version === 'string' && recue.version && recue.version !== ici);
  async function demander() { try { const r = await fetch(`${FICHIER}?x=${Date.now()}`, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } } // pas de reseau : on regardera plus tard

  /**
   * Surveille le site tant que la page est ouverte, et montre le bandeau une fois.
   * @param {{ el: Function, dans: () => HTMLElement, occupe: () => boolean, chercher?: () => Promise<object | null>, recharger?: () => void }} o occupe : il se bat ou regarde une scene, on attend.
   */
  function veiller({ el, dans, occupe, chercher = demander, recharger = () => location.reload() }) {
    const ici = mienne(document); if (!ici) return false; let bandeau = null, calme = 0, dernier = Date.now(), minuteur = 0;
    const planifier = (ms, f) => { clearTimeout(minuteur); minuteur = setTimeout(f, ms); };
    function montrer() {
      if (occupe()) { planifier(OCCUPE, montrer); return; } if (bandeau) return;
      bandeau = el('aside', { classe: 'nouveaute', role: 'status' }, el('b', {}, 'Nouvelle version du jeu !'), el('p', {}, 'Recharge la page pour en profiter. Ta partie est gardée.'),
        el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: recharger }, 'Recharger'), el('button', { clic: () => { bandeau.remove(); bandeau = null; calme = Date.now() + PLUS_TARD; planifier(PLUS_TARD, regarder); } }, 'Plus tard')));
      dans().append(bandeau);
    }
    async function regarder() { if (bandeau) return; dernier = Date.now(); if (depassee(ici, await chercher())) montrer(); else planifier(CHAQUE, regarder); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - dernier > AU_RETOUR && Date.now() > calme && !bandeau) regarder(); });
    planifier(CHAQUE, regarder); return true;
  }

  return { mienne, depassee, veiller };
})();
if (typeof module !== 'undefined') module.exports = NOUVEAUTE;
