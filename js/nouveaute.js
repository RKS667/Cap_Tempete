// Previent le joueur quand une nouvelle version du jeu est sortie depuis qu'il a ouvert la page.
// La page porte sa version (balise « version-du-jeu ») et le site celle du jour (version.json) : les deux sont ecrites par recherche/outils/publier.py.
// Sur le PC, pas de site : la page relit js/edition.js, que recherche/outils/livrer.py date a chaque livraison.
var NOUVEAUTE = (function (EDITION) {
  'use strict';

  const CHAQUE = 3 * 60e3, OCCUPE = 5e3, PLUS_TARD = 30 * 60e3, AU_RETOUR = 20e3; // en ms : entre deux regards, tant qu'il se bat, apres « Plus tard », et le moins entre deux regards en revenant sur l'onglet
  const FICHIER = 'version.json', SUR_PLACE = 'js/edition.js';
  /** La version que porte cette page. null hors ligne. */
  const mienne = (doc) => { const m = doc.querySelector('meta[name="version-du-jeu"]'); return m ? m.content : null; };
  /** L'edition de cette page quand elle est ouverte depuis le PC, sinon null. */
  const surPlace = (ou) => (ou && ou.protocol === 'file:' ? EDITION.version : null);
  /** Son jour et son heure, a montrer : « 29/12 à 15h30 ». */
  const dire = () => { const m = /^\d{4}-(\d\d)-(\d\d) (\d\d):(\d\d)$/.exec(EDITION.version); return m ? `${m[2]}/${m[1]} à ${m[3]}h${m[4]}` : ''; };
  /** Vrai si le site en est a une autre version. Une reponse illisible ne dit rien. */
  const depassee = (ici, recue) => Boolean(ici && recue && typeof recue.version === 'string' && recue.version && recue.version !== ici);
  async function demander() { try { const r = await fetch(`${FICHIER}?x=${Date.now()}`, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } } // pas de reseau : on regardera plus tard

  /** Relit l'edition sur le disque : le navigateur refuse fetch entre deux fichiers, mais pas un script de plus. Il redonne EDITION, on lit la neuve. */
  const relire = () => new Promise((fini) => { const s = document.createElement('script'), rendre = (v) => { s.remove(); fini(v); }; s.src = `${SUR_PLACE}?x=${Date.now()}`; s.onload = () => rendre({ version: window.EDITION.version }); s.onerror = () => rendre(null); document.head.append(s); });

  /**
   * Surveille le site, ou le dossier du jeu, tant que la page est ouverte, et montre le bandeau une fois.
   * @param {{ el: Function, dans: () => HTMLElement, occupe: () => boolean, chercher?: () => Promise<object | null>, recharger?: () => void }} o occupe : il se bat ou regarde une scene, on attend.
   */
  function veiller({ el, dans, occupe, chercher = mienne(document) ? demander : relire, recharger = () => location.reload() }) {
    const ici = mienne(document) || surPlace(location); if (!ici) return false; let bandeau = null, calme = 0, dernier = Date.now(), minuteur = 0;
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

  return { mienne, surPlace, dire, depassee, veiller };
})(typeof EDITION !== 'undefined' ? EDITION : require('./edition.js'));
if (typeof module !== 'undefined') module.exports = NOUVEAUTE;
