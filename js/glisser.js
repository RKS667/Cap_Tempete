// Prendre quelqu'un a la souris et le poser ailleurs : l'ecran Equipage s'en sert pour changer qui se bat, et la fenetre de formation pour choisir ou.
var GLISSER = (function () {
  'use strict';

  const PRISE = '.postes [data-membre], .reserve [data-membre]', SEUIL = 6, SOULEVE = 24; // en deca de SEUIL pixels, c'est encore un clic ; SOULEVE : de combien le portrait depasse sous la main

  /** Ce que designe l'endroit survole : l'id de quelqu'un, 'place' pour une place libre, 'reserve' pour la reserve, ou rien. */
  function sous(n) {
    const qui = n && n.closest('.poste, .reserve li'), face = qui && qui.querySelector('[data-membre]'); if (face) return { noeud: qui, sur: face.dataset.membre };
    if (qui) return { noeud: qui, sur: 'place' }; const reserve = n && n.closest('.couchettes'); return reserve ? { noeud: reserve, sur: 'reserve' } : null;
  }

  /**
   * Rend la page saisissable. o : { portrait(id), utile(id, sur), poser(id, sur) }. Hors de l'ecran Equipage, en plus : prise, ce qui se saisit ; lieu(noeud), ce qu'on survole ; hote, ou vit le portrait en l'air.
   * utile dit si lacher la changerait quelque chose : seuls ces endroits s'allument.
   */
  function brancher(page, { portrait, utile, poser, prise = PRISE, lieu = sous, hote = null }) {
    let perdu = false; page.addEventListener('dragstart', (ev) => ev.preventDefault());
    page.addEventListener('click', (ev) => { if (!perdu) return; perdu = false; ev.stopPropagation(); ev.preventDefault(); }, { capture: true }); // le clic qui suit un glisser ne compte pas
    page.addEventListener('pointerdown', (ev) => {
      perdu = false; const face = ev.button === 0 && ev.isPrimary && ev.target.closest(prise); if (!face) return;
      const id = face.dataset.membre, x0 = ev.clientX, y0 = ev.clientY, fin = new AbortController(), { signal } = fin, cadre = hote || document.getElementById('cadre'); let main = null, cible = null;
      const viser = (c) => { const bon = c && utile(id, c.sur) ? c : null; if ((bon && bon.noeud) === (cible && cible.noeud)) return; if (cible) cible.noeud.classList.remove('vise'); cible = bon; if (cible) cible.noeud.classList.add('vise'); };
      const cesser = () => { fin.abort(); viser(null); page.classList.remove('en-main'); face.classList.remove('prise'); if (main) main.remove(); };
      const suivre = (e) => { const b = cadre.getBoundingClientRect(), k = b.width / cadre.offsetWidth || 1; main.style.transform = `translate(${(e.clientX - b.left) / k}px, ${(e.clientY - b.top) / k + SOULEVE}px) translate(-50%, -100%)`; viser(lieu(document.elementFromPoint(e.clientX, e.clientY))); };
      const saisir = () => { main = portrait(id); main.classList.add('en-l-air'); main.setAttribute('aria-hidden', 'true'); cadre.append(main); page.classList.add('en-main'); face.classList.add('prise'); };
      window.addEventListener('pointermove', (e) => { if (!e.buttons || !page.isConnected) { cesser(); return; } if (!main) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < SEUIL) return; saisir(); } suivre(e); }, { signal });
      window.addEventListener('pointerup', () => { const c = cible; perdu = Boolean(main); cesser(); if (perdu) setTimeout(() => { perdu = false; if (c) poser(id, c.sur); }, 0); }, { signal }); // on pose apres le clic perdu : la page est alors redessinee
      ['pointercancel', 'blur'].forEach((n) => window.addEventListener(n, cesser, { signal }));
      window.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !main) return; e.preventDefault(); e.stopPropagation(); perdu = true; cesser(); }, { signal, capture: true });
    });
  }

  return { brancher, sous };
})();
if (typeof module !== 'undefined') module.exports = GLISSER;
