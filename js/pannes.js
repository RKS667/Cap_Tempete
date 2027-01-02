// Les pannes du jeu, pour que son auteur sache ce qui casse chez les autres. Charge en premier : il entend aussi les fichiers qui manquent.
// Ce qu'on garde : le message d'erreur, l'endroit dans le code, l'ecran, la version, le genre d'appareil et le jour. Ni nom, ni partie, ni adresse. Rien ne part d'ici : releve.js les joint a son pli chiffre, sur le vrai site et si le joueur le veut bien.
var PANNES = (function () {
  'use strict';

  const CLE = 'localgameop.pannes.v1', VIE = 'localgameop.vie', GARDEES = 12, MOT = 180, PILE = 3, FOIS = 9999, REPOS = 3000, POULS = 10000; // en ms. REPOS : entre deux ecritures, si la meme panne revient a chaque image ; POULS : pour retenir l'ecran ou l'on est
  const BRUIT = /^Script error\.?$|ResizeObserver|extension:\/\/|The play\(\) request|AbortError/i; // ce qui ne vient pas du jeu, ou ne gene personne
  const vide = () => ({ l: [], neuf: false, parti: false });
  /** Un texte sans adresse ni dossier : on ne garde que le nom des fichiers. */
  const nettoyer = (t, max = MOT) => String(t ?? '').replace(/(?:https?|file|blob):\/\/[^\s)'"]*\/([^\s)'"/]*)/g, '$1').replace(/\?[\w=.-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  const ligneValide = (x) => Boolean(x) && typeof x === 'object' && typeof x.quoi === 'string' && x.quoi.length > 0 && ['quoi', 'ou', 'ecran', 'version', 'sur'].every((k) => typeof x[k] === 'string' && x[k].length <= MOT) && Number.isInteger(x.jour) && Number.isInteger(x.fois) && x.fois > 0 && x.fois <= FOIS;

  function lire(depot = localStorage) { try { const m = JSON.parse(depot.getItem(CLE)); return m && Array.isArray(m.l) ? { l: m.l.filter(ligneValide).slice(-GARDEES), neuf: m.neuf === true, parti: m.parti === true } : vide(); } catch { return vide(); } }
  function ranger(depot, m) { try { depot.setItem(CLE, JSON.stringify(m)); return true; } catch { return false; } } // rien dans la console : une panne qui en raconte une autre tournerait en rond
  /** La liste avec cette panne en plus. La meme au meme endroit ne prend qu'une place, et compte ses fois. */
  function ajouter(l, x) { const meme = (y) => y.quoi === x.quoi && y.ou === x.ou && y.version === x.version, avant = l.find(meme); return [...l.filter((y) => !meme(y)), { ...x, fois: Math.min(FOIS, x.fois + (avant ? avant.fois : 0)) }].slice(-GARDEES); }

  /** Le genre d'appareil : « iPhone, Safari ». Jamais son modele ni sa version. */
  function appareil(nav = navigator) {
    const u = nav.userAgent || '', quoi = /iPhone|iPod/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Macintosh/.test(u) && nav.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux|CrOS/.test(u) ? 'Linux' : 'autre';
    return `${quoi}, ${/Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'autre'}`;
  }
  /** L'ecran ou l'on est, par le nom de sa mise en page : « page duel vue ». */
  function ecranDe(doc = document) { const s = doc.getElementById('scene'), n = s && s.lastElementChild, d = doc.querySelector('dialog[open]'); return nettoyer([n && n.getAttribute('class'), d && d.getAttribute('class')].filter(Boolean).join(' > '), 60) || 'chargement'; }
  /** Les premiers appels de la pile, sans les dossiers. */
  const pileDe = (err) => nettoyer(String((err && err.stack) || '').split('\n').filter((t) => /:\d+:\d+/.test(t)).slice(0, PILE).map((t) => t.replace(/^\s*at\s+/, '').trim()).join(' < '));

  let attente = 0, enPoche = [];
  function vider(depot) { attente = 0; const m = lire(depot), l = enPoche.reduce(ajouter, m.l); enPoche = []; ranger(depot, { ...m, l, neuf: true }); }
  /** Note une panne. quoi : le message ; ou : l'endroit. Rend faux si ce n'est que du bruit. */
  function noter({ quoi, ou = '', ecran }, { depot = localStorage, repos = REPOS } = {}) {
    try {
      const mot = nettoyer(quoi), la = nettoyer(ou); if (!mot || BRUIT.test(String(quoi)) || BRUIT.test(String(ou))) return false;
      enPoche = ajouter(enPoche, { quoi: mot, ou: la, ecran: ecran || ecranDe(), version: (typeof NOUVEAUTE !== 'undefined' && NOUVEAUTE.mienne(document)) || 'locale', sur: appareil(), jour: Math.floor(Date.now() / 864e5), fois: 1 });
      if (!repos) vider(depot); else if (!attente) attente = setTimeout(() => vider(depot), repos); return true;
    } catch { return false; }
  }
  /** Retient qu'elles sont parties. Elles restent dans la liste : le pli suivant remplace celui-ci chez les relais. */
  const envoyees = (depot = localStorage) => ranger(depot, { ...lire(depot), neuf: false, parti: true });
  const retirees = (depot = localStorage) => ranger(depot, { ...lire(depot), neuf: lire(depot).l.length > 0, parti: false });

  /** Un telephone qui manque de memoire ferme la page sans rien dire. On le sait au retour : l'onglet etait ouvert, devant les yeux, et personne ne l'a quitte. */
  function surveillerVie(fen) {
    const { document: doc, sessionStorage: poche } = fen, battre = () => { if (!doc.hidden) poche.setItem(VIE, ecranDe(doc)); }, partir = () => poche.removeItem(VIE), avant = poche.getItem(VIE);
    if (avant) noter({ quoi: 'La page s\'est fermée toute seule', ou: 'mémoire ou plantage du navigateur', ecran: avant });
    partir(); fen.addEventListener('load', battre); fen.addEventListener('pagehide', partir); fen.addEventListener('pageshow', battre); doc.addEventListener('visibilitychange', () => (doc.hidden ? partir() : battre())); fen.setInterval(battre, POULS);
  }
  /** Ecoute la page, une fois pour toutes. */
  function veiller(fen) {
    fen.addEventListener('error', (e) => {
      const n = e.target; if (n && n !== fen && (n.src || n.href)) { if (/^(SCRIPT|LINK|IMG)$/.test(n.tagName)) noter({ quoi: `Fichier introuvable : ${nettoyer(n.src || n.href)}`, ou: n.tagName.toLowerCase() }); return; }
      if (e.message || e.error) noter({ quoi: e.message || e.error, ou: pileDe(e.error) || `${nettoyer(e.filename)}:${e.lineno}:${e.colno}` });
    }, true);
    fen.addEventListener('unhandledrejection', (e) => noter({ quoi: (e.reason && e.reason.message) || e.reason || 'Promesse rompue', ou: pileDe(e.reason) }));
    fen.document.addEventListener('webglcontextlost', () => noter({ quoi: 'La carte graphique a lâché le décor HD' }), true);
    try { surveillerVie(fen); } catch { /* navigation privee : pas de memoire d'onglet */ }
  }

  return { CLE, VIE, GARDEES, nettoyer, ligneValide, lire, ajouter, appareil, ecranDe, pileDe, noter, envoyees, retirees, veiller };
})();
if (typeof window !== 'undefined' && typeof document !== 'undefined') PANNES.veiller(window);
if (typeof module !== 'undefined') module.exports = PANNES;
