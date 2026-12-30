// Mes equipes : jusqu'a trois equipes gardees, avec leur ordre et leurs places, a reprendre d'un clic depuis l'ecran d'equipage. Les regles d'une equipe restent dans partie.js.
// p.equipes : [{ ids, places, duos } ou null, ...]. places : la formation, si le joueur en avait choisi une. duos : ceux qui se battaient a deux dans une seule forme, voir EVOLUTIONS.compagnon.
var MES_EQUIPES = (function (D, P, EVOLUTIONS) {
  'use strict';

  const TOTAL = 3;
  const nomDe = (id) => D.PERSOS[id].nom, enListe = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0] || '');

  // --- regles --------------------------------------------------------------------------------------
  /** Ce qui est garde a cette place, ou null. Une sauvegarde abimee ne donne qu'une place vide. */
  function relire(p, x) {
    const ids = x && Array.isArray(x.ids) ? [...new Set(x.ids)].filter((id) => typeof id === 'string' && P.possede(p, id)).slice(0, P.TAILLE_EQUIPE) : []; if (!ids.length) return null;
    const places = x.places && typeof x.places === 'object' ? Object.fromEntries(ids.filter((id) => P.placeValide(x.places[id])).map((id) => [id, x.places[id]])) : null;
    return { ids, places: places && Object.keys(places).length ? places : null, duos: Array.isArray(x.duos) ? ids.filter((id) => x.duos.includes(id)) : [] };
  }
  /** Les trois places. */
  const lire = (p) => { const l = Array.isArray(p.equipes) ? p.equipes : []; return Array.from({ length: TOTAL }, (_, k) => relire(p, l[k])); };
  const compte = (p) => lire(p).filter(Boolean).length;
  const poser = (p, k, x) => (Number.isInteger(k) && k >= 0 && k < TOTAL ? { ...p, equipes: lire(p).map((y, i) => (i === k ? x : y)) } : p);
  const aDeux = (p, id) => { const m = P.membre(p, id); return EVOLUTIONS.compagnon(id, m && m.forme); };
  /** Garde l'equipe du moment a cette place, a la place de celle qui y etait. */
  const garder = (p, k) => poser(p, k, { ids: [...p.equipe], places: p.formation ? P.placesDe(p) : null, duos: p.equipe.filter((id) => aDeux(p, id)) });
  const oublier = (p, k) => poser(p, k, null);

  /** Rend a chacun la forme qu'il lui faut ici : a deux si l'equipe a ete gardee comme ca, seul si son compagnon est aussi de l'equipe. */
  function accorder(p, { ids, duos }) {
    return ids.reduce((q, id) => {
      const m = P.membre(q, id), seul = EVOLUTIONS.sansDouble(m, ids); if (seul !== m) return P.montrerForme(q, id, seul.forme);
      const duo = duos.includes(id) && EVOLUTIONS.de(id).find((f) => { const autre = EVOLUTIONS.compagnon(id, f.cle); return autre && !ids.includes(autre); }); return duo ? P.montrerForme(q, id, duo.cle) : q;
    }, p);
  }
  /** Reprend cette equipe : { p, absents }. absents : ceux que les regles d'aujourd'hui laissent en reserve, un Souverain de trop par exemple. La meme partie si la place est vide. */
  function reprendre(p, k) {
    const x = lire(p)[k]; if (!x) return { p, absents: [] };
    const q = accorder(p, x), equipe = x.ids.reduce((l, id) => (P.permise(q, [...l, id]) ? [...l, id] : l), []), { formation, ...reste } = q;
    return { p: { ...reste, equipe, ...(x.places ? { formation: Object.fromEntries(Object.entries(x.places).filter(([id]) => equipe.includes(id))) } : {}) }, absents: x.ids.filter((id) => !equipe.includes(id)) };
  }
  /** Cette place garde-t-elle exactement l'equipe du moment ? */
  function enPlace(p, k) {
    const x = lire(p)[k]; if (!x || x.ids.join() !== p.equipe.join() || x.ids.some((id) => x.duos.includes(id) !== Boolean(aDeux(p, id)))) return false;
    const places = P.placesDe(p), voulues = P.placesDe({ ...p, formation: x.places || undefined }); return x.ids.every((id) => String(places[id]) === String(voulues[id]));
  }

  // --- la fenetre -----------------------------------------------------------------------------------
  /** @param {{ el: Function, vignette: Function, lire: () => object, changer: (p: object, son: string) => void, fermer: (absents: string[]) => void }} outils */
  function ouvrir({ el, vignette, lire: partie, changer, fermer }) {
    const d = el('dialog', { classe: 'mes-equipes', 'aria-label': 'Mes équipes' }), dire = el('p', { classe: 'hors-champ', role: 'status' }); let sur = null, absents = []; // sur : la place qu'on s'apprete a ecraser
    document.getElementById('cadre').append(d); d.addEventListener('close', () => { d.remove(); fermer(absents); });
    function ecrire(k) { changer(garder(partie(), k), 'recrue'); sur = null; dire.textContent = `Équipe ${k + 1} enregistrée.`; remplir(k); }
    function prendre(k) { const r = reprendre(partie(), k); absents = r.absents; changer(r.p, 'recrue'); d.close(); }
    const visage = (q, id) => el('span', { classe: 'mes-visage', title: nomDe(id) }, vignette(P.imageDe(q, id), 96, 92), el('b', {}, nomDe(id)));

    function rang(p, x, k) {
      const la = enPlace(p, k), titre = el('h3', {}, `Équipe ${k + 1}`);
      if (!x) return el('li', { classe: 'vide' }, titre, el('p', {}, 'Place libre'), el('div', { classe: 'mes-gestes' }, el('button', { classe: 'dore', 'data-garder': k, clic: () => ecrire(k) }, 'Enregistrer mon équipe')));
      const gestes = sur === k ? [el('button', { classe: 'principal', 'data-garder': k, clic: () => ecrire(k) }, 'Oui, remplacer'), el('button', { 'data-non': k, clic: () => { sur = null; remplir(k); } }, 'Non')]
        : [el('button', { classe: la ? '' : 'principal', 'data-prendre': k, disabled: la, clic: () => prendre(k) }, la ? 'Au combat' : 'Prendre'), la ? null : el('button', { 'data-ecraser': k, title: 'Mettre ton équipe du moment à cette place', clic: () => { sur = k; remplir(k); } }, 'Remplacer')];
      return el('li', { classe: la ? 'la' : '' }, titre, el('div', { classe: 'mes-gens' }, ...x.ids.map((id) => visage(accorder(p, x), id))), el('div', { classe: 'mes-gestes' }, ...gestes));
    }
    function remplir(garde) {
      const p = partie(); d.replaceChildren(el('header', {}, el('div', {}, el('h2', {}, 'Mes équipes'), el('p', {}, `Au combat : ${enListe(p.equipe.map(nomDe))}.`)), el('button', { clic: () => d.close() }, 'Fermer')), el('ol', {}, ...lire(p).map((x, k) => rang(p, x, k))), dire);
      const b = garde !== undefined && d.querySelector(`li:nth-child(${garde + 1}) button:not(:disabled)`); if (b) b.focus({ preventScroll: true });
    }
    remplir(); d.showModal(); return d;
  }

  return { TOTAL, lire, compte, garder, oublier, reprendre, enPlace, enListe, ouvrir };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = MES_EQUIPES;
