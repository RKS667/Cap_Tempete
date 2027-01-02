// Les evolutions : a force de tirer quelqu'un que l'on a deja, on gagne des pieces d'evolution. Elles font passer au moment suivant de son histoire :
// une autre image, une attaque de plus, et des forces en plus qui restent. Les chaines sont ecrites dans js/evolutions/*.js, dans l'ordre du manga.
// Un membre porte `stade` (combien d'evolutions il a faites) et `forme` (celle qu'il montre, parmi celles qu'il a). Aucune donnee de combat n'est lue ici.
var EVOLUTIONS = (function (GENS, CHAINES, APOGEES, PLUS) {
  'use strict';

  const si = (condition, facteur) => ({ si: condition, facteur });
  // Ce qu'une forme a de plus. Ses forces (ACQUIS) restent pour toujours, quelle que soit la forme portee ; le reste, son pouvoir, ne vaut que tant qu'on la porte.
  const GENRES = {
    vif: { vit: 4, mouvement: 1 }, jeune: { vit: 3, atk: 1.06 }, brutal: { atk: 1.12 }, mur: { def: 1.2 }, tenace: { pv: 1.14 },
    allonge: { portee: 1 }, feu: { pose: ['brule'] }, froid: { pose: ['ralenti'] }, malaise: { pose: ['affaibli'] }, tranchant: { pose: ['saigne'] },
    soin: { soigne: 0.04 }, meneur: { elan: 1, vit: 2 }, vengeur: { inflige: si('vengeance', 1.2) }, ombre: { depart: ['esquive'], dos: 0.2 },
    geant: { eclat: 0.35, pv: 1.08 }, aile: { vole: true, vit: 2 }, roi: { rois: true }, seul: { inflige: si('seul', 1.18) }, equipe: { inflige: si('entoure', 1.14) },
    epines: { epines: 0.18 }, soif: { vol: 0.15 }, sursaut: { sursaut: 0.35 }, technique: { inflige: si('technique', 1.12) }, chasseur: { inflige: si('superieur', 1.24) }, rival: { inflige: si('grand', 1.15) }, // rival : pour qui n'a personne au-dessus de lui
    tempete: { rois: true, vit: 5, mouvement: 1 }, conquete: { rois: true, eclat: 0.35 }, conquerant: { rois: true, inflige: si('cibleFaible', 1.25) }, repos: { regen: 0.035 }, elan: { depart: ['elan'] }, abri: { abrite: 0.9 }, bourru: { poussee: 1, pv: 1.05 }, acheve: { inflige: si('cibleFaible', 1.25) }, brise: { pose: ['brise'] },
    brasier: { pose: ['brule'], inflige: si('cibleMalade', 1.1) }, visee: { portee: 1, inflige: si('loin', 1.15) }, pavois: { depart: ['bouclier'], def: 1.08 }, duo: { eclat: 0.4, depart: ['elan'] },
    gantelet: { def: 1.08, inflige: si('contact', 1.2) }, rempart: { abrite: 0.9, depart: ['bouclier'], regen: 0.035 }, // rempart : pour qui prend les coups des autres, et garde ce que sa forme d'avant lui rendait a chaque tour
    dragon: { eclat: 0.35, sol: true }, // Loki en Nidhogg : ses coups eclaboussent comme ceux du prince maudit. Pas d'ailes pour passer par-dessus les gens : elles le menaient au-dessus de Luffy (recherche/101-loki-kizaru-zephyr-kaido-katakuri.md)
    eclair: { vit: 4, mouvement: 1, portee: 1, depart: ['esquive'] }, laser: { portee: 1, depart: ['esquive'], inflige: si('loin', 1.15) }, // Kizaru : la portee gagnee en devenant amiral ne se perd pas
    fournaise: { sol: true }, // Kaido en dragon : ses anneaux ne touchent pas le sol. Bruler a chaque coup le menait au-dessus de Luffy
    affrontement: { depart: ['esquive'], inflige: si('grand', 1.2) }, // Katakuri a trouve quelqu'un a sa hauteur
    bras: { eclat: 0.5, depart: ['elan'], inflige: si('contact', 1.3) }, // Rayleigh et Gaban : deux contre un des qu'ils sont au contact, et quand l'un frappe, l'autre touche a cote
    gardien: { depart: ['elan', 'bouclier'], abrite: 0.9 }, // Yamato devant Wano : l'elan de la forme d'avant, et de quoi prendre les coups des autres
    venin: { pose: ['affaibli'], epines: 0.18 }, ronces: { pose: ['saigne'], epines: 0.18 }, songe: { pose: ['affaibli'], depart: ['esquive'] }, // Magellan, Sommers et Killingham gardent ce que faisait leur forme d'avant : le venin et les epines rendent les coups, la brume de Killingham le cache au depart
    meute: { depart: ['elan', 'bouclier'], abrite: 0.9, vit: 3, mouvement: 1 }, // Yamato en loup : la meme garde que devant Wano, et quatre pattes
    serment: { pose: ['brise'], inflige: si('fruit', 1.2), depart: ['bouclier'] }, // Zephyr : son dernier combat, aux poings, contre ceux qui ont mange un fruit
  };

  // --- la force et le prix d'une evolution -----------------------------------------------------------
  // Une chaine courte monte aussi haut que le troisieme cran d'une longue : personne ne reste a la traine faute de planches.
  const CRANS_MIN = 3;
  // Le niveau que demande chaque evolution. La premiere vient tot, la derniere au niveau 40 pour la plupart, 55 pour une Legende, 60 pour un Souverain et pour ceux d'A_PART, qui ont le plus long chemin.
  // courte : ou finissent une Recrue et un Veteran qui en ont moins de `longue`, car la derniere leur ouvre aussi le rang d'Elite ; seule : le niveau de ceux qui n'en ont qu'une ; allure : au-dessus de 1, les premieres sont plus rapprochees que les dernieres.
  const NIVEAU = { premier: 6, dernier: { recrue: 40, veteran: 40, elite: 40, legende: 55, souverain: 60 }, courte: { recrue: 30, veteran: 30 }, longue: 4, seule: { recrue: 10, veteran: 15, elite: 25, legende: 40, souverain: 40 }, allure: 1.2 }, A_PART = Object.freeze({ luffy: 60, zoro: 60 });
  const COUTS = [20, 40, 70, 110, 160], COUT_SUITE = 30, PRIX_RARETE = { recrue: 0.5, veteran: 0.75, elite: 1, legende: 1.5, souverain: 2 };
  // Ce que vaut toute une chaine, selon la rarete : une longue chaine vaut un peu plus, mais personne ne depasse ceux d'au-dessus en ne faisant qu'evoluer.
  const BOUT = { recrue: 0.55, veteran: 0.48, elite: 0.43, legende: 0.45, souverain: 0.48 }, PAR_CRAN = 0.015, COURBE = 0.8, PART_DEF = 0.6, AJOUT = 0.17, ATTAQUE = 1.15; // AJOUT : ce qu'apporte une evolution venue s'ajouter a une chaine deja finie, voir ALLONGEES ; ATTAQUE : une attaque d'evolution frappe plus fort qu'une technique du meme patron
  /** Prix du n-ieme cran, a partir de 1, avant la rarete : 20, 40, 70, 110, 160, puis 30 de plus a chaque fois. */
  const prixCran = (n) => (n <= COUTS.length ? COUTS[n - 1] : COUTS[COUTS.length - 1] + COUT_SUITE * (n - COUTS.length));
  /** Ce que valent n crans d'une chaine qui en compte `total` : les premiers comptent un peu plus que les derniers. */
  const gainDe = (n, total, rarete) => (n <= 0 ? 0 : (BOUT[rarete] + PAR_CRAN * (total - CRANS_MIN)) * (n / total) ** COURBE);
  // Une chaine qui s'est allongee depuis : l'ancienne derniere evolution vaut toujours autant, et la nouvelle vient par-dessus. Sinon, elle ne ferait que couper l'ancienne en deux.
  // stades et formes, quand la nouvelle evolution n'est pas venue au bout : le nouveau stade de quelqu'un d'avant, selon l'ancien, et la meme image, sous sa nouvelle cle. Il garde ce qu'il avait, et l'evolution ajoutee en route lui est donnee.
  // ajout, quand AJOUT menerait trop haut : Xebec finit au niveau de Roger (recherche/46-xebec-god-valley.md). Le sommet des Souverains va a la derniere : ceux qui l'avaient deja atteint recoivent la nouvelle, sinon ils perdraient des forces.
  // ancien, quand la chaine comptait deja plusieurs evolutions : combien. Celles-la gardent leur force, leur niveau et leur prix d'avant, au chiffre pres. niveau : celui de la nouvelle, si le dernier de sa rarete est deja pris. etale : les niveaux se partagent entre toutes, les anciennes viennent plus tot.
  // figees : combien d'evolutions gardent leur force au chiffre pres, quand la nouvelle vient au bout avec un bond a elle ; sinon, comme ancien. 1 malgre un ancien plus grand : le sommet des Souverains passe a la nouvelle. ajout peut etre une liste : ce que vaut chaque evolution ajoutee, dans l'ordre.
  const ALLONGEES = Object.freeze({
    dragon: { version: 1, stades: [0, 2], formes: { soi: 'ohara' } }, xebec: { version: 2, stades: [0, 1, 3], ajout: 0.05 },
    loki: { version: 3, stades: [0, 2], formes: { soi: 'enchaine' }, figees: 2, ajout: [0.17, 0.06] }, gunko: { version: 3, stades: [0, 2], ajout: 0.29 }, shamrock: { version: 3, ajout: 0.1 },
    nami: { version: 3, ancien: 2, ajout: 0.08 }, usopp: { version: 3, ancien: 3, ajout: 0.14 }, brook: { version: 3, ancien: 2 }, prince: { version: 3, ancien: 4, niveau: 55, ajout: 0.06 },
    john: { version: 4 }, harald: { version: 5 }, kizaru: { version: 6, ajout: [0.15, 0.1] }, zephyr: { version: 6 },
    rayleigh: { version: 6, ancien: 3, etale: true, ajout: 0.3 }, gaban: { version: 6, ancien: 3, etale: true, ajout: 0.3 },
    kaido: { version: 6, ancien: 3, figees: 1, etale: true, ajout: 0.1, stades: [0, 1, 2, 4] }, katakuri: { version: 6, ancien: 2, etale: true }, yamato: { version: 8, figees: 2, ajout: [0.1, 0.06] },
    kid: { version: 8, ancien: 5, niveau: 55, ajout: 0.06 }, magellan: { version: 8, ajout: 0.1 }, killingham: { version: 8, ajout: 0.1 }, sommers: { version: 8, ajout: 0.1 }, shanks: { version: 8, ancien: 6, figees: 1, etale: true, ajout: 0.05, stades: [0, 1, 2, 3, 4, 5, 7] },
  }), allongee = (id) => Object.hasOwn(ALLONGEES, id), ancienne = (id) => (allongee(id) && ALLONGEES[id].ancien) || 1, figees = (id) => (allongee(id) && ALLONGEES[id].figees) || ancienne(id);
  /** Ce que valent les n premieres evolutions ajoutees a cette chaine. */
  const ajoute = (id, n) => { const a = ALLONGEES[id].ajout ?? AJOUT; return Array.isArray(a) ? a.slice(0, n).reduce((t, x) => t + x, 0) : a * n; };
  /** Ce que valait la derniere evolution d'avant, en crans, et ce que valent n crans d'une chaine allongee. */
  const finAncienne = (id) => Math.max(ancienne(id), CRANS_MIN), gainAllonge = (id, n, rarete) => gainDe(Math.min(n, finAncienne(id)), finAncienne(id), rarete) + ajoute(id, Math.max(0, n - finAncienne(id)));
  /** Les crans d'une evolution, dans une chaine de n : une chaine trop courte finit au troisieme. */
  const cransDe = (rang, n) => (rang === n && n < CRANS_MIN ? CRANS_MIN : rang), cransAllonges = (id, rang) => (rang > ancienne(id) ? finAncienne(id) + rang - ancienne(id) : cransDe(rang, ancienne(id)));

  // Une evolution ne retire jamais rien : les forces s'additionnent, voir monter. PAS_MIN : ce que chacune ajoute au moins au total de la chaine.
  const ACQUIS = ['pv', 'atk', 'def', 'vit', 'mouvement'], PAS_MIN = { pv: 0.02, atk: 0.02, def: 0.02 };
  const garder = (effet, acquis) => (effet ? Object.fromEntries(Object.entries(effet).filter(([k]) => ACQUIS.includes(k) === acquis)) : null);

  // La derniere evolution d'un Souverain est un sommet. au_moins : ce qu'elle multiplie au minimum, face a celle d'avant ; fois : ce que gagne en plus celle qui donnait deja davantage, pour que les Souverains gardent leurs distances.
  const SOMMET = { souverain: { au_moins: { pv: 1.2, atk: 1.2, def: 1.12 }, fois: { pv: 1.12, atk: 1.12, def: 1.07 } } };

  // --- les chaines -----------------------------------------------------------------------------------
  const SOI = 'soi', APOGEE = 'apogee', DEBUTS = 'À ses débuts';
  const lireForme = (texte) => { const [cle, nom, genre, attaque, nature, patron, matiere] = texte.split('|'); return { cle, nom, genre, attaque, nature, patron, matiere }; };
  const imageDe = (id, cle) => (cle === SOI ? id : `${id}_${cle}`);
  function batir(id, formes) {
    const n = formes.length - 1;
    return Object.freeze(formes.map((f, rang) => ({
      cle: f.cle, nom: f.nom, rang, crans: allongee(id) ? cransAllonges(id, rang) : cransDe(rang, n), image: imageDe(id, f.cle), aura: f.cle === APOGEE,
      effet: garder(GENRES[f.genre], false), bond: garder(GENRES[f.genre], true) || {}, attaque: f.attaque ? `${id}_${f.cle}` : null, geste: f.attaque ? { nature: f.nature, patron: f.patron, matiere: f.matiere || null } : null, ecrit: f,
    })));
  }
  const PAR_PERSO = Object.freeze({
    ...Object.fromEntries(Object.entries(CHAINES).map(([id, l]) => [id, batir(id, l.map(lireForme))])),
    ...Object.fromEntries(Object.entries(APOGEES).map(([id, texte]) => [id, batir(id, [{ cle: SOI, nom: DEBUTS }, lireForme(`${APOGEE}|${texte}`)])])),
  });
  /** Une attaque et ce qu'elle a de plus que celles du depart, voir js/evolutions/plus.js. */
  function enrichir(cle, t, table = PLUS) {
    const x = table[cle]; if (!x) return t; const { dit, texte, si: regle, ...effets } = x;
    return { ...t, ...effets, ...(regle ? { si: [{ nom: t.nom, si: regle[0], facteur: regle[1] }] } : {}), texte: texte || `${t.texte} ${dit}` };
  }
  /** Les attaques gagnees en evoluant, au format de techniques.js : { luffy_gear2: technique }. */
  const TECHNIQUES = Object.freeze(Object.fromEntries(Object.values(PAR_PERSO).flat().filter((f) => f.attaque).map((f) => {
    const t = GENS.technique([f.ecrit.attaque, f.ecrit.nature, f.ecrit.patron]); return [f.attaque, enrichir(f.attaque, t.puissance ? { ...t, puissance: Math.round(t.puissance * ATTAQUE * 100) / 100 } : t)];
  })));

  const de = (id) => PAR_PERSO[id] || [], trouver = (id, cle) => de(id).find((f) => f.cle === cle) || null, max = (id) => Math.max(0, de(id).length - 1);
  /** La forme de quelqu'un qui vient d'embarquer. null s'il n'a pas de chaine. */
  const depart = (id) => (de(id).length ? de(id)[0].cle : null);
  /** Des allures sans pouvoir, pour les combattants sans nom : « hache:zombie » dans une troupe. Leurs planches sont celles d'un autre, repeintes (recherche/outils/zombies.py, costumes.py et captif.py). */
  const COSTUMES = Object.freeze({ hache: ['zombie', 'blugori', 'poisson', 'gaz', 'famille', 'cent_betes', 'biscuit', 'cauchemar'], arbalete: ['zombie', 'poisson'], pirate_recrue: ['zombie', 'poisson', 'famille', 'cent_betes', 'biscuit', 'cauchemar', 'newkama'], pirate_tireur: ['gaz', 'famille', 'cent_betes', 'cauchemar', 'newkama'], hatchan: ['hyouzou'], marguerite: ['brune', 'rousse', 'pierre'], nola: ['anaconda', 'cobra'], marine_sabreur: ['geolier'], marine_recrue: ['geolier'], dorry: ['demon'], broggy: ['demon'], loki: ['captif'] }), costume = (m) => ((COSTUMES[m.id] || []).includes(m.forme) ? `${m.id}_${m.forme}` : null);
  /** L'image d'un membre, d'un adversaire ou d'un combattant : celle de la forme qu'il porte, ou la sienne. Un chef en trois phases a parfois une mue pour l'une d'elles, voir phases.js. Un sacre garde sa planche, marquee `sacre` : on le voit partout. */
  const image = (m) => { if (m.mue) return m.mue; const f = m.forme && trouver(m.id, m.forme), i = f ? f.image : costume(m) || m.id; return sacre(m) ? `${i}_${SACRE}` : i; };
  /** L'attaque de la forme portee, ou null. */
  const attaqueDe = (m) => { const f = m.forme && trouver(m.id, m.forme); return f ? f.attaque : null; };
  /** La suivante, ou null s'il a tout atteint. */
  const suivante = (m) => de(m.id)[(m.stade || 0) + 1] || null;
  /** Le niveau qu'il faut pour son evolution de rang donne. Une forme deja atteinte le reste, quoi qu'il arrive. */
  function niveauPour(id, rang, rarete) {
    const suivie = ancienne(id) > 1 && !ALLONGEES[id].etale; if (suivie && rang > ancienne(id)) return ALLONGEES[id].niveau || NIVEAU.dernier[rarete];
    const n = suivie ? ancienne(id) : max(id); if (n < 2) return NIVEAU.seule[rarete];
    const fin = A_PART[id] || (n < NIVEAU.longue && NIVEAU.courte[rarete]) || NIVEAU.dernier[rarete]; return Math.round(NIVEAU.premier + (fin - NIVEAU.premier) * ((rang - 1) / (n - 1)) ** NIVEAU.allure);
  }
  // --- le sacre --------------------------------------------------------------------------------------
  // Trois personnes peuvent finir Souverain sans l'etre nees : Luffy, le heros, par ses evolutions ; Dragon, le criminel le plus recherche du monde, par son niveau et une descente a Impel Down ; Loki, a qui son pere a laisse le trone d'Elbaf, par son niveau et la victoire sur Imu, son pire ennemi.
  // forme : celle qui ouvre ce rang, avec toutes les suivantes ; niveau : celui qu'il faut, sinon celui de PROMOTIONS (partie.js) ; etages : ceux du donjon a prendre en une descente ; ile : celle qu'il faut avoir gagnee ;
  // grade : le nombre de promotions qui en font un Souverain ; part : ce que coutent ses evolutions a cote de celles des autres ; teinte : la couleur de son aura. Sa force de Souverain est dans regles.js, son pouvoir dans pouvoirs.js.
  const SACRES = Object.freeze({ luffy: { forme: 'tambour', grade: 2, part: 0.5, teinte: '#ff5f78' }, dragon: { niveau: 60, etages: 7, grade: 1, teinte: '#46d694' }, loki: { niveau: 60, ile: 'col', grade: 1, teinte: '#a98bff' } }), SACRE = 'sacre';
  /** Ce rang lui est-il ouvert ? */
  const sacrable = (id) => Object.hasOwn(SACRES, id);
  /** Est-il devenu Souverain ? */
  const sacre = ({ id, grade = 0 }) => sacrable(id) && grade >= SACRES[id].grade;
  /** La forme a partir de laquelle il peut le devenir, ou null s'il n'en faut aucune, ou si ce rang ne lui est pas ouvert. */
  const formeDuSacre = (id) => (sacrable(id) && SACRES[id].forme ? trouver(id, SACRES[id].forme) : null);
  const gradeDuSacre = (id) => (SACRES[id] ? SACRES[id].grade : null);
  /** Combien d'evolutions il lui manque encore pour y pretendre. */
  const avantSacre = (m) => { const f = formeDuSacre(m.id); return f ? Math.max(0, f.rang - (m.stade || 0)) : null; };
  /** Cette forme est-elle de celles d'un Souverain ? */
  const royale = (id, rang) => { const f = formeDuSacre(id); return Boolean(f) && rang >= f.rang; };

  // --- les promotions se meritent ---------------------------------------------------------------------
  // Le dernier rang d'une promotion ordinaire (Elite pour une Recrue ou un Veteran, Legende pour une Elite) demande d'avoir evolue. CRANS_DU_RANG : la premiere forme qui en vaut autant l'ouvre,
  // soit le meme prix pour tous ceux d'une rarete, qu'ils aient une evolution ou cinq. FORMES_DU_RANG : ceux qui evoluent bien plus que les autres attendent plus longtemps.
  // PERCEES : une marche de plus que les autres de sa rarete, ouverte par sa derniere evolution. Buggy seul, a la demande du joueur : le clown que tout le monde prenait pour rien finit Empereur. Ce n'est pas un sacre : il devient Legende, pas Souverain.
  const PERCEES = Object.freeze({ buggy: { forme: 'corsaire', niveau: 40, prix: 3000 } }), perce = (id) => Object.hasOwn(PERCEES, id);
  const RANG_MERITE = 3, CRANS_DU_RANG = 3, FORMES_DU_RANG = Object.freeze({ zoro: 'disciple', luffy: 'gear4' });
  /** La forme qui ouvre ce rang a quelqu'un, ou null si le niveau y suffit. */
  function formeDuRang(id, rang) {
    if (rang > RANG_MERITE) return perce(id) ? trouver(id, PERCEES[id].forme) : formeDuSacre(id); if (rang < RANG_MERITE) return null;
    return FORMES_DU_RANG[id] ? trouver(id, FORMES_DU_RANG[id]) : de(id).find((f) => f.crans >= CRANS_DU_RANG) || null;
  }
  /** Combien d'evolutions il lui manque encore pour ce rang. */
  const avantRang = (m, rang) => { const f = formeDuRang(m.id, rang); return f ? Math.max(0, f.rang - (m.stade || 0)) : 0; };

  /** Prix, en pieces, de l'evolution de rang donne. */
  function prix(id, rang, rarete) {
    const { crans } = de(id)[rang], avant = de(id)[rang - 1].crans; let somme = 0; if (allongee(id) && rang > ancienne(id)) somme = prixCran(crans + 1); else for (let n = avant + 1; n <= crans; n += 1) somme += prixCran(n); // celle qui s'ajoute vaut plus que l'ancienne derniere
    return Math.round(somme * PRIX_RARETE[rarete] * ((SACRES[id] || {}).part || 1));
  }
  const rond = (v) => Math.round(v * 1000) / 1000;
  /**
   * Les forces de chaque stade d'une chaine, a partir de rien : { pv, atk, def, vit, mouvement }.
   * Le bout : ce que vaut le dernier cran, avec les bonds des formes, et jamais moins de PAS_MIN par evolution. Puis ce gain se partage entre toutes les evolutions :
   * les premieres et les grands bonds en prennent davantage, mais aucune ne se contente de miettes.
   */
  function monter(id, rarete) {
    if (figees(id) === 1) return monterChaine(id, de(id), rarete);
    // une chaine qui comptait deja plusieurs evolutions : les anciennes ne bougent pas d'un chiffre, chaque nouvelle multiplie la precedente
    const l = de(id), avant = monterChaine(id, l.slice(0, figees(id) + 1), rarete), g = (f) => gainAllonge(id, f.crans, rarete);
    return l.slice(avant.length).reduce((faits, f) => {
      const d = faits[faits.length - 1], a = l[faits.length - 1], x = (part, cle) => rond(d[cle] * (1 + g(f) * part) / (1 + g(a) * part) * (f.bond[cle] || 1));
      return [...faits, { pv: x(1, 'pv'), atk: x(1, 'atk'), def: x(PART_DEF, 'def'), vit: Math.max(d.vit, f.bond.vit || 0), mouvement: Math.max(d.mouvement, f.bond.mouvement || 0) }];
    }, avant);
  }
  function monterChaine(id, l, rarete) {
    const total = l.length ? l[l.length - 1].crans : 0, suite = l.slice(1), depart = { pv: 1, atk: 1, def: 1 }, vaut = (f) => { const g = allongee(id) ? gainAllonge(id, f.crans, rarete) : gainDe(f.crans, total, rarete); return { pv: 1 + g, atk: 1 + g, def: 1 + g * PART_DEF }; };
    const bout = suite.reduce((avant, f) => { const v = vaut(f); return Object.fromEntries(Object.keys(depart).map((k) => [k, Math.max(v[k] * (f.bond[k] || 1), avant[k] + PAS_MIN[k])])); }, depart);
    const parts = suite.map((f, n) => { const v = vaut(f), a = n ? vaut(suite[n - 1]) : depart; return Object.fromEntries(Object.keys(depart).map((k) => [k, Math.log(v[k] / a[k] * (f.bond[k] || 1))])); });
    const somme = (k, n) => parts.slice(0, n).reduce((t, x) => t + x[k], 0);
    return couronner(rarete, [{ ...depart, vit: 0, mouvement: 0 }, ...suite.map((_, n) => ({
      ...Object.fromEntries(Object.keys(depart).map((k) => [k, rond(bout[k] ** (somme(k, n + 1) / somme(k, parts.length)))])),
      ...Object.fromEntries(['vit', 'mouvement'].map((k) => [k, Math.max(...suite.slice(0, n + 1).map((f) => f.bond[k] || 0))])),
    }))]);
  }
  /** Le dernier stade d'un Souverain vaut mieux que les autres : voir SOMMET. */
  function couronner(rarete, stades) {
    const x = SOMMET[rarete], dernier = stades[stades.length - 1], avant = stades[stades.length - 2]; if (!x || !avant) return stades;
    return [...stades.slice(0, -1), { ...dernier, ...Object.fromEntries(Object.keys(x.fois).map((k) => [k, rond(dernier[k] / avant[k] > x.au_moins[k] ? dernier[k] * x.fois[k] : avant[k] * x.au_moins[k])])) }];
  }
  const MONTEES = new Map();
  /** Ce que valent `stade` evolutions de quelqu'un de cette rarete, au format des dons : { pv, atk, def }, avec vit et mouvement s'il en a gagne. null avant la premiere. */
  function force(id, stade, rarete) {
    const cle = `${id}/${rarete}`; if (!MONTEES.has(cle)) MONTEES.set(cle, monter(id, rarete));
    const f = stade > 0 && MONTEES.get(cle)[stade]; return f ? Object.fromEntries(Object.entries(f).filter(([, v]) => v)) : null;
  }

  /** Les planches du jeu, avec celles des costumes et des apogees : la planche de chacun, marquee `aura`. */
  const costumees = (planches) => ({ ...planches, ...Object.fromEntries(Object.entries(COSTUMES).flatMap(([id, l]) => l.filter(() => planches[id]).map((c) => [`${id}_${c}`, planches[id]]))), ...Object.fromEntries(Object.entries(PAR_PERSO).flatMap(([id, l]) => l.filter((f) => f.aura && planches[id]).map((f) => [f.image, { ...planches[id], aura: true }]))) });
  /** Les memes, avec celles des sacres : toutes les images qu'ils peuvent porter, marquees de la couleur de leur aura. */
  function avecApogees(planches) {
    const toutes = costumees(planches), images = (id) => [...new Set([id, ...de(id).map((f) => f.image)])].filter((i) => toutes[i]);
    return { ...toutes, ...Object.fromEntries(Object.entries(SACRES).flatMap(([id, { teinte }]) => images(id).map((i) => [`${i}_${SACRE}`, { ...toutes[i], aura: true, sacre: teinte }]))) };
  }

  // --- dons : la forme se lit « luffy@gear2 », ses evolutions « luffy+3 » ; voir dons.js -------------
  /** Les cles des dons d'un membre : ce que valent ses evolutions, et le pouvoir de la forme qu'il porte, avec son attaque. */
  function dons({ id, stade = 0, forme = null }) { const f = forme && trouver(id, forme); return [...(stade ? [`${id}+${stade}`] : []), ...(f && f.effet ? [`${id}@${forme}`] : [])]; }

  // --- se battre a deux ---------------------------------------------------------------------------------
  // Ces formes montrent deux personnes. Tant qu'on en porte une, l'autre est deja la : elle n'a plus de place dans la meme equipe. Reprendre une forme d'avant la libere.
  const A_DEUX = Object.freeze({ rayleigh: { duo: 'gaban' }, gaban: { duo: 'rayleigh' } });
  /** Avec qui il se bat dans cette forme, ou null. */
  const compagnon = (id, forme) => (forme && Object.hasOwn(A_DEUX, id) && A_DEUX[id][forme]) || null;
  /** Le meme, sous sa derniere forme ou il est seul si son compagnon est aussi parmi `ids` : une course deja partie avec les deux garde les deux. */
  function sansDouble(m, ids) { if (!ids.includes(compagnon(m.id, m.forme))) return m; const l = de(m.id).filter((f) => f.rang < trouver(m.id, m.forme).rang && !compagnon(m.id, f.cle)); return { ...m, forme: l[l.length - 1].cle }; }
  /** Combien d'evolutions il fait en restant seul : c'est la que l'ordinateur s'arrete, pour que personne ne soit deux fois en face, ni plus fort qu'avant. */
  const seul = (id) => de(id).filter((f) => !compagnon(id, f.cle)).length - 1;

  /** Peut-il montrer cette forme ? Il l'a atteinte en evoluant, ou il l'avait deja avant les evolutions. */
  const atteinte = (m, cle) => { const f = trouver(m.id, cle); return Boolean(f) && (f.rang <= (m.stade || 0) || (m.gardees || []).includes(cle)); };

  // --- sauvegarde --------------------------------------------------------------------------------------
  // Quelqu'un d'avant que sa chaine s'allonge : voir ALLONGEES. VERSION est notee dans la partie (p.chaines) : on ne rattrape qu'une fois. depuis : celle de la partie, 0 si elle n'en a pas.
  const VERSION = 8;
  function rattraper(m, depuis = 0) {
    const a = m && allongee(m.id) && ALLONGEES[m.id]; if (!a || depuis >= a.version || m.stade === undefined) return m;
    return { ...m, stade: (a.stades || [])[m.stade] ?? m.stade, forme: (a.formes || {})[m.forme] || m.forme };
  }
  function valide(m) {
    const { stade = 0, forme = null, gardees = [] } = m; if (!Number.isInteger(stade) || stade < 0 || stade > max(m.id)) return false;
    return Array.isArray(gardees) && gardees.every((cle) => trouver(m.id, cle)) && (forme === null || atteinte(m, forme));
  }
  /** Un membre d'avant les evolutions : chaque epoque qu'il avait compte pour une evolution. gardees : les allures qu'il avait deja et que son stade n'atteint pas encore ; elles restent a lui. */
  function moderniser(m) {
    if (m.stade !== undefined) return m;
    const { epoques = [], epoque, souvenirs, ...reste } = m, connues = [...new Set([...epoques, SOI])].filter((cle) => trouver(m.id, cle)), stade = Math.min(max(m.id), epoques.length), gardees = connues.filter((cle) => trouver(m.id, cle).rang > stade);
    return { ...reste, stade, forme: connues.includes(epoque) ? epoque : connues.includes(SOI) ? SOI : null, ...(gardees.length ? { gardees } : {}) };
  }

  return { SOMMET, GENRES, COSTUMES, PAR_PERSO, TECHNIQUES, enrichir, PRIX_RARETE, gainDe, prixCran, de, trouver, max, depart, image, attaqueDe, suivante, atteinte, niveauPour, prix, force, SACRES, PERCEES, perce, sacrable, sacre, gradeDuSacre, formeDuSacre, avantSacre, royale, formeDuRang, avantRang, avecApogees, dons, compagnon, sansDouble, seul, valide, moderniser, VERSION, rattraper };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'), typeof EVO_CHAINES !== 'undefined' ? EVO_CHAINES : require('./evolutions/chaines.js'), typeof EVO_APOGEES !== 'undefined' ? EVO_APOGEES : require('./evolutions/apogees.js'), typeof EVO_PLUS !== 'undefined' ? EVO_PLUS : require('./evolutions/plus.js'));
if (typeof module !== 'undefined') module.exports = EVOLUTIONS;
