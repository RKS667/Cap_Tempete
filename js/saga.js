// La grande histoire : l'ordre de ses iles, et ce qui arrive a une partie commencee avant elle. Fonctions pures, sans rien lire du jeu.
// p.saga : le nombre d'etapes de l'histoire que cette partie connait (voir ETAPES) ; 'neuve' ou 'suite' juste apres y etre entree, le temps de le dire. p.passe : les iles prises avant qu'elles ne deviennent celles du manga ; elles comptent toujours dans le renom.
var SAGA = (function () {
  'use strict';

  /** Les lieux d'East Blue, dans l'ordre du manga. « baratie » est une ile neuve ; les cinq autres ont pris la place d'une ancienne. */
  const EAST_BLUE = ['ancres', 'tonneaux', 'carillon', 'baratie', 'semaphore', 'lanterne'], NEUVES = ['baratie'], REFAITES = EAST_BLUE.filter((id) => !NEUVES.includes(id));
  /** Les arcs venus ensuite, un par livraison. avant : l'ile qui y mene. sac : ce que l'ancienne histoire de l'ile laissait. partage : ce qu'une autre ile donne aussi, garde si elle l'a donne. Un arc de plus : une ligne ici. */
  const SUITES = [{ iles: ['cratere'], avant: 'lanterne', sac: ['borne'] }, { iles: ['salines'], avant: 'cratere', sac: ['barometre', 'bloc_rose', 'couronne'] }, { iles: ['sablier'], avant: 'salines', sac: ['montre', 'graine', 'lettre'], partage: { dent: ['forge', 'dent_forgee'] } }, { iles: ['coques'], avant: 'sablier', sac: ['bail', 'bulletins', 'cale', 'coin', 'couvercle', 'cric'] }, { iles: ['voliere'], avant: 'coques', sac: ['bonnet', 'courrier', 'message', 'oeuf'] }, { iles: ['serre', 'citadelle'], avant: 'voliere', sac: ['geranium', 'rameau'] }, { iles: ['brumes', 'ambrelune'], avant: 'citadelle', sac: ['clavette', 'bouilloire', 'parapluie', 'cerf_volant'] }, { iles: ['treille', 'gueule', 'bastion'], avant: 'ambrelune', sac: [] }, { iles: ['miroirs', 'golfe'], avant: 'bastion', sac: [] }, { iles: ['marche'], avant: 'golfe', sac: ['bouton_dore', 'poisson_frais', 'vieille_botte', 'sirop', 'huile_coude', 'ressort'] }, { iles: ['plateau'], avant: 'marche', sac: [] }, { iles: ['fonderie'], avant: 'plateau', sac: [] }, { iles: ['quilles'], avant: 'fonderie', sac: [] }, { iles: ['forge'], avant: 'quilles', sac: ['cire', 'empreinte', 'fer_muet', 'dent_molle', 'dent', 'bobine', 'cuillere'] }, { iles: ['balise'], avant: 'forge', sac: [] }, { iles: ['col'], avant: 'balise', sac: [] }], ETAPES = 1 + SUITES.length;
  /** Toutes les iles de la grande histoire, dans l'ordre. */
  const ILES = [...EAST_BLUE, ...SUITES.flatMap((s) => s.iles)];
  /** Ce que les anciennes histoires de ces iles laissaient dans le sac, sauf ce qui sert aussi ailleurs. */
  const SAC_PERDU = ['pierre', 'ancre', 'plume', 'fut_double', 'battant_fer', 'miel', 'biscuit', 'cle_47', 'carnet', 'mouton', 'volet'];
  const ANCIEN = 'a:', MARQUE = 'n:';
  /** L'ordre des iles d'avant la grande histoire : une partie qui les a prises garde la suite qu'elles ouvraient. */
  const SUITES_AVANT = { ancres: ['carillon', 'tonneaux'], carillon: ['lanterne', 'salines'], lanterne: ['ambrelune', 'semaphore'], salines: ['ambrelune'] };

  const sans = (table, refaite) => table && Object.fromEntries(Object.entries(table).filter(([id]) => !refaite(id)));
  /** Les coffres deja ouverts comptent toujours, mais l'ile en cache de nouveaux. */
  const vider = (refaite, lieux = {}) => Object.fromEntries(Object.entries(lieux).map(([id, l]) => [id, refaite(id) ? l.map((cle) => (cle.startsWith(MARQUE) ? ANCIEN + cle.slice(MARQUE.length) : cle)) : l]));

  /** Oublie ce qu'une partie avait vecu sur des iles refaites depuis : elles sont a revivre. L'equipage, l'or, le navire et les autres iles restent. */
  function revivre(p, iles, perdu, ouvertes) {
    const refaite = (id) => iles.includes(id), passe = [...new Set([...(p.passe || []), ...p.gagnees.filter(refaite)])], ailleurs = p.escale && refaite(p.escale.ile);
    return {
      ...p, ...(passe.length ? { passe } : {}), gagnees: p.gagnees.filter((id) => !refaite(id)), ouvertes, lieux: vider(refaite, p.lieux),
      ...(p.recits ? { recits: sans(p.recits, refaite) } : {}), ...(p.quetes ? { quetes: p.quetes.map((q) => (refaite(q.split(':')[0]) ? ANCIEN + q : q)) } : {}), ...(p.sac ? { sac: p.sac.filter((x) => !perdu.includes(x)) } : {}), ...(ailleurs ? { escale: null } : {}),
    };
  }
  /** East Blue : la mer rouvre a Shells Town ; les cinq iles refaites se revivent l'une apres l'autre, chacune suppose la precedente. */
  function entrer(p) {
    const deja = [...p.ouvertes, ...(p.fil ? [] : p.gagnees.flatMap((id) => SUITES_AVANT[id] || []))].filter((id) => !REFAITES.includes(id));
    return { ...revivre(p, REFAITES, SAC_PERDU, [...new Set([EAST_BLUE[0], ...deja])]), saga: p.gagnees.length || (p.quetes || []).length ? 'neuve' : 1 };
  }
  /** Un arc de plus : son ile s'ouvre aussitot si celle qui y mene est finie. Finie se lit a ce qu'elle a ouvert, sinon l'ile s'ouvrira le moment venu. */
  function poursuivre(p, { iles, avant, sac, partage = {} }) {
    const fini = p.gagnees.includes(avant) && (p.quetes || []).includes(`${avant}:histoire`);
    const donne = ([ile, fait]) => ((p.recits || {})[ile] || []).includes(fait), perdu = [...sac, ...Object.keys(partage).filter((objet) => !donne(partage[objet]))];
    return revivre(p, iles, perdu, [...p.ouvertes.filter((id) => !iles.includes(id)), ...(fini ? [iles[0]] : [])]);
  }
  /**
   * Met une partie a la page de l'histoire, etape par etape.
   * @returns la partie, avec saga: 'neuve' si elle vient d'entrer dans l'histoire, 'suite' si un arc vient de s'ouvrir pour elle : l'ecran le dit une fois, puis met ETAPES.
   */
  function rejoindre(p) {
    if (p.saga === ETAPES || (['neuve', 'suite'].includes(p.saga) && p.etape === ETAPES)) return p;
    const depuis = p.saga === undefined ? 0 : p.saga === 'neuve' ? p.etape || 1 : p.saga === 'suite' ? p.etape || 2 : p.saga, q = depuis ? p : entrer(p), suites = SUITES.slice(Math.max(0, depuis - 1)), r = suites.reduce(poursuivre, q), ouverte = p.saga === 'suite' || suites.some(({ iles }) => r.ouvertes.includes(iles[0]));
    return q.saga === 'neuve' ? { ...r, saga: 'neuve', etape: ETAPES } : { ...r, ...(ouverte ? { saga: 'suite', etape: ETAPES } : { saga: ETAPES }) };
  }
  /** Le dernier arc ouvert pour cette partie : { ile, apres }, ou rien. */
  const nouvelle = (p) => { const s = SUITES.filter(({ iles }) => p.ouvertes.includes(iles[0])).pop(); return s ? { ile: s.iles[0], apres: s.avant } : null; };
  /** L'annonce est faite. */
  const annoncee = ({ etape, ...p }) => ({ ...p, saga: ETAPES });
  /** Toutes les iles prises, celles d'avant comprises : pour ce qui recompense le chemin parcouru. */
  const prises = (p) => [...new Set([...p.gagnees, ...(p.passe || [])])];
  const valide = (p) => (p.saga === undefined || p.saga === 'neuve' || p.saga === 'suite' || (Number.isInteger(p.saga) && p.saga >= 1 && p.saga <= ETAPES)) && (p.passe === undefined || (Array.isArray(p.passe) && p.passe.every((id) => typeof id === 'string')));

  return { EAST_BLUE, REFAITES, ILES, ETAPES, rejoindre, nouvelle, annoncee, prises, valide };
})();
if (typeof module !== 'undefined') module.exports = SAGA;
