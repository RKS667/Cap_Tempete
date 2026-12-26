// La vie a bord : les postes tenus par ceux de la reserve, et les pieces de navire trouvees sur les iles. Fonctions pures.
// p.bord : { salles, postes, pieces, montees }. Rien n'est range dans p.navire : une version plus ancienne du jeu sait donc encore ouvrir la partie.
var BORD = (function (D, GENS) {
  'use strict';

  const VIDE = Object.freeze({ salles: {}, postes: {}, pieces: {}, montees: [] });
  const de = (p) => ({ ...VIDE, ...p.bord }), avec = (p, plus) => ({ ...p, bord: { ...de(p), ...plus } });

  // --- postes ------------------------------------------------------------------------
  // La salle ou chacun est a sa place, et pourquoi. Les raisons suivent ce qu'on sait d'eux ; les mots sont ceux du jeu.
  const METIERS = {
    marine_recrue: ['canons', 'Exercice de tir tous les matins, à six heures précises.'], marine_sabreur: ['forge', 'Il affûte toutes les lames du bord, par ordre de taille.'],
    pirate_recrue: ['cale', 'Il porte. Il porte très bien.'], pirate_tireur: ['canons', 'Il ne rate que les mouettes.'],
    hache: ['coque', 'Un charpentier, au fond, c\'est quelqu\'un qui a une hache.'], arbalete: ['vigie', 'Il voit loin et ne dit que l\'essentiel.'],
    revolutionnaire: ['hamacs', 'Un moine à bord : on jure moins et on dort mieux.'], revo_tireur: ['vigie', 'Ses corbeaux font la ronde. Le mât est à eux.'],
    luffy: ['proue', 'C\'est sa place. Personne n\'essaie de la lui prendre.'], zoro: ['vigie', 'Il y monte ses haltères, et il y dort.'],
    nami: ['cartes', 'Elle dessine la mer comme d\'autres respirent.'], prince: ['cuisine', 'Personne ne quitte sa table le ventre vide. C\'est une question d\'honneur.'],
    bellamy: ['vigie', 'Un bond, et il est en haut du mât.'], smoker: ['canons', 'Deux cigares allumés du matin au soir : jamais à court de mèche.'],
    crocodile: ['cale', 'Il a tenu un casino. Les comptes tombent juste, surtout les siens.'], sabo: ['forge', 'Il redresse une plaque d\'acier à mains nues, puis il la chauffe.'],
    ace: ['forge', 'Le foyer ne s\'éteint plus depuis qu\'il est là.'], law: ['infirmerie', 'Chirurgien de métier. Il reste calme, ce qui inquiète tout le monde.'],
    marco: ['infirmerie', 'Il a longtemps soigné tout un équipage. Ses flammes aident, ses conseils aussi.'], ivankov: ['infirmerie', 'Ses piqûres remettent n\'importe qui debout. On évite de demander comment.'],
    katakuri: ['vigie', 'Il annonce les navires avant qu\'ils n\'apparaissent.'], kuma: ['hamacs', 'D\'une paume, il chasse la fatigue. Où elle va, mieux vaut ne pas y être.'],
    dragon: ['cartes', 'Il sait toujours d\'où viendra le vent.'], mihawk: ['vigie', 'Rien ne lui échappe, à l\'horizon comme dans la soute.'],
    shanks: ['proue', 'Des gens montent à bord rien que pour trinquer avec lui.'], rayleigh: ['coque', 'Il a passé des années à préparer des coques pour les fonds marins.'],
    garp: ['canons', 'Il lance les boulets à la main. Le canon en est vexé.'], sengoku: ['cartes', 'Il prévoit trois coups d\'avance, et une chèvre le conseille.'],
    akainu: ['forge', 'La forge n\'a plus besoin de charbon.'], barbe_blanche: ['hamacs', 'Il veille sur l\'équipage comme sur ses enfants. Même les vétérans dorment mieux.'],
    big_mom: ['cuisine', 'Elle goûte tout. Il suffit de cuisiner pour trente.'], roger: ['proue', 'On parle de lui sur tous les quais. Les volontaires affluent.'],
    kaido: ['coque', 'Il est tombé de très haut, plusieurs fois. Côté solidité, il s\'y connaît.'], loki: ['cale', 'Un géant dans la cale : plus besoin de palan.'], ...GENS.postes,
  };
  const SEUL = 0.2, METIER = 0.5; // ce qu'un occupant ajoute a sa salle ; a sa place, il fait bien mieux
  const metier = (id) => METIERS[id][0], raison = (id) => METIERS[id][1];
  /** Qui tient le poste : { id, metier, libre } ou null. libre : faux s'il est au combat, le poste attend alors son retour. */
  function occupant(p, salle) { const id = de(p).postes[salle]; return id && p.equipage.some((m) => m.id === id) ? { id, metier: metier(id) === salle, libre: !p.equipe.includes(id) } : null; }
  /** Ce que vaut l'occupant : 0 personne, 1 quelqu'un, 2 quelqu'un du metier. */
  const tenue = (p, salle) => { const o = occupant(p, salle); return !o || !o.libre ? 0 : o.metier ? 2 : 1; };
  /** Valeur d'une salle avec son occupant. Une valeur entiere (elan, vitesse) ne gagne un point qu'avec quelqu'un du metier. */
  const renforcer = (v, entier, t) => (entier ? v + (t === 2 ? 1 : 0) : v * (1 + [0, SEUL, METIER][t]));
  /** Donne le poste a quelqu'un de l'equipage, qui quitte l'ancien. id null : le poste se libere. */
  function poster(p, salle, id) {
    if (id !== null && !p.equipage.some((m) => m.id === id)) return p; const autres = Object.entries(de(p).postes).filter(([s, qui]) => s !== salle && qui !== id);
    return avec(p, { postes: Object.fromEntries(id === null ? autres : [...autres, [salle, id]]) });
  }
  /** Ceux qui peuvent tenir ce poste, les gens du metier d'abord : [{ id, niveau, metier, ailleurs }]. ailleurs : la salle qu'ils quitteraient. */
  function candidats(p, salle) {
    const postes = Object.entries(de(p).postes), l = p.equipage.filter((m) => !p.equipe.includes(m.id)).map((m) => ({ id: m.id, niveau: m.niveau, metier: metier(m.id) === salle, ailleurs: (postes.find(([s, id]) => id === m.id && s !== salle) || [null])[0] }));
    return [...l].sort((a, b) => b.metier - a.metier || Boolean(a.ailleurs) - Boolean(b.ailleurs) || b.niveau - a.niveau);
  }

  // --- pieces ------------------------------------------------------------------------
  const pc = (v) => `${(Math.round(v * 1000) / 10).toString().replace('.', ',')} %`;
  // Ce que chaque effet dit, et comment il s'ajoute aux bonus de combat (voir REGLES.FAVEURS). Sans « joindre », il compte hors du combat.
  const plus = (cle) => (f, v) => ({ ...f, [cle]: f[cle] + v });
  const EFFETS = {
    atk: { texte: (v) => `+${pc(v)} de dégâts`, joindre: plus('atk') }, pv: { texte: (v) => `+${pc(v)} de PV`, joindre: plus('pv') }, def: { texte: (v) => `+${pc(v)} de défense`, joindre: plus('def') },
    vit: { texte: (v) => `+${v} en vitesse`, joindre: plus('vit') }, mouvement: { texte: (v) => `+${v} case de déplacement`, joindre: plus('mouvement') }, elan: { texte: (v) => `+${v} élan au début de chaque combat`, joindre: plus('elan') },
    entrave: { texte: (v) => `les ennemis commencent avec ${v} élan de moins`, joindre: (f, v) => ({ ...f, elanEnnemi: f.elanEnnemi - v }) }, elanKo: { texte: (v) => `chaque K.O. rapporte ${v} élan de plus`, joindre: plus('elanKo') },
    regen: { texte: (v) => `chacun récupère ${pc(v)} de ses PV à chaque tour`, joindre: plus('regen') }, abri: { texte: (v) => (v >= 1 ? 'la marée et les braises ne te blessent plus' : `la marée et les braises blessent ${pc(v)} de moins`), joindre: (f, v) => ({ ...f, terrain: f.terrain * (1 - v) }) },
    choc: { texte: (v) => `pousser un ennemi contre un obstacle fait ${pc(v)} de dégâts en plus`, joindre: plus('choc') }, dos: { texte: (v) => `+${pc(v)} de dégâts dans le dos`, joindre: plus('dos') },
    survie: { texte: (v) => (v > 1 ? `${v} fois par combat, un des tiens survit à un coup mortel` : 'une fois par combat, un des tiens survit à un coup mortel'), joindre: plus('survie') }, bordee: { texte: (v) => `la bordée d'ouverture retire ${pc(v)} de PV en plus`, joindre: plus('bordee') },
    garde: { texte: () => 'ton équipe commence protégée', joindre: (f) => ({ ...f, etat: 'bouclier' }) },
    ecus: { texte: (v) => `+${pc(v)} de berrys gagnés` }, xp: { texte: (v) => `+${pc(v)} d'expérience` }, attrait: { texte: (v) => `+${pc(v)} de Légendes à la taverne` }, tarif: { texte: (v) => `les tournées coûtent ${pc(v)} de moins` }, bois: { texte: (v) => `+${v} planche${v > 1 ? 's' : ''} dans chaque coffre` },
  };
  // Une piece par ile. effet : une valeur par niveau de piece, ou une seule si elle ne change pas.
  const PIECES = {
    ancres: { nom: 'Ancre de famille', effet: { def: [0.05, 0.08, 0.12] } }, carillon: { nom: 'Figure de proue du Merry', effet: { vit: [1, 2, 3] } }, tonneaux: { nom: 'Butin de Buggy', effet: { ecus: [0.08, 0.12, 0.18] } },
    baratie: { nom: 'Soupière du Baratie', effet: { regen: [0.007, 0.011, 0.016] } }, lanterne: { nom: 'Tonneau des promesses', effet: { xp: [0.06, 0.1, 0.15] } }, salines: { nom: 'Gourde de Kureha', effet: { pv: [0.04, 0.06, 0.09] } }, semaphore: { nom: 'Mandariniers de Bell-mère', effet: { elan: [1, 1, 2] } },
    ambrelune: { nom: 'Bulle de Sabaody', effet: { attrait: [0.003, 0.005, 0.008] } }, sablier: { nom: 'Sablier de caravanier', effet: { entrave: [1, 1, 2] } }, voliere: { nom: 'Dial à souffle', effet: { dos: [0.08, 0.12, 0.18] } },
    veilleurs: { nom: 'Œil de granit', effet: { bordee: [0.02, 0.03, 0.05] } }, coques: { nom: 'Bois tombé du ciel', effet: { pv: [0.05, 0.08, 0.12] } }, forge: { nom: 'Corne de démon', effet: { choc: [0.4, 0.7, 1] } },
    marmites: { nom: 'Marmite sans fond', effet: { regen: [0.008, 0.012, 0.018] } }, bastion: { nom: 'Ancre de poche du Moby Dick', effet: { def: [0.07, 0.11, 0.16] } }, brumes: { nom: 'Lanterne de Spoil', effet: { garde: [1], def: [0, 0.03, 0.06] } },
    serre: { nom: 'Fontaine de pont', effet: { regen: [0.01, 0.015, 0.022] } }, duel: { nom: 'Trois lames croisées', effet: { atk: [0.04, 0.06, 0.09] } }, golfe: { nom: 'Masque à gaz', effet: { abri: [0.5, 0.75, 1] } },
    cratere: { nom: 'Galet de lave tiède', effet: { atk: [0.05, 0.075, 0.11] } }, oeil: { nom: 'Rose du calme', effet: { mouvement: [1], vit: [0, 1, 2] } },
    passe: { nom: 'Oreiller de granit', effet: { survie: [1, 1, 2] } }, miroirs: { nom: 'Conque à signaux', effet: { bordee: [0.03, 0.045, 0.07] } }, treille: { nom: 'Écaille de la première mue', effet: { tarif: [0.08, 0.12, 0.2] } },
    fonderie: { nom: 'Coq en sucre', effet: { vit: [2, 3, 4] } }, col: { nom: 'Bouton de manteau géant', effet: { elan: [1, 2, 2], elanKo: [0, 0, 1] } }, marche: { nom: 'Sac de fée', effet: { ecus: [0.12, 0.18, 0.26], bois: [0, 1, 1] } },
    quilles: { nom: 'Masque de tengu', effet: { pv: [0.05, 0.08, 0.12], def: [0.03, 0.05, 0.08] } }, plateau: { nom: 'Cloche de brume', effet: { elanKo: [1, 1, 2] } }, craie: { nom: 'Dent de craie', effet: { choc: [0.6, 1, 1.5], bois: [1, 1, 2] } },
    citadelle: { nom: 'Plaque du Rocketman', effet: { def: [0.06, 0.09, 0.13], vit: [1, 1, 2] } }, gueule: { nom: 'Clou de la première porte', effet: { atk: [0.06, 0.09, 0.13] } }, balise: { nom: 'Pile de poche du docteur', effet: { atk: [0.04, 0.06, 0.08], pv: [0.04, 0.06, 0.08], xp: [0.05, 0.08, 0.12] } },
  };
  const NIVEAUX = 3, RENFORTS = [{ ecus: 180, planches: 12 }, { ecus: 640, planches: 30 }]; // du niveau 1 au 2, puis du 2 au 3
  const niveauDe = (p, cle) => de(p).pieces[cle] || 0, possede = (p, cle) => niveauDe(p, cle) > 0;
  /** Ce que fait une piece a ce niveau : [[effet, valeur]]. */
  const effetsDe = (cle, niveau) => Object.entries(PIECES[cle].effet).map(([e, l]) => [e, l[Math.min(l.length, niveau) - 1]]).filter(([, v]) => v);
  const majuscule = (t) => t[0].toUpperCase() + t.slice(1);
  const texte = (cle, niveau) => majuscule(effetsDe(cle, niveau).map(([e, v]) => EFFETS[e].texte(v)).join(', ')) + '.';
  /** Range une piece trouvee sur son ile. Une seconde fois : rien ne change. */
  const trouver = (p, cle) => (Object.hasOwn(PIECES, cle) && !possede(p, cle) ? avec(p, { pieces: { ...de(p).pieces, [cle]: 1 } }) : p);
  /** Monte une piece, ou la retire. places : emplacements du navire. */
  function monter(p, cle, places) {
    const { montees } = de(p); if (montees.includes(cle)) return avec(p, { montees: montees.filter((c) => c !== cle) });
    return possede(p, cle) && montees.length < places ? avec(p, { montees: [...montees, cle] }) : p;
  }
  /** Prochain renfort : { niveau, ecus, planches, texte, bloque } ou null si la piece est au maximum. */
  function renfort(p, cle) {
    const n = niveauDe(p, cle), cout = n && RENFORTS[n - 1]; if (!cout) return null;
    return { niveau: n + 1, ...cout, texte: texte(cle, n + 1), bloque: p.ecus < cout.ecus ? 'Pas assez de berrys' : (p.planches || 0) < cout.planches ? 'Pas assez de planches' : null };
  }
  function renforcerPiece(p, cle) { const r = renfort(p, cle); return !r || r.bloque ? p : avec({ ...p, ecus: p.ecus - r.ecus, planches: p.planches - r.planches }, { pieces: { ...de(p).pieces, [cle]: r.niveau } }); }
  const actives = (p) => de(p).montees.filter((c) => possede(p, c)).flatMap((c) => effetsDe(c, niveauDe(p, c)));
  /** Ajoute aux bonus de combat ceux des pieces montees. */
  const joindre = (p, faveurs) => actives(p).reduce((f, [e, v]) => (EFFETS[e].joindre ? EFFETS[e].joindre(f, v) : f), faveurs);
  /** Total d'un effet hors combat : ecus, xp, attrait, tarif, bois. */
  const somme = (p, effet) => actives(p).reduce((s, [e, v]) => s + (e === effet ? v : 0), 0);

  // --- sauvegarde --------------------------------------------------------------------
  const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  function valide(b, salles) {
    if (b === undefined) return true; if (!objet(b)) return false; const { salles: s = {}, postes = {}, pieces = {}, montees = [] } = b;
    return objet(s) && Object.entries(s).every(([k, v]) => salles[k] && Number.isInteger(v) && v >= 0 && v <= salles[k]) && objet(postes) && Object.entries(postes).every(([k, id]) => salles[k] && Object.hasOwn(METIERS, id))
      && objet(pieces) && Object.entries(pieces).every(([k, v]) => Object.hasOwn(PIECES, k) && Number.isInteger(v) && v >= 1 && v <= NIVEAUX) && Array.isArray(montees) && montees.every((k) => Object.hasOwn(PIECES, k));
  }

  return { VIDE, de, avec, METIERS, SEUL, METIER, metier, raison, occupant, tenue, renforcer, poster, candidats, EFFETS, PIECES, NIVEAUX, RENFORTS, niveauDe, possede, effetsDe, texte, trouver, monter, renfort, renforcerPiece, joindre, somme, valide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = BORD;
