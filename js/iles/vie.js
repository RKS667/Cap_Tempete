// Ce qui fait vivre les neuf grandes villes, a tour de role (js/roulement.js) : trois criminels recherches sur sept, un coup de main sur cinq, deux passants du manga sur cinq, une grand-place qui change, des rumeurs, des secrets qui vont et viennent.
// Et une seule fois : l'affaire de la ville, puis ce dont la ville se souvient quand tout y est fait. Les paroles sont dans js/iles/vie/<ville>.js ; CADASTRE.unir ajoute le tout.
// Tout est facultatif : l'histoire n'y passe jamais, rien ne compte dans « ile complete ». Rien ne signale un secret ni un criminel. Fonctions pures. Globale VIE.
var VIE = (function (PLUME, ROULEMENT) {
  'use strict';

  const { oui } = PLUME, PAIE = { service: 0.4, tableau: 2, affaire: 3, souvenir: 5 }, DEFI = 0.7; // tout se compte en combats, au tarif d'une revanche du niveau du joueur. Le tableau complet en rend une dizaine, une fois par tour
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)), objet = (l) => Object.fromEntries(l), deuxfois = (l, f) => objet(l.flatMap((x, i) => serie(2, (k) => f(x, i, k))));
  const dehors = (lot, i) => `sorti:${lot}/${i}`, duTour = (f) => 'tour:' + f, non = (f) => '!' + f;

  /** Ce que vaut chacun des sept recherches, en combats. Trois sont affiches a la fois, de suite : il y a toujours un ecart net entre eux. Le plus cher est aussi le plus dur : un cran de niveau de plus, et toute sa bande. */
  const COTES = [1.4, 2.4, 3.6, 1.6, 2.2, 3.2, 1.9], RANGS = ['petit', 'moyen', 'gros'], crans = (i) => (COTES[i] < 2 ? 0 : COTES[i] < 3 ? 1 : 2);
  /** Les sept recherches. Chacun a deux cachettes, sur les huit de la ville : le tour dit laquelle. tableau : [x, y] ; caches : [[x, y, sens, indice]] ; primes : [[nom, image, ce qu'il a fait, ce qu'il dit]] ; bande : avec qui il se bat. */
  const cacheDe = (caches, i, k) => caches[(i + k * 3) % caches.length];
  function rechercher({ tableau: [x, y], caches, primes, bande, complices = ['Un complice', 'Un guetteur'] }, zone) {
    const pris = (i) => duTour(`prime_${i}_pris`), cle = (i, k) => `prime_${i}_${k}`, cache = (i, k) => cacheDe(caches, i, k), tous = primes.map((_, i) => [non(dehors('prime', i)), pris(i)]), LUES = duTour('primes_lues'), PAYEES = duTour('primes_payees');
    const lire = { titre: 'Le tableau des primes', dit: [], puis: [{ fait: LUES }, { avis: true }] }; // rien a dire : les trois avis s'ouvrent tout de suite (js/avis_primes.js)
    return {
      choses: [{ cle: 'tableau_primes', genre: 'chose', modele: 'mur_avis', x, y, l: 2, p: 1, invite: 'Lire le tableau des primes' }],
      gens: deuxfois(primes, ([nom, id], i, k) => { const [cx, cy, sens] = cache(i, k); return [cle(i, k), { nom, id, zone, ou: [cx, cy], sens, plus: { troupe: crans(i) ? bande : bande.slice(0, 2), noms: [nom, ...complices], gagne: [pris(i)], defi: true, hausse: crans(i), prime: COTES[i], si: [dehors('prime', i), dehors('cache', k), non(pris(i))] } }]; }),
      scenes: { ...deuxfois(primes, ([, , , dit], i, k) => [cle(i, k), [{ dit: [dit], choix: [oui('L\'arrêter', { puis: [{ combat: cle(i, k) }] })] }]]),
        tableau_primes: [{ si: [...tous, non(PAYEES)], signe: '!', titre: lire.titre, dit: [{ recit: 'Les trois sont sous les verrous. Un soldat t\'attend avec une bourse, et l\'air de n\'avoir rien vu.' }], puis: [{ fait: PAYEES }, { solde: PAIE.tableau }] }, { si: [PAYEES], titre: lire.titre, dit: [{ recit: 'Il ne reste que des clous. D\'autres têtes viendront : il y en a toujours.' }] }, { si: [non(LUES)], signe: '!', ...lire }, lire] },
      quetes: [{ cle: 'primes', nom: 'Le tableau des primes', ville: true, muette: true, si: [LUES], etapes: [{ fin: tous, compte: primes.map((_, i) => pris(i)), texte: 'Retrouve les recherchés : {n} sur 3. Les indices sont au dos des avis.', ou: 'tableau_primes' }, { fin: [PAYEES], texte: 'Les trois sont pris. Va toucher le reste au tableau des primes.', ou: 'tableau_primes' }], bilan: 'Trois primes touchées. D\'autres têtes viendront.' }],
    };
  }

  /** Les coups de main : quelqu'un a perdu ou attend quelque chose, on le lui rapporte. services : [{ nom, hote: [nom, image, x, y], dit, chose: [modele, x, y, invite, ce qu'on lit], texte, merci }]. */
  function aider(services, zone) {
    const l = services.map((s, i) => { const f = (q) => duTour(`service_${i}_${q}`), la = dehors('service', i), hote = `service_${i}`, chose = `service_${i}_chose`, [nom, id, x, y] = s.hote, [modele, cx, cy, invite, lu, plus = {}] = s.chose, rappel = s.rappel || s.texte;
      return {
        gens: [hote, { nom, id, zone, ou: [x, y], sens: 1, plus: { si: [la] } }], chose: { cle: chose, genre: 'chose', modele, x: cx, y: cy, invite, ...plus, si: [la, f('vu'), non(f('pris'))] },
        scenes: [[hote, [{ si: [f('pris'), non(f('paye'))], signe: '!', dit: [].concat(s.merci), puis: [{ fait: f('paye') }, { solde: PAIE.service }] }, { si: [f('paye')], dit: ['Encore merci ! Si tu repasses, tu as un ami ici.'] }, { si: [non(f('vu'))], signe: '!', dit: [].concat(s.dit), puis: [{ fait: f('vu') }] }, { dit: [rappel] }]], [chose, [{ titre: s.nom, dit: [{ recit: lu }], puis: [{ fait: f('pris') }, { son: 'cristal' }] }]]],
        quete: { cle: hote, nom: s.nom, ville: true, muette: true, si: [la, f('vu')], etapes: [{ fin: [f('pris')], texte: s.texte, ou: chose }, { fin: [f('paye')], texte: `C'est trouvé. Rapporte-le à ${nom.split(',')[0]}.`, ou: hote }], bilan: 'Un coup de main, vite fait, bien fait.' },
      }; });
    return { choses: l.map((x) => x.chose), gens: objet(l.map((x) => x.gens)), scenes: objet(l.flatMap((x) => x.scenes)), quetes: l.map((x) => x.quete) };
  }

  /** Des tetes connues, de passage : [{ id, nom, ou: [x, y, sens], toujours, dit, apres, duel }]. Jamais quelqu'un qui est a bord. toujours : il n'a aucun role dans l'histoire de l'ile ; les autres ne passent qu'une fois l'ile gagnee. duel : ceux avec qui l'on se mesure, lui seul d'ordinaire ; false : on ne fait que parler. */
  function passer(id, passants, zone) {
    const battu = (i) => duTour(`passant_${i}_battu`), vu = (i) => duTour(`passant_${i}_vu`), cle = (i) => `passant_${i}`;
    return {
      gens: objet(passants.map(({ id: qui, nom, ou: [x, y, sens = 1], toujours, duel }, i) => [cle(i), { nom, id: qui, zone, ou: [x, y], sens, plus: { si: [dehors('passant', i), ...(qui.startsWith('v_') ? [] : [non('avec:' + qui)]), ...(toujours ? [] : ['ile:' + id])], ...(duel === false ? {} : { troupe: duel || [qui], gagne: [battu(i)], defi: true, prime: DEFI }) } }])),
      scenes: objet(passants.map(({ dit, apres, duel }, i) => [cle(i), duel === false ? [{ si: [non(vu(i))], signe: '!', dit: [].concat(dit), puis: [{ fait: vu(i) }] }, { dit: [apres] }] : [{ si: [battu(i)], dit: [apres] }, ...[[non(vu(i))], []].map((si) => ({ si, signe: si.length ? '!' : '', dit: [].concat(dit), choix: [oui('Se mesurer', { puis: [{ fait: vu(i) }, { combat: cle(i) }] }), oui('Une autre fois', { puis: [{ fait: vu(i) }] })] }))]])),
    };
  }

  // --- la grand-place : elle change a chaque tour ------------------------------------------------------------------------
  const PLACES = ['marche', 'musique', 'lutte', 'conte', 'soupe'];
  /** place : { ou: [x, y], decors: { marche: [[modele, dx, dy, l, p, teinte]], ... }, marche: [nom, image, ce qu'il dit], musique: [[nom, image, mot]], lutte: [nom, image, dit, battu, troupe], conte: [nom, image, [trois contes], [enfant, image, mot]], soupe: [nom, image, dit, encore] }. Tout se compte a partir de ou. */
  function animer(id, { ou: [X, Y], decors, sorte, ...qui }, zone) {
    const si = (genre) => [dehors('place', PLACES.indexOf(genre))], gens = {}, scenes = {}, poser = (cle, genre, [nom, image], dx, dy, sens, plus = {}) => { gens[cle] = { nom, id: image, zone, ou: [X + dx, Y + dy], sens, plus: { ...plus, si: si(genre) } }; };
    const choses = PLACES.flatMap((genre) => (decors[genre] || []).map(([modele, dx, dy, l = 1, p = 1, teinte = 0], i) => ({ cle: `place_${genre}_decor_${i}`, genre: 'chose', modele, sorte, x: X + dx, y: Y + dy, l, p, teinte, fige: true, decor: true, invite: '', si: si(genre) })));
    poser('place_marchand', 'marche', qui.marche, 4, 1, -1); scenes.place_marchand = [{ si: [non(duTour('passage_vu'))], signe: '!', dit: [qui.marche[2]], puis: [{ fait: duTour('passage_vu') }, { boutique: id + '/passage' }] }, { dit: ['Regarde bien. Demain, je serai loin, et mes caisses aussi.'], puis: [{ boutique: id + '/passage' }] }];
    qui.musique.forEach((m, i) => { poser('place_musique_' + i, 'musique', m, [2, 4, 6, 8][i], i % 2, i % 2 ? -1 : 1); scenes['place_musique_' + i] = [{ dit: [m[2]] }]; });
    const [, , defi, battu, troupe] = qui.lutte; poser('place_lutteur', 'lutte', qui.lutte, 4, 1, 1, { troupe, noms: [qui.lutte[0]], gagne: [duTour('lutte_gagnee')], defi: true, prime: DEFI }); scenes.place_lutteur = [{ si: [duTour('lutte_gagnee')], dit: [battu] }, { signe: '!', dit: [defi], choix: [oui('Monter sur le tapis', { puis: [{ combat: 'place_lutteur' }] })] }];
    const [, , contes, enfant] = qui.conte; poser('place_conteur', 'conte', qui.conte, 4, 0, 1); poser('place_enfant', 'conte', enfant, 6, 1, -1); scenes.place_enfant = [{ dit: [enfant[2]] }];
    scenes.place_conteur = contes.flatMap((c, i) => [[non(duTour('conte_lu'))], []].map((l) => ({ si: [dehors('conte', i), ...l], signe: l.length ? '!' : '', dit: [].concat(c), puis: [{ fait: duTour('conte_lu') }] })));
    poser('place_cuistot', 'soupe', qui.soupe, 4, 0, 1); scenes.place_cuistot = [{ si: [non(duTour('soupe_prise'))], signe: '!', dit: [qui.soupe[2]], choix: [oui('Prendre un bol', { puis: [{ fait: duTour('soupe_prise') }, { entrain: true }] })] }, { dit: [qui.soupe[3]] }];
    return { choses, gens, scenes };
  }

  /** Ce qui se raconte : rumeurs, sept phrases ; bavards, deux habitants de la ville. Chacun en lache une par tour, puis redevient lui-meme. Renvoie ce qui se met devant leurs scenes. */
  const raconter = (rumeurs, bavards, libre) => objet(bavards.map((qui, k) => [qui, rumeurs.flatMap((r, i) => (i % bavards.length === k ? [{ si: [...libre, dehors('rumeur', i), non(duTour('rumeur_' + i))], dit: [r], puis: [{ fait: duTour('rumeur_' + i) }] }] : []))]));

  const PANDA = 'secret_panda_vu';
  /** L'homme a tete de panda : une affiche par grande ville, toujours la ou personne ne regarde. La neuvieme trouvee le dit, et paie une fois. */
  function affichePanda(id, [x, y]) {
    const autres = ROULEMENT.VILLES.filter((v) => v !== id).map((v) => `recit:${v}/${PANDA}`), titre = 'Une affiche très bien cachée';
    return { cle: 'secret_panda', si: [], chose: ['affiche_prime', x, y, 'Regarder l\'affiche'], scenes: [
      { si: [...autres, '!' + PANDA], titre, dit: [{ recit: 'Encore lui. Un homme à tête de panda, en costume. C\'est la neuvième affiche.' }, { recit: 'Au dos, un mot : « Tu m\'as trouvé partout. Personne ne fait ça. Voilà pour ta peine. Maintenant, arrête. »' }], puis: [{ fait: PANDA }, { solde: PAIE.souvenir }] },
      { titre, dit: [{ recit: 'Un homme à tête de panda, en costume. Aucun nom, aucune prime. Juste ce regard, comme s\'il t\'attendait.' }], puis: [{ fait: PANDA }] }] };
  }
  /** Les secrets : rien ne les signale, aucun journal. panda : [x, y] ; fixes : toujours la ; volages : trois, un a la fois. Chacun : { chose: [modele, x, y, invite, plus] } ou { qui: [nom, image, x, y, sens] }, et dit. */
  function cacher(id, { panda, fixes, volages }, zone) {
    const l = [affichePanda(id, panda), ...fixes.map((s, i) => ({ ...s, cle: `secret_${i}`, si: [] })), ...volages.map((s, i) => ({ ...s, cle: `secret_${fixes.length + i}`, si: [dehors('secret', i)] }))], note = (s) => [{ fait: s.cle + '_vu' }];
    return {
      faits: l.map((s) => s.cle + '_vu'),
      choses: l.filter((s) => s.chose).map(({ cle, si, chose: [modele, x, y, invite, plus = {}] }) => ({ cle, genre: 'chose', modele, x, y, invite, ...plus, ...(si.length ? { si } : {}) })),
      gens: objet(l.filter((s) => s.qui).map(({ cle, si, qui: [nom, id, x, y, sens = 1] }) => [cle, { nom, id, zone, ou: [x, y], sens, ...(si.length ? { plus: { si } } : {}) }])),
      scenes: objet(l.map((s) => [s.cle, s.scenes || [{ ...(s.chose ? { titre: s.titre || 'Tiens...' } : {}), dit: [].concat(s.dit).map((d) => (s.chose && typeof d === 'string' ? { recit: d } : d)), puis: note(s) }]])),
    };
  }

  /** L'affaire de la ville, une seule fois : des pas qui s'enchainent, un chef, et quelqu'un qui remercie. pas : [{ qui: cle d'un habitant, ou gens: [nom, image, x, y, sens], ou chose: [modele, x, y, invite, titre], texte, dit, apres }] ; chef : { nom, id, ou, sens, troupe, noms, dit, texte } ; fin : { texte, dit } dit par le premier. */
  function enqueter(id, { nom, pas, chef, fin, bilan, retour }, zone) {
    const fait = (i) => `affaire_${i + 1}`, avant = (i) => (i ? [fait(i - 1)] : []), cle = (i) => pas[i].qui || `affaire_pas_${i + 1}`, CHEF = 'affaire_chef', BATTU = 'affaire_battu', FINI = 'affaire_finie', gens = {}, choses = [], scenes = {};
    pas.forEach((q, i) => { const si = [...avant(i), non(fait(i))], k = cle(i), lignes = [].concat(q.dit).map((d) => (q.chose && typeof d === 'string' ? { recit: d } : d)), la = { si, signe: '!', ...(q.chose ? { titre: q.chose[4] || nom } : {}), dit: lignes, puis: [{ fait: fait(i) }, ...(k.startsWith('marchand_') ? [{ boutique: `${id}/${k.slice(9)}` }] : [])] };
      if (q.gens) { const [n, image, x, y, sens = 1] = q.gens; gens[k] = { nom: n, id: image, zone, ou: [x, y], sens, ...(i ? { plus: { si: avant(i) } } : {}) }; }
      if (q.chose) { const [modele, x, y, invite, , plus = {}] = q.chose; choses.push({ cle: k, genre: 'chose', modele, x, y, invite, ...plus, si }); }
      scenes[k] = [la, ...(scenes[k] || []), ...(q.apres ? [{ si: q.qui ? [fait(i)] : [], dit: [q.apres] }] : [])]; });
    const dernier = fait(pas.length - 1), [x, y] = chef.ou; gens[CHEF] = { nom: chef.nom, id: chef.id, zone, ou: [x, y], sens: chef.sens || 1, plus: { troupe: chef.troupe, noms: chef.noms, gagne: [BATTU], niveau: 1, si: [dernier, non(BATTU)] } };
    scenes[CHEF] = [{ signe: '!', dit: [].concat(chef.dit), choix: [oui('En finir', { puis: [{ combat: CHEF }] })] }]; const client = cle(0); scenes[client] = [{ si: [BATTU, non(FINI)], signe: '!', ...(pas[0].chose ? { titre: nom } : {}), dit: [].concat(fin.dit), puis: [{ fait: FINI }, { solde: PAIE.affaire }] }, ...scenes[client]];
    const REVENU = 'affaire_retour', REPRIS = duTour('retour_pris'); gens[REVENU] = { nom: chef.nom, id: chef.id, zone, ou: retour.ou, sens: 1, plus: { troupe: chef.troupe, noms: chef.noms, gagne: [REPRIS], defi: true, prime: 1, si: [FINI, dehors('retour', 0), non(REPRIS)] } };
    scenes[REVENU] = [{ dit: [retour.dit], choix: [oui('Le renvoyer en cellule', { puis: [{ combat: REVENU }] })] }];
    return { gens, choses, scenes, quetes: [{ cle: 'affaire', nom, ville: true, si: [fait(0)], etapes: [...pas.map((q, i) => ({ fin: [fait(i)], texte: q.texte, ou: cle(i) })), { fin: [BATTU], texte: chef.texte, ou: CHEF }, { fin: [FINI], texte: fin.texte, ou: client }], bilan }] };
  }

  /** La ville se souvient : tout y est fait. tout : les faits qui le disent. Des affiches, quelqu'un qui remercie, une fete de temps en temps. souvenir : { qui: [nom, image, x, y], dit, apres, affiches: [[x, y]], fete: [[modele, x, y, l, p]] } */
  function remercier({ qui: [nom, id, x, y], dit, apres, affiches }, zone, tout) {
    return {
      choses: affiches.map(([ax, ay], i) => ({ cle: `souvenir_affiche_${i}`, genre: 'chose', modele: 'affiche_prime', x: ax, y: ay, invite: 'Regarder l\'affiche', scene: 'souvenir_affiche', si: tout })),
      gens: { souvenir: { nom, id, zone, ou: [x, y], sens: 1, plus: { si: tout } } },
      scenes: { souvenir_affiche: [{ titre: 'Une affiche', dit: [{ recit: 'C\'est toi, {capitaine}. Quelqu\'un a dessiné une couronne au-dessus. À l\'encre, pour que ça reste.' }] }], souvenir: [{ si: ['!souvenir_recu'], signe: '!', dit: [].concat(dit), puis: [{ fait: 'souvenir_recu' }, { solde: PAIE.souvenir }] }, { dit: [apres] }] },
      fete: { si: [...tout, dehors('fete', 0)], genre: 'confettis' },
    };
  }

  const lire = (id) => { const nom = 'VIE_' + id.toUpperCase(), la = globalThis[nom]; if (la) return la; if (typeof require === 'undefined') throw new Error('Vie de la ville absente de la page : ' + id); return require(`./vie/${id}.js`); };
  /** Tout ce que la vie de la ville ajoute : { choses, gens, scenes, avant, quetes, fete }. scenes : a mettre devant celles des memes habitants ; avant : ce que l'affaire leur fait dire, puis les rumeurs, qui passent devant tout le reste : chacun ne se dit qu'une fois. dejaLa : les faits qui disent que le reste de la ville est fait (virees, maisons). */
  function monter(id, dejaLa) {
    const v = lire(id), zone = v.zone, morceaux = [rechercher(v, zone), aider(v.services, zone), passer(id, v.passants, zone), animer(id, v.place, zone), cacher(id, v.secrets, zone), enqueter(id, v.affaire, zone), remercier(v.souvenir, zone, [...dejaLa, 'affaire_finie'])];
    const scenes = {}, mettre = (ou, s) => Object.entries(s).forEach(([cle, l]) => { ou[cle] = [...(ou[cle] || []), ...l]; }); morceaux.forEach((m) => mettre(scenes, m.scenes));
    const avant = Object.fromEntries(v.affaire.pas.filter((q) => q.qui).map(({ qui }) => { const dit = scenes[qui].filter((s) => s.signe && (s.si || []).some((c) => c.startsWith('!affaire_'))); scenes[qui] = scenes[qui].filter((s) => !dit.includes(s)); return [qui, dit]; })); mettre(avant, raconter(v.rumeurs, v.bavards, v.apres ? ['ile:' + id] : []));
    const libre = v.apres ? ['ile:' + id] : [], attend = (cle) => libre.length && !/^(prime|tableau|secret|passant)_/.test(cle), choses = morceaux.flatMap((m) => m.choses || []).map((c) => (attend(c.cle) ? { ...c, si: [...(c.si || []), ...libre] } : c)); // v.apres : tant que l'ile n'est pas liberee, il n'y a que des primes, des secrets et des passants
    const gens = Object.fromEntries(Object.entries(Object.assign({}, ...morceaux.map((m) => m.gens || {}))).map(([cle, g]) => [cle, attend(cle) ? { ...g, plus: { ...g.plus, si: [...((g.plus || {}).si || []), ...libre] } } : g]));
    return { zone, avant, scenes, choses, gens, quetes: morceaux.flatMap((m) => m.quetes || []), fete: morceaux.at(-1).fete };
  }
  /** Les secrets trouves dans cette ville : { trouves, total }. faits : ceux de la partie, sur l'ile. */
  function secrets(id, faits) { const l = cacher(id, lire(id).secrets, lire(id).zone).faits; return { trouves: l.filter((f) => faits.includes(f)).length, total: l.length }; }

  /** Les trois recherches du moment, tels que le tableau les montre : { cle, nom, id, quoi, indice, pris, cote, rang }. cle : celui qu'il faut trouver en ville. */
  function avis(p) {
    const { ile } = p.escale, v = lire(ile), [k] = ROULEMENT.sortis(p, ile, 'cache'), faits = ROULEMENT.faits(p, ile);
    return ROULEMENT.sortis(p, ile, 'prime').map((i) => { const [nom, id, quoi] = v.primes[i]; return { cle: `prime_${i}_${k}`, nom, id, quoi, indice: cacheDe(v.caches, i, k)[3], pris: faits.includes(`prime_${i}_pris`), cote: COTES[i], rang: RANGS[crans(i)] }; });
  }

  const AMBIANCES = { marche: 'Marchand de passage', musique: 'Concert', lutte: 'Lutteur', conte: 'Conteur', soupe: 'Soupe chaude' };
  /** Ce qui s'y passe en ce moment, pour la carte de la ville : { lieux: [{ nom, x, y }], change, secrets }. change : « 2 h 10 » avant que la ville change, ou vide si elle a change depuis qu'on y est entre. secrets : null tant qu'aucun n'est trouve, pour ne pas en vendre la meche. null hors de la grande ville. */
  function enCe(p, ms = Date.now()) {
    const { ile, zone } = p.escale || {}; if (!ROULEMENT.VILLES.includes(ile) || lire(ile).zone !== zone) return null;
    const v = lire(ile), la = (p.recits || {})[ile] || [], genre = PLACES[ROULEMENT.sortis(p, ile, 'place')[0]], ouverte = !v.apres || (p.gagnees || []).includes(ile), s = secrets(ile, la);
    return { lieux: [{ nom: 'Tableau des primes', x: v.tableau[0] + 0.5, y: v.tableau[1] + 0.5 }, ...(ouverte ? [{ nom: AMBIANCES[genre], x: v.place.ou[0] + 4, y: v.place.ou[1] + 1 }] : [])], change: ROULEMENT.tour(ile, ms) === ROULEMENT.tourDe(p, ile, ms) ? ROULEMENT.dire(ROULEMENT.reste(ile, ms)) : '', secrets: s.trouves ? s : null };
  }

  return { PLACES, COTES, RANGS, lire, monter, avis, secrets, enCe };
})(typeof PLUME !== 'undefined' ? PLUME : require('./plume.js'), typeof ROULEMENT !== 'undefined' ? ROULEMENT : require('../roulement.js'));
if (typeof module !== 'undefined') module.exports = VIE;
