// Les maisons ou l'on entre, dans les neuf grandes villes : quatre par ville (js/iles/foyers_villes.js). Deux ont une enigme, deux quelqu'un a ecouter et un choix a faire.
// Tout est facultatif, comme le reste de la ville (js/iles/virees.js) : l'histoire n'y passe jamais, et rien ne compte dans « ile complete ».
// CADASTRE.unir ouvre leurs portes et ajoute leurs pieces. Fonctions pures. Globale FOYERS.
var FOYERS = (function (PLUME, VILLES) {
  'use strict';

  const LARGE = 15, RANGS = 7, NU = '.'.repeat(LARGE), PAIE = { jeu: 2, scene: 1 }; // une piece de quinze cases sur neuf ; ce que l'on y gagne, en parts de salaire (RECIT.salaire)
  const FONDS = ['E..W..F..W..E..', 'q..W..e..W..a..', 'E..W..E..W..E..', 'p..W..W..W....p']; // ce qui est contre le mur : un salon, un atelier, une etude, une salle vide
  const TAPIS = { x: 6, y: 7, l: 3, p: 2 }, ABRI = [7, 7]; // le tapis de l'entree, et la case ou l'on se tient en arrivant
  const fait = (cle, quoi) => `foyer_${cle}_${quoi}`, hoteDe = (cle) => 'foyer_' + cle, pieceDe = (cle) => 'chez_' + cle;
  const lire = (id) => VILLES[id] || {};
  /** « modele x y l p teinte », separes par des barres. */
  const meubler = (texte) => texte.split('|').filter(Boolean).map((t) => { const [meuble, x, y, l = 1, p = 1, teinte = 0] = t.trim().split(/\s+/); return { meuble, x: Number(x), y: Number(y), l: Number(l), p: Number(p), teinte: Number(teinte) }; });
  const raconter = (l) => l.map((recit) => ({ recit }));

  /** L'enigme d'une maison : ses objets, ce que dit l'hote avant, pendant et apres, et la quete du journal. */
  function jouer(cle, { nom, d, choses, dit, rappel, merci, apres, faire, retour, bilan }) {
    const [vu, trouve, paye] = ['vu', 'trouve', 'paye'].map((q) => fait(cle, q)), hote = hoteDe(cle), objets = choses.map(([c, modele, x, y, invite, plus]) => PLUME.chose(c, modele, x, y, invite, { jeu: true, ...plus }));
    return {
      choses: objets, epreuve: { enigme: true, fait: trouve, si: [vu], puis: [], nom, abri: ABRI, ...d },
      scene: [{ si: [trouve, '!' + paye], signe: '!', dit: merci, puis: [{ fait: paye }, { paie: PAIE.jeu }] }, { si: [paye], dit: [apres] }, { si: ['!' + vu], signe: '!', dit, puis: [{ fait: vu }] }, { dit: [rappel] }],
      quete: { cle: hote, nom, ville: true, si: [vu], etapes: [{ fin: [trouve], texte: faire, ou: (objets.find((o) => o.cle === d.but) || objets[0] || { cle: hote }).cle }, { fin: [paye], texte: retour, ou: hote }], bilan },
    };
  }
  /** Quelqu'un, une question, et ce que la reponse change. Une fois. */
  function parler(cle, { dit, choix, apres }) {
    const vu = fait(cle, 'vu'), puis = [{ fait: vu }, { paie: PAIE.scene }];
    return { choses: [], scene: [{ si: ['!' + vu], signe: '!', dit, choix: choix.map(([nom, suite]) => PLUME.oui(nom, { dit: raconter(suite), puis })) }, { dit: [apres] }] };
  }
  /** Ceux qui sont la aussi : [cle, nom, image, x, y, ce qu'il dit avant, ce qu'il dit apres l'enigme]. */
  const presents = (cle, autres = []) => ({ gens: Object.fromEntries(autres.map(([c, nom, id, x, y]) => [c, { nom, id, zone: pieceDe(cle), ou: [x, y], sens: -1 }])), scenes: Object.fromEntries(autres.map(([c, , , , , avant, apres]) => [c, [{ si: [fait(cle, 'trouve')], dit: [apres] }, { dit: [avant] }]])) });

  function monter(cle, m, { biome, tons }, rang) {
    const [nom, id, x, y] = m.hote, r = m.jeu ? jouer(cle, m.jeu) : parler(cle, m.scene), autour = presents(cle, m.autres);
    return {
      lieu: { nom: m.nom, sous: m.sous, biome, tons, interieur: 'maison', tapis: [{ ...TAPIS, teinte: rang % 3 }], plan: [FONDS[m.fond], ...Array(RANGS).fill(NU), NU], choses: r.choses, meubles: meubler(m.meubles), ...(r.epreuve ? { epreuve: r.epreuve } : {}) },
      gens: { [hoteDe(cle)]: { nom, id, zone: pieceDe(cle), ou: [x, y], sens: 1 }, ...autour.gens }, scenes: { [hoteDe(cle)]: r.scene, ...autour.scenes }, quetes: r.quete ? [r.quete] : [],
    };
  }
  /** Tout ce que les maisons ouvertes ajoutent a l'ile : { lieux, gens, scenes, quetes }. couleurs : [{ biome, tons }], celles des boutiques de la ville, a tour de role. */
  function ajouter(id, couleurs) {
    const l = Object.entries(lire(id)).map(([cle, m], i) => [cle, monter(cle, m, couleurs[i % couleurs.length], i)]), tous = (quoi) => Object.assign({}, ...l.map(([, x]) => x[quoi]));
    return { lieux: Object.fromEntries(l.map(([cle, x]) => [pieceDe(cle), x.lieu])), gens: tous('gens'), scenes: tous('scenes'), quetes: l.flatMap(([, x]) => x.quetes) };
  }
  /** Les faits qui disent que l'on est passe dans chacune des maisons. */
  const fin = (id) => Object.entries(lire(id)).map(([cle, m]) => fait(cle, m.jeu ? 'paye' : 'vu'));
  /** Les maisons de la ville, portes ouvertes : une enseigne au mur, et l'on entre. */
  function ouvrir(id, batiments) {
    const maisons = lire(id), absentes = Object.keys(maisons).filter((cle) => !batiments.some((b) => b.cle === cle)); if (absentes.length) throw new Error(`Maisons absentes de ${id} : ${absentes}`);
    return batiments.map((b) => { const m = maisons[b.cle]; if (!m) return b; const { ferme, muette, ...reste } = b; return { ...reste, type: b.type || m.enseigne, dans: pieceDe(b.cle) }; });
  }

  return { VILLES, FONDS, lire, ajouter, fin, ouvrir, hoteDe, pieceDe, fait };
})(typeof PLUME !== 'undefined' ? PLUME : require('./plume.js'), typeof FOYERS_VILLES !== 'undefined' ? FOYERS_VILLES : require('./foyers_villes.js'));
if (typeof module !== 'undefined') module.exports = FOYERS;
