// Debarquer a pied sur une ile de la campagne : fouille, bandes, recrue, veillee, puis le gardien, qui est le combat de l'ile. Fonctions pures.
// p : la partie. p.escale : { ile, zone, pos, entree, battus, entrain, combat } pendant une visite. p.lieux[ile] : ce qui y est fait pour de bon.
// Une ile ecrite a la main (js/contrees.js) a une ou plusieurs zones et une histoire. p.escale.zone reste vide quand il n'y en a qu'une.
var ESCALE = (function (D, R, P, PLANS, DONS, ARENES, CONTREES, RECIT, APTITUDES, N, EPREUVES, VOIX, EVOLUTIONS, RECRUES_SAGA, RIVAUX, SAGA, FRUITIER, DANGER, TREMPES, ETOILES, PHASES, ENIGMES, ROULEMENT) {
  'use strict';

  const ELAN_SURPRISE = 2, ELAN_VEILLEE = 1, PART_BANDE = 0.45, RANG_BOIS = 7;
  // dons : ceux qui permettent d'ouvrir, du plus naturel au plus malin.
  const OBSTACLES = {
    R: { nom: 'Rocher', dons: ['poigne'], ferme: 'Un rocher barre le passage. Il faudrait quelqu\'un de Poigne pour le pousser.', geste: 'Pousser le rocher', ouvert: 'le rocher roule sur le côté.', son: 'roche' },
    V: { nom: 'Ronces', dons: ['lame', 'feu'], ferme: 'Des ronces épaisses comme le bras. Il faudrait une Lame pour les trancher, ou une Flamme.', geste: 'Dégager les ronces', ouvert: 'les ronces tombent d\'un seul coup.', son: 'lame' },
    S: { nom: 'Grille', dons: ['ruse', 'bond'], ferme: 'Une grille, une serrure rouillée. Il faudrait quelqu\'un de Ruse pour la crocheter, ou un bon Bond pour l\'ouvrir de l\'autre côté.', geste: 'Ouvrir la grille', ouvert: 'la grille s\'ouvre en grinçant.', son: 'verrou' },
    gouffre: { nom: 'Une passerelle rompue', dons: ['bond'], ferme: 'Deux poteaux, une corde qui pend, et trop d\'eau entre les deux. Il faudrait quelqu\'un capable d\'un sacré Bond.', geste: 'Retendre la passerelle', ouvert: 'la passerelle est retendue.', son: 'recrue' },
    mur: { nom: 'Un mur qui sonne creux', dons: ['flair'], ferme: '', geste: 'Pousser la pierre', ouvert: 'la pierre pivote sans un bruit.', son: 'roche' },
  };
  const TYPES = { rocher: 'R', ronces: 'V', grille: 'S' }, obstacleDe = (o) => OBSTACLES[TYPES[o.type] || o.type || o.lettre];
  const LETTRES = ['R', 'V', 'S'];
  // Mots laisses sur les iles par ceux qui y sont passes.
  const MOTS = [
    'Si tu lis ça, tu as trouvé l\'endroit où je m\'assieds. Laisse-le propre.', 'Compté les vagues jusqu\'à dix mille. J\'ai perdu le fil à cause d\'un crabe.', 'Le chef dit que demain on part. Il le dit depuis mars.',
    'Ne touche pas aux barils. Je répète pour le nouveau : ne touche PAS aux barils.', 'Échange sabre ébréché contre chaussettes sèches. Sérieux seulement.', 'J\'ai caché ma part là où personne ne creuse. Moi non plus, je ne sais plus où.',
    'La grille grince. On l\'a huilée. Maintenant elle chante.', 'À la relève : le café est mauvais, la vue est belle, l\'inverse serait pire.', 'Mon équipage est parti sans moi. Je leur laisse une semaine d\'avance.',
    'Quelqu\'un a gravé un cœur ici. On enquête. C\'est le cuisinier.', 'Celui qui garde le drapeau dort debout. Passe par derrière.', 'Trois jours sans vent. On a organisé une course d\'escargots. J\'ai perdu mon sabre.',
  ];
  // Ce qu'on se raconte autour du feu.
  const VEILLEES = [
    'On fait griller du poisson. Personne ne parle de demain, et c\'est très bien.', 'Quelqu\'un chante faux. Tout le monde reprend.', 'On compte les étoiles. Il en manque une, ou alors c\'est un phare.',
    'Le ragoût a pris feu, puis le cuisinier, un peu. On rit encore.', 'Une partie de dés, deux tricheurs, aucune preuve.', 'On répare une voile en silence. Le fil suffit juste.', 'Chacun raconte sa pire tempête. Celle d\'aujourd\'hui arrive troisième.',
  ];
  const TROUPES = [[1, ['marine_recrue', 'pirate_recrue', 'pirate_tireur']], [3, ['hache', 'arbalete', 'marine_sabreur', 'pirate_tireur']], [7, ['hache', 'arbalete', 'marine_sabreur', 'pirate_tireur', 'pirate_recrue', 'marine_recrue']]];
  // A partir de ce niveau, quelqu'un de connu mene la bande, s'il est chez lui sur cette ile (RIVAUX) ; sinon, la foule du lieu se mene toute seule.
  const NIVEAU_MENEUR = 17;

  // --- l'ile ------------------------------------------------------------------
  const rangIle = (i) => D.ILES.indexOf(i), cartes = new Map();
  /** Le plan a parcourir : { nom, biome, texte, plan, rencontres } d'une ile generee, ou la zone demandee d'une ile ecrite a la main. */
  function lieu(idIle, zone) {
    const c = CONTREES.lire(idIle); if (c) return c.zones[zone || c.debut]; if (cartes.has(idIle)) return cartes.get(idIle);
    const i = P.ile(idIle), k = rangIle(i), cours = i.niveau < 4 ? [LETTRES[k % 3]] : [LETTRES[k % 3], LETTRES[(k + 1) % 3]];
    const l = { nom: i.nom, biome: i.biome, texte: i.texte, rencontres: { 1: 'duel' }, plan: PLANS.generer(k + 1, { bandes: i.niveau < 3 ? 1 : i.niveau < 9 ? 2 : 3, cours, rencontre: i.niveau >= 3 && k % 2 === 0 }) }; cartes.set(idIle, l); return l;
  }
  const lire = (idIle, zone) => PLANS.lire(lieu(idIle, zone));
  /** Le lieu ou l'on est, tel qu'il est en ce moment : son histoire peut avoir leve la brume, ou vide les canaux. */
  const sol = (p) => { const l = lieu(p.escale.ile, p.escale.zone); return l.eclaircie && RECIT.vrai(p, p.escale.ile, l.eclaircie.si) ? l.eclaircie.lieu : l; };
  const seule = (c) => Object.keys(c.zones).length === 1, zoneDe = (p) => { const c = CONTREES.lire(p.escale.ile); return p.escale.zone || (c ? c.debut : undefined); };
  /** Ce qui remplit l'air du lieu quand son heure est venue (js/ciels.js), ou null. Un lieu peut en avoir plusieurs : la premiere possible l'emporte. */
  const fete = (p) => { const { fete: l = [] } = lieu(p.escale.ile, p.escale.zone), f = [].concat(l).find((x) => RECIT.vrai(p, p.escale.ile, x.si)); return f ? f.genre : null; };
  /** De combien de degres penche le lieu ou l'on est. `pente` : un nombre, ou une liste de { si, vaut } finie par un nombre. */
  /** Quelqu'un a-t-il vole l'ombre du capitaine ? sansOmbre, sur l'ile : des listes de conditions ; il suffit que l'une d'elles soit vraie. */
  const sansOmbre = (p) => { const c = CONTREES.lire(p.escale.ile); return Boolean(c && c.sansOmbre && c.sansOmbre.some((si) => RECIT.vrai(p, p.escale.ile, si))); };
  const penche = (p) => { const l = [].concat(lieu(p.escale.ile, p.escale.zone).pente || 0), v = l.find((x) => typeof x === 'number' || RECIT.vrai(p, p.escale.ile, x.si)); return typeof v === 'number' ? v : v ? v.vaut : 0; };
  let derniere = {}, relue = {}; // le dernier plan change par une epreuve : { lue, faite, vue } ; relue : le dernier etat d'enigme verifie, { d, brut, e }
  /** Le plan ou l'on est, tel que l'epreuve de l'ile l'a change. */
  function ici(p) {
    const lue = PLANS.lire(sol(p)), d = epreuveIci(p); if (!d || !['caisses', 'ponts'].includes(d.genre)) return lue; const faite = d.enigme ? etatEnigme(p) : epreuveFaite(p, p.escale.ile, d);
    if (derniere.lue !== lue || derniere.faite !== faite) derniere = { lue, faite, vue: (d.enigme ? ENIGMES : EPREUVES).deplacer(d, faite, lue) }; return derniere.vue;
  }
  const zonesDe = (idIle) => { const c = CONTREES.lire(idIle); return c ? Object.keys(c.zones) : [undefined]; };
  const zoneOu = (idIle, cle) => zonesDe(idIle).find((z) => lire(idIle, z).objets.some((o) => o.cle === cle));
  /** Un objet de l'ile : dans la zone ou l'on est d'abord, sinon ailleurs. */
  const objetDe = (p, cle) => ici(p).objets.find((o) => o.cle === cle) || lire(p.escale.ile, zoneOu(p.escale.ile, cle)).objets.find((o) => o.cle === cle);

  // --- etat des lieux -------------------------------------------------------------
  // --- epreuves ------------------------------------------------------------------------
  // Chaque ile a la sienne, sur sa premiere carte. Un autre lieu peut en avoir une aussi, dans l'histoire : zones.x.epreuve, avec le `fait` qu'elle donne.
  const EPREUVE = 'epreuve', epreuveDe = (idIle, zone) => { const c = CONTREES.lire(idIle); return (c && (!zone || zone === c.debut ? c.epreuve : c.zones[zone].epreuve)) || null; }, epreuveIci = (p) => epreuveDe(p.escale.ile, p.escale.zone), faitDe = (d) => d.fait || EPREUVE;
  const epreuveFaite = (p, idIle, d) => RECIT.faitsDe(p, idIle).includes(d ? faitDe(d) : EPREUVE);
  /** L'epreuve qui attend l'equipage ici, ou null si l'ile n'en a pas, si elle est faite, ou si son heure n'est pas venue. */
  function epreuve(p) { const d = epreuveIci(p); return d && !epreuveFaite(p, p.escale.ile, d) && RECIT.vrai(p, p.escale.ile, d.si) ? d : null; }
  /** Toucher cet objet la reussit-il ? */
  const attendue = (p, o) => { const d = o.jeu ? epreuve(p) : null; return Boolean(d) && (d.enigme ? ENIGMES : EPREUVES).geste(d, o, ici(p)); };
  // Un casse-tete garde ou l'on en est dans p.escale.enigme, le temps de la visite. Avant qu'on en parle il est comme au debut, mais les ponts sont baisses : il ne gene personne. Un etat qu'on ne comprend plus (l'ile a change depuis) repart du debut.
  const bornes = new Map(), borne = (d, quand, lue) => { const l = bornes.get(d) || {}; if (!l[quand]) { l[quand] = ENIGMES[quand](d, lue); bornes.set(d, l); } return l[quand]; }, enigmeIci = (p) => { const d = epreuveIci(p); return d && d.enigme ? d : null; };
  function etatEnigme(p) {
    const d = enigmeIci(p), nu = PLANS.lire(sol(p)), brut = p.escale.enigme; if (!epreuve(p)) return borne(d, epreuveFaite(p, p.escale.ile, d) || d.genre === 'ponts' ? 'fini' : 'debut', nu); if (!brut) return borne(d, 'debut', nu);
    if (relue.d !== d || relue.brut !== brut) relue = { d, brut, e: ENIGMES.valide(d, nu, brut) ? brut : borne(d, 'debut', nu) }; return relue.e;
  }
  const jouerEnigme = (p, e) => ({ ...p, escale: { ...p.escale, enigme: e } }), enigmeFaite = (p) => { const d = enigmeIci(p); return d && epreuveFaite(p, p.escale.ile, d) ? d : null; };
  /** L'epreuve est reussie, une fois pour toutes. Renvoie le meme bilan qu'une scene. */
  function reussir(p) { const { ile } = p.escale, c = CONTREES.lire(ile), d = epreuve(p); if (!d) return { p, texte: '' }; const { jeu, jeux, enigme, ...escale } = p.escale, r = RECIT.appliquer(c, { ...p, escale }, ile, [{ fait: faitDe(d) }, ...d.puis]); return { ...r, p: degager(r.p), texte: '', pages: [{ id: null, nom: d.nom, texte: d.bravo }] }; }
  /** Ce que l'epreuve montre d'un objet : { allume, ouvert, angle }, ou null. */
  const aspect = (p, o) => { const d = o.jeu ? epreuveIci(p) : null; return !d ? null : d.enigme ? ENIGMES.aspect(d, etatEnigme(p), o, ici(p)) : EPREUVES.aspect(d, epreuveFaite(p, p.escale.ile, d), o); };

  const VIVANTS = ['bande', 'gardien', 'rencontre', 'pnj', 'repere', 'passage']; // ceux-la ne font pas partie du decor d'un combat
  const PART_PLUME = 0.6; // part des trouvailles d'une ile a faire pour accorder la plume du veille-cap
  const DURABLES = ['coffre', 'cachette', 'carnet', 'rencontre', 'obstacle'];
  const faitsDe = (p, idIle) => RECIT.lieuxDe(CONTREES.lire(idIle), p, idIle);
  const fait = (p, cle) => faitsDe(p, p.escale.ile).includes(cle) || p.escale.battus.includes(cle);
  const conquise = (p) => p.gagnees.includes(p.escale.ile);
  const present = (p, o) => (!o.si || RECIT.vrai(p, p.escale.ile, o.si)) && !(o.jeu && epreuveIci(p) && !epreuveIci(p).enigme && EPREUVES.leurre(epreuveIci(p), o)), flaire = (p) => Boolean(APTITUDES.porteur(p, 'flair'));
  /** Faux quand l'objet a quitte l'ile. Une ile gagnee a sa revanche a chaque visite. */
  function actif(p, o) { return present(p, o) && !(['cachette', 'bande', 'gardien', 'rencontre', 'obstacle'].includes(o.genre) && fait(p, o.cle)) && !(o.genre === 'rencontre' && !aCroiser(p, p.escale.ile).length); } // personne a croiser : personne n'attend
  /** Ce qu'on voit : la croix demande la page, ou du flair ; une passerelle retendue reste en place. */
  const visible = (p, o) => (actif(p, o) || (o.type === 'gouffre' && present(p, o))) && (o.genre !== 'cachette' || ici(p).objets.some((q) => q.genre === 'carnet' && fait(p, q.cle)) || flaire(p) || calee(p));
  // Un coffre vide se remplit au bout d'une heure de vrai temps, jeu ferme compris. p.coffres : { 'ile/cle': [fois ouvert, quand] }. La fouille de l'ile, elle, reste faite.
  const REMPLIR = 60 * 60 * 1000, adresse = (ile, o) => `${ile}/${o.cle}`, fois = (p, ile, o) => ((p.coffres || {})[adresse(ile, o)] || [0])[0];
  /** Ce qui manque avant qu'il soit plein, en ms. Rien pour un coffre ouvert avant que cela existe, ni si l'horloge a recule. */
  function attente(p, ile, o, maintenant = Date.now()) { const c = (p.coffres || {})[adresse(ile, o)], reste = c ? c[1] + REMPLIR - maintenant : 0; return reste > 0 && reste <= REMPLIR ? reste : 0; }
  const ouvert = (p, o) => fait(p, o.cle) && !(o.genre === 'coffre' && !attente(p, p.escale.ile, o));
  /** Un brasero brule quand le recit le dit ; le drapeau de l'equipage flotte quand l'ile est gagnee. */
  /** Une lampe allumee, ou le drapeau de l'ile : alors on rend ses couleurs, { teinte, embleme }. */
  const allume = (p, o) => (o.genre === 'pavillon' ? hisse(p) && N.couleurs(p) : Boolean(o.allume) && RECIT.vrai(p, p.escale.ile, o.allume));
  /** Vrai si l'on peut agir dessus : pas sur un simple decor, ni sur un mur creux que personne n'a remarque. */
  const touchable = (p, o) => visible(p, o) && !['bande', 'passage', 'repere'].includes(o.genre) && !(o.genre === 'coffre' && ouvert(p, o)) && !(o.type === 'gouffre' && fait(p, o.cle)) && !(o.type === 'mur' && !flaire(p)) && !(o.genre === 'chose' && !attendue(p, o) && !sceneDe(p, o));
  /** Le drapeau de l'equipage flotte quand l'ile est gagnee et son gardien absent. */
  const REPRISE = 'reprise', hisse = (p) => conquise(p) && (p.escale.battus.some((x) => x === 'G1' || x === REPRISE) || !p.escale.revanche); // REPRISE : le grand nom du lieu a ete battu pendant cette visite, et le suivant est deja la
  /** Le lieu d'un combat, tel qu'on le voit en ce moment : { ile, objets, etats, x, y }, ou null si l'ile n'est pas ecrite a la main. */
  function theatre(p, o) {
    const ile = sol(p); if (!CONTREES.lire(p.escale.ile)) return null; const objets = PLANS.lire(ile).objets.filter((q) => !VIVANTS.includes(q.genre) && q.cle !== o.cle); // une bete du decor qui se bat n'y est plus
    return { ile, objets, etats: Object.fromEntries(objets.map((q) => { const a = aspect(p, q) || {}; return [q.cle, { visible: visible(p, q), ouvert: ouvert(p, q) || Boolean(a.ouvert), allume: allume(p, q) || Boolean(a.allume), angle: a.angle || 0 }]; })), x: o.x, y: o.y };
  }
  /** Le lieu du gardien, quand on l'affronte depuis la carte sans debarquer. */
  function theatreDuGardien(p, idIle) { const zone = zonesDe(idIle).find((z) => lire(idIle, z).objets.some((o) => o.genre === 'gardien')), q = debarquer(p, idIle), la = zone ? { ...q, escale: { ...q.escale, zone } } : q, o = ici(la).objets.find((x) => x.genre === 'gardien'); return o ? theatre(la, o) : null; }
  const noter = (p, cle) => RECIT.noterLieu(CONTREES.lire(p.escale.ile), p, p.escale.ile, cle);
  const ecarter = (p, cle) => ({ ...p, escale: { ...p.escale, battus: [...new Set([...p.escale.battus, cle])] } });

  /** Son heure n'est pas venue : l'histoire le fait attendre sur une ile qu'on n'a pas encore prise. On ne le croise pas ailleurs avant. */
  const tropTot = (p, id) => { const chezLui = RECRUES_SAGA.ileDe(id); return Boolean(chezLui) && !SAGA.prises(p).includes(chezLui); };
  /** Quelqu'un qu'on peut croiser et recruter ; plus personne quand ils sont tous a bord. */
  const RECRUES = D.JOUABLES.filter((id) => D.PERSOS[id].rang === 2), aCroiser = (p, idIle) => { const chezEux = RIVAUX.de(P.ile(idIle)).noms; return RECRUES.filter((id) => chezEux.includes(id) && !P.possede(p, id) && !RECRUES_SAGA.ids(idIle).includes(id) && !tropTot(p, id) && !P.ennemisDe(p, idIle).some((m) => m.id === id)); }; // quelqu'un du lieu, jamais tire dans tout le jeu
  /** Une trouvaille faite, ou une rencontre qui n'a plus lieu d'etre. */
  const trouvee = (p, idIle, o) => faitsDe(p, idIle).includes(o.cle) || (o.genre === 'rencontre' && !aCroiser(p, idIle).length);
  /** Part de l'ile deja fouillee, epreuve comprise : { faits, total }. */
  function fouille(p, idIle) { const l = zonesDe(idIle).flatMap((z) => lire(idIle, z).objets).filter((o) => DURABLES.includes(o.genre) && !o.hors), jeu = epreuveDe(idIle) ? 1 : 0; return { faits: l.filter((o) => trouvee(p, idIle, o)).length + (jeu && epreuveFaite(p, idIle) ? 1 : 0), total: l.length + jeu }; }

  /** Le veille-cap, sur une ile ou il reste des choses a trouver : { faits, besoin, reste, accordee }. Une ile assez fouillee accorde la plume, qui mene alors au reste. */
  function plume(p, idIle) {
    if (!(p.sac || []).includes('veillecap')) return null; const { faits, total } = fouille(p, idIle), besoin = Math.ceil(total * PART_PLUME);
    return faits < total ? { faits: Math.min(faits, besoin), besoin, reste: total - faits, accordee: faits >= besoin } : null;
  }
  /** Les coffres deja ouverts d'une ile : combien, combien sont pleins a nouveau, et dans combien de ms le prochain. */
  function coffres(p, idIle, maintenant = Date.now()) {
    const l = zonesDe(idIle).flatMap((z) => lire(idIle, z).objets).filter((o) => o.genre === 'coffre' && trouvee(p, idIle, o)), restes = l.map((o) => attente(p, idIle, o, maintenant)), vides = restes.filter(Boolean);
    return { total: l.length, pleins: l.length - vides.length, attente: vides.length ? Math.min(...vides) : 0 };
  }
  const calee = (p) => { const a = plume(p, p.escale.ile); return Boolean(a && a.accordee); };

  function debarquer(p, idIle) {
    const c = CONTREES.lire(idIle), { depart } = lire(idIle), gagnee = p.gagnees.includes(idIle), escale = { ile: idIle, pos: depart, battus: [], entrain: false, combat: null, revanche: gagnee, ...(c ? { ...(seule(c) ? {} : { zone: c.debut }), entree: depart } : {}) };
    return { ...(c && gagnee && !RECIT.faitsDe(p, idIle).length ? RECIT.noter(p, idIle, c.acquis) : p), escale: ROULEMENT.figer(escale) };
  }
  const quitter = (p) => ({ ...p, escale: null });
  const deplacer = (p, pos) => ({ ...p, escale: { ...p.escale, pos } });
  /** Ramene l'equipage a l'abri : a l'entree de la zone, ou au bateau. */
  /** Il nous a battus : on compte ses victoires, et il finit par faiblir, voir PARTIE.faiblesse. Un defi en Auto ne compte pas. */
  const ceder = (p, cle) => { const o = objetDe(p, cle); return o && sUse(p, o) ? { ...p, revanches: { ...p.revanches, [cleSeul(p, o)]: ((p.revanches || {})[cleSeul(p, o)] || 0) + 1 } } : p; };
  const auBateau = (p) => ({ ...p, escale: { ...p.escale, combat: null, pos: p.escale.entree || lire(p.escale.ile).depart } });
  /** Une page rechargee en plein combat ramene a l'abri. */
  const reprendre = (p) => (p.escale && p.escale.combat ? auBateau(p) : p);
  const engager = (p, cle) => ({ ...p, escale: { ...p.escale, combat: cle } });
  /** Passe dans une autre zone. vers : { zone, x, y }. note : faits du recit appris en chemin. Une porte que l'histoire n'a pas encore posee ne mene nulle part : on tomberait dans un lieu trop tot, sans moyen d'en ressortir. */
  function franchir(p, o) {
    const { note, vers } = o; if (!present(p, o) || close(p, o)) return p; const pos = { x: vers.x, y: vers.y }, q = note ? RECIT.noter(p, p.escale.ile, note) : p, { venues: _, ...escale } = q.escale; // venues : reste d'anciennes parties, du temps ou un lieu avait deux portes
    const dehors = (z) => !(CONTREES.lire(escale.ile).zones[z] || {}).interieur, rue = dehors(zoneDe(p)) && dehors(vers.zone), la = { ...escale, zone: vers.zone, pos, entree: pos }; return { ...q, escale: rue ? ROULEMENT.figer(la) : la }; // d'une rue a l'autre, la ville a pu changer
  }

  const estActif = (p) => (o) => actif(p, o), libre = (p, x, y) => PLANS.libre(ici(p), estActif(p), x, y), passe = (p, a, b) => PLANS.passe(ici(p), estActif(p), a, b);
  const chemin = (p, de, vers) => PLANS.chemin((x, y) => libre(p, x, y), de, vers), cheminVers = (p, de, vers) => PLANS.cheminVers(ici(p), estActif(p), de, vers);
  const ronde = (p, o, ms) => PLANS.ronde(ici(p), o, ms);

  // --- se reperer d'une zone a l'autre ----------------------------------------------------
  /** Vrai devant une porte sans issue, ou que rien n'a encore ouverte. */
  const close = (p, o) => !o.vers || Boolean(o.serrure && !RECIT.vrai(p, p.escale.ile, o.serrure));
  /** Ce qu'on lit sur une porte close, ou rien si elle s'ouvre. ferme : un texte, ou une liste de { si, texte } dont le premier vrai l'emporte. */
  function motFerme(p, o) { if (!close(p, o)) return ''; const l = [].concat(o.ferme || []).map((x) => (typeof x === 'string' ? { texte: x } : x)), q = l.find((x) => RECIT.vrai(p, p.escale.ile, x.si)); return q ? q.texte : 'Fermé.'; }
  /** Les portes du dehors, d'ici, pour leur banniere : { cle, nom, vue, mot, ferme, x, y, sens, haut }. Une rue de trois cases n'en fait qu'une, en son milieu. Une porte peut dire par ou elle part (cap) et comment (par) : un bateau. */
  const HAUT_PORTE = { bord: 3.5, porte: 3.1, sortie: 1.5 }, VERS = { ouest: 'Vers l\'ouest de l\'île', est: 'Vers l\'est de l\'île' };
  function annonces(p) {
    const c = CONTREES.lire(p.escale.ile), ou = zoneDe(p); if (!c || seule(c) || c.zones[ou].interieur) return [];
    const l = ici(p).objets.filter((o) => o.vers && o.vers.zone && o.vers.zone !== ou && !c.zones[o.vers.zone].interieur && visible(p, o)), cles = [...new Set(l.map((o) => o.chemin || o.cle))], milieu = (v) => (Math.min(...v) + Math.max(...v)) / 2;
    return cles.map((cle) => { const g = l.filter((o) => (o.chemin || o.cle) === cle), [o] = g, z = c.zones[o.vers.zone], f = z.affiche || {}, auBord = Boolean(o.sens) && o.cle.startsWith('entree_'); return { cle, nom: f.nom || z.nom, vue: f.vue || null, mot: f.mot || o.par || (auBord && VERS[o.sens]) || '', ferme: close(p, o), x: milieu(g.map((q) => q.x)), y: milieu(g.map((q) => q.y)), sens: o.sens || o.cap || 'nord', haut: HAUT_PORTE[auBord ? 'bord' : o.genre === 'porte' ? 'porte' : 'sortie'] }; });
  }
  const issues = (p, zone) => lire(p.escale.ile, zone).objets.filter((o) => o.vers && present(p, o) && !close(p, o));
  /** Porte ou passage a prendre, dans la zone ou l'on est, pour aller vers `but`. null si l'on y est deja. */
  function versZone(p, but) {
    const ou = zoneDe(p), vues = new Set([ou]); let file = issues(p, ou).map((o) => ({ premier: o, zone: o.vers.zone }));
    while (file.length) { const x = file.find((q) => q.zone === but); if (x) return x.premier; file.forEach((q) => vues.add(q.zone)); file = file.flatMap((q) => issues(p, q.zone).map((o) => ({ premier: q.premier, zone: o.vers.zone })).filter((x) => !vues.has(x.zone))); }
    return null;
  }
  /** Ce que montre la plume : une trouvaille d'ici, de preference a portee de pas, sinon la porte vers une zone ou il en reste. */
  function tresor(p) {
    const { ile } = p.escale, restes = (z) => lire(ile, z).objets.filter((o) => DURABLES.includes(o.genre) && present(p, o) && !trouvee(p, ile, o)), ici1 = restes(zoneDe(p)), pres = ici1.find((o) => cheminVers(p, p.escale.pos, o)); if (pres) return pres;
    return zonesDe(ile).filter((z) => z !== zoneDe(p) && restes(z).length).map((z) => versZone(p, z)).find(Boolean) || ici1[0] || null;
  }
  /** L'objet ou mene la quete suivie, ou une trouvaille quand il n'y a plus de quete et que la plume est calee : lui-meme s'il est dans la zone, sinon la porte qui en rapproche. Ce qui se prend ou s'attrape ici passe avant celui qui le demande. */
  function guide(p) {
    const c = CONTREES.lire(p.escale.ile), q = c && RECIT.suivie(c, p, p.escale.ile); if (!q) return calee(p) ? tresor(p) : null; const d = epreuve(p); if (d && q.fin.includes(faitDe(d))) { const la = d.enigme ? ENIGMES.viser(d, etatEnigme(p)) : EPREUVES.cible(d, ici(p)); if (la || !d.enigme) return la; } if (!q.ou) return null; const o = objetDe(p, q.ou); if (!present(p, o)) return null;
    const zone = zoneOu(p.escale.ile, q.ou); return zone === zoneDe(p) ? o : versZone(p, zone);
  }

  // --- adversaires ---------------------------------------------------------------------
  const grainePour = (p, o) => rangIle(P.ile(p.escale.ile)) * 97 + o.x * 31 + o.y * 7 + ((p.retours || {})[p.escale.ile] || 0) * 13;
  const MARQUES_BANDE = DONS.AU_HASARD.filter((m) => m !== 'c_grand'); // la seconde phase reste aux gardiens
  /** Les bandes sont un peu sous le gardien de leur ile : voir PALIERS, partie.js. */
  // Une bande est au palier de l'ile, moins un peu. Si l'on a debarque sur une ile deja gagnee, elle suit l'equipe, comme le chef qui a pris la place. Les duels et les troupes d'une quete ne se jouent qu'une fois : eux restent au palier.
  const sousPalier = (p) => Math.max(1, P.palier(P.ile(p.escale.ile)) - P.PALIERS.bande), niveauBande = (p) => (p.escale.revanche ? Math.max(1, P.niveauRetour(p, p.escale.ile) - P.PALIERS.bande) : sousPalier(p));
  const tailleBande = (n, g) => (n < 3 ? 2 : n < 12 ? 2 + g % 2 : n < 22 ? 3 : 3 + g % 2);
  const soldats = (p, n) => RIVAUX.bandes(P.ile(p.escale.ile)) || TROUPES.filter(([seuil]) => n >= seuil).pop()[1].map((id) => ({ id }));
  /** Une bande : deux a quatre adversaires, montes en grade avec leur niveau. Le meneur porte parfois une marque de champion. */
  function bande(p, o) {
    const n = niveauBande(p), g = grainePour(p, o), liste = soldats(p, n), taille = tailleBande(n, g), marque = n >= 6 && g % 3 === 0 ? MARQUES_BANDE[Math.floor(g / 3) % MARQUES_BANDE.length] : null;
    const i = P.ile(p.escale.ile), attend = P.ennemisDe(p, i.id).map((m) => m.id), meneurs = RIVAUX.de(i).seuls || n < NIVEAU_MENEUR ? [] : RIVAUX.de(i).noms.filter((id) => !P.possede(p, id) && !attend.includes(id)); // jamais le gardien ni les siens, qui attendent plus loin
    const qui = (k) => (k === 0 && meneurs.length ? { id: meneurs[g % meneurs.length] } : liste[(g + k) % liste.length]);
    return Array.from({ length: taille }, (_, k) => { const { id, surnom, forme } = qui(k), force = Math.max(1, n - (k ? 1 : 0)); return P.marquer({ id, ...(surnom ? { surnom } : {}), ...(forme ? { forme } : {}), niveau: force, grade: P.gradeAttendu(id, force) }, k === 0 ? marque : null, g + k); });
  }
  /** Personne a recruter sur l'ile : celle qui y vit (o.qui), sinon la premiere, dans un ordre fixe, qui manque a l'equipage. Les Legendes, elles, ne se croisent qu'a la taverne, et ceux de l'arc (recrues.js) attendent ailleurs sur l'ile. */
  function recrue(p, o) {
    const l = RECRUES, libres = aCroiser(p, p.escale.ile), depart = o.qui ? l.indexOf(o.qui) : grainePour({ ...p, retours: {} }, o) % l.length;
    return [...l.slice(depart), ...l.slice(0, depart)].find((id) => libres.includes(id)) || null;
  }
  /** « alvida:lisse » : quelqu'un, a un moment precis de son histoire. Seule son image change, pas sa force. */
  // o.noms : comment les appeler ici, un par personne de la troupe. o.niveau : le moins qu'il vaille. o.marque : il se bat seul, en champion, un cran au-dessus des bandes.
  const HAUSSE_DUEL = 2, niveauDefi = (p) => Math.max(niveauBande(p), P.niveauRevanche(p) - P.PALIERS.bande), niveauDuel = (p, o) => (o.defi ? Math.min(P.PALIERS.plafond, niveauDefi(p) + (o.hausse || 0)) : Math.min(P.PALIERS.plafond, Math.max(o.niveau || 0, sousPalier(p) + (o.marque || estSeul(o) ? HAUSSE_DUEL : 0)))); // o.defi : un duel de rue, qu'on refait a chaque visite ; il suit l'equipe, meme sur une ile pas encore liberee, sans jamais descendre sous le niveau de l'ile
  // Celui qui se bat seul contre toute l'equipe tient tete : jamais sous son niveau, deux tours par manche (voir ordre, regles.js), et une trempe qui lui donne le danger voulu (trempes.js) contre une equipe de son niveau a lui : qui s'est entraine le trouve plus facile. Sa trempe va surtout dans ses PV : il dure, il ne foudroie pas. A force de defaites, il faiblit : on ne reste jamais coince.
  const SEUL = { part: 1.36, bornes: [0.45, 11], pv: 1.5, endurance: 23, coups: 0.7, usure: 0.12, max: 5, frappe: 2.2, tenue: 60 }, estSeul = (o) => o.genre === 'rencontre' || Boolean(o.troupe && o.troupe.length === 1), cleSeul = (p, o) => `${p.escale.ile}/${o.cle}`;
  /** Vrai pour ceux que nos defaites finissent par fatiguer : qui se bat seul, et au Nouveau Monde les bandes et les troupes d'une ile a prendre. */
  const sUse = (p, o) => estSeul(o) || (o.genre !== 'gardien' && P.auNouveauMonde(p.escale.ile) && !conquise(p));
  /** Ce qu'il leur reste de forces, de 1 a 0,4. */
  const fraicheur = (p, o) => 1 - SEUL.usure * Math.min(SEUL.max, P.faiblesse((p.revanches || {})[cleSeul(p, o)] || 0));
  /** Ce qu'une equipe de ce niveau, la notre ramenee au sien, peut encaisser : jusqu'ou montent ses PV et son attaque, en multiples de ce qu'il est. Au-dela, il mettrait K.O. d'un seul coup, et tout se jouerait en deux manches. Mesures : recherche/77-laugh-tale.md. */
  function plafonds(q, m) {
    const l = q.equipe.map((id) => { const x = P.combattant(q, id); return R.statsAuNiveau(x.id, x.niveau, x.dons, x.grade || 0).pvMax; }), solide = Math.max(...l) * N.faveurs(q).pv, v = P.vigueurDe('houle', m.niveau), s = R.statsAuNiveau(m.id, m.niveau, m.dons, m.grade || 0, true); return { coriace: SEUL.tenue * solide / (s.pvMax * v.pv), hargne: SEUL.frappe * solide / (s.atk * v.atk) };
  }
  function tremper(p, o, m) {
    const q = P.auPalier(p, m.niveau), frais = fraicheur(p, o), haut = plafonds(q, m), vise = TREMPES.de(m.id) * SEUL.part * (1 + P.LA_BAS[o.cle.startsWith('recrue_') || o.genre === 'rencontre' ? 'recrue' : 'duel'] * P.hakiDe(p, p.escale.ile)), t = Math.min(SEUL.bornes[1], Math.max(SEUL.bornes[0], vise / DANGER.mesurer(q, [m]).mesure)) * frais;
    const pv = Math.min(SEUL.endurance, t ** SEUL.pv), coups = t * t / pv * SEUL.coups, hargne = Math.min(haut.hargne * Math.sqrt(frais), coups); return { ...m, seul: true, coriace: hargne < coups ? Math.max(pv, Math.min(haut.coriace, t * t * SEUL.coups / hargne)) : pv, hargne }; // au bout de son endurance, le reste passe dans ses coups
  }
  const troupe = (p, o) => o.troupe.map((x, i) => { const [id, forme] = x.split(':'), surnom = (o.noms || [])[i]; return { ...P.marquer({ id, niveau: niveauDuel(p, o) }, o.marque), ...(forme ? { forme } : {}), ...(surnom ? { surnom } : {}) }; });
  // Sur une ile deja gagnee, tout se regle sur la force de l'equipe, ses evolutions et ses talents ; a son vrai niveau, ou a celui de l'ile, voir PARTIE.repere. chef, bande : le danger voulu, voir DANGER ; l'alerte du joueur le fait monter ou descendre. Mesures : recherche/51-difficulte.md.
  const REVANCHES = { chef: [[1, 1], [30, 0.95], [45, 0.8], [70, 0.74]], bande: 0.8 }, viser = (p, hausse = 1 + P.partAlerte(p)) => P.lireLigne(REVANCHES.chef, P.niveauRevanche(p)) * hausse, dresser = (p, l, part, hausse) => DANGER.dresser(p, l, viser(p, hausse) * part);
  /** Ce que l'alerte ajoute a ceux-la : 1.2, c'est 20 % de plus. */
  const hausseDe = (p, l) => (PHASES.revientSeul(l) ? PHASES.endurci(P.furie(p)) : 1 + P.partAlerte(p));
  /** Le grand nom d'une ile gagnee : au danger de l'etoile qui se joue, une fois l'histoire finie ; a celui de l'alerte avant. Un chef en trois phases a son propre reglage, le meme sur toutes les iles, et sa furie compte toujours. */
  const dresserChef = (p, idIle, l) => { const e = P.etoile(p, idIle), q = P.repere(p, idIle), { part, corps } = PHASES.justeRevanche(l), propre = PHASES.revientSeul(l) ? hausseDe(p, l) / ETOILES.juste(idIle) : 1, dresses = e ? DANGER.dresser(q, l, P.lireLigne(REVANCHES.chef, e.niveau) * e.danger * e.usure * part * propre) : dresser(q, l, part, hausseDe(p, l)); return dresses.map((m) => ({ ...m, coriace: m.coriace * corps, hargne: m.hargne / corps })); };
  /** Le combat du maitre d'une ile, comme PARTIE.combatDe, mais regle sur l'equipe si l'ile est deja gagnee. */
  const maitre = (p, idIle) => { const c = P.combatDe(p, idIle); return c.retour ? { ...c, ennemis: dresserChef(p, idIle, c.ennemis) } : c; };
  const adversaires = (p, o) => { const l = venir(p, o); if (((o.genre === 'bande' && !o.troupe) || o.defi) && p.escale.revanche) return dresser(P.repere(p, p.escale.ile), l, REVANCHES.bande); return estSeul(o) ? [tremper(p, o, l[0])] : o.genre === 'gardien' ? (conquise(p) ? dresserChef(p, p.escale.ile, l) : l) : DANGER.alleger(l.map((m) => P.aguerrir(m, P.hakiDe(p, p.escale.ile) * fraicheur(p, o), P.LA_BAS.bandes))); };
  // Au Nouveau Monde, une bande n'est jamais seule : on entend les coups, et d'autres arrivent. des : la force du Haki a partir de laquelle ils viennent.
  const RENFORTS = { nombre: 2, des: 0.5 };
  // o.renfort : ceux que l'histoire fait venir, « perso:tenue:marque ».
  function renforts(p, o) {
    const seule = estSeul(o) || o.genre === 'gardien' || o.but || o.defi || conquise(p), haki = P.hakiDe(p, p.escale.ile) * fraicheur(p, o);
    if (o.renfort) return [DANGER.alleger(o.renfort.map((x) => { const [id, forme, marque] = x.split(':'); return P.aguerrir({ ...P.marquer({ id, niveau: niveauDuel(p, o) }, marque), ...(forme ? { forme } : {}) }, haki, P.LA_BAS.bandes); }))]; if (seule || haki < RENFORTS.des) return [];
    const n = niveauBande(p), g = grainePour(p, o), liste = soldats(p, n); return [DANGER.alleger(Array.from({ length: RENFORTS.nombre }, (_, k) => { const { id, surnom, forme } = liste[(g + k + 1) % liste.length], niveau = Math.max(1, n - 1); return P.aguerrir(P.marquer({ id, ...(surnom ? { surnom } : {}), ...(forme ? { forme } : {}), niveau, grade: P.gradeAttendu(id, niveau) }, null, g + k + 2), haki, P.LA_BAS.bandes); }))];
  }
  const venir = (p, o) => (o.troupe ? troupe(p, o) : o.genre === 'gardien' ? P.ennemisDe(p, p.escale.ile) : o.genre === 'rencontre' ? [P.marquer({ id: recrue(p, o), niveau: P.palier(P.ile(p.escale.ile)) })] : bande(p, o));

  // Les combats que l'histoire veut perdus : a Sabaody, personne ne tient tete a l'amiral. danger : celui qu'on lui donne, quelle que soit l'equipe (1 : une chance sur deux). La defaite y fait avancer l'histoire comme une victoire ; tenir quand meme est un exploit, et se paie. but : ce qu'on y demande. orage : passe cette manche, sa lumiere use toute l'equipe, de plus en plus ; sans elle, une equipe de soigneurs et de Souverains tenait. Regle pour moins d'une victoire sur cent, voir recherche/36-donjon.md.
  const PERDUS = { ambrelune: { danger: 1, but: 'tenir:8', enjeu: 'Personne n\'y arrive.', orage: { des: 5, part: 0.3, camp: 'joueur', cause: 'Lumière', dit: 'Sa lumière brûle ton équipe' } } }, EXPLOIT = { ecus: 5000, pieces: 80, offertes: 5 }, sansEspoir = (p, idIle) => Object.hasOwn(PERDUS, idIle) && !p.gagnees.includes(idIle);
  const ENDURE = 1.8; // il ne foudroie pas : on se bat quatre ou cinq manches, et on tombe
  function accabler(p, l) {
    const plus = Math.max(0, P.niveauMoyen(p) + 2 - l[0].niveau), hausses = l.map((m) => ({ ...m, niveau: Math.min(P.NIVEAU_MAX, m.niveau + plus) })), t = Math.max(1, PERDUS[p.escale.ile].danger / DANGER.mesurer(p, hausses).mesure);
    return hausses.map((m, k) => ({ ...m, coriace: t * ENDURE, hargne: t / ENDURE, ...(k ? {} : { seul: true }) })); // l'amiral va a la vitesse de la lumiere : deux tours par manche
  }
  /** Tenir tete a l'imbattable : ce que cela rapporte en plus. */
  const recompenserExploit = (p) => ({ ...p, ecus: p.ecus + EXPLOIT.ecus, pieces: (p.pieces || 0) + EXPLOIT.pieces, comptoir: { ...p.comptoir, offertes: p.comptoir.offertes + EXPLOIT.offertes } });

  /** Reglages du combat contre l'objet `cle`, a donner a REGLES.creerCombat. perdu : l'histoire veut qu'on le perde. */
  function combat(p, cle, deDos = false) {
    const o = objetDe(p, cle), i = P.ile(p.escale.ile), base = maitre(p, p.escale.ile), plus = (deDos ? ELAN_SURPRISE : 0) + (p.escale.entrain ? ELAN_VEILLEE : 0), faveurs = { ...base.faveurs, elan: base.faveurs.elan + plus };
    if (o.genre === 'gardien') return sansEspoir(p, p.escale.ile) ? { ...base, faveurs, ennemis: accabler(p, base.ennemis), but: PERDUS[p.escale.ile].but, enjeu: PERDUS[p.escale.ile].enjeu, orage: PERDUS[p.escale.ile].orage, defaites: 0, crans: 0, perdu: true } : { ...base, faveurs };
    return { joueurs: base.joueurs, ennemis: adversaires(p, o), haki: base.haki, boss: estSeul(o), vagues: renforts(p, o), but: o.but, barils: o.genre === 'bande' && i.niveau > 1 ? grainePour(p, o) % 3 : 0, maree: 0, ...ARENES.nature(i.biome), ordre: base.ordre, faveurs: { ...faveurs, pv: faveurs.pv / (1 + P.revanche(p, p.escale.ile)) } }; // la revanche ne vaut que contre le gardien
  }

  // --- recompenses -----------------------------------------------------------------------
  const bois = (p, n) => n * (P.rangRenom(p) >= RANG_BOIS ? 2 : 1);
  const butinCoffre = (p, o) => { const i = P.ile(p.escale.ile); return { ecus: P.auPrix(18 + i.niveau * 7 + o.x % 4 * 3, i.niveau), planches: bois(p, 1 + Math.floor(i.niveau / 8)) + N.boisDeCoffre(p) }; };
  const butinCachette = (p) => { const i = P.ile(p.escale.ile); return { ecus: P.auPrix(40 + i.niveau * 12, i.niveau), planches: bois(p, 2 + Math.floor(i.niveau / 8)) }; };
  const dire = ({ ecus, planches, xp }) => [ecus && `+${ecus} berrys`, planches && `+${planches} planche${planches > 1 ? 's' : ''}`, xp && `+${xp} XP`].filter(Boolean).join(', ');

  /** Celui qui ouvre l'obstacle : { membre, raison }, ou null. La raison vient de son don a lui, s'il en a un. */
  function ouvreur(p, q) { const don = q.dons.find((d) => APTITUDES.porteur(p, d)); if (!don) return null; const membre = APTITUDES.porteur(p, don); return { membre, raison: APTITUDES.de(membre.id).find((x) => x.cle === don).raison }; }
  // --- histoire de l'ile ------------------------------------------------------------------
  /** Ce que la personne ou la chose a a dire, ou null. */
  const sceneDe = (p, o) => { const c = CONTREES.lire(p.escale.ile); return c ? RECIT.scene(c, p, p.escale.ile, o.scene || o.cle) : null; };
  /** La scene qui se joue toute seule en arrivant dans la zone : son repere, ou null. */
  const accueil = (p) => ici(p).objets.find((o) => o.genre === 'repere' && sceneDe(p, o)) || null;
  /** La quete suivie sur l'ile, ou null. */
  const quete = (p) => { const c = CONTREES.lire(p.escale.ile); return c ? RECIT.suivie(c, p, p.escale.ile) : null; };
  /** L'histoire de l'ile est-elle vecue jusqu'au bout, gardien compris ? */
  const contee = (p, idIle) => { const c = CONTREES.lire(idIle); return p.gagnees.includes(idIle) && (!c || RECIT.contee(c, p, idIle)); };
  /** Ou en est l'histoire d'une ile : { etat, texte, faites, total }, ou rien si elle n'en a pas. */
  const histoire = (p, idIle) => { const c = CONTREES.lire(idIle), q = c && RECIT.quetes(c, p, idIle).find((x) => x.genre === 'principale'); return q && q.total > 1 ? q : null; };
  /** La mer s'ouvre derriere chaque histoire finie : { p, nouvelles }. Une ile deja ouverte le reste. */
  function ouvrirSuites(p) {
    const nouvelles = [...new Set(p.gagnees.filter((id) => contee(p, id)).flatMap((id) => P.ile(id).suite))].filter((id) => !p.ouvertes.includes(id));
    return { p: nouvelles.length ? { ...p, ouvertes: [...p.ouvertes, ...nouvelles] } : p, nouvelles };
  }
  /** L'ile ou l'histoire continue apres celle-ci : la suivante du recit, sinon une de celles qu'elle ouvre. Rien tant que l'histoire d'ici n'est pas finie, ni si tout est deja vecu la-bas. */
  function suivante(p, idIle) {
    if (!contee(p, idIle)) return null; const k = SAGA.ILES.indexOf(idIle), suite = [...(k < 0 ? [] : SAGA.ILES.slice(k + 1, k + 2)), ...P.ile(idIle).suite];
    return suite.find((id) => p.ouvertes.includes(id) && !contee(p, id)) || null;
  }
  /** Ce qu'on laisse sur une ile en la quittant : { recrues, quetes, trouvailles }. */
  const reste = (p, idIle) => { const c = CONTREES.lire(idIle), f = fouille(p, idIle); return { recrues: recrues(p, idIle).filter((r) => r.la && !r.abord && !r.rencontre).length, quetes: c ? RECIT.quetes(c, p, idIle).filter((q) => q.etat === 'en cours').length : 0, trouvailles: f.total - f.faits }; };
  /** Range les quetes finies : { p, finies }. */
  const solder = (p) => { const c = p.escale && CONTREES.lire(p.escale.ile); return c ? RECIT.solder(c, p, p.escale.ile) : { p, finies: [] }; };
  /** Ceux de l'histoire qui attendent sur cette ile : [{ id, abord, la, indice, rencontre, salue }]. la : il attend sur place en ce moment. rencontre : une Legende ou un Souverain, a defier sans le recruter ; salue : c'est fait. */
  const recrues = (p, idIle) => RECRUES_SAGA.liste(idIle).map(({ id, heros, si, indice, attend, rencontre = false, salue }) => { const la = !heros && RECIT.vrai(p, idIle, si); return { id, abord: P.possede(p, id), la, indice: heros || la ? indice : attend, rencontre, salue: rencontre && RECIT.vrai(p, idIle, [salue]) }; });
  const visageDe = (p, o) => { const c = CONTREES.lire(p.escale.ile); return (c && RECIT.visage(c, p, p.escale.ile, o.gens || o.cle)) || null; };
  /** « ! » : quelque chose de neuf a dire. « ? » : on attend ce que l'equipage rapporte. Rien sinon. */
  const signeDe = (p, o) => { const s = present(p, o) ? sceneDe(p, o) : null; return s ? s.signe : ''; };
  /** Une scene, au format des autres lieux. fin : action a accomplir quand les pages sont lues. */
  const deScene = (s) => ({ titre: s.titre, pages: s.pages, signe: s.signe, neuve: s.neuve, fin: `fin:${s.rang}`, choix: s.choix.map((c) => ({ nom: c.nom, action: `choix:${s.rang}:${c.rang}` })) });
  function jouer(p, o, action) {
    const c = CONTREES.lire(p.escale.ile), [, rang, choix] = action.split(':'), cle = o.scene || o.cle; if (!c || !c.scenes[cle] || !c.scenes[cle][rang]) return { p, texte: '' };
    const r = RECIT.conclure(c, p, p.escale.ile, cle, Number(rang), choix === undefined ? null : Number(choix)), vers = RECIT.destination(r.suite), q = vers ? franchir(r.p, { vers }) : r.p; return { ...r, p: q, texte: '' };
  }

  /** Qui est debout dans ce lieu, habitants et recrues. Une image porte parfois une tenue : on rend la personne. */
  const personne = (image) => (D.PERSOS[image] ? image : D.JOUABLES.find((id) => image.startsWith(`${id}_`)) || image);
  const debout = (p) => ici(p).objets.filter((o) => ['pnj', 'rencontre'].includes(o.genre) && visible(p, o)).map((o) => (o.genre === 'rencontre' ? recrue(p, o) : (visageDe(p, o) || {}).id)).filter(Boolean).map(personne);
  /** Le chef qui n'arrive qu'apres les siens, voir escorte, partie.js : c'est lui qu'on voit sur l'ile, et a lui qu'on parle. */
  const venantApres = (p, o) => (o.genre === 'gardien' && P.ile(p.escale.ile).escorte ? P.vaguesDe(p, p.escale.ile).flat().filter((m) => m.seul) : []);
  /** Qui l'on voit devant une bande ou un chef. Sur une ile gagnee, le chef est parfois deja debout un peu plus loin : on ne montre alors que les siens, et il les rejoint quand le combat commence. */
  function silhouettes(p, o) {
    const l = [...venantApres(p, o), ...adversaires(p, o)]; if (!conquise(p)) return l; const la = debout(p), foule = RIVAUX.de(P.ile(p.escale.ile)).foule.map(([id]) => id), autres = l.filter((m) => foule.includes(m.id) || !la.includes(m.id)); return autres.length ? autres : l;
  }

  /** Ce que propose un lieu : { titre, texte, choix, qui }, ou null si l'action est immediate. */
  const ATTENTES = ['« Tu débarques, et tu veux déjà te battre ? Tu ne sais même pas ce qui se passe ici. Va voir. Moi, je ne bouge pas. »', '« Pas maintenant. Un combat sans raison, c\'est du bruit. Trouve la tienne, et reviens. »', '« Tu n\'as parlé à personne, ça se voit. Les gens d\'ici ont des choses à te dire. »', '« Je me bats contre ceux qui savent pourquoi ils sont là. Toi, pas encore. »'];
  /** Ce que l'histoire demande encore avant le gardien. Rien sur une ile deja gagnee. */
  const avantLui = (p) => { const c = CONTREES.lire(p.escale.ile); return c && !conquise(p) ? RECIT.avantGardien(c, p, p.escale.ile) : ''; };
  const PROPOSER = {
    bateau: (p) => { const s = suivante(p, p.escale.ile); return { titre: 'Ta barque', texte: 'Le navire attend au large. On rentre à bord ?', choix: [...(s ? [{ nom: `Cap sur ${P.ile(s).nom}`, action: 'cap' }] : []), { nom: s ? 'Ouvrir la carte' : 'Reprendre la mer', action: 'mer' }] }; },
    feu: (p) => (p.escale.entrain ? { titre: 'Feu de camp', texte: 'Il reste des braises. L\'équipage est déjà d\'attaque.', choix: [] } : { titre: 'Feu de camp', texte: `Une pause avant la suite ? L'équipage repartira de bonne humeur : +${ELAN_VEILLEE} élan aux combats de cette escale.`, choix: [{ nom: 'Veiller ensemble', action: 'veiller' }] }),
    obstacle(p, o) { const q = obstacleDe(o), m = ouvreur(p, q); return m ? { titre: q.nom, qui: P.imageDe(p, m.membre.id), texte: m.raison || `${D.PERSOS[m.membre.id].nom} s'en approche et retrousse ses manches.`, choix: [{ nom: q.geste, action: 'ouvrir' }] } : { titre: q.nom, texte: q.ferme, choix: [] }; },
    rencontre(p, o) { const id = recrue(p, o); return id ? { titre: D.PERSOS[id].nom, qui: id, texte: VOIX.duel(id), choix: [{ nom: 'Relever le défi', action: 'combat' }] } : { titre: 'Un vieux marin', texte: 'Ton équipage est au complet, on dirait. Ça se fête.', choix: [] }; },
    gardien(p, o) { const c = [...venantApres(p, o), ...adversaires(p, o)], avant = avantLui(p); if (avant) return { titre: 'Le gardien de l\'île', qui: EVOLUTIONS.image(c[0]), texte: CONTREES.lire(p.escale.ile).attente || ATTENTES[rangIle(P.ile(p.escale.ile)) % ATTENTES.length], note: `D'abord : ${avant}`, choix: [] }; return { titre: conquise(p) ? (PHASES.revientSeul(c) ? 'De retour' : 'Ils sont revenus') : 'Le gardien de l\'île', qui: EVOLUTIONS.image(c[0]), texte: conquise(p) ? P.motDeRevanche(p, P.ile(p.escale.ile)) : VOIX.defi(c[0].id), choix: [{ nom: 'Combattre', action: 'combat' }] }; },
    pavillon: (p) => (hisse(p) ? { titre: 'Ton drapeau', texte: 'Il claque au vent. On le voit depuis le large.', choix: [] } : { titre: 'Le mât de l\'île', texte: 'Un drapeau qui n\'est pas le tien. Écarte le gardien d\'abord.', choix: [] }),
  };
  const proposer = (p, cle) => { const o = objetDe(p, cle), s = o.genre === 'gardien' && avantLui(p) ? null : sceneDe(p, o); return s ? deScene(s) : PROPOSER[o.genre] ? PROPOSER[o.genre](p, o) : null; };

  /** Range un tresor dans la partie. Renvoie { p, texte, payes, montees, son }. */
  function ranger(p, cle, gain, texte, tresor) { const r = P.trouver(noter(p, cle), gain, tresor); return { p: r.partie, texte: texte + dire(gain) + '.', payes: r.payes, montees: r.montees, son: 'coffre' }; }
  /** Le mot laisse sur l'ile : le sien, ou un mot de passage. */
  const motDe = (p) => { const c = CONTREES.lire(p.escale.ile); return (c && c.mot) || MOTS[rangIle(P.ile(p.escale.ile)) % MOTS.length]; };
  const FAIRE = {
    /** Son butin, et une fois sur deux cents un fruit du demon par-dessus. */
    coffre(p, o) {
      const { ile } = p.escale, n = fois(p, ile, o) + (fait(p, o.cle) && !fois(p, ile, o) ? 1 : 0), garde = { ...p, coffres: { ...p.coffres, [adresse(ile, o)]: [n + 1, Date.now()] } }, r = ranger(garde, o.cle, butinCoffre(p, o), n ? 'Le coffre s\'est rempli : ' : 'Le coffre s\'ouvre : ', true), fruit = FRUITIER.tirer(p, adresse(ile, o), n);
      return fruit ? { ...r, p: FRUITIER.trouver(r.p, fruit), suite: { fruit } } : r;
    },
    cachette: (p, o) => ranger(p, o.cle, butinCachette(p), 'Sous la croix, une caisse cerclée de cuivre : ', true),
    carnet(p, o) { const texte = motDe(p), r = ranger(p, o.cle, { xp: 20 + P.ile(p.escale.ile).niveau * 8, niveau: P.ile(p.escale.ile).niveau }, '', false); return { ...r, texte, page: true, note: ici(p).objets.some((q) => q.genre === 'cachette' && !faitsDe(p, p.escale.ile).includes(q.cle)) ? `Au dos, une croix marque un endroit de l'île. ${r.texte}` : r.texte, son: 'page' }; },
    ouvrir(p, o) { const q = obstacleDe(o), m = ouvreur(p, q); return m ? { p: noter(p, o.cle), texte: `${D.PERSOS[m.membre.id].nom} s'en charge : ${q.ouvert}`, son: q.son } : null; },
    veiller: (p) => ({ p: { ...p, escale: { ...p.escale, entrain: true } }, texte: VEILLEES[(rangIle(P.ile(p.escale.ile)) + ((p.retours || {})[p.escale.ile] || 0)) % VEILLEES.length], son: 'soin' }),
  };
  const COTES = [[0, 1], [1, 0], [-1, 0], [0, -1]];
  /** Quelque chose vient d'apparaitre la ou se tient le capitaine : il fait un pas de cote, de plain-pied. Sans place autour, rien ne change (voir retrouver). */
  function degager(p) {
    const e = p.escale; if (!e || !e.pos || libre(p, e.pos.x, e.pos.y)) return p;
    const pas = COTES.map(([x, y]) => ({ x: e.pos.x + x, y: e.pos.y + y })).find((c) => passe(p, e.pos, c)); return pas ? deplacer(p, pas) : p;
  }
  /** Fait `action` sur l'objet `cle`. Renvoie { p, texte, ... } ; p est inchange si c'est impossible. */
  const accomplir = (p, cle, action) => { const r = agirSur(p, cle, action); return { ...r, p: degager(r.p) }; };
  function agirSur(p, cle, action) {
    const o = objetDe(p, cle), rien = { p, texte: '' }; if (!o || !visible(p, o)) return rien; if (/^(fin|choix):/.test(action)) return jouer(p, o, action);
    if (o.genre === 'carnet' && fait(p, cle)) return { p, texte: motDe(p), page: true, note: '', son: 'page' };
    if (o.genre === 'coffre' && ouvert(p, o)) return rien; const f = FAIRE[o.genre] || ({ obstacle: action === 'ouvrir' && FAIRE.ouvrir, feu: action === 'veiller' && !p.escale.entrain && FAIRE.veiller })[o.genre]; return (f && f(p, o)) || rien;
  }

  /** Victoire contre une bande ou une recrue. Le gardien passe par PARTIE.victoire. Renvoie { p, bilan }. */
  const vaincre = (p, cle, issue) => { const r = battre(p, cle, issue), vieux = `${p.escale.ile}/${cle}`; return { ...r, p: degager((r.p.revanches || {})[vieux] ? { ...r.p, revanches: { ...r.p.revanches, [vieux]: 0 } } : r.p) }; }; // battus, ils reviendront frais
  // o.prime : ce que vaut une tete mise a prix, en combats payes au tarif d'une revanche.
  function battre(p0, cle, { etat }) {
    const o = objetDe(p0, cle), ennemis = adversaires(p0, o), i = P.ile(p0.escale.ile), duel = o.genre === 'rencontre', p = duel ? noter(p0, cle) : ecarter(p0, cle);
    const venus = duel ? [{ id: ennemis[0].id, niveau: ennemis[0].niveau }] : [], { partie, bilan } = P.escarmouche(p, ennemis, { venus, etat, ecus: o.prime ? Math.round(P.paieAu(ennemis[0].niveau) * o.prime) : 10 + i.niveau * 4, planches: 1, part: PART_BANDE }), apres = o.gagne ? RECIT.noter(partie, p0.escale.ile, o.gagne) : partie, attente = o.ensuite ? { attente: [...new Set([...(apres.attente || []), o.ensuite])] } : {}; return { p: { ...apres, ...attente, escale: { ...apres.escale, combat: null } }, bilan }; // o.ensuite : la scene que l'histoire joue juste apres ce combat
  }
  /** Le gardien est battu : l'ile est gagnee, on peut continuer a la fouiller. Defie de loin, il laisse derriere lui ce qu'il gardait. Sur une ile deja a nous, le suivant prend sa place tout de suite : on peut les affronter autant qu'on veut sans repartir en mer. */
  function conquerir(p) {
    if (p.escale.revanche) { const q = ecarter(p, REPRISE); return { ...q, escale: { ...q.escale, combat: null } }; }
    const { ile } = p.escale, c = CONTREES.lire(ile), e = ecarter(c && zoneOu(ile, 'G1') !== zoneDe(p) ? RECIT.noter(p, ile, c.acquis) : p, 'G1'); return degager({ ...e, escale: { ...e.escale, combat: null } });
  }

  const etoileEnJeu = (p) => { const e = P.etoile(p, p.escale.ile); return e && !e.refaite ? ` pour la ${ETOILES.nom(e.rang)}` : ''; };
  /** Prochaine chose a faire, en une phrase. */
  function objectif(p) {
    const c = CONTREES.lire(p.escale.ile), q = c && RECIT.suivie(c, p, p.escale.ile); if (q) return q.texte;
    const { faits, total } = fouille(p, p.escale.ile), g = objetDe(p, 'G1');
    if (actif(p, g)) { const [chef] = P.ennemisDe(p, p.escale.ile); return conquise(p) ? `${chef.surnom || D.PERSOS[chef.id].nom} attend sa revanche${etoileEnJeu(p)}. Tu peux aussi fouiller l'île.` : 'Trouve le gardien et prends l\'île.'; }
    return faits < total ? 'L\'île est à toi. Il reste des choses à trouver.' : 'L\'île est à toi, et fouillée de fond en comble.';
  }

  const zoneConnue = (e) => { const c = CONTREES.lire(e.ile); return c && e.zone !== undefined ? Object.hasOwn(c.zones, e.zone) : !c || seule(c) || Boolean(c.redessinee); }; // sans zone : une partie d'avant les villages, sur la carte de l'ile
  const valide = (p) => { const e = p.escale; return !e || (Boolean(P.ile(e.ile)) && zoneConnue(e) && p.ouvertes.includes(e.ile) && Array.isArray(e.battus) && !!e.pos && Number.isInteger(e.pos.x) && Number.isInteger(e.pos.y) && libre(p, e.pos.x, e.pos.y)); };

  const SORTIES = ['passage', 'porte', 'bateau'];
  /** Un lieu redessine a pu refermer un mur autour du capitaine : plus de chemin vers l'entree, ni vers aucune sortie. */
  const enferme = (p) => { const { pos, entree } = p.escale || {}; return Boolean(entree) && !chemin(p, pos, entree) && !ici(p).objets.some((o) => SORTIES.includes(o.genre) && !(o.vers && close(p, o)) && cheminVers(p, pos, o)); };
  /** Une partie que l'on rouvre. Si quelque chose a pousse sous les pieds du capitaine ou autour de lui depuis, il repart de l'entree du lieu, sans rien perdre de sa visite ; si l'escale ne veut plus rien dire, il retrouve la carte. */
  function retrouver(p) {
    if (valide(p) && !enferme(p)) return p; const e = p.escale; if (!P.ile(e.ile) || !zoneConnue(e)) return quitter(p);
    return [e.entree, lire(e.ile, e.zone).depart].filter(Boolean).map((pos) => ({ ...p, escale: { ...e, pos } })).find(valide) || quitter(p);
  }

  /** Part d'une mer deja accomplie, de 0 a 1 : iles gagnees, defis tenus, lieux trouves. */
  function progres(p, mer) {
    const l = P.connues(p, mer).map((i) => ({ f: fouille(p, i.id), i })), fait = l.reduce((n, { f, i }) => n + f.faits + (p.gagnees.includes(i.id) ? 1 : 0) + ((p.defis || {})[i.id] || []).length, 0);
    return fait / l.reduce((n, { f, i }) => n + f.total + 1 + i.defis.length, 0);
  }

  /** Dessine d'avance le plan de chaque lieu : la carte en a besoin des son ouverture, et tout calculer d'un coup la figeait. */
  const preparer = () => D.ILES.forEach((i) => zonesDe(i.id).forEach((z) => lire(i.id, z)));

  return { preparer, silhouettes, debout, SEUL, REVANCHES, hausseDe, maitre, RENFORTS, estSeul, sUse, fraicheur, ceder, PERDUS, EXPLOIT, sansEspoir, recompenserExploit, theatre, theatreDuGardien, PART_PLUME, plume, contee, histoire, REMPLIR, coffres, ouvrirSuites, suivante, reste, ELAN_SURPRISE, ELAN_VEILLEE, OBSTACLES, obstacleDe, lieu, lire, sol, zonesDe, ici, objetDe, actif, visible, ouvert, allume, touchable, hisse, fouille, progres, debarquer, quitter, deplacer, reprendre, engager, epreuve, etatEnigme, jouerEnigme, enigmeFaite, nu: (p) => PLANS.lire(sol(p)), reussir, aspect, fete, sansOmbre, penche, auBateau, close, motFerme, retrouver, franchir, versZone, annonces, guide, tresor, libre, passe, chemin, cheminVers, ronde, surprise: PLANS.surprise, acces: PLANS.accesDe, recrue, adversaires, combat, recrues, visageDe, signeDe, accueil, quete, solder, proposer, accomplir, vaincre, conquerir, objectif, valide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof PLANS !== 'undefined' ? PLANS : require('./plans.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof CONTREES !== 'undefined' ? CONTREES : require('./contrees.js'), typeof RECIT !== 'undefined' ? RECIT : require('./recit.js'), typeof APTITUDES !== 'undefined' ? APTITUDES : require('./aptitudes.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof EPREUVES !== 'undefined' ? EPREUVES : require('./epreuves.js'), typeof VOIX !== 'undefined' ? VOIX : require('./voix.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof RECRUES !== 'undefined' ? RECRUES : require('./saga/recrues.js'), typeof RIVAUX !== 'undefined' ? RIVAUX : require('./rivaux.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof TREMPES !== 'undefined' ? TREMPES : require('./trempes.js'), typeof ETOILES !== 'undefined' ? ETOILES : require('./etoiles.js'), typeof PHASES !== 'undefined' ? PHASES : require('./phases.js'), typeof ENIGMES !== 'undefined' ? ENIGMES : require('./enigmes.js'), typeof ROULEMENT !== 'undefined' ? ROULEMENT : require('./roulement.js'));
if (typeof module !== 'undefined') module.exports = ESCALE;
