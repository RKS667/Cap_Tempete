// Partie en cours : equipage, ecus, iles ouvertes, recrutement, sauvegarde. Fonctions pures sauf la sauvegarde.
var PARTIE = (function (D, R, N, C, DONS, MAITRISE, ARENES, EVOLUTIONS, SAGA, PRIME, RIVAUX, FLOTTE, FRUITIER, HAKI, CHASSES, EXPLOITS, ETOILES, DRAPEAUX, PHASES, HAKI_EVEILLE, EMPLETTES) {
  'use strict';

  const CLE = 'localgameop.partie.v1', FIL = 1; // FIL : partie ou la suite de l'archipel s'ouvre avec l'histoire
  const NIVEAU_MAX = 70, { TAILLE_EQUIPE } = R, DERNIERE_ILE = 'oeil', FIN_HAUTE = 'col';
  const PLANCHES = { foudre: 4, ile: 2, champion: 2, retour: 1 }, RANG_ENTRAINEMENT = 8;
  // Les premiers niveaux vont vite ; a partir de COURBE.des, chacun demande nettement plus que le precedent : on monte encore a la derniere ile.
  const COURBE = { des: 8, pente: 5.5, puissance: 1.5, prix: 0.4 }, raideur = (niveau) => COURBE.pente * Math.max(0, niveau - COURBE.des) ** COURBE.puissance, xpPour = (niveau) => Math.round(40 + niveau * 25 + raideur(niveau)); // prix : ce que l'entrainement paye en suit

  // L'horizon : le niveau qu'on atteint en jouant l'histoire sans repeter les combats, plus un peu d'avance. Il recule avec chaque ile de l'histoire qui s'ouvre (les facultatives ne comptent pas : la Craie, niveau 25, s'ouvre bien avant Dressrosa). Au-dela, chaque niveau rapporte deux fois moins d'experience que le precedent, et l'entrainement coute deux fois plus : on ne se bloque jamais, mais refaire le meme combat ne mene plus au sommet. Mesures : recherche/37-experience.md.
  const HORIZON = { points: [[1, 7], [5, 14], [10, 21], [14, 27], [16, 31], [19, 38], [21, 44], [23, 51], [25, 59], [27, 64], [29, 67], [31, 69]], frein: 0.5, plancher: 1 / 32 }; // l'histoire mene presque au 70 ; le reste vient apres elle : Impel Down, les navires, les iles facultatives
  /** Lit une ligne brisee [[x, y]...] en x ; a plat au-dela des bouts. */
  function lireLigne(points, x) {
    const k = points.findIndex(([a]) => a >= x); if (k < 0) return points.at(-1)[1]; if (!k) return points[0][1];
    const [[a, u], [b, v]] = points.slice(k - 1, k + 1); return u + (v - u) * (x - a) / (b - a);
  }
  // La force des adversaires (ARDEUR, BANDES, MURS) a ete mesuree quand l'histoire finissait au niveau 43. Elle finit maintenant pres du 70 : ECHELLE dit, pour un niveau d'aujourd'hui, celui qu'on avait alors au meme endroit de l'histoire.
  const ECHELLE = { points: [[1, 1], [10, 10], [14, 12], [18, 15], [24, 19.5], [30, 22], [36, 25.5], [41, 28], [46, 30], [54, 34], [62, 39], [66, 41.5], [70, 44]] };
  const surEchelle = (niveau) => lireLigne(ECHELLE.points, niveau);

  // Une tournee coute selon le niveau de l'equipe, et il monte plus vite qu'avant : a Elbaf, une prime en payait trois, elle n'en payait plus que deux. valeur : ce qui rend a une recompense unique d'une ile ce qu'elle achetait alors. Les combats qu'on refait n'y ont pas droit.
  const TOURNEE = { base: 80, niveau: 22 }, coutDe = (niveau) => TOURNEE.base + TOURNEE.niveau * niveau;
  const valeur = (niveauIle) => { const la = lireLigne(HORIZON.points, niveauIle); return coutDe(la) / coutDe(surEchelle(la)); };
  /** Des berrys promis par une ile de ce niveau, au prix d'aujourd'hui. */
  const auPrix = (ecus, niveauIle) => Math.round(ecus * valeur(niveauIle));

  /** Le niveau jusqu'ou l'experience rentre pleinement, la ou l'histoire en est. */
  function horizon(p) {
    if (auBout(p)) return NIVEAU_MAX;
    const loin = Math.max(1, ...p.ouvertes.filter((id) => SAGA.ILES.includes(id)).map((id) => ile(id).niveau));
    return Math.floor(lireLigne(HORIZON.points, loin));
  }
  /** Le niveau auquel l'histoire arrive sur cette ile, sur l'echelle d'aujourd'hui. */
  const attendu = (i) => Math.round(lireLigne(HORIZON.points, i.niveau));
  // Le Nouveau Monde : la, tout le monde maitrise le Haki (haki.js). Il souffle tant qu'on n'a pas une grosse avance sur l'ile.
  const NOUVEAU_MONDE = 2, auNouveauMonde = (idIle) => (ile(idIle) || {}).mer === NOUVEAU_MONDE;
  const hakiDe = (p, idIle) => (auNouveauMonde(idIle) ? HAKI.force(niveauMoyen(p) - attendu(ile(idIle))) : 0);
  const direHaki = (p, idIle) => (auNouveauMonde(idIle) ? HAKI.dire(hakiDe(p, idIle)) : '');
  /** Ceux qui ont tenu jusque-la sont des durs : ils valent bien plus que leur niveau. haki : sa force ; avec lui, cela passe quand on a une grosse avance. */
  const AGUERRIS = { pv: 1.8, atk: 1.4 }, aguerrir = (m, haki, de = AGUERRIS) => (haki ? { ...m, coriace: (m.coriace || 1) * (1 + (de.pv - 1) * haki), hargne: (m.hargne || 1) * (1 + (de.atk - 1) * haki) } : m);
  // Passe Red Line, tout a encore durci le 28/12/2026, a la demande du joueur : de vraies equipes y gagnaient neuf bandes sur dix et presque tous les combats de boss en mer. Mesures : recherche/60-nouveau-monde-plus-dur.md.
  // chefs : ce qui multiplie les PV puis l'attaque de chaque gardien a prendre ; l'usure et la Brise l'effacent, comme son mur. bandes : ce que valent les bandes et les troupes a terre, a la place d'AGUERRIS. duel, recrue : ce que gagne le danger de qui se bat seul. amiral, bete : le danger voulu en mer, contre l'equipe a leur niveau ; chasse : ce qui multiplie celui de qui nous traque. Voir danger.js.
  const LA_BAS = {
    chefs: { sablier: [0.55, 0.51], voliere: [0.54, 0.46], citadelle: [0.58, 0.64], brumes: [0.5, 0.58], miroirs: [0.94, 0.88], golfe: [0.77, 0.66], marche: [0.77, 0.73], plateau: [0.61, 0.63], fonderie: [0.54, 0.45], quilles: [0.43, 0.65], balise: [0.43, 0.62], bastion: [0.8, 0.66], forge: [0.3, 0.45], col: [0.54, 0.39], salines: [0.92, 0.92], marmites: [0.75, 0.72], treille: [1.35, 1.2], passe: [0.6, 0.42], craie: [0.75, 0.69] },
    bandes: { pv: 2.1, atk: 2.1 }, duel: 0.6, recrue: 0.3, amiral: 0.85, bete: 1, chasse: 1.8,
  };
  /** Vrai quand l'histoire est finie : Elbaf, sa derniere ile, est gagnee. C'est la que s'ouvrent le Log Pose fou et le boss de la semaine, voir horizon.js. */
  const auBout = (p) => p.gagnees.includes(FIN_HAUTE);
  /** Vrai des qu'une ile du Nouveau Monde est ouverte. C'est la que s'ouvrent les primes du jour et la maitrise. */
  const passeAuNouveauMonde = (p) => p.ouvertes.some(auNouveauMonde);
  /** Au large de cette mer : on le mesure a la prochaine ile a prendre, ou a la derniere quand tout est pris. */
  function hakiAuLarge(p, mer) {
    if (mer !== NOUVEAU_MONDE) return 0; const l = D.ILES.filter((i) => i.mer === mer && p.ouvertes.includes(i.id)).sort((a, b) => a.niveau - b.niveau), la = l.find((i) => !p.gagnees.includes(i.id)) || l.at(-1); return la ? hakiDe(p, la.id) : 1;
  }
  const depasse = (p, niveau) => Math.max(0, niveau + 1 - horizon(p));
  /** Ce que vaut l'experience pour quelqu'un de ce niveau : 1 sous l'horizon, puis moitie moins a chaque niveau. */
  const partHorizon = (p, niveau) => Math.max(HORIZON.plancher, HORIZON.frein ** depasse(p, niveau));
  const prixEntrainement = (m, p) => Math.round((30 + m.niveau * 18 + raideur(m.niveau) * COURBE.prix) * (p && N.rang(p) >= RANG_ENTRAINEMENT ? 0.5 : 1) * (p ? 1 / partHorizon(p, m.niveau) : 1));

  const possede = (p, id) => p.equipage.some((m) => m.id === id);
  const membre = (p, id) => p.equipage.find((m) => m.id === id);
  const ile = (id) => D.ILES.find((i) => i.id === id);
  /** Les iles dont le joueur connait l'existence, dans une mer ou partout. Une ile cachee n'y est qu'une fois decouverte. */
  const connues = (p, mer) => D.ILES.filter((i) => (!mer || i.mer === mer) && (!i.secrete || p.ouvertes.includes(i.id)));
  const niveauMoyen = (p) => Math.max(1, Math.round(p.equipe.reduce((s, id) => s + membre(p, id).niveau, 0) / p.equipe.length));

  /** Quelqu'un qui arrive : il est au debut de son histoire, voir evolutions.js. */
  const embarquer = (id, niveau) => ({ id, niveau, xp: 0, stade: 0, forme: EVOLUTIONS.depart(id) });
  function nouvelle(capitaine, graine = Date.now() % 1e9) {
    const equipage = [capitaine, ...D.EQUIPIERS_DEPART].map((id) => embarquer(id, id === capitaine ? 2 : 1));
    return { capitaine, equipage, equipe: equipage.map((m) => m.id), ecus: 80, fil: FIL, ouvertes: ['ancres'], gagnees: [], taverne: [], comptoir: { ...COMPTOIR, sortis: equipage.map((m) => m.id) }, pieces: 0, graine, finie: false, defis: {}, retours: {}, croises: [], planches: 0, navire: { ...N.NEUF }, lieux: {}, contrats: C.nouveaux(graine), abordages: { faits: 0, amiraux: [] }, saga: SAGA.ETAPES, vues: [], prime: 0, chaines: EVOLUTIONS.VERSION, paliers: DONS.VERSION };
  }

  // Les paliers : chaque ile a son niveau, le meme pour tout le monde, et il monte d'ile en ile jusqu'a `plafond`. L'equipe, elle, se prepare : revenir sur une ile gagnee, aborder des navires, descendre a Impel Down. Mesures : recherche/49-paliers.md.
  // points : [niveau d'une ile dans le recit, niveau de son gardien]. bande : combien de niveaux de moins ont ceux qu'on croise en chemin. Jamais plus haut que l'horizon : l'experience rentre pleinement jusqu'au palier.
  const PALIERS = { points: [[1, 3], [3, 8], [5, 13], [7, 17], [10, 21], [14, 27], [16, 31], [19, 38], [21, 44], [23, 51], [25, 59], [27, 64], [29, 66], [31, 67]], bande: 2, plafond: 67 };
  /** Le palier d'un moment du recit, et celui d'une ile. */
  const palierA = (niveau) => Math.min(PALIERS.plafond, Math.round(lireLigne(PALIERS.points, niveau))), palier = (i) => palierA(i.niveau);
  /** Le palier de ceux qui croisent au large : celui de la prochaine ile de l'histoire a prendre dans cette mer, ou de la plus haute quand tout est pris. Sans mer : la plus avancee ou l'on est alle. */
  function palierAuLarge(p, mer = p.ouvertes.some((id) => ile(id).mer === NOUVEAU_MONDE) ? NOUVEAU_MONDE : 1) {
    const la = D.ILES.filter((i) => i.mer === mer && p.ouvertes.includes(i.id)), recit = la.filter((i) => SAGA.ILES.includes(i.id)), l = recit.length ? recit : la, reste = l.filter((i) => !p.gagnees.includes(i.id)); if (!l.length) return 1;
    return palierA(reste.length ? Math.min(...reste.map((i) => i.niveau)) : Math.max(...l.map((i) => i.niveau)));
  }
  /** La meme equipe, ramenee a ce niveau : c'est contre elle qu'on regle un adversaire. Qui s'est entraine le trouve plus facile, qui est en retard le trouve plus dur. */
  function auPalier(p, niveau) { const ecart = Math.round(niveau) - niveauMoyen(p); return ecart ? { ...p, equipage: p.equipage.map((m) => (p.equipe.includes(m.id) ? { ...m, niveau: Math.max(1, Math.min(NIVEAU_MAX, m.niveau + ecart)) } : m)) } : p; }

  /** Le niveau de l'equipe, jamais au-dessus du plafond : celui des revanches qui la suivent, voir suitEquipe. */
  const niveauRevanche = (p) => Math.min(PALIERS.plafond, niveauMoyen(p));
  /** L'etoile qui se joue sur une ile gagnee, une fois toute l'histoire finie (voir etoiles.js) : celle d'ETOILES.enJeu, avec le niveau d'en face, ce qu'il leur reste de forces et les berrys. null avant : la revanche suit alors l'alerte. */
  const auxEtoiles = (p, idIle) => auBout(p) && p.gagnees.includes(idIle), palierEtoile = (p, rang) => ETOILES.niveau(niveauMoyen(p), rang), dixaine = (n) => Math.round(n / 10) * 10;
  /** Cette revanche se regle-t-elle sur l'equipe ? Au Nouveau Monde, toujours ; ailleurs, seulement une fois les etoiles ouvertes. Avant, ils gardent le niveau de l'ile. Voulu par le joueur, voir recherche/89-sans-mini-jeux.md. */
  const suitEquipe = (p, idIle) => auNouveauMonde(idIle) || auxEtoiles(p, idIle);
  const niveauRetour = (p, idIle) => (suitEquipe(p, idIle) ? niveauRevanche(p) : palier(ile(idIle)));
  /** L'equipe sur laquelle on regle leur force : la vraie, ou la meme ramenee au niveau de l'ile. */
  const repere = (p, idIle) => (suitEquipe(p, idIle) ? p : auPalier(p, palier(ile(idIle))));
  function etoile(p, idIle) { if (!auxEtoiles(p, idIle)) return null; const e = ETOILES.enJeu(p, idIle), niveau = palierEtoile(p, e.rang); return { ...e, niveau, usure: ETOILES.usure(faiblesse(defaitesContre(p, idIle))), ecus: dixaine(primeAu(niveau) * e.ecus) }; }
  /** Ce que valent les trois, l'une apres l'autre : [{ niveau, ecus, offertes }]. */
  const baremeEtoiles = (p) => ETOILES.RANGS.map((x, rang) => { const niveau = palierEtoile(p, rang); return { niveau, ecus: dixaine(primeAu(niveau) * x.ecus), offertes: x.offertes }; });

  // Le prologue seul suit encore l'equipe : sa bande sert au tutoriel, elle doit tenir debout meme devant les veterans d'une vieille partie.
  // Les adversaires rattrapent une part de l'avance prise par l'equipe : explorer aide, sans rendre la suite sans danger.
  // Passe SUIVI.haut, ils laissent de moins en moins d'avance : ecart cases de niveau au plus, une de moins tous les `pas` niveaux, jamais moins de `serre`. Sans cela, un combat d'apres l'histoire n'apprendrait plus rien a une equipe de niveau 60.
  const SUIVI = { part: 0.75, haut: 40, ecart: 9, pas: 2, serre: 1 };
  const avanceMax = (moyen) => (moyen <= SUIVI.haut ? Infinity : Math.max(SUIVI.serre, SUIVI.ecart - Math.floor((moyen - SUIVI.haut) / SUIVI.pas)));
  function niveauSuivi(p, niveau, part = SUIVI.part) { const moyen = niveauMoyen(p); return Math.min(NIVEAU_MAX, Math.max(moyen - avanceMax(moyen), niveau + Math.floor(Math.max(0, moyen - niveau) * part))); }

  const nombreEnnemis = (i) => Math.min(i.max || 4, i.ennemis.length);
  const niveaux = (ids, niveau) => ids.map((id, rang) => ({ id, niveau: Math.max(1, niveau - (rang ? 1 : 0)) }));

  /** Un adversaire a les talents de son niveau, comme l'equipage. rang : sa place, pour varier les choix. cle : sa marque de champion, ou rien. */
  function marquer(m, cle, rang = 0) {
    const talents = DONS.arbre(m.id, m.niveau).filter((x) => x.ouvert).map((x, i) => `${m.id}:${x.choix[(rang + i) % x.choix.length]}`), dons = cle ? [cle, ...talents] : talents; return dons.length ? { ...m, dons } : m;
  }
  const MARQUES = DONS.AU_HASARD, UN_SUR = 3;
  /** Combien d'evolutions a l'equipe de combat, en moyenne. */
  const stadeMoyen = (p) => Math.floor(p.equipe.reduce((s, id) => s + (membre(p, id).stade || 0), 0) / p.equipe.length);
  /** Un adversaire de retour sur trois a evolue, jamais plus que l'equipe : tant qu'elle n'a pas evolue, eux non plus. Seulement vers son apogee : ses autres tenues racontent une autre epoque. */
  function evoluerRival(p, m, n) {
    const l = EVOLUTIONS.de(m.id).slice(1, stadeMoyen(p) + 1).filter((f) => f.cle === 'apogee'); if (!l.length || n % UN_SUR) return m; const { cle, rang } = l[Math.floor(n / UN_SUR) % l.length];
    return { ...m, stade: rang, forme: cle, dons: [...(m.dons || []), ...EVOLUTIONS.dons({ id: m.id, stade: rang, forme: cle })] };
  }
  /** Champions d'un combat, pour les recompenses. */
  const champions = (ennemis) => ennemis.filter((m) => (m.dons || []).some((d) => Object.hasOwn(DONS.MARQUES, d))).length;

  /** Equipes qui debarquent apres la premiere, au palier de l'ile. Une ile gagnee n'a plus de vagues : ses retours restent courts. */
  function vaguesDe(p, idIle) {
    const i = ile(idIle); if (!i.vagues || p.gagnees.includes(idIle)) return [];
    return i.vagues.map((v) => { const lus = v.map((x) => x.split(':')); return niveaux(lus.map(([id]) => id), palier(i)).map((m, n) => ({ ...habiller(i, marquer(m, lus[n][1], n)), ...(lus[n][1] === PHASES.MARQUE ? { seul: true, ...(i.escorte && nomSurPlace(i, 0) ? { surnom: nomSurPlace(i, 0) } : {}) } : {}) })); });
  }

  /** Force des adversaires de la campagne : la difficulte choisie, puis un peu plus a chaque niveau, pour suivre le navire et les talents. */
  const ARDEUR_MAX = 24; // au-dela, seuls les niveaux comptent : sans ce plafond, la derniere ile devenait un mur
  const ARDEUR = { brise: { pv: 0.012, atk: 0.032 }, houle: { pv: 0.043, atk: 0.076 }, tempete: { pv: 0.048, atk: 0.078 } };
  // Le gardien d'une ile qui reste a prendre est un mur : il faut etre pret. MURS : de combien il depasse les bandes de son ile, lui et les siens, en Houle.
  // Chaque valeur est mesuree par recherche/outils/calibrer.sh : une equipe ordinaire passe du premier coup neuf fois sur dix au debut, une fois sur deux a la fin.
  const MURS = {
    ancres: 2.0, tonneaux: 1.9, carillon: 2.5, baratie: 2.1, semaphore: 2.0, lanterne: 4.5, cratere: 4.8, veilleurs: 3.4, salines: 2.7, sablier: 2.8, coques: 3.5,
    voliere: 2.6, marmites: 3.15, serre: 4.3, duel: 3.0, citadelle: 3.4, brumes: 1.5, ambrelune: 2.7, oeil: 4.2, treille: 6.4, passe: 3.6, gueule: 1.5,
    bastion: 3.5, miroirs: 3.42, golfe: 9.79, marche: 4.88, plateau: 6.73, fonderie: 6.38, quilles: 4.06, craie: 4.8, forge: 9.11, balise: 2.75, col: 6.2,
  };
  // Qui nous bat ne faiblit pas tout de suite, a la demande du joueur : trois combats perdus contre lui, puis deux, puis un, et ensuite chaque combat compte. Vaut pour les chefs, les bandes, qui se bat seul, les amiraux, les betes et qui nous traque.
  const PATIENCE = [3, 2, 1];
  /** Combien de fois il a faibli, apres tant de defaites : 0, 0, 0, 1, 1, 2, 3, 4... */
  const faiblesse = (defaites) => { let n = 0, reste = defaites; while (reste >= (PATIENCE[n] || 1)) { reste -= PATIENCE[n] || 1; n += 1; } return n; };
  /** Vrai si c'est cette defaite-la qui l'a fait faiblir. */
  const faiblit = (defaites) => defaites > 0 && faiblesse(defaites) > faiblesse(defaites - 1);
  const REVANCHE = { part: 0.08, max: 5 }, MUR = { atk: 0.8, usure: 0.13, part: { brise: 0.3, houle: 1, tempete: 1 } }; // atk : l'attaque monte moins vite que les PV ; part : ce que chaque difficulte garde du mur ; usure : ce qu'il en perd chaque fois qu'il faiblit, on ne reste jamais coince
  // Au Nouveau Monde, il s'use plus longtemps : une equipe sans grand nom y restait bloquee a Onigashima.
  const USURE_LA_BAS = 7, faiblesseMax = (idIle) => (auNouveauMonde(idIle) ? USURE_LA_BAS : REVANCHE.max), usure = (idIle, defaites) => 1 - MUR.usure * Math.min(faiblesseMax(idIle), faiblesse(defaites));
  // Les combats a plusieurs vagues trainaient en longueur : la, le mur frappe plus et encaisse moins.
  const VIFS = { brumes: 1.2, golfe: 1, marche: 1, forge: 0.85, balise: 1.5, passe: 1.35, fonderie: 1.1, miroirs: 1.15, quilles: 1.25, citadelle: 1, gueule: 1.25 };
  const mur = (difficulte, idIle, defaites) => { const part = MUR.part[difficulte], m = 1 + ((MURS[idIle] || 1) - 1) * (part === undefined ? 1 : part) * usure(idIle, defaites); return { pv: m, atk: m ** (VIFS[idIle] || MUR.atk) }; };
  // Une bande ordinaire doit couter quelque chose elle aussi. Sa force vient peu a peu : rien au niveau 1, tout au niveau `plein`, puis `ensuite` de plus a chaque niveau : l'equipage a alors un grand navire, des talents et des evolutions.
  const BANDES = { pv: 0.75, atk: 1.1, plein: 30, ensuite: 0.08 };
  const bande = (difficulte, niveau) => { const part = MUR.part[difficulte], t = (part === undefined ? 1 : part) * (Math.min(1, (niveau - 1) / (BANDES.plein - 1)) + Math.max(0, niveau - BANDES.plein) * BANDES.ensuite); return { pv: 1 + BANDES.pv * t, atk: 1 + BANDES.atk * t }; };
  // La reputation : chaque gardien battu du premier coup, les suivants l'apprennent et se preparent ; chaque gardien qui nous a repousses les rassure. Elle suit le joueur : un bon joueur en voit le bout moins souvent, un joueur moyen ne la sent presque pas.
  // cran : ce qu'elle ajoute a leurs PV et a leur attaque ; seuil : les premiers crans ne pesent rien, un joueur moyen reste autour ; chute : combien de crans coute la premiere defaite contre un gardien. A l'equilibre, on gagne du premier coup chute fois sur chute + 1.
  // p.reputation : combien de crans, de 0 a max. Une partie d'avant n'en a pas : un cran toutes les `ancien` iles prises.
  const REPUTATION = { cran: 0.1, seuil: 3, chute: 2, max: 22, ancien: 3, avance: 2, part: { brise: 0, houle: 1, tempete: 1 } };
  const reputation = (p) => Math.min(REPUTATION.max, Number.isInteger(p.reputation) ? Math.max(0, p.reputation) : Math.floor(p.gagnees.length / REPUTATION.ancien));
  /** Ce que ce gardien-la en a retenu. S'entrainer paie : chaque niveau de l'equipe au-dessus de son palier lui en fait oublier `avance` crans. */
  const defaitesContre = (p, idIle) => (p.revanches || {})[idIle] || 0, repousse = (p, idIle) => defaitesContre(p, idIle) > 0;
  /** La reputation tombe des la premiere defaite, mais pour les suivants : celui qui vient de nous battre garde la sienne tant qu'il n'a pas faibli. */
  const cransContre = (p, idIle) => { const n = defaitesContre(p, idIle), garde = n && !faiblesse(n) ? REPUTATION.chute : 0; return Math.max(0, Math.min(REPUTATION.max, reputation(p) + garde) - REPUTATION.avance * Math.max(0, niveauMoyen(p) - palier(ile(idIle)))); };
  /** Ce qu'elle ajoute, en part : 0,1 pour 10 %. */
  const partReputation = (difficulte, crans) => Math.max(0, crans - REPUTATION.seuil) * REPUTATION.cran * (REPUTATION.part[difficulte] ?? 1);
  // Ce que toute l'aventure a gagne en durete le 28/12/2026, a la demande du joueur : un bon joueur la finissait sans peiner. Par niveau, ce qui multiplie les PV et l'attaque, des gardiens et de tous les autres. Mesures : recherche/51-difficulte.md.
  const RUDESSE = { chef: [[1, 1.15], [10, 1.35], [30, 1.42], [50, 1.35], [70, 1.3]], bande: [[4, 1], [10, 1.25], [30, 1.38], [50, 1.3], [70, 1.25]], part: { brise: 0, houle: 1, tempete: 1 } };
  const rudesse = (difficulte, niveau, gardien) => 1 + (lireLigne(RUDESSE[gardien ? 'chef' : 'bande'], niveau) - 1) * (RUDESSE.part[difficulte] ?? 1);
  // L'alerte : sur les iles gagnees, chaque revanche reussie prepare les suivants, chaque revanche perdue les rassure. A l'equilibre, on en gagne chute sur chute + 1, deux sur trois, qu'on joue bien ou moins bien. p.alerte : de min a max, 0 au depart.
  const ALERTE = { cran: 0.035, chute: 2, min: -14, max: 30 }, alerte = (p) => (Number.isInteger(p.alerte) ? Math.min(ALERTE.max, Math.max(ALERTE.min, p.alerte)) : 0), partAlerte = (p) => alerte(p) * ALERTE.cran, furie = (p) => PHASES.furie(p); // furie : la meme chose pour les chefs en trois phases, bien plus vite, voir FURIE, phases.js
  /** Ce que ce gardien-la a gagne de plus au Nouveau Monde : [PV, attaque]. Chaque defaite contre lui en ronge une part, sauf s'il se bat seul : voir LASSITUDE. Sous 1, c'est le reglage d'un chef en trois phases : il vaut partout, Brise comprise, et ne s'use pas. */
  const seul = (idIle) => Boolean((ile(idIle) || {}).seul), laBas = (difficulte, idIle, defaites) => (LA_BAS.chefs[idIle] || [1, 1]).map((x) => (x < 1 ? x : 1 + (x - 1) * (RUDESSE.part[difficulte] ?? 1) * (seul(idIle) ? 1 : usure(idIle, defaites))));
  // Un chef qui se bat seul (Imu) faiblit moins vite que les autres pendant `des` crans, puis plus vite : ses deux tours par manche ne s'usent pas, et une equipe sans grand nom restait bloquee. Mesures : recherche/71-imu-dernier-combat.md.
  const LASSITUDE = { des: 3, part: 0.14 }, lassitude = (idIle, defaites) => (seul(idIle) ? 1 - LASSITUDE.part * Math.max(0, Math.min(faiblesseMax(idIle), faiblesse(defaites)) - LASSITUDE.des) : 1);
  /** crans : la reputation du joueur, pour un gardien. gardien : l'ile dont on affronte le gardien, ou rien. defaites : combien de fois il nous a deja repousses. Meme use, il garde plus de PV qu'une bande de son niveau. */
  const vigueurDe = (difficulte, niveau, gardien = null, defaites = 0, crans = 0) => { const d = D.DIFFICULTES[difficulte] || D.DIFFICULTES.houle, a = ARDEUR[difficulte] || ARDEUR.houle, h = surEchelle(niveau), n = Math.min(h, ARDEUR_MAX) - 1, b = bande(difficulte, h), m = gardien ? mur(difficulte, gardien, defaites) : b, r = (gardien ? 1 + partReputation(difficulte, crans) : 1) * rudesse(difficulte, niveau, gardien), [pv, atk] = laBas(difficulte, gardien, defaites).map((x) => x * lassitude(gardien, defaites)); return { ...d, pv: d.pv * (1 + a.pv * n) * Math.max(m.pv, b.pv) * r * pv, atk: d.atk * (1 + a.atk * n) * m.atk * r * atk }; };

  // chaque fois qu'un gardien faiblit, on a aussi un peu plus de PV contre lui : on ne reste jamais coince
  const revanche = (p, idIle) => (p.gagnees.includes(idIle) ? 0 : REVANCHE.part * Math.min(REVANCHE.max, faiblesse(defaitesContre(p, idIle)))); // une ile gagnee a son alerte

  /** Tout ce qu'il faut pour lancer le combat d'une ile, sauf les reglages du joueur. */
  function combatDe(p, idIle) {
    const i = ile(idIle), faveurs = N.faveurs(p), retour = p.gagnees.includes(idIle), jouee = etoile(p, idIle); return { ...(retour ? { mot: motDeRevanche(p, i) } : {}), joueurs: p.equipe.map((id) => combattant(p, id)), ennemis: ennemisDe(p, idIle), vagues: vaguesDe(p, idIle), ...(i.escorte && !retour ? { meneur: i.ennemis.length - 1 } : {}), gardien: retour ? null : idIle, retour, troisieme: Boolean(jouee) && jouee.rang === ETOILES.TOTAL - 1, haki: hakiDe(p, idIle), boss: !retour, defaites: defaitesContre(p, idIle), crans: retour ? 0 : cransContre(p, idIle), but: retour && seulAuRetour(p, i) ? null : jouee ? ETOILES.but(i.but, jouee.rang) : i.but, enjeu: retour && /^chrono/.test(i.but || '') ? '' : i.enjeu || '', barils: i.barils || 0, maree: i.maree || 0, ...(i.orage && !retour ? { orage: i.orage } : {}), terrain: ARENES.pour(idIle, retour ? (p.retours || {})[idIle] || 0 : 0), ordre: p.ordre || null, faveurs: { ...faveurs, pv: faveurs.pv * (1 + revanche(p, idIle)) } };
  }
  const gradeDe = (p) => (id) => (membre(p, id) || {}).grade || 0, formeDe = (p) => (id) => (membre(p, id) || {}).forme || null;
  /** Cette equipe peut-elle se battre ? Quatre personnes, dont deux Souverains au plus, sacre compris, et personne en double : voir EVOLUTIONS.compagnon. */
  const permise = (p, ids) => R.equipePermise(ids, gradeDe(p), formeDe(p));
  /** Il est alle a Laugh Tale (rire.js), et n'a pas cache son aura : toute son equipe la porte. */
  const rayonne = (p) => { const { jour, eteint } = p.rire || {}; return Number.isInteger(jour) && jour > 0 && eteint !== true; };
  const combattant = (p, id) => { const m = EVOLUTIONS.sansDouble(membre(p, id), p.equipe), place = p.formation && placesDe(p)[id]; const { couleur } = EXPLOITS.tenue(p, id); return { ...m, dons: DONS.actifs(m), ...(place ? { place } : {}), ...(couleur ? { halo: EXPLOITS.teinte(couleur) } : {}), ...HAKI_EVEILLE.porter(m, rayonne(p)) }; };

  // --- la formation : ou chacun commence, dans tous les combats ---------------------------------------
  // p.formation : { id: [colonne, ligne] }, ce que le joueur a choisi. Absente tant qu'il n'a rien change. Sur le terrain, regles.js decale celui dont la case est prise par un rocher.
  const meme = (a, b) => a[0] === b[0] && a[1] === b[1];
  /** La place de chacun de ceux qui se battent : la sienne, ou la premiere libre des places d'origine. */
  function placesDe(p) {
    const voulues = p.formation || {}, prises = [], prendre = (c) => { prises.push(c); return c; }, libre = (c) => !prises.some((x) => meme(x, c)), siennes = Object.fromEntries(p.equipe.filter((id) => voulues[id] && libre(voulues[id])).map((id) => [id, prendre(voulues[id])]));
    return Object.fromEntries(p.equipe.map((id) => [id, siennes[id] || prendre(R.PLACES.find(libre))]));
  }
  /** Pose quelqu'un sur cette case. Si elle est prise, les deux echangent. Rend la meme partie si rien ne change. */
  function placer(p, id, ou) {
    const avant = placesDe(p); if (!avant[id] || !placeValide(ou) || meme(avant[id], ou)) return p; const autre = p.equipe.find((x) => meme(avant[x], ou));
    return { ...p, formation: { ...avant, [id]: ou, ...(autre ? { [autre]: avant[id] } : {}) } };
  }
  /** Tout le monde revient aux places d'origine. */
  const reformer = (p) => { const { formation, ...reste } = p; return formation ? reste : p; };
  const placeValide = (c) => Array.isArray(c) && c.length === 2 && c.every(Number.isInteger) && c[0] >= 0 && c[0] < R.ZONE && c[1] >= 0 && c[1] < R.LIGNES;
  /** L'equipe a change : qui entre prend la place, sur le terrain, de qui sort. */
  function heriter(p, q) {
    if (!p.formation || p.equipe === q.equipe) return q; const avant = placesDe(p), sortis = p.equipe.filter((id) => !q.equipe.includes(id)), entres = q.equipe.filter((id) => !p.equipe.includes(id));
    return { ...q, formation: Object.fromEntries(q.equipe.map((id) => [id, avant[id] || avant[sortis[entres.indexOf(id)]]]).filter(([, c]) => c)) };
  }

  /** Le nom qu'un adversaire porte sur cette ile. chef : celui du premier ; surnoms : un par adversaire. */
  const nomSurPlace = (i, n) => (i.surnoms || [i.chef])[n];
  /** formes : l'allure qu'il porte ici, { qui: cle d'une de ses formes }. Lucci n'attend pas en charpentier. */
  const habiller = (i, m) => ((i.formes || {})[m.id] ? { ...m, forme: i.formes[m.id] } : m);
  const RETOUR_DE_SEUL = 4; // la ou l'histoire met quelqu'un seul contre tous, Imu a Elbaf : combien viennent quand c'est le tour d'un chef sans phases
  /** seul : le chef de l'ile nous attend seul. escorte : les siens passent d'abord, et il arrive seul apres eux, dans la vague suivante. */
  function ennemisDe(p, idIle) {
    const i = ile(idIle), max = i.seul ? 1 : nombreEnnemis(i);
    if (p.gagnees.includes(idIle)) return ennemisDeRetour(p, i, i.ennemis.length > 1 ? nombreEnnemis(i) : i.seul ? RETOUR_DE_SEUL : max);
    const inconnus = i.ennemis.filter((id) => i.ennemis.length <= max || !possede(p, id)), avant = i.escorte ? 1 : 0;
    const liste = i.seul || i.escorte ? i.ennemis.slice(avant) : inconnus.length >= max || i.ennemis.length <= max ? inconnus : i.ennemis.filter((id) => id !== p.capitaine);
    return niveaux(liste.slice(0, max), palier(i)).map((m, k) => [m, k + avant]).map(([m, n]) => habiller(i, marquer({ ...m, ...(nomSurPlace(i, n) ? { surnom: nomSurPlace(i, n) } : {}), ...(i.seul ? { seul: true } : {}) }, (i.marques || [])[n], n))); // chef : le nom du premier adversaire, quand il en a un a lui
  }

  /** Sur une ile gagnee, un grand nom du lieu attend sa revanche avec les siens (voir rivaux.js), au niveau que dit niveauRetour. Il peut etre a bord ; mais personne de l'equipe de combat n'est en face. */
  const enFace = (p) => (id) => !p.equipe.includes(id), afficheDe = (p, i, plus = 0) => RIVAUX.affiche(i, Math.max(0, ((p.retours || {})[i.id] || 0) - 1) + plus, enFace(p)), chefDe = (a) => a.qui[0].split(':')[0];
  /** Les grands noms d'une ile gagnee y passent chacun leur tour. Celui qui viendra quand celui d'aujourd'hui sera battu, ou null si c'est toujours le meme. */
  const chefSuivant = (p, idIle) => { const i = ile(idIle), suivant = chefDe(afficheDe(p, i, 1)); return p.gagnees.includes(idIle) && suivant !== chefDe(afficheDe(p, i)) ? suivant : null; };
  const motDeRevanche = (p, i) => RIVAUX.mot(afficheDe(p, i), enFace(p), seulAuRetour(p, i));
  /** Un chef qui a trois phases revient seul, sur toutes les iles, chaque fois que c'est son tour. Rend { id, forme }, ou null quand celui du jour vient avec les siens. */
  const seulAuRetour = (p, i) => { const m = RIVAUX.meneur(afficheDe(p, i), enFace(p)); return PHASES.de(m) ? m : null; }, revientSeul = (p, idIle) => p.gagnees.includes(idIle) && Boolean(seulAuRetour(p, ile(idIle)));
  function ennemisDeRetour(p, i, max) {
    const seul = seulAuRetour(p, i); if (seul) { const { id, forme = (i.formes || {})[id] } = seul, surnom = nomSurPlace(i, i.ennemis.indexOf(id)); return niveaux([id], (etoile(p, i.id) || { niveau: niveauRetour(p, i.id) }).niveau).map((m) => ({ ...marquer(m, PHASES.MARQUE), ...(surnom ? { surnom } : {}), ...(forme ? { forme } : {}), seul: true, grade: gradeAttendu(m.id, m.niveau) })); }
    const graine = D.ILES.indexOf(i) * 7919 + ((p.retours || {})[i.id] || 0) * 104729 + 17; let g = graine;
    const tirer = () => { const t = R.tirage(g); g = t.graine; return t.valeur; }, choisis = RIVAUX.equipe(i, max, afficheDe(p, i), enFace(p), tirer), noms = choisis.map(({ id, surnom = nomSurPlace(i, i.ennemis.indexOf(id)), forme = (i.formes || {})[id] }) => ({ ...(surnom ? { surnom } : {}), ...(forme ? { forme } : {}) })); // un costume reste un costume : il n'evolue pas
    return niveaux(choisis.map((x) => x.id), (etoile(p, i.id) || { niveau: niveauRetour(p, i.id) }).niveau).map((m, n) => ({ ...(noms[n].forme ? (_, rival) => rival : evoluerRival)(p, marquer(m, n === 0 ? MARQUES[graine % MARQUES.length] : null, n + graine), n + graine), ...noms[n], grade: gradeAttendu(m.id, m.niveau) })); // un champion attend a chaque retour
  }

  // --- comptoir de la taverne : le tirage est dans taverne.js ------------------------
  // tournees : payees jusqu'ici. sansElite, sansLegende, sansSouverain : tournees depuis le dernier de ce rang, ou au-dessus. offertes : celles qu'on nous doit. A cote, sortis : ceux que la taverne a deja donnes, qui y reviennent moins souvent.
  const COMPTOIR = Object.freeze({ tournees: 0, sansElite: 0, sansLegende: 0, sansSouverain: 0, offertes: 3 }), EVEIL_MAX = 5, OFFERTES = { ile: 1, quete: 1, amiral: 2 };
  const offrir = (p, n) => { const c = p.comptoir || COMPTOIR; return n ? { ...p, comptoir: { ...c, offertes: c.offertes + n } } : p; };
  /** L'image de quelqu'un tel qu'il est a bord : celle de la forme qu'il porte. */
  const imageDe = (p, id) => EVOLUTIONS.image(membre(p, id) || { id });
  const changer = (p, id, champs) => ({ ...p, equipage: p.equipage.map((x) => (x.id === id ? { ...x, ...champs } : x)) });
  // Pieces d'evolution : ce que rapporte un double, selon sa rarete, et chaque ile prise. CADEAUX : ce que laisse quelqu'un dans l'histoire, une seule fois ; c'est l'ancienne valeur d'un double, gardee quand celle de la taverne a baisse (recherche/84-haki-eveille.md).
  const PIECES = { recrue: 2, veteran: 4, elite: 8, legende: 33, souverain: 78 }, CADEAUX = { recrue: 6, veteran: 10, elite: 20, legende: 60, souverain: 150 }, PIECES_ILE = 5;
  const gagnerPieces = (p, n) => (n ? { ...p, pieces: (p.pieces || 0) + n } : p);
  /** Quelqu'un monte a bord. S'il y est deja, il donne des pieces d'evolution, et s'eveille d'un cran s'il le peut. Renvoie { p, neuf, eveil, pieces }. eveil : son cran, ou 0 s'il n'a pas bouge. */
  function accueillir(p, id, niveau) {
    const m = membre(p, id); if (!m) return { p: engager(p, id, niveau), neuf: true, eveil: 0, pieces: 0 };
    const eveil = (m.eveil || 0) < EVEIL_MAX ? (m.eveil || 0) + 1 : 0, pieces = PIECES[D.PERSOS[id].rarete]; return { p: gagnerPieces(eveil ? changer(p, id, { eveil }) : p, pieces), neuf: false, eveil, pieces };
  }

  // --- evolutions : le moment suivant de l'histoire de quelqu'un, voir evolutions.js ------------------------
  /** Sa prochaine evolution : { cle, nom, rang, prix, niveau, manque, tropBas, possible }, ou null s'il a tout atteint. manque : les pieces qu'il reste a trouver. */
  function prochaineEvolution(p, m) {
    const f = EVOLUTIONS.suivante(m); if (!f) return null; const prix = EVOLUTIONS.prix(m.id, f.rang, D.PERSOS[m.id].rarete), niveau = EVOLUTIONS.niveauPour(m.id, f.rang, D.PERSOS[m.id].rarete), manque = Math.max(0, prix - (p.pieces || 0)), tropBas = m.niveau < niveau;
    return { cle: f.cle, nom: f.nom, rang: f.rang, prix, niveau, manque, tropBas, possible: !manque && !tropBas };
  }
  /** Fait evoluer un membre : il montre tout de suite sa nouvelle forme. */
  function evoluer(p, id) {
    const m = membre(p, id), o = m && prochaineEvolution(p, m); if (!o || !o.possible) return p;
    return separer(changer({ ...p, pieces: p.pieces - o.prix }, id, { stade: o.rang, forme: o.cle }), id);
  }
  /** Celui de `ids` qui empeche `id` d'entrer parce que l'un des deux se bat deja avec l'autre, ou undefined. Voir EVOLUTIONS.compagnon. */
  const double = (p, ids, id) => ids.find((x) => x !== id && (EVOLUTIONS.compagnon(x, formeDe(p)(x)) === id || EVOLUTIONS.compagnon(id, formeDe(p)(id)) === x));
  /** Pourquoi il n'entre pas, et comment l'en sortir. '' si rien ne l'en empeche de ce cote. */
  function direDouble(p, ids, id) {
    const x = double(p, ids, id); if (!x) return ''; const nom = (y) => D.PERSOS[y].nom, lie = EVOLUTIONS.compagnon(x, formeDe(p)(x)) === id ? x : id;
    return `${nom(lie)} se bat déjà avec ${nom(lie === x ? id : x)} dans cette forme. Redonne à ${nom(lie)} une forme d'avant pour avoir les deux.`;
  }
  /** Il vient de prendre une forme ou il se bat a deux : son compagnon quitte les equipes ou ils etaient ensemble. S'il menait, il lui laisse la tete. */
  function separer(p, id) {
    const autre = EVOLUTIONS.compagnon(id, membre(p, id).forme); if (!autre) return p; const sans = (l) => (l.includes(id) && l.includes(autre) ? l.filter((x) => x !== autre) : l), q = p.equipe[0] === autre && p.equipe.includes(id) ? mener(p, id) : p, { arene, rire } = p;
    return { ...q, equipe: sans(q.equipe), ...(arene && Array.isArray(arene.equipe) ? { arene: { ...arene, equipe: sans(arene.equipe), ...(Array.isArray(arene.eux) ? { eux: sans(arene.eux) } : {}) } } : {}), ...(rire && Array.isArray(rire.equipes) ? { rire: { ...rire, equipes: rire.equipes.map((l) => (Array.isArray(l) ? sans(l) : l)) } } : {}) };
  }
  /** Montre une des formes deja atteintes : son image, son attaque et sa particularite. C'est gratuit, autant de fois qu'on veut. */
  function montrerForme(p, id, cle) { const m = membre(p, id); return m && EVOLUTIONS.atteinte(m, cle) ? separer(changer(p, id, { forme: cle }), id) : p; }

  function engager(p, id, niveau) {
    if (possede(p, id)) return p;
    return { ...p, equipage: [...p.equipage, embarquer(id, niveau)], equipe: permise(p, [...p.equipe, id]) ? [...p.equipe, id] : p.equipe };
  }

  function gagnerXp(m, xp) {
    let r = { ...m, xp: m.xp + xp };
    while (r.niveau < NIVEAU_MAX && r.xp >= xpPour(r.niveau)) r = { ...r, xp: r.xp - xpPour(r.niveau), niveau: r.niveau + 1 };
    return r;
  }

  function entrainer(p, id) {
    const m = membre(p, id);
    if (!m || m.niveau >= NIVEAU_MAX || p.ecus < prixEntrainement(m, p)) return p;
    return { ...p, ecus: p.ecus - prixEntrainement(m, p), equipage: p.equipage.map((x) => (x.id === id ? { ...x, niveau: x.niveau + 1 } : x)) };
  }

  /** Met ou retire un membre de l'equipe de combat : 1 a 4 personnes, deux Souverains au plus. */
  function basculerEquipe(p, id) {
    if (p.equipe.includes(id)) return p.equipe.length > 1 ? { ...p, equipe: p.equipe.filter((x) => x !== id) } : p;
    return permise(p, [...p.equipe, id]) ? { ...p, equipe: [...p.equipe, id] } : p;
  }

  /** entrant prend la place de sortant. S'il est deja au combat, les deux echangent. */
  function remplacer(p, sortant, entrant) {
    if (!p.equipe.includes(sortant) || !possede(p, entrant) || sortant === entrant) return p;
    const equipe = p.equipe.map((id) => (id === sortant ? entrant : id === entrant ? sortant : id)); return permise(p, equipe) ? heriter(p, { ...p, equipe }) : p;
  }
  /** Une equipe d'avant les limites : les Souverains en trop, ou le second divin, passent en reserve ; les plus hauts niveaux qui ont le droit d'entrer prennent leur place. */
  function limiterEquipe(p) {
    if (permise(p, p.equipe)) return p;
    const ajouter = (l, id) => (l.length < p.equipe.length && permise(p, [...l, id]) ? [...l, id] : l), garde = p.equipe.reduce(ajouter, []);
    const releve = p.equipage.filter((m) => !p.equipe.includes(m.id)).sort((x, y) => y.niveau - x.niveau).map((m) => m.id); return { ...p, equipe: releve.reduce(ajouter, garde) };
  }
  /** Pose quelqu'un a la main. sur : celui sur qui on le lache, 'place' pour une place libre, 'reserve' pour la reserve. Rend la meme partie si rien ne change. */
  function deposer(p, qui, sur) {
    const dedans = p.equipe.includes(qui); if (!possede(p, qui)) return p; if (sur === 'reserve') return dedans ? basculerEquipe(p, qui) : p;
    if (sur === 'place') return !dedans ? basculerEquipe(p, qui) : p.equipe[p.equipe.length - 1] === qui ? p : { ...p, equipe: [...p.equipe.filter((id) => id !== qui), qui] };
    return p.equipe.includes(sur) ? remplacer(p, sur, qui) : remplacer(p, qui, sur);
  }
  /** Le premier de l'equipe est celui qu'on voit marcher sur les iles. */
  const mener = (p, id) => (p.equipe.includes(id) && p.equipe[0] !== id ? { ...p, equipe: [id, ...p.equipe.filter((x) => x !== id)] } : p);

  // --- talents -----------------------------------------------------------------
  const arbreDe = (p, id) => { const m = membre(p, id); return DONS.arbre(id, m.niveau, m.choix, m.eveil); };
  const talentsLibres = (m) => DONS.aChoisir(m.id, m.niveau, m.choix, m.eveil);
  /** Choisit un talent : « 2b », second palier, cote b. Le changer plus tard est gratuit : on essaie, on garde ce qui plait. */
  function choisirTalent(p, id, cle) {
    const m = membre(p, id), palier = m && arbreDe(p, id).find((x) => x.choix.includes(cle)); if (!palier || !palier.ouvert) return p;
    const choix = [...(m.choix || []).filter((t) => !palier.choix.includes(t)), cle]; return { ...p, equipage: p.equipage.map((x) => (x.id === id ? { ...x, choix } : x)) };
  }

  // --- promotions ----------------------------------------------------------------
  // Niveau et prix d'une promotion. Elle monte d'une marche, et d'une seule : voir rareteAu et PASSAGES dans regles.js. Le rang 4 est celui du sacre : voir EVOLUTIONS.
  const PROMOTIONS = { 2: { niveau: 8, prix: 350 }, 3: { niveau: 22, prix: 1400 }, 4: { niveau: 50, prix: 6000 } };
  /** Les etages d'Impel Down pris en une seule descente, au mieux. Une partie d'avant le 27/12/2026 en comptait six, qui en valent sept : voir donjon.js. */
  const etagesPris = (p) => { const { record = 0, etages } = p.donjon || {}; return !etages && record === 6 ? 7 : record; };
  /** Ce qu'un sacre demande au donjon : { faits, but }, ou null. */
  const epreuveDuSacre = (p, id) => { const { etages: but, ile: lieu } = EVOLUTIONS.SACRES[id] || {}; return but ? { genre: 'etages', faits: Math.min(but, etagesPris(p)), but } : lieu ? { genre: 'ile', faits: p.gagnees.includes(lieu) ? 1 : 0, but: 1, lieu: ile(lieu).nom } : null; };
  /** Ce qui empeche encore un sacre : la forme a atteindre, le niveau, les etages d'Impel Down ou l'ile a gagner, ou deux Souverains deja au combat avec lui. null si rien. */
  const freinSacre = (p, m, niveau, epreuve) => (EVOLUTIONS.avantSacre(m) ? 'forme' : m.niveau < niveau ? 'niveau' : epreuve && epreuve.faits < epreuve.but ? epreuve.genre : p.equipe.includes(m.id) && !R.equipePermise(p.equipe, (id) => gradeDe(p)(id) + (id === m.id ? 1 : 0)) ? 'place' : null);
  /** Ce qui empeche encore une promotion ordinaire : des evolutions, ou le niveau. Qui a deja ete promu avant cette regle garde son rang. */
  const freinRang = (m, rang, niveau) => (EVOLUTIONS.avantRang(m, rang) ? 'forme' : m.niveau < niveau ? 'niveau' : null);
  /** Prochaine promotion d'un membre : { rang, nom, niveau, prix, sacre, attend, bloque, forme, evolutions, epreuve } ou null. attend : ce qui manque, « niveau », « forme », « etages », « ile » ou « place ». epreuve : { genre, faits, but, lieu }, pour un sacre qui demande un exploit : des etages d'Impel Down, ou une ile gagnee. forme : celle qui ouvre ce rang ; evolutions : combien il en manque. */
  function promotion(p, m) {
    const rang = R.rangDe(m.id, m.grade) + 1; if (rang > R.rangMax(m.id)) return null; const percee = rang > R.RANG_MAX && EVOLUTIONS.PERCEES[m.id], { prix } = percee || PROMOTIONS[rang], roi = rang > R.RANG_MAX && !percee, niveau = percee ? percee.niveau : (roi && EVOLUTIONS.SACRES[m.id].niveau) || PROMOTIONS[rang].niveau, epreuve = roi ? epreuveDuSacre(p, m.id) : null, attend = roi ? freinSacre(p, m, niveau, epreuve) : freinRang(m, rang, niveau), forme = EVOLUTIONS.formeDuRang(m.id, rang);
    return { rang, nom: D.RANGS[R.rareteAu(m.id, (m.grade || 0) + 1)], niveau, prix, sacre: roi, attend, bloque: Boolean(attend), forme, evolutions: EVOLUTIONS.avantRang(m, rang), epreuve };
  }
  /** Le rang, en rarete, qu'une forme ouvre a quelqu'un : « elite », « legende », « souverain », ou null. */
  function rangOuvert(id, f) {
    if (EVOLUTIONS.royale(id, f.rang)) return 'souverain'; if (EVOLUTIONS.perce(id) && EVOLUTIONS.PERCEES[id].forme === f.cle) return R.rareteAu(id, R.rangMax(id) - D.PERSOS[id].rang); const reste = R.RANG_MAX - D.PERSOS[id].rang, ouvre = reste > 0 && EVOLUTIONS.formeDuRang(id, R.RANG_MAX);
    return ouvre && ouvre.cle === f.cle ? R.rareteAu(id, reste) : null;
  }
  function promouvoir(p, id) {
    const m = membre(p, id), o = m && promotion(p, m); if (!o || o.bloque || p.ecus < o.prix) return p;
    return { ...p, ecus: p.ecus - o.prix, equipage: p.equipage.map((x) => (x.id === id ? { ...x, grade: (x.grade || 0) + 1 } : x)) };
  }
  const promouvable = (p, m) => { const o = promotion(p, m); return Boolean(o && !o.bloque && p.ecus >= o.prix); };
  /** Rang attendu d'un adversaire de ce niveau, quand il revient defendre une ile gagnee. */
  const gradeAttendu = (id, niveau) => Object.entries(PROMOTIONS).filter(([rang, x]) => Number(rang) > D.PERSOS[id].rang && Number(rang) <= R.RANG_MAX && niveau >= x.niveau).length;

  // --- recompenses ---------------------------------------------------------------
  /** Partage l'experience : part entiere au combat, part de la reserve a bord. */
  /** L'experience fond quand on depasse le niveau de l'adversaire, et gonfle pour les retardataires : l'equipage reste groupe. */
  const FONTE = 0.34, RATTRAPAGE = 0.12, partSelon = (ecart) => (ecart > 0 ? Math.max(0.06, 1 - FONTE * ecart) : Math.min(2, 1 - RATTRAPAGE * ecart));
  /**
   * L'experience d'un combat, pour tout l'equipage. niveau : celui des adversaires ; nul : l'experience d'un recit, unique, donnee telle qu'elle est annoncee.
   * Ceux qui restent a bord apprennent une part (N.partReserve) de ce que gagnent ceux qui se battent, jamais plus : le rattrapage des petits niveaux ne vaut qu'au combat. Ils montent donc, mais restent derriere.
   */
  function partager(p, xp, niveau) {
    const part = (m) => (niveau === null ? 1 : partSelon(m.niveau - niveau) * partHorizon(p, m.niveau)), dedans = p.equipe.map((id) => part(membre(p, id))), equipe = dedans.reduce((a, b) => a + b, 0) / dedans.length;
    return p.equipage.map((m) => gagnerXp(m, Math.round(xp * N.partXp(p) * (p.equipe.includes(m.id) ? part(m) : N.partReserve(p) * Math.min(equipe, part(m))))));
  }
  const monteesDe = (avant, apres) => apres.filter((m, k) => m.niveau > avant[k].niveau).map((m) => ({ id: m.id, niveau: m.niveau, talents: talentsLibres(m) }));
  const neufs = (p, venus) => [...new Map(venus.map((r) => [r.id, r])).values()].filter((r) => !possede(p, r.id));
  const connaitre = (p, ids) => [...new Set([...affrontes(p), ...ids.filter(D.jouable)])];

  /** Avance les contrats avec ce qui vient d'arriver et les paie. Renvoie { partie, payes }. */
  function suivreContrats(p, x) {
    const { contrats, payes: remplis } = C.avancer(p.contrats || C.nouveaux(p.graine), x), la = passeAuNouveauMonde(p), jour = la && p.chasses ? CHASSES.avancer(p, x, niveauRevanche(p), { chasse: x.chasse }) : null, siens = la && p.exploits ? EXPLOITS.suivre({ ...p, equipage: x.avant || p.equipage }, p.equipage, x) : null; // les primes du jour et la maitrise ne comptent qu'a partir du Nouveau Monde, voir horizon.js
    const payes = [...remplis, ...(jour ? jour.payes.map((c) => ({ ...c, sorte: 'prime' })) : []), ...(siens ? siens.neufs.map(({ id, cle }) => { const d = EXPLOITS.defis(p, membre(p, id)).find((y) => y.cle === cle); return { cle: `${id}:${cle}`, sorte: 'exploit', nom: `${D.PERSOS[id].nom}, ${d.nom}`, texte: d.prix, ecus: 0, planches: 0 }; }) : [])], somme = (champ) => payes.reduce((s, c) => s + (c[champ] || 0), 0);
    const q = { ...p, contrats, ecus: p.ecus + somme('ecus'), planches: (p.planches || 0) + somme('planches'), ...(jour ? { chasses: jour.chasses } : {}), ...(siens ? { exploits: siens.exploits } : {}) }; return { partie: somme('pieces') || somme('offertes') ? gagnerPieces(offrir(q, somme('offertes')), somme('pieces')) : q, payes };
  }
  /** Les attaques reussies pendant le combat font progresser leur maitrise. Renvoie { equipage, maitrises: [{ id, cle, rang }] }. */
  function pratiquer(tous, etat) {
    if (!etat || !etat.usages) return { equipage: tous, maitrises: [] };
    const siens = (usages) => Object.fromEntries(Object.entries(usages).filter(([cle]) => !EMPLETTES.lecon(cle))); // une attaque pretee pour un jour ne se maitrise pas
    const suivis = tous.map((m) => (etat.usages[m.id] ? { m, ...MAITRISE.ajouter(m.maitrise, siens(etat.usages[m.id])) } : { m, compte: null, gagnes: [] }));
    return { equipage: suivis.map(({ m, compte }) => (compte ? { ...m, maitrise: compte } : m)), maitrises: suivis.flatMap(({ m, gagnes }) => gagnes.map((g) => ({ id: m.id, ...g }))) };
  }
  const faitsDe = (etat, ennemis) => ({ gagne: true, etat, champions: champions(ennemis), sansPerte: etat.unites.every((u) => u.camp !== 'joueur' || u.pv > 0) });

  /** Petit combat contre une bande, pendant une exploration. venus : ceux qui montent a bord apres un duel. Renvoie { partie, bilan }. */
  function escarmouche(p0, ennemis, { venus = [], etat, ecus, planches = 0, part = 0.45, chasse = false }) {
    const xp = Math.round((30 + ennemis[0].niveau * 22) * part), gain = Math.round(ecus * N.partEcus(p0)), { equipage, maitrises } = pratiquer(partager(p0, xp, ennemis[0].niveau), etat), recrues = neufs(p0, venus);
    const bois = planches + champions(ennemis) * PLANCHES.champion, base = { ...p0, equipage, ecus: p0.ecus + gain, planches: (p0.planches || 0) + bois, croises: connaitre(p0, ennemis.map((m) => m.id)) };
    const { partie, payes } = suivreContrats(recrues.reduce((p, r) => engager(p, r.id, r.niveau), base), { ...faitsDe(etat, ennemis), avant: p0.equipage, chasse });
    return { partie, bilan: { ecus: gain, xp, planches: bois, montees: monteesDe(p0.equipage, equipage), maitrises, recrues: recrues.map((r) => r.id), payes } };
  }

  /** Tresor trouve sur une ile : { ecus, planches, xp, niveau }. niveau : celui de l'ile, pour l'experience. Renvoie { partie, payes, montees }. */
  function trouver(p0, { ecus = 0, planches = 0, xp = 0, niveau = null }, tresor = false) {
    const equipage = xp ? partager(p0, xp, niveau) : p0.equipage, base = { ...p0, equipage, ecus: p0.ecus + ecus, planches: (p0.planches || 0) + planches }, { partie, payes } = suivreContrats(base, { gagne: false, tresor });
    return { partie, payes, montees: monteesDe(p0.equipage, equipage) };
  }

  const PART_DEFAITE = 0.25;
  /** Une defaite apprend quelque chose : un quart de l'experience d'une victoire. niveau : celui des adversaires. */
  const apprendre = (p, niveau) => trouver(p, { xp: Math.round((30 + niveau * 22) * PART_DEFAITE), niveau });
  /** Defaite contre le gardien d'une ile : un peu d'experience, et de quoi prendre sa revanche. Un chef en trois phases a son compte a lui, sa furie ; les troupes gardent l'alerte. */
  function perdre(p, idIle, niveau) {
    const r = apprendre(p, niveau), n = defaitesContre(p, idIle), rassure = revientSeul(p, idIle) ? { rage: PHASES.apresDefaite(furie(p)) } : {}; if (auxEtoiles(p, idIle)) return { ...r, partie: { ...r.partie, ...rassure, revanches: { ...p.revanches, [idIle]: n + 1 } } }; if (rassure.rage !== undefined) return { ...r, partie: { ...r.partie, ...rassure } }; if (p.gagnees.includes(idIle)) return { ...r, partie: { ...r.partie, alerte: Math.max(ALERTE.min, alerte(p) - ALERTE.chute) } }; return { ...r, partie: { ...r.partie, revanches: { ...p.revanches, [idIle]: n + 1 }, reputation: Math.max(0, reputation(p) - (n ? 0 : REPUTATION.chute)) } };
  }

  /** Adversaires deja affrontes. Les sauvegardes d'avant le carnet n'ont pas la liste : on prend ceux des iles gagnees. */
  const affrontes = (p) => p.croises || D.ILES.filter((i) => SAGA.prises(p).includes(i.id)).flatMap((i) => i.ennemis);
  /** Personnages connus : l'equipage et les adversaires affrontes. */
  const croises = (p) => [...new Set([...p.equipage.map((m) => m.id), ...affrontes(p)])];

  const PART_DEFI = 0.3;
  const primeDefi = (i) => auPrix(i.prime * PART_DEFI, i.niveau);
  /** Ce que paie une revanche : une part de la prime que vaut une ile du niveau de ceux qu'on y bat, voir niveauRetour ; l'alerte, quand elle les prepare, paie d'autant. paieAu : la meme chose pour un niveau donne, sans alerte ; les boutiques comptent leurs prix avec. */
  const PART_REVANCHE = 0.4, primeAu = (niveau) => { primes = primes || [...new Map([...D.ILES].sort((a, b) => a.prime - b.prime).map((i) => [palier(i), i.prime])).entries()].sort((a, b) => a[0] - b[0]); return lireLigne(primes, niveau); }, paieAu = (niveau) => primeAu(Math.min(PALIERS.plafond, niveau)) * PART_REVANCHE, partPaie = (p, idIle) => (revientSeul(p, idIle) ? PHASES.prime(furie(p)) : Math.max(0, partAlerte(p))), primeRevanche = (p, idIle) => Math.round(primeAu(niveauRetour(p, idIle)) * PART_REVANCHE * (1 + partPaie(p, idIle))); let primes = null;
  const defisDe = (p, idIle) => ile(idIle).defis.filter((d) => ((p.defis || {})[idIle] || []).includes(d));
  const defisTenus = (p) => D.ILES.reduce((n, i) => n + defisDe(p, i.id).length, 0);

  /** Applique une victoire. Les iles suivantes, elles, s'ouvrent avec l'histoire : voir ESCALE.ouvrirSuites. `tenus` : defis remplis pendant ce combat. etat : l'etat final, pour les contrats. difficulte : une ile gagnee en Tempete recoit la foudre. Renvoie { partie, bilan }. */
  function victoire(p0, idIle, tenus = [], etat = null, difficulte = 'houle') {
    const i = ile(idIle), premiere = !p0.gagnees.includes(idIle), jouee = etoile(p0, idIle), foudres = p0.foudres || [], foudre = difficulte === 'tempete' && !foudres.includes(idIle);
    const defis = i.defis.filter((d) => tenus.includes(d) && !defisDe(p0, idIle).includes(d));
    const equipes = [ennemisDe(p0, idIle), ...vaguesDe(p0, idIle)], ennemis = equipes.flat(), xp = Math.round((30 + ennemis[0].niveau * 22) * (1 + 0.25 * (equipes.length - 1)));
    const ecus = Math.round(((premiere ? auPrix(i.prime, i.niveau) * (1 + partReputation(difficulte, cransContre(p0, idIle))) : jouee ? jouee.ecus : primeRevanche(p0, idIle)) + defis.length * primeDefi(i)) * N.partEcus(p0)), planches = (premiere ? PLANCHES.ile : PLANCHES.retour) + (foudre ? PLANCHES.foudre : 0) + champions(ennemis) * PLANCHES.champion;
    const { equipage, maitrises } = pratiquer(partager(p0, xp, ennemis[0].niveau), etat), montees = monteesDe(p0.equipage, equipage);
    const avant = {
      ...p0, equipage, ecus: p0.ecus + ecus, planches: (p0.planches || 0) + planches, gagnees: premiere ? [...p0.gagnees, idIle] : p0.gagnees, foudres: foudre ? [...foudres, idIle] : foudres,
      finie: p0.finie || idIle === DERNIERE_ILE, haute: p0.haute || idIle === FIN_HAUTE,
      croises: connaitre(p0, ennemis.map((m) => m.id)),
      defis: { ...p0.defis, [idIle]: [...defisDe(p0, idIle), ...defis] }, retours: { ...p0.retours, [idIle]: ((p0.retours || {})[idIle] || 0) + 1 }, revanches: { ...p0.revanches, [idIle]: 0 }, reputation: Math.min(REPUTATION.max, reputation(p0) + (premiere && !repousse(p0, idIle) ? 1 : 0)), ...(jouee ? { etoiles: ETOILES.prendre(p0, idIle) } : {}), ...(revientSeul(p0, idIle) ? { rage: PHASES.apresVictoire(furie(p0)) } : jouee || premiere ? {} : { alerte: Math.min(ALERTE.max, alerte(p0) + 1) }),
    };
    const { partie, payes } = etat ? suivreContrats(avant, { ...faitsDe(etat, ennemis), avant: p0.equipage }) : { partie: avant, payes: [] };
    const drapeaux = !premiere && DRAPEAUX.ouverts(p0) && (!jouee || jouee.rang === ETOILES.TOTAL - 1) ? DRAPEAUX.neufs(p0) : [], offertes = (premiere ? OFFERTES.ile : jouee ? jouee.offertes : 0) + drapeaux.length * DRAPEAUX.PRIME.offertes, pieces = premiere ? PIECES_ILE : 0; // jamais de pieces d'evolution dans une revanche
    return { partie: DRAPEAUX.planter(gagnerPieces(offrir(partie, offertes), pieces), drapeaux), bilan: { ecus, xp, offertes, pieces, drapeaux, ...(jouee ? { etoile: { neuve: !jouee.refaite, prises: ETOILES.prises(partie, idIle) } } : {}), planches, montees, maitrises, recrues: [], premiere, defis, foudre, payes, nouvelles: [], renom: [N.renom(p0), N.renom(partie)] } };
  }

  // --- sauvegarde -----------------------------------------------------------
  /** Complete une partie d'avant le navire, les talents et les nouvelles iles : rien n'est perdu, les nouvelles iles s'ouvrent. */
  /** Les betes de mer etaient recrutables autrefois. Elles quittent le bord, et laissent des pieces d'evolution pour chaque cran d'eveil. */
  function liberer(p) {
    const bete = (id) => !D.jouable(id), parties = p.equipage.filter((m) => bete(m.id)); if (!parties.length) return p.croises && p.croises.some(bete) ? { ...p, croises: p.croises.filter((id) => !bete(id)) } : p;
    const restes = p.equipage.filter((m) => !bete(m.id)), equipage = restes.length ? restes : [embarquer('luffy', Math.max(...parties.map((m) => m.niveau)))], garde = p.equipe.filter((id) => !bete(id)), equipe = garde.length ? garde : equipage.slice(0, TAILLE_EQUIPE).map((m) => m.id);
    return { ...p, equipage, equipe, capitaine: bete(p.capitaine) ? equipe[0] : p.capitaine, pieces: (p.pieces || 0) + parties.reduce((s, m) => s + CADEAUX[D.PERSOS[m.id].rarete] * (1 + (m.eveil || 0)), 0), ...(p.croises ? { croises: p.croises.filter((id) => !bete(id)) } : {}) };
  }
  function moderniser(p1) {
    const p = limiterEquipe(SAGA.rejoindre(liberer(p1)));
    const suites = p.fil ? [] : D.ILES.filter((i) => p.gagnees.includes(i.id)).flatMap((i) => i.suite); // d'avant le fil de l'histoire : une ile gagnee ouvrait deja la suite
    const sortis = p.equipage.map((m) => m.id), comptoir = p.comptoir ? { ...COMPTOIR, sortis, ...p.comptoir } : { ...COMPTOIR, sortis, offertes: COMPTOIR.offertes + SAGA.prises(p).length * OFFERTES.ile }; // les iles deja prises paient leur tournee
    const ancien = (m) => m.talents && !m.choix, equipage = p.equipage.some(ancien) ? p.equipage.map((m) => (ancien(m) ? { ...m, choix: DONS.traduire(m.talents) } : m)) : p.equipage; // les anciens talents restent dans la partie : la version d'avant sait encore la lire
    return { ...p, fil: FIL, equipage: equipage.map(EVOLUTIONS.moderniser), pieces: p.pieces || 0, taverne: [], comptoir, planches: p.planches || 0, navire: { ...N.NEUF, ...p.navire }, lieux: p.lieux || {}, contrats: p.contrats || C.nouveaux(p.graine), abordages: p.abordages || { faits: 0, amiraux: [] }, ouvertes: [...new Set([...p.ouvertes, ...suites])] };
  }
  const talentsValides = (m) => (m.talents === undefined || (Array.isArray(m.talents) && m.talents.every((t) => typeof t === 'string'))) && (m.choix === undefined || DONS.choixValide(m.choix));
  const eveilValide = (m) => m.eveil === undefined || (Number.isInteger(m.eveil) && m.eveil >= 0 && m.eveil <= EVEIL_MAX);
  const comptoirValide = (c) => c === undefined || (!!c && Object.keys(COMPTOIR).every((k) => (k === 'sansElite' && c[k] === undefined) || (Number.isInteger(c[k]) && c[k] >= 0)) && (c.sortis === undefined || (Array.isArray(c.sortis) && c.sortis.every((id) => typeof id === 'string')))); // les Elites sont venues plus tard
  const betesValides = (b) => b === undefined || (!!b && ['trajets', 'prochaine'].every((k) => Number.isInteger(b[k]) && b[k] >= 0) && (b.port === null || typeof b.port === 'string') && Array.isArray(b.vaincues) && b.vaincues.every((x) => typeof x === 'string') && (!b.attend || (typeof b.attend.cle === 'string' && ['niveau', 'sel'].every((k) => Number.isInteger(b.attend[k]) && b.attend[k] >= 1))));
  const gradeValide = (m) => m.grade === undefined || (Number.isInteger(m.grade) && m.grade >= 0 && D.PERSOS[m.id].rang + m.grade <= R.rangMax(m.id) && !(EVOLUTIONS.sacre(m) && EVOLUTIONS.avantSacre(m)) && !(EVOLUTIONS.perce(m.id) && D.PERSOS[m.id].rang + m.grade > R.RANG_MAX && EVOLUTIONS.avantRang(m, R.rangMax(m.id))));
  /** Prises en mer, et l'ordre de bord choisi parmi ceux des amiraux battus. */
  function merValide({ abordages: a, ordre }) {
    const sans = ordre === undefined || ordre === null; if (a === undefined) return sans; if (!a || !Number.isInteger(a.faits) || a.faits < 0 || !Array.isArray(a.amiraux)) return false; const { vague: v } = a; if (v !== undefined && !(v && Number.isInteger(v.prises) && v.prises >= 0 && Number.isFinite(v.reprise) && (v.proie === undefined || (!!v.proie && typeof v.proie === 'object')))) return false; if (a.chasses !== undefined && !(Number.isInteger(a.chasses) && a.chasses >= 0)) return false; const { revers: r } = a; if (r !== undefined && !(r && typeof r.id === 'string' && Number.isInteger(r.fois) && r.fois >= 0)) return false;
    const pris = a.amiraux.map((id) => D.AMIRAUX.find((x) => x.id === id)); return pris.every(Boolean) && (sans || pris.some((x) => x.ordre === ordre));
  }
  /** Le donjon d'Impel Down : ses comptes. La descente en cours, elle, se verifie dans donjon.js. */
  const donjonValide = (d) => d === undefined || (!!d && ['faites', 'record', 'reussies'].every((k) => Number.isInteger(d[k]) && d[k] >= 0) && Number.isFinite(d.derniere) && (d.cours === null || typeof d.cours === 'object'));
  const coffreValide = (c) => Array.isArray(c) && c.length === 2 && Number.isInteger(c[0]) && c[0] > 0 && Number.isFinite(c[1]); // [fois ouvert, quand] : voir escale.js
  /** Un membre d'equipage qui tient debout : niveau, talents, maitrise, rang, eveil, evolutions. Sert aussi a relire l'equipe d'un autre joueur, voir classe.js. */
  const membreValide = (m) => Boolean(m) && Boolean(D.PERSOS[m.id]) && m.niveau >= 1 && Number.isFinite(m.xp) && talentsValides(m) && MAITRISE.valide(m.maitrise) && gradeValide(m) && eveilValide(m) && HAKI_EVEILLE.valide(m) && EVOLUTIONS.valide(m);
  function valide(p) {
    const liste = (l) => Array.isArray(l), table = (t, bon) => t === undefined || (!!t && typeof t === 'object' && Object.values(t).every(bon)), mots = (l) => l === undefined || (liste(l) && l.every((x) => typeof x === 'string'));
    return !!p && liste(p.equipage) && p.equipage.length > 0 && p.equipage.every(membreValide) && comptoirValide(p.comptoir)
      && liste(p.equipe) && p.equipe.length > 0 && p.equipe.length <= TAILLE_EQUIPE && p.equipe.every((id) => possede(p, id))
      && liste(p.ouvertes) && p.ouvertes.length > 0 && p.ouvertes.every((id) => ile(id)) && liste(p.gagnees)
      && liste(p.taverne) && p.taverne.every((o) => o && D.PERSOS[o.id] && Number.isFinite(o.prix)) && Number.isFinite(p.ecus) && Number.isFinite(p.graine)
      && (p.completes === undefined || (liste(p.completes) && p.completes.every((id) => ile(id))))
      && (p.croises === undefined || (liste(p.croises) && p.croises.every((id) => Object.hasOwn(D.PERSOS, id))))
      && table(p.formation, placeValide) && table(p.recits, mots) && mots(p.sac) && mots(p.quetes) && mots(p.vues) && mots(p.attente) && PRIME.valide(p.prime) && SAGA.valide(p) && FRUITIER.valide(p)
      && table(p.defis, liste) && table(p.retours, Number.isFinite) && table(p.revanches, (n) => Number.isInteger(n) && n >= 0) && table(p.etoiles, ETOILES.valide) && mots(p.drapeaux) && (p.reputation === undefined || (Number.isInteger(p.reputation) && p.reputation >= 0)) && ['alerte', 'furie', 'rage'].every((k) => p[k] === undefined || Number.isInteger(p[k])) && table(p.lieux, liste) && table(p.coffres, coffreValide) && N.valide(p.navire) && N.bordValide(p.bord) && merValide(p) && N.livreeValide(p.livree) && FLOTTE.valide(p.flotte) && FLOTTE.amarresValides(p.amarres, (navire, bord) => N.valide(navire) && N.bordValide(bord), N.livreeValide) && (p.foudres === undefined || (liste(p.foudres) && p.foudres.every((id) => ile(id)))) && C.valide(p.contrats)
      && ['planches', 'pieces'].every((k) => p[k] === undefined || (Number.isInteger(p[k]) && p[k] >= 0)) && betesValides(p.betes) && donjonValide(p.donjon) && (p.escale === undefined || p.escale === null || (typeof p.escale === 'object' && Boolean(ile(p.escale.ile))));
  }
  let adresse = CLE, retenue = false, apresSauver = () => {}; // adresse : ou s'enregistre la partie en cours, voir places.js
  const situer = (cle) => { adresse = cle; };
  /** Plus rien ne s'enregistre jusqu'au rechargement de la page : la partie vient d'etre remplacee par celle de l'autre appareil, voir jumelage.js. */
  const retenir = (oui) => { retenue = oui; };
  const surSauver = (fn) => { apresSauver = fn; };
  function sauver(p) {
    if (retenue) return true; try { localStorage.setItem(adresse, JSON.stringify(p)); } catch (err) { console.warn('Sauvegarde impossible', err); return false; } apresSauver(); return true;
  }
  /** Quelqu'un que le jeu a fait monter de rang depuis, comme Vegapunk : sa promotion est deja dans sa fiche, et son prix est rendu. Sans cela, toute la partie serait refusee. */
  function solder(p) {
    if (!p || !Array.isArray(p.equipage)) return p; const enTrop = (m) => Boolean(m && D.PERSOS[m.id] && Number.isInteger(m.grade)) && m.grade > 0 && D.PERSOS[m.id].rang + m.grade === R.rangMax(m.id) + 1, l = p.equipage.filter(enTrop);
    return l.length ? { ...p, ecus: p.ecus + l.reduce((s, m) => s + PROMOTIONS[R.rangMax(m.id)].prix, 0), equipage: p.equipage.map((m) => (enTrop(m) ? { ...m, grade: m.grade - 1 } : m)) } : p;
  }
  /** Une partie ecrite, relue et mise a jour, ou null si elle ne veut rien dire. */
  /** Une partie d'avant qu'une chaine d'evolutions s'allonge : voir EVOLUTIONS.rattraper. */
  const allonger = (p) => (!p || !Array.isArray(p.equipage) || p.chaines === EVOLUTIONS.VERSION ? p : { ...p, chaines: EVOLUTIONS.VERSION, equipage: p.equipage.map((m) => EVOLUTIONS.rattraper(m, p.chaines || 0)) });
  /** Une partie d'avant que les niveaux coutent moins cher : l'experience deja gagnee fait monter tout de suite. */
  const monter = (p) => (p.equipage.some((m) => m.niveau < NIVEAU_MAX && m.xp >= xpPour(m.niveau)) ? { ...p, equipage: p.equipage.map((m) => gagnerXp(m, 0)) } : p);
  /** Une partie d'avant les paliers d'aujourd'hui : personne ne perd un talent. */
  const garderTalents = (p) => (!p || !Array.isArray(p.equipage) || p.paliers === DONS.VERSION ? p : { ...p, paliers: DONS.VERSION, equipage: p.equipage.map((m) => (m && D.PERSOS[m.id] ? DONS.garder(m) : m)) });
  function lire(texte) { try { const p = garderTalents(allonger(solder(JSON.parse(texte)))); return valide(p) ? monter(moderniser(p)) : null; } catch (err) { console.warn('Sauvegarde illisible', err); return null; } }
  function charger() { try { return lire(localStorage.getItem(adresse)); } catch (err) { console.warn('Sauvegarde inaccessible', err); return null; } }

  return {
    CLE, rayonne, permise, double, direDouble, auBout, suitEquipe, niveauRetour, repere, passeAuNouveauMonde, situer, retenir, surSauver, lire, membreValide, placeValide, TAILLE_EQUIPE, COMPTOIR, EVEIL_MAX, OFFERTES, offrir, accueillir, imageDe, PIECES, CADEAUX, PIECES_ILE, gagnerPieces, prochaineEvolution, evoluer, montrerForme, direHaki, MURS, VIFS, BANDES, RUDESSE, rudesse, ALERTE, alerte, partAlerte, furie, partPaie, revientSeul, REPUTATION, reputation, cransContre, partReputation, PATIENCE, faiblesse, faiblit, faiblesseMax, suivreContrats, rangRenom: N.rang, NIVEAU_MAX, COURBE, HORIZON, ECHELLE, surEchelle, lireLigne, TOURNEE, valeur, auPrix, horizon, attendu, auNouveauMonde, hakiDe, hakiAuLarge, NOUVEAU_MONDE, LA_BAS, AGUERRIS, aguerrir, partHorizon, xpPour, prixEntrainement, nouvelle, possede, membre, combattant, combatDe, vaguesDe, champions, marquer, SUIVI, niveauSuivi, PALIERS, niveauRevanche, paieAu, primeRevanche, chefSuivant, etoile, baremeEtoiles, palierA, palier, palierAuLarge, motDeRevanche, auPalier, ARDEUR, vigueurDe, ile, connues, ennemisDe, arbreDe, talentsLibres, choisirTalent, promotion, promouvoir, promouvable, rangOuvert, gradeAttendu, escarmouche, trouver, revanche, perdre, apprendre, engager, moderniser, primeDefi, defisDe, defisTenus, niveauMoyen, croises,
    entrainer, basculerEquipe, remplacer, deposer, mener, placesDe, placer, reformer, victoire, valide, sauver, charger,
  };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof CONTRATS !== 'undefined' ? CONTRATS : require('./contrats.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof MAITRISE !== 'undefined' ? MAITRISE : require('./maitrise.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'), typeof PRIME !== 'undefined' ? PRIME : require('./prime.js'), typeof RIVAUX !== 'undefined' ? RIVAUX : require('./rivaux.js'), typeof FLOTTE !== 'undefined' ? FLOTTE : require('./flotte.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof HAKI !== 'undefined' ? HAKI : require('./haki.js'), typeof CHASSES !== 'undefined' ? CHASSES : require('./chasses.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof ETOILES !== 'undefined' ? ETOILES : require('./etoiles.js'), typeof DRAPEAUX !== 'undefined' ? DRAPEAUX : require('./drapeaux.js'), typeof PHASES !== 'undefined' ? PHASES : require('./phases.js'), typeof HAKI_EVEILLE !== 'undefined' ? HAKI_EVEILLE : require('./haki_eveille.js'), typeof EMPLETTES !== 'undefined' ? EMPLETTES : require('./emplettes.js'));
if (typeof module !== 'undefined') module.exports = PARTIE;
