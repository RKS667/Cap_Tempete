// Les grandes villes : neuf iles ont un quartier de plus, ecrit dans js/iles/cites/, avec ses rues, ses maisons et ses boutiques. Ici, de quoi tracer une rue d'une ligne, et joindre le quartier au bourg de l'ile. Fonctions pures. Globale CADASTRE.
// cite : comme un bourg (js/iles/ilot.js) : { lieux, chemins, gens, scenes, objets }.
var CADASTRE = (function () {
  'use strict';

  const VILLES = ['lanterne', 'sablier', 'serre', 'ambrelune', 'marche', 'miroirs', 'fonderie', 'quilles', 'col']; // les iles qui ont leur grande ville ; chacune a son fichier, et sa balise dans la page
  const TEINTES = 3, PROFONDE = 2;

  /**
   * Une rangee de maisons, de gauche a droite. texte : « 4.2 3 _2 5.3:etoile 4@armes » : une maison de 4 cases a deux etages, une de 3, deux cases de vide, une de 5 a trois etages avec une enseigne, puis celle que decrit portes.armes.
   * @param {string} cle debut de la cle de chaque maison
   * Une etoile apres les etages, « 4.2* » : la maison prend l'autre style de la rue.
   * @param {{ sorte: string, autre?: string, x: number, y: number, p?: number, decale?: number, tons?: number, loin?: boolean, portes?: object }} o loin : un fond de ville, ou personne ne va ; tons : combien de couleurs se suivent
   */
  function rangee(cle, texte, { sorte, autre = sorte, x, y, p = PROFONDE, decale = 0, tons = TEINTES, loin = false, portes = {} }) {
    let ici = x, n = 0; const l = [];
    texte.trim().split(/\s+/).forEach((mot) => {
      if (mot[0] === '_') { ici += Number(mot.slice(1)); return; }
      const [, large, etages, change, enseigne, nom] = /^(\d+)(?:\.(\d))?(\*)?(?::([a-z]+))?(?:@([a-z_]+))?$/.exec(mot) || [], L = Number(large); if (!L) throw new Error('Maison illisible : ' + mot);
      const plus = nom ? portes[nom] : {}; if (!plus) throw new Error('Porte inconnue : ' + nom);
      l.push({ cle: nom || `${cle}${n}`, modele: 'logis', sorte: change ? autre : sorte, teinte: (n + decale) % tons, x: ici, y, l: L, p, porte: Math.floor(L / 2), taille: Number(etages || 1), ...(enseigne ? { type: enseigne } : {}), ...(loin ? { loin: true } : {}), ...(loin || !(plus.dans || plus.ferme) ? { muette: true } : {}), ...plus });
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
  function echoppe(adresse) {
    const [ville, genre] = adresse.split('/'), c = lire(ville); if (c && genre === 'passage') { const [nom, id, vend] = vies().lire(ville).place.marche; return { nom: 'Les caisses de passage', marchand: { nom, id }, vend }; }
    if (!c || !c.echoppes[genre]) throw new Error('Personne ne tient ' + adresse); return c.echoppes[genre];
  }
  const cleDe = (chemin) => chemin.cle || chemin.a;
  // --- les sorties de la ville ----------------------------------------------------------------------------------------
  // On quitte une ville par le bord de sa carte : une rue qui s'en va, sous une porte dressee en travers ; ou par un monument, quand c'est lui le lieu. Le nom du lieu vient avec la banniere (js/banniere.js).
  const RUE = 3, LONG = 6, VUE = 8; // en cases : largeur d'une rue qui sort de la carte, longueur qu'on lui degage, et ce qu'une maison peut cacher derriere elle
  /** Une sortie lue. bord : [cote, y, niveau, { long, creuse, pont }] : le cote, la premiere rangee de la rue, la hauteur de son sol ; long : la longueur a degager ; creuse : combien de rangees du terrain d'a cote, plus haut, s'abaissent devant la rue pour ne pas la cacher ; pont : la rue passe sur l'eau, et s'arrete une case avant le bord. */
  function rueDe({ bord: [cote, y, niveau = 0, { long = LONG, creuse = 0, pont = false } = {}] }, [large]) { const ouest = cote === 'ouest', rive = pont ? 1 : 0, bout = ouest ? rive : large - 1 - rive, dedans = ouest ? 1 : -1; return { cote, y, niveau, long, creuse, bout, dedans, x: ouest ? 1 : large - 1 - long }; }
  /** La grande ville au centre de l'ile : la premiere carte n'a plus qu'une porte, celle de la ville, et chaque autre lieu a la sienne dans la ville.
   *  arrivee : le chemin de la premiere carte a la ville. premier : le chemin du bourg dont la ville prend la porte, avec sa serrure.
   *  rivage : le nom de la premiere carte, vue de la ville ; « La côte » sinon. portes : { chemin du bourg: { nom, vue, invite, ferme, bord } }, ou `porte: { x, y, modele }` au lieu de `bord` quand on passe par un monument ou une arche. Meme serrure et meme lieu que le chemin du bourg.
   *  Un lieu n'a qu'une porte : un chemin cite ici part de la ville, d'ou qu'il soit parti avant. Les autres ne bougent pas : le toit du chateau s'ouvre dans le chateau. */
  function centrer(chemins, { arrivee, premier, portes = {}, lieux }) {
    const trouver = (cle) => { const x = chemins.find((q) => cleDe(q) === cle); if (!x) throw new Error('Chemin inconnu : ' + cle); return x; };
    const versLaVille = premier ? { ...arrivee, porte: { ...trouver(premier).porte, ...arrivee.porte } } : arrivee;
    const placer = (o) => { if (!o.bord) return o.porte; const r = rueDe(o, lieux[arrivee.a].taille); return { bord: r.cote, x: r.bout, y: r.y + 1, l: RUE }; };
    const deLaVille = Object.entries(portes).map(([cle, o]) => {
      const x = trouver(cle), { serrure } = x.porte;
      return { ...x, de: arrivee.a, porte: { ...placer(o), invite: o.invite || x.porte.invite, ...(serrure ? { serrure, ferme: o.ferme || x.porte.ferme } : {}) } };
    });
    return [...chemins.filter((x) => !portes[cleDe(x)]), versLaVille, ...deLaVille];
  }
  /** Vrai tant qu'une serrure n'est pas ouverte. Une serrure est une liste « l'un d'eux » : [[a, b]]. */
  const tantQue = (serrure) => { if (serrure.length !== 1) throw new Error('Serrure a plusieurs conditions : ' + serrure); return serrure.flat().map((f) => '!' + f); };
  /** Ce qu'une rue qui sort ajoute a la ville : son sol, sa porte en travers (un pilier de chaque cote, un muret jusqu'au bord), et une barriere dessous tant que la route est fermee. */
  function ouvrirRue(ville, cle, o, sorte, porte) {
    const r = rueDe(o, ville.taille), pres = r.bout + r.dedans, coin = Math.min(r.bout, pres), haut = RUE + 1 + r.creuse, [nord, sud] = [r.y - 1, r.y + RUE], poser = (meuble, x, y, plus) => ({ meuble, sorte, x, y, l: 1, p: 1, ...plus });
    return {
      traits: [['boite', r.x, r.y, r.long, RUE, '_'], ['boite', coin, nord, 2, 1, '_'], ['boite', coin, sud, 2, 1, '_'], ['palier', r.niveau, r.x, r.y - 1, r.long, haut]],
      meubles: [poser('sortie_fond', pres, nord), poser('sortie_ville', pres, sud, { sens: r.cote, teinte: o.teinte || 0 }), poser('sortie_mur', r.bout, nord), poser('sortie_mur', r.bout, sud)],
      choses: porte.serrure ? Array.from({ length: RUE }, (_, i) => ({ cle: `barrage_${cle}${i ? i + 1 : ''}`, genre: 'chose', modele: 'barriere_ville', ...(i === RUE - 1 ? { teinte: 1 } : {}), x: pres, y: r.y + i, si: tantQue(porte.serrure), invite: 'Regarder la barrière', scene: 'barrage_' + cle })) : [],
      scenes: porte.serrure ? { ['barrage_' + cle]: [].concat(porte.ferme).map((x) => (typeof x === 'string' ? { dit: [x] } : { si: x.si, dit: [x.texte] })) } : {},
      prend: ({ x, y, l, p }) => x < r.x + r.long && x + l > r.x && y <= r.y + RUE + VUE && y + p > r.y - 1,
    };
  }
  /** La ville, ses rues ouvertes jusqu'au bord. chemins : ceux de l'ile, deja centres : ils disent ce qui est ferme. Les maisons du fond qui barraient une rue s'en vont. */
  function ouvrirRues(ville, { portes, arrivee }, chemins) {
    const sorte = (ville.batiments.find((b) => !b.loin) || {}).sorte, l = Object.entries(portes).filter(([, o]) => o.bord).map(([cle, o]) => ouvrirRue(ville, cle, o, sorte, chemins.find((c) => c.de === arrivee.a && cleDe(c) === cle).porte));
    return { scenes: Object.assign({}, ...l.map((r) => r.scenes)), ville: { ...ville, traits: [...ville.traits, ...l.flatMap((r) => r.traits)], batiments: ville.batiments.filter((b) => !b.loin || !l.some((r) => r.prend(b))), meubles: [...ville.meubles, ...l.flatMap((r) => r.meubles)], choses: [...ville.choses, ...l.flatMap((r) => r.choses)] } };
  }
  const foyers = () => { if (globalThis.FOYERS) return globalThis.FOYERS; if (typeof require === 'undefined') throw new Error('Maisons absentes de la page'); return require('./foyers.js'); }; // celles ou l'on entre
  const vies = () => { if (globalThis.VIE) return globalThis.VIE; if (typeof require === 'undefined') throw new Error('Vie des villes absente de la page'); return require('./vie.js'); }; // ce qui y roule, a tour de role
  const virees = () => { if (globalThis.VIREES) return globalThis.VIREES; if (typeof require === 'undefined') throw new Error('Promenades absentes de la page'); return require('./virees.js'); }; // ce qu'on y fait en se promenant
  /** Le bourg de l'ile, avec sa grande ville. */
  function unir(id, bourg) {
    const c = lire(id); if (!c) return bourg; const b = bourg || {}, V = virees(), v = V.lire(id), F = foyers(), f = F.ajouter(id, Object.values(c.lieux).filter((l) => l.interieur)), vie = vies().monter(id, [...v.fin, ...F.fin(id)]), chemins = centrer(b.chemins || [], c), { ville, scenes: barrages } = ouvrirRues(c.lieux[c.arrivee.a], c, chemins);
    const desservis = Object.entries(c.portes).map(([cle, { nom, vue }]) => { const { a } = chemins.find((x) => cleDe(x) === cle); return [a, { ...b.lieux[a], affiche: { nom, vue } }]; }), lieux = { ...Object.fromEntries(desservis), ...c.lieux, ...f.lieux, [c.arrivee.a]: { ...ville, batiments: F.ouvrir(id, ville.batiments), choses: [...ville.choses, ...v.choses, ...vie.choses], fete: [].concat(ville.fete || [], vie.fete), affiche: { nom: c.arrivee.porte.ecriteau }, carte: true } };
    return { ...b, affiche: { nom: c.rivage || 'La côte', mot: 'Retour à ton navire' }, lieux: { ...b.lieux, ...lieux }, chemins, gens: { ...b.gens, ...c.gens, ...v.gens, ...f.gens, ...vie.gens }, quetes: [...(b.quetes || []), ...v.quetes, ...f.quetes, ...vie.quetes],
      scenes: V.devant(V.devant(V.devant({ ...b.scenes, ...c.scenes, ...f.scenes, ...barrages, ...Object.fromEntries(Object.entries(c.pancartes || {}).map(([cle, dit]) => [cle, [{ dit: [dit] }]])) }, vie.scenes), v.scenes), vie.avant) };
  }

  return { VILLES, rangee, garnir, rosace, commerces, lire, echoppe, unir };
})();
if (typeof module !== 'undefined') module.exports = CADASTRE;
