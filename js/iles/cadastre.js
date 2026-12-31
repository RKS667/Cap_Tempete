// Les grandes villes : neuf iles ont un quartier de plus, ecrit dans js/iles/cites/, avec ses rues, ses maisons et ses boutiques. Ici, de quoi tracer une rue d'une ligne, et joindre le quartier au bourg de l'ile. Fonctions pures. Globale CADASTRE.
// cite : comme un bourg (js/iles/ilot.js) : { lieux, chemins, gens, scenes, objets }.
var CADASTRE = (function () {
  'use strict';

  const VILLES = ['lanterne', 'sablier', 'serre', 'ambrelune', 'marche', 'miroirs', 'fonderie', 'quilles', 'col']; // les iles qui ont leur grande ville ; chacune a son fichier, et sa balise dans la page
  const TEINTES = 3, PROFONDE = 2;

  /**
   * Une rangee de maisons, de gauche a droite. texte : « 4.2 3 _2 5.3:etoile 4@armes » : une maison de 4 cases a deux etages, une de 3, deux cases de vide, une de 5 a trois etages avec une enseigne, puis celle que decrit portes.armes.
   * @param {string} cle debut de la cle de chaque maison
   * Une etoile apres les etages, « 4.2* » : la maison prend l'autre style de la rue. « 5.2>digue » : pas une maison, mais un porche, par ou part le chemin de la digue (js/hd/porches3d.js).
   * @param {{ sorte: string, autre?: string, x: number, y: number, p?: number, decale?: number, tons?: number, loin?: boolean, portes?: object }} o loin : un fond de ville, ou personne ne va ; tons : combien de couleurs se suivent
   */
  function rangee(cle, texte, { sorte, autre = sorte, x, y, p = PROFONDE, decale = 0, tons = TEINTES, loin = false, portes = {} }) {
    let ici = x, n = 0; const l = [];
    texte.trim().split(/\s+/).forEach((mot) => {
      if (mot[0] === '_') { ici += Number(mot.slice(1)); return; }
      const [, large, etages, change, enseigne, nom, passage] = /^(\d+)(?:\.(\d))?(\*)?(?::([a-z]+))?(?:@([a-z_]+))?(?:>([a-z_0-9]+))?$/.exec(mot) || [], L = Number(large); if (!L) throw new Error('Maison illisible : ' + mot);
      const plus = nom ? portes[nom] : {}; if (!plus) throw new Error('Porte inconnue : ' + nom);
      l.push({ cle: nom || (passage ? 'porche_' + passage : `${cle}${n}`), modele: passage ? 'porche' : 'logis', sorte: change ? autre : sorte, teinte: (n + decale) % tons, x: ici, y, l: L, p, porte: Math.floor(L / 2), taille: Number(etages || 1), ...(enseigne ? { type: enseigne } : {}), ...(loin ? { loin: true } : {}), ...(passage ? { passage } : loin || !(plus.dans || plus.ferme) ? { muette: true } : {}), ...plus });
      ici += L; n += 1;
    });
    return l;
  }

  /** Le mobilier d'une rue. textes : « modele x y l p teinte style » ; sorte : la parure de la ville (js/hd/rues3d.js). Ce qui enjambe le passage est creux. */
  const ENJAMBE = ['guirlande', 'velum', 'parapets'];
  const garnir = (sorte, ...textes) => textes.join('|').split('|').map((t) => { const [meuble, x, y, l = 1, p = 1, teinte = 0, style] = t.trim().split(/\s+/); return { meuble, x: Number(x), y: Number(y), l: Number(l), p: Number(p), teinte: Number(teinte), sorte: style || sorte, ...(style ? { style } : {}), ...(ENJAMBE.includes(meuble) ? { creux: true } : {}) }; });

  /** Le sol pave d'une mosaique (js/tenues.js, PLACES) : a tracer apres les rues, qui la couperaient. */
  const rosace = (x, y, r) => ['forme', '_', ...Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * Math.PI / 8) * (r + 0.7), y + Math.sin(i * Math.PI / 8) * (r + 0.7)]).flat()];

  // --- les boutiques --------------------------------------------------------------------------------------------------
  // Trois par ville : table, atelier, parure (js/boutiques.js). Une piece par genre, meublee pareil partout ; ses couleurs, son decor et ses meubles `plus` viennent de la ville.
  const PIECES = {
    table: { plan: ['B..W..e..W..B..', '...............', '.K.............', '.........G.....', 'j..............', '..t......t....a', '.o..o...o..o..a', '............t..', 'p.o........o..c'], legende: { B: ['bouteilles', 3], K: ['comptoir', 5], j: ['jambons'], c: ['caisses'] }, garni: 4, tapis: { x: 6, y: 7, l: 4, p: 2, teinte: 1 } },
    atelier: { plan: ['R..W..E..W..R..', '...............', '.K.............', '.........G.....', 's..............', 'a.....G.....C..', '...............', 'Y..............', 'c..e........s.p'], legende: { R: ['ratelier_sabres', 3], K: ['comptoir', 5], c: ['caisses'], s: ['tonneau_sabres'], Y: ['malle'] }, garni: 3, tapis: { x: 6, y: 7, l: 4, p: 2, teinte: 0 } },
    parure: { plan: ['M..W..E..W..M..', '...............', '.K.............', '.........G.....', 'v..............', '...G......G...Y', '...............', 'Y.............v', 'p...o.....o...p'], legende: { M: ['miroir_dore'], K: ['comptoir', 5], v: ['mannequin_dress'], Y: ['malle'] }, garni: 9, tapis: { x: 6, y: 7, l: 4, p: 2, teinte: 0 } },
  };
  /** @param {{ genre: string, cle: string, nom: string, sous: string, tons: object, biome: string, sorte: string, garni?: number, marchand: { nom: string, id: string }, accueil: Array, encore: string, vend: string, choses?: Array, meubles?: Array }[]} liste vend : ce que dit le marchand devant ses articles */
  function commerces(ville, liste) {
    const lieux = {}, gens = {}, scenes = {}, echoppes = {};
    liste.forEach(({ genre, cle, nom, sous, tons, biome, sorte, garni, marchand, accueil, encore, vend, choses = [], meubles = [] }) => {
      const { plan, legende, tapis, garni: n } = PIECES[genre], adresse = `${ville}/${genre}`, qui = 'marchand_' + genre, fait = 'boutique_' + genre;
      lieux[cle] = { nom, sous, biome, interieur: 'maison', tapis: [tapis], tons, plan, legende: { ...legende, G: ['etalage', 3, 1, { teinte: garni ?? n, sorte }] }, choses, meubles };
      gens[qui] = { ...marchand, zone: cle, ou: [8, 2], sens: 1 }; echoppes[genre] = { nom, marchand, vend };
      scenes[qui] = [{ si: ['!' + fait], signe: '!', dit: accueil, puis: [{ fait }, { boutique: adresse }] }, { dit: [encore], puis: [{ boutique: adresse }] }];
    });
    return { lieux, gens, scenes, echoppes };
  }

  const lire = (id) => { if (!VILLES.includes(id)) return null; const nom = 'CITE_' + id.toUpperCase(), la = globalThis[nom]; if (la) return la; if (typeof require === 'undefined') throw new Error('Ville absente de la page : ' + id); return require(`./cites/${id}.js`); };
  /** Qui tient cette boutique : { nom, marchand, vend }. */
  function echoppe(adresse) { const [ville, genre] = adresse.split('/'), c = lire(ville); if (!c || !c.echoppes[genre]) throw new Error('Personne ne tient ' + adresse); return c.echoppes[genre]; }
  const cleDe = (chemin) => chemin.cle || chemin.a;
  const porcheDe = (batiments, cle) => { const b = batiments.find((q) => q.passage === cle); if (!b) throw new Error('Aucun porche pour ' + cle); return b; };
  /** La grande ville au centre de l'ile : la premiere carte n'a plus qu'une porte, celle de la ville, et chaque autre lieu a la sienne dans la ville.
   *  arrivee : le chemin de la premiere carte a la ville. premier : le chemin du bourg dont la ville prend la porte, avec sa serrure.
   *  portes : { chemin du bourg: { nom, vue, invite, ferme } }. Chacune est un porche, dans une rangee de maisons (rangee, « 5.2>digue »). Meme serrure et meme lieu.
   *  Un chemin qui partait de la premiere carte part desormais de la ville. Un autre garde sa porte et gagne celle-ci : en ressortant, on revient par ou l'on est entre (double, voir ESCALE.franchir). */
  function centrer(chemins, { arrivee, premier, portes = {}, lieux }) {
    const trouver = (cle) => { const x = chemins.find((q) => cleDe(q) === cle); if (!x) throw new Error('Chemin inconnu : ' + cle); return x; }, auDebut = (x) => x.de === arrivee.de && Boolean(portes[cleDe(x)]);
    const versLaVille = premier ? { ...arrivee, porte: { ...trouver(premier).porte, ...arrivee.porte } } : arrivee;
    const deLaVille = Object.entries(portes).map(([cle, { invite, ferme }]) => {
      const x = trouver(cle), b = porcheDe(lieux[arrivee.a].batiments, cle), { serrure } = x.porte;
      return { ...x, de: arrivee.a, porte: { x: b.x + b.porte, y: b.y + b.p - 1, porche: cle, invite: invite || x.porte.invite, ...(serrure ? { serrure, ferme: ferme || x.porte.ferme } : {}) }, ...(auDebut(x) ? {} : { cle: 'ville_' + cle, double: cle }) };
    });
    return [...chemins.filter((x) => !auDebut(x)), versLaVille, ...deLaVille];
  }
  /** Chaque porche recoit son nom et sa vue ; devant lui, un parvis de dalles. */
  function percer(ville, portes) {
    const batiments = ville.batiments.map((b) => (b.passage ? { ...b, ecriteau: portes[b.passage].nom, vue: portes[b.passage].vue } : b));
    return { ...ville, batiments, traits: [...ville.traits, ...batiments.filter((b) => b.passage).map((b) => { const large = b.l % 2 ? 3 : 4; return ['boite', b.x + (b.l - large) / 2, b.y + b.p, large, 1, '_']; })] };
  }
  const virees = () => { if (globalThis.VIREES) return globalThis.VIREES; if (typeof require === 'undefined') throw new Error('Promenades absentes de la page'); return require('./virees.js'); }; // ce qu'on y fait en se promenant
  /** Le bourg de l'ile, avec sa grande ville. */
  function unir(id, bourg) {
    const c = lire(id); if (!c) return bourg; const b = bourg || {}, V = virees(), v = V.lire(id), ville = percer(c.lieux[c.arrivee.a], c.portes), lieux = { ...c.lieux, [c.arrivee.a]: { ...ville, choses: [...ville.choses, ...v.choses] } };
    return { ...b, lieux: { ...b.lieux, ...lieux }, chemins: centrer(b.chemins || [], c), gens: { ...b.gens, ...c.gens, ...v.gens }, quetes: [...(b.quetes || []), ...v.quetes],
      scenes: V.devant({ ...b.scenes, ...c.scenes, ...Object.fromEntries(Object.entries(c.pancartes || {}).map(([cle, dit]) => [cle, [{ dit: [dit] }]])) }, v.scenes) };
  }

  return { VILLES, rangee, garnir, rosace, commerces, lire, echoppe, unir };
})();
if (typeof module !== 'undefined') module.exports = CADASTRE;
