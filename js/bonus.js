// Bonus et malus : etats temporaires, force et faiblesse de chacun, liens d'equipage.
// inflige : multiplie les degats donnes. subit : multiplie les degats recus.
var BONUS = (function (GENS) {
  'use strict';

  const LIENS_MAX = 2, MOITIE = 0.5, LOIN = 3, FAIBLE = 0.4, FOIS_MAX = 3;

  // duree : en tours du personnage touche. contraire : les deux s'annulent.
  const ETATS = {
    elan: { nom: 'Galvanisé', type: 'bonus', duree: 3, contraire: 'affaibli', inflige: 1.3, couleur: '#ffb347', texte: '+30 % de dégâts' },
    bouclier: { nom: 'Protégé', type: 'bonus', duree: 2, contraire: 'brise', subit: 0.65, couleur: '#8fd0ff', texte: '35 % de dégâts reçus en moins' },
    rapide: { nom: 'Rapide', type: 'bonus', duree: 3, contraire: 'ralenti', mouvement: 1, vit: 5, couleur: '#8ff0d0', texte: '+1 case, joue plus tôt' },
    regen: { nom: 'Régénération', type: 'bonus', duree: 3, contraire: 'saigne', regen: 0.07, couleur: '#9ff0bd', texte: '+7 % des PV par tour' },
    esquive: { nom: 'Insaisissable', type: 'bonus', duree: 3, unique: true, subit: 0.5, couleur: '#d9c8ff', texte: 'Le prochain coup reçu fait moitié moins mal' },
    endurci: { nom: 'Fortifié', type: 'bonus', duree: 2, fixe: true, defense: 1.12, couleur: '#c9d98a', texte: '+12 % de défense' }, // la tisane de Chopper. fixe : deux manches, meme donnee par qui fait durer ses bonus
    affaibli: { nom: 'Affaibli', type: 'malus', duree: 2, contraire: 'elan', inflige: 0.75, couleur: '#c79bff', texte: '25 % de dégâts en moins' },
    brise: { nom: 'Défense brisée', type: 'malus', duree: 3, contraire: 'bouclier', defense: 0.65, couleur: '#d0a98c', texte: '35 % de défense en moins' },
    ralenti: { nom: 'Ralenti', type: 'malus', duree: 2, contraire: 'rapide', mouvement: -2, vit: -5, couleur: '#7fb8e8', texte: '2 cases en moins, joue plus tard' },
    saigne: { nom: 'Saigne', type: 'malus', duree: 3, contraire: 'regen', perte: 0.05, soins: 0.5, couleur: '#ff6f8b', texte: '5 % des PV perdus par tour, soins divisés par deux' },
    brule: { nom: 'Brûle', type: 'malus', duree: 3, perte: 0.06, couleur: '#ff8a3c', texte: '6 % des PV perdus par tour' },
    sonne: { nom: 'Sonné', type: 'malus', duree: 1, couleur: '#ffe06b', texte: 'Passe son prochain tour' },
    // La Zone, voir transe.js. Ni bonus ni malus : on ne la vole pas, on ne l'efface pas, et rien ne l'use.
    transe_force: { nom: 'Zone de force', type: 'transe', duree: 6, double: 1, inflige: 1.6, subit: 0.8, couleur: '#ff7a5c', texte: '+60 % de dégâts, 20 % reçus en moins, joue deux fois par manche' },
    transe_roc: { nom: 'Zone de roc', type: 'transe', duree: 6, double: 1, inflige: 1.3, subit: 0.5, couleur: '#8fc4ff', texte: '+30 % de dégâts, 50 % reçus en moins, joue deux fois par manche' },
    transe_eclair: { nom: 'Zone éclair', type: 'transe', duree: 6, double: 1, inflige: 1.4, subit: 0.7, mouvement: 1, couleur: '#ffe45c', texte: '+40 % de dégâts, 30 % reçus en moins, +1 case, joue deux fois par manche' },
  };

  /** Le malus que pose Gunko, voir pouvoirs.js. Il ne se compte pas en tours : il part avec la prochaine attaque de qui le porte. */
  const FLECHE = { cle: 'fleche', nom: 'Flèche', type: 'malus', couleur: '#f4f0e4', texte: 'À sa prochaine attaque, un tiers des dégâts qu\'il inflige va aussi à son allié le plus proche', duree: 'Jusqu\'à sa prochaine attaque', seul: 'S\'il est seul, pas de flèche : Gunko lui renvoie aussitôt 30 % de chaque coup qu\'elle reçoit' };

  /** Ce que laisse Domi Reversi, l'attaque d'Imu : de l'attaque en plus pour les siens, en moins pour les autres. max : au bout de trois fois. Il ne se compte pas en tours. */
  const PACTE = { max: 0.15, duree: 'Jusqu\'à la fin du combat', bonus: { cle: 'pacte_plus', nom: 'Domi Reversi', type: 'bonus', couleur: '#8be08f', texte: 'Pacte d\'Imu : +5 % d\'attaque à chaque fois, jusqu\'à 15 %' }, malus: { cle: 'pacte_moins', nom: 'Domi Reversi', type: 'malus', couleur: '#c79bff', texte: 'Pacte d\'Imu : 5 % d\'attaque en moins à chaque fois, jusqu\'à 15 %' } };

  // Une force et une faiblesse par personnage. si : condition, voir CONDITIONS.
  const TRAITS = {
    caoutchouc: { nom: 'Corps élastique', type: 'force', subit: { si: 'nature', natures: ['choc', 'foudre'], facteur: 0.7 }, texte: 'Chocs et foudre : 30 % de dégâts en moins.' },
    flammes: { nom: 'Corps de flammes', type: 'force', subit: { si: 'nature', natures: ['feu'], facteur: 0.6 }, immunise: ['brule'], texte: 'Ne brûle jamais. Feu : 40 % de dégâts en moins.' },
    fumee: { nom: 'Corps insaisissable', type: 'force', subit: { si: 'nature', natures: ['lame', 'tir'], facteur: 0.8 }, immunise: ['saigne'], texte: 'Ne saigne jamais. Lames et tirs : 20 % de dégâts en moins.' },
    volonte: { nom: 'Volonté de fer', type: 'force', immunise: ['sonne', 'affaibli'], texte: 'Jamais sonné ni affaibli.' },
    rage: { nom: 'Dos au mur', type: 'force', inflige: { si: 'moitie', facteur: 1.25 }, texte: '+25 % de dégâts sous la moitié de ses PV.' },
    vigilant: { nom: 'Sixième sens', type: 'force', vigilant: true, texte: 'Le frapper de dos ou de flanc ne donne aucun bonus.' },
    meneur: { nom: 'Meneur', type: 'force', aura: 1.12, texte: 'Les alliés à côté de lui font +12 % de dégâts.' },
    lynx: { nom: 'Œil de lynx', type: 'force', inflige: { si: 'loin', facteur: 1.2 }, texte: '+20 % de dégâts à 3 cases ou plus.' },
    opportuniste: { nom: 'Opportuniste', type: 'force', inflige: { si: 'cibleMalade', facteur: 1.2 }, texte: '+20 % de dégâts sur une cible qui a un malus.' },
    phenix: { nom: 'Renaissance', type: 'force', regen: 0.04, texte: 'Récupère 4 % de ses PV à chaque tour.' },
    colosse: { nom: 'Colosse', type: 'force', inebranlable: true, subit: { si: 'toujours', facteur: 0.93 }, texte: 'Impossible à repousser. 7 % de dégâts reçus en moins.' },
    karma: { nom: 'Karma', type: 'force', inflige: { si: 'blesse', facteur: 1.45 }, texte: 'Plus il est blessé, plus il frappe fort : jusqu\'à +45 % de dégâts.' },
    assaut: { nom: 'Premier coup', type: 'force', inflige: { si: 'ciblePleine', facteur: 1.2 }, texte: '+20 % de dégâts sur une cible indemne.' },
    formation: { nom: 'Esprit de corps', type: 'force', inflige: { si: 'entoure', facteur: 1.15 }, texte: '+15 % de dégâts avec un allié à côté.' },
    dosage: { nom: 'Bon dosage', type: 'force', donPlus: 1, texte: 'Les bonus qu\'il donne durent un tour de plus.' },
    divin: { nom: 'Divin', type: 'force', elanTour: 1, texte: 'À son tour, 2 élan au lieu d\'un.' }, // une force de plus que les autres : voir divins.js

    craintLame: { nom: 'Craint les lames', type: 'faiblesse', subit: { si: 'nature', natures: ['lame'], facteur: 1.2 }, texte: 'Lames : 20 % de dégâts en plus.' },
    craintChoc: { nom: 'Craint les chocs', type: 'faiblesse', subit: { si: 'nature', natures: ['choc'], facteur: 1.2 }, texte: 'Chocs : 20 % de dégâts en plus.' },
    craintFeu: { nom: 'Craint le feu', type: 'faiblesse', subit: { si: 'nature', natures: ['feu'], facteur: 1.3 }, texte: 'Feu : 30 % de dégâts en plus.' },
    craintFoudre: { nom: 'Craint la foudre', type: 'faiblesse', subit: { si: 'nature', natures: ['foudre'], facteur: 1.3 }, texte: 'Foudre : 30 % de dégâts en plus.' },
    craintSouffle: { nom: 'Craint le souffle', type: 'faiblesse', subit: { si: 'nature', natures: ['souffle'], facteur: 1.3 }, texte: 'Vent, sable, fumée et ondes : 30 % de dégâts en plus.' },
    decouvert: { nom: 'À découvert', type: 'faiblesse', subit: { si: 'loin', facteur: 1.2 }, texte: 'Touché à 3 cases ou plus : 20 % de dégâts en plus.' },
    angleMort: { nom: 'Angle mort', type: 'faiblesse', dos: 1.2, texte: 'Encore 20 % de dégâts en plus quand on le frappe dans le dos.' },
    teteBrulee: { nom: 'Tête brûlée', type: 'faiblesse', subit: { si: 'moitie', facteur: 1.2 }, texte: 'Sous la moitié de ses PV : 20 % de dégâts reçus en plus.' },
    souffleCourt: { nom: 'Souffle court', type: 'faiblesse', inflige: { si: 'moitie', facteur: 0.85 }, texte: 'Sous la moitié de ses PV : 15 % de dégâts en moins.' },
    orgueil: { nom: 'Trop sûr de lui', type: 'faiblesse', inflige: { si: 'ciblePleine', facteur: 0.85 }, texte: '15 % de dégâts en moins sur une cible indemne.' },
    encaisse: { nom: 'Lent à se remettre', type: 'faiblesse', malusPlus: 1, texte: 'Les malus durent un tour de plus, sauf Sonné.' },
    galant: { nom: 'Galant', type: 'faiblesse', inflige: { si: 'contre', ids: ['nami', 'big_mom'], facteur: 0.5 }, texte: 'Moitié moins de dégâts contre Nami et Big Mom.' },
  };

  // Une force grandit avec la rarete de qui la porte, promotions comprises ; une faiblesse, jamais. Mesures : recherche/145-atouts-et-rarete.md
  const RANGS = ['recrue', 'veteran', 'elite', 'legende', 'souverain'];
  // L'effet de chacune, en pourcentage, de la Recrue au Souverain.
  const GRANDIT = { caoutchouc: [30, 32, 34, 37, 40], flammes: [40, 45, 50, 60, 70], fumee: [20, 23, 26, 30, 35], rage: [25, 30, 35, 40, 50], meneur: [12, 15, 18, 22, 30], lynx: [20, 23, 26, 30, 35], opportuniste: [20, 23, 26, 30, 35], phenix: [4, 4.5, 5, 6, 7], colosse: [7, 8, 9, 10, 12], karma: [45, 46, 47, 48, 50], assaut: [20, 23, 26, 30, 35], formation: [15, 17, 19, 22, 25] };
  // Celles qui ne se comptaient pas en pourcentage : PLUS, un petit effet de plus, lui aussi en pourcentage ; TIENT, les malus qui s'ajoutent a ceux qu'elle arrete deja, et DUR, ce qu'un Souverain encaisse de moins (la Defense brisee, elle, prend sur tout le monde : sans elle Imu gagnait sept duels sur dix).
  const PLUS = [0, 5, 10, 15, 20], TIENT = ['ralenti', 'saigne', 'brule'], DUR = 3, pct = (n) => `${String(n).replace('.', ',')} %`;
  const APART = {
    volonte: (t, k) => { const immunise = [...t.immunise, ...TIENT.slice(0, k)]; const dur = k > TIENT.length; return { immunise, ...(dur ? { subit: { si: 'toujours', facteur: 1 - DUR / 100 } } : {}), texte: `Rien de tout cela ne prend sur lui : ${immunise.map((e) => ETATS[e].nom).join(', ')}.${dur ? ` ${pct(DUR)} de dégâts reçus en moins.` : ''}` }; },
    vigilant: (t, k) => ({ couvert: 1 - PLUS[k] / 100, texte: `Frappé de dos ou de flanc : aucun bonus, et même ${pct(PLUS[k])} de dégâts en moins.` }),
    dosage: (t, k) => ({ soins: 1 + PLUS[k] / 100, texte: `Les bonus qu'il donne durent un tour de plus. Ses soins rendent ${pct(PLUS[k])} de plus.` }),
  };
  /** La force t, au rang k. Son texte ne contient qu'un pourcentage : celui qui change. */
  function grandir(cle, t, k) {
    if (APART[cle]) return { ...t, ...APART[cle](t, k) }; const n = GRANDIT[cle][k], texte = t.texte.replace(/\d+ %/, pct(n)), sens = t.inflige ? 'inflige' : 'subit';
    return { ...t, texte, ...(t.regen ? { regen: n / 100 } : t.aura ? { aura: 1 + n / 100 } : { [sens]: { ...t[sens], facteur: (100 + (sens === 'inflige' ? n : -n)) / 100 } }) };
  }
  const GRANDIS = Object.fromEntries([...Object.keys(GRANDIT), ...Object.keys(APART)].flatMap((cle) => RANGS.slice(1).map((r, k) => [`${cle}@${r}`, grandir(cle, TRAITS[cle], k + 1)])));
  /** Le nom du trait `cle` pour cette rarete : « meneur@legende ». */
  const auRang = (cle, rarete) => (GRANDIS[`${cle}@${rarete}`] ? `${cle}@${rarete}` : cle), trait = (cle) => GRANDIS[cle] || TRAITS[cle];

  // Actif des que deux membres differents sont debout dans la meme equipe, et plus fort a trois ou quatre (PALIERS). titre : ils partagent un rang, pas une amitie.
  const rejoindre = (l) => (GENS.liens.rejoint[l.nom] ? { ...l, membres: [...l.membres, ...GENS.liens.rejoint[l.nom]] } : l);
  const LIENS = [...[
    { nom: 'Chapeaux de paille', membres: ['luffy', 'zoro', 'nami', 'prince'], inflige: 1.08 },
    { nom: 'Frères jurés', membres: ['luffy', 'ace', 'sabo'], inflige: 1.1 },
    { nom: 'Élève de Rayleigh', membres: ['luffy', 'rayleigh'], inflige: 1.08 },
    { nom: 'Élève de Mihawk', membres: ['zoro', 'mihawk'], inflige: 1.08 },
    { nom: 'Fils de Barbe Blanche', membres: ['barbe_blanche', 'marco', 'ace'], regen: 0.03 },
    { nom: 'Équipage de Roger', membres: ['roger', 'rayleigh', 'shanks'], inflige: 1.08 },
    { nom: 'Marine', membres: ['marine_recrue', 'marine_sabreur', 'smoker', 'garp', 'sengoku', 'akainu'], subit: 0.92 },
    { nom: 'Armée révolutionnaire', membres: ['dragon', 'sabo', 'kuma', 'ivankov', 'revo_tireur'], subit: 0.92 },
    { nom: 'Supernovas', membres: ['luffy', 'zoro', 'law', 'revolutionnaire'], inflige: 1.06, titre: true },
    { nom: 'Grands corsaires', membres: ['mihawk', 'crocodile', 'kuma', 'law'], inflige: 1.08, titre: true },
    { nom: 'Famille Charlotte', membres: ['big_mom', 'katakuri'], subit: 0.92 },
    { nom: 'Empereurs', membres: ['barbe_blanche', 'big_mom', 'kaido', 'shanks'], inflige: 1.06, titre: true },
    { nom: 'Anciens de Rocks', membres: ['barbe_blanche', 'big_mom', 'kaido'], subit: 0.94, titre: true },
    { nom: 'Alliance pirate', membres: ['luffy', 'law'], inflige: 1.08 },
    { nom: 'Accord d\'Elbaf', membres: ['luffy', 'loki'], subit: 0.94 },
    { nom: 'Flibustiers', membres: ['pirate_recrue', 'pirate_tireur', 'hache', 'arbalete', 'bellamy'], inflige: 1.08 },
  ].map(rejoindre), ...GENS.liens.liens];
  const RANCUNES = [['ace', 'akainu'], ['luffy', 'akainu'], ['sabo', 'akainu'], ['barbe_blanche', 'akainu'], ['marco', 'akainu'], ['luffy', 'crocodile'], ['barbe_blanche', 'crocodile'], ['luffy', 'kaido'], ['law', 'kaido'], ['shanks', 'loki'], ...GENS.liens.rancunes];
  // Proches sans lien de combat : le carnet les montre ensemble.
  const PROCHES = [['luffy', 'garp'], ['luffy', 'dragon'], ['garp', 'ace'], ['luffy', 'shanks'], ['shanks', 'mihawk'], ['luffy', 'bellamy'], ['luffy', 'katakuri'], ['roger', 'barbe_blanche'], ...GENS.liens.proches];
  const RANCUNE = { nom: 'Rancune', rancune: true, inflige: 0.9 };

  const EFFETS_LIEN = {
    inflige: (v) => (v > 1 ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + ' % de dégâts',
    subit: (v) => Math.round((1 - v) * 100) + ' % de dégâts reçus en moins',
    regen: (v) => '+' + Math.round(v * 100) + ' % des PV par tour',
  };
  // Un lien grandit avec le nombre des siens encore debout. PALIERS : ce que vaut a trois, puis a quatre, l'effet ecrit pour deux. Le soin monte moins vite : il revient a chaque tour.
  const PALIERS = { inflige: [1.5, 2], subit: [1.5, 2], regen: [4 / 3, 5 / 3] };
  const arrondi = (v) => Math.round(v * 1000) / 1000;
  const elargir = (l, k) => ({ ...l, nombre: k + 3, ...Object.fromEntries(Object.keys(PALIERS).filter((e) => l[e]).map((e) => [e, arrondi(e === 'regen' ? l[e] * PALIERS[e][k] : 1 + (l[e] - 1) * PALIERS[e][k])])) });
  // Faits une fois pour toutes : deux membres d'un meme lien recoivent le meme objet, et les ecrans ne le montrent qu'une fois.
  const TAILLES = new Map(LIENS.map((l) => [l, [l, elargir(l, 0), elargir(l, 1)]]));
  const texteLien = (l) => Object.keys(EFFETS_LIEN).filter((k) => l[k]).map((k) => EFFETS_LIEN[k](l[k])).join(', ');

  // moi : celui qui porte le trait. autre : son adversaire dans cet echange.
  const CONDITIONS = {
    // vrai, faux, ou le nombre de fois que la regle compte : 0,5 pour un perso a moitie blesse, 2 pour deux K.O.
    toujours: () => true,
    nature: (x, regle) => regle.natures.includes(x.nature),
    moitie: (x) => x.moi.pv < x.moi.pvMax * MOITIE,
    loin: (x) => x.distance >= LOIN,
    entoure: (x) => x.voisins.length > 0,
    ciblePleine: (x) => x.autre.pv >= x.autre.pvMax,
    cibleMalade: (x) => Object.keys(x.autre.etats).some((k) => ETATS[k].type === 'malus'),
    contre: (x, regle) => regle.ids.includes(x.autre.id),
    contact: (x) => x.distance <= 1,
    seul: (x) => !x.voisins.length,
    cibleFaible: (x) => x.autre.pv < x.autre.pvMax * FAIBLE,
    superieur: (x) => x.autre.rang > x.moi.rang,
    grand: (x) => x.autre.grand, // une Legende ou un Souverain : pour ceux qui n'ont plus personne au-dessus d'eux
    fruit: (x) => Boolean(x.autre.fruit),
    simple: (x) => x.simple,
    technique: (x) => !x.simple,
    blesse: (x) => 1 - x.moi.pv / x.moi.pvMax,
    trophee: (x) => Math.min(FOIS_MAX, x.moi.trophees || 0),
    vengeance: (x) => Math.min(FOIS_MAX, x.tombes || 0),
  };

  /** Sa force, sa faiblesse, et ceux de ses talents qui se lisent pareil. */
  const traitsDe = (u) => (u.regles && u.regles.length ? [...u.traits.map(trait), ...u.regles] : u.traits.map(trait));
  const somme = (u, champ) => Object.keys(u.etats).reduce((s, k) => s + (ETATS[k][champ] || 0), 0);
  const produit = (u, champ) => Object.keys(u.etats).reduce((p, k) => p * (ETATS[k][champ] || 1), 1);
  const possede = (u, champ) => traitsDe(u).some((t) => t[champ]);
  /** L'elan que ses forces ajoutent a celui que son camp gagne au debut de son tour. */
  const elanDuTour = (u) => traitsDe(u).reduce((s, t) => s + (t.elanTour || 0), 0);
  const immunise = (u, etat) => traitsDe(u).some((t) => (t.immunise || []).includes(etat));
  const raison = (texte, facteur) => ({ texte, facteur, bon: facteur > 1 });

  /** Liens actifs pour `id` quand les personnages `ids` sont debout dans son equipe. grandit : ils comptent davantage a trois et a quatre, et ceux qui reunissent le plus de monde passent devant ; sinon ils valent toujours ce qu'ils valent a deux, et les liens `allie` ne comptent pas. */
  function liensDe(ids, id, grandit = true) {
    const presents = new Set(ids), nombre = (l) => l.membres.filter((m) => presents.has(m)).length;
    const siens = LIENS.filter((l) => l.membres.includes(id) && (grandit || !l.allie) && nombre(l) > 1);
    const liens = grandit ? siens.map((l) => [l, nombre(l)]).sort((a, b) => b[1] - a[1]).slice(0, LIENS_MAX).map(([l, n]) => TAILLES.get(l)[Math.min(n, 4) - 2]) : siens.slice(0, LIENS_MAX);
    const fache = RANCUNES.some((paire) => paire.includes(id) && paire.every((m) => presents.has(m)));
    return fache ? [...liens, RANCUNE] : liens;
  }

  const ensemble = (membres, a, b) => a !== b && membres.includes(a) && membres.includes(b);
  const jures = (a, b) => RANCUNES.some((paire) => ensemble(paire, a, b));
  const proches = (a, b) => !jures(a, b) && [...LIENS.filter((l) => !l.titre).map((l) => l.membres), ...PROCHES].some((m) => ensemble(m, a, b));

  /** Ce que `id` retrouve dans l'equipe `ids` : { proche, ennemi }, un personnage ou null. */
  const attache = (ids, id) => ({ proche: ids.find((m) => proches(m, id)) || null, ennemi: ids.find((m) => jures(m, id)) || null });

  /** Raisons venant d'un des deux camps. sens : 'inflige' pour l'attaquant, 'subit' pour la cible. */
  function raisonsDe(sens, x, liens) {
    const etats = Object.keys(x.moi.etats).filter((k) => ETATS[k][sens]).map((k) => raison(ETATS[k].nom, ETATS[k][sens]));
    const traits = traitsDe(x.moi).filter((t) => t[sens]).map((t) => ({ nom: t.nom, fois: Number(CONDITIONS[t[sens].si](x, t[sens])), facteur: t[sens].facteur })).filter((t) => t.fois > 0.01).map((t) => raison(t.nom, 1 + (t.facteur - 1) * t.fois));
    return [...etats, ...traits, ...liens.filter((l) => l[sens]).map((l) => raison(l.nom, l[sens]))];
  }

  /**
   * Tout ce que les bonus et malus changent quand a frappe c.
   * x : { nature, simple, distance, tombes, voisins (allies au contact de a), proches (allies au contact de c), liensA, liensC }
   */
  function raisons(a, c, x) {
    // une seule aura compte de chaque cote, la meilleure
    const auras = x.voisins.flatMap(traitsDe).filter((t) => t.aura).sort((m, n) => n.aura - m.aura).slice(0, 1).map((t) => raison(t.nom, t.aura)), abris = (x.proches || []).flatMap(traitsDe).filter((t) => t.abrite).sort((m, n) => m.abrite - n.abrite).slice(0, 1).map((t) => raison(t.nom, t.abrite));
    return [...raisonsDe('inflige', { ...x, moi: a, autre: c }, x.liensA), ...auras, ...raisonsDe('subit', { ...x, moi: c, autre: a }, x.liensC), ...abris];
  }

  /** Bonus de position (dos, flanc) corrige par les traits de la cible. */
  function position(c, texte, facteur, dos) {
    if (possede(c, 'vigilant')) return traitsDe(c).filter((t) => t.couvert).map((t) => raison(t.nom, t.couvert));
    const plus = dos ? c.traits.map(trait).filter((t) => t.dos).map((t) => raison(t.nom, t.dos)) : [];
    return [raison(texte, facteur), ...plus];
  }

  /** Duree d'un etat donne par { traits, regles }, avant les particularites de la cible. */
  const dureeDonnee = (donneur, etat) => ETATS[etat].duree + (ETATS[etat].type === 'bonus' && !ETATS[etat].fixe && possede(donneur, 'donPlus') ? 1 : 0);

  /**
   * Les etats de c quand `etat` lui arrive pour `tours` tours. Un etat et son contraire s'usent l'un l'autre, tour pour tour : le plus long reste, pour la difference.
   * Le meme etat, repose, n'est jamais raccourci. rendus : tours rendus a ce qui reste, voir poser.
   * Renvoie { etats, suite }, suite = ce qu'il faut montrer : { etatPose, tours }, { annule } si les deux s'effacent, { annule, etatPose, tours } si le nouveau l'emporte, { use, tours } si l'ancien tient encore.
   */
  function peser(c, etat, tours, rendus = 0) {
    const { contraire } = ETATS[etat], face = (contraire && c.etats[contraire]) || 0, reste = tours - face;
    if (reste < 0) return { etats: { ...c.etats, [contraire]: rendus - reste }, suite: { use: contraire, tours: -reste } };
    const etats = Object.fromEntries(Object.entries(c.etats).filter(([k]) => k !== contraire)), annule = face ? { annule: contraire } : {};
    return reste ? { etats: { ...etats, [etat]: Math.max(etats[etat] || 0, reste + rendus) }, suite: { ...annule, etatPose: etat, tours: reste } } : { etats, suite: annule };
  }

  /** a pose un etat sur c. Renvoie { etats, suite }, comme peser, ou suite = { immunise }. */
  function poser(a, c, etat) {
    if (immunise(c, etat)) return { etats: c.etats, suite: { immunise: etat } };
    const e = ETATS[etat], tours = dureeDonnee(a, etat) + (e.type === 'malus' && etat !== 'sonne' && possede(c, 'malusPlus') ? 1 : 0);
    // un bonus sur soi-meme : la fin du tour en cours retire deja un tour, on le rend a ce qui reste, sauf a la regeneration et au saignement, qui agissent a ce moment-la
    return peser(c, etat, tours, a.uid === c.uid && e.type === 'bonus' && !e.regen ? 1 : 0);
  }

  /** Ce qui multiplie les soins de u. */
  const soinsDe = (u) => u.traits.map(trait).reduce((p, t) => p * (t.soins || 1), 1);

  /** Part des PV rendue a chaque tour. */
  const regenDe = (u, liens) => somme(u, 'regen') + [...traitsDe(u), ...liens].reduce((s, x) => s + (x.regen || 0), 0);

  /** Combien de fois cette condition est remplie : 0, 1, ou une part. */
  const compter = (si, x) => Number(CONDITIONS[si](x, {})), malade = (u) => CONDITIONS.cibleMalade({ autre: u });
  /** Les etats de u, sans ceux de ce type. */
  const sansType = (u, type) => Object.fromEntries(Object.entries(u.etats).filter(([k]) => ETATS[k].type !== type));
  /** Sa Zone, s'il y est : ce qui remet ses etats a neuf ne l'en sort pas. */
  const transe = (u) => Object.fromEntries(Object.entries(u.etats).filter(([k]) => ETATS[k].type === 'transe'));

  return { peser, poser, compter, malade, sansType, transe, FLECHE, PACTE, ETATS, TRAITS, GRANDIT, auRang, trait, soinsDe, LIENS, RANCUNES, LIENS_MAX, attache, texteLien, liensDe, raison, raisons, position, somme, produit, possede, elanDuTour, immunise, dureeDonnee, regenDe };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = BONUS;
