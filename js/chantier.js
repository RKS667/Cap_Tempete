// Onglet « Chantier » : le navire que l'on mene, en mer, ceux que l'on peut construire, et ses volets : navire, salles et postes, pieces, couleurs, ordres de bord, renom.
// Regles : flotte.js, navire.js et bord.js. Le dessin des navires : bateaux.js. La mer : marine.js.
var CHANTIER = (function (N, B, A, O, D, PIECES2D, P, FLOTTE, BATEAUX, MARINE, LUEURS, PANTIN, TAVERNE, AFFICHE, CLASSE) {
  'use strict';

  const VOLETS = { navire: 'Navire', salles: 'Salles', pieces: 'Pièces', couleurs: 'Couleurs', ordres: 'Ordres', renom: 'Renom' }, VUE = { volet: 'navire', salle: 'cuisine', navire: null, depuis: -9999 };
  const MOUILLAGE = { x: 436, y: 552, k: 4 / 3, entree: 900, equipage: 78 }, CAMERA = { x: 0.5, y: 0.52, zoom: 1 }; // en pixels de l'ecran ; k : un pixel de la planche ; entree : en ms
  const nomDe = (id) => D.PERSOS[id].nom, majuscule = (t) => t[0].toUpperCase() + t.slice(1);
  const crans = (el, n, total) => el('span', { classe: 'crans', role: 'img', 'aria-label': `niveau ${n} sur ${total}` }, ...Array.from({ length: total }, (_, i) => el('i', { classe: i < n ? 'plein' : '' })));
  const prix = (el, { ecus, planches }) => [el('span', { classe: 'ecus' }, `${ecus} berrys`), el('span', { classe: 'planches' }, `${planches} planches`)];
  /** Le meme prix en petit : les icones disent la monnaie. */
  const prixCourt = (el, { ecus, planches }) => [el('span', { classe: 'ecus', 'aria-label': `${ecus} berrys` }, String(ecus)), el('span', { classe: 'planches', 'aria-label': `${planches} planches` }, String(planches))];

  // --- rarete et specialite -----------------------------------------------------------------------
  /** La couleur d'une rarete de navire : celle des personnages qui ont autant d'etoiles. */
  const couleurDe = (cle) => TAVERNE.RARETES[TAVERNE.ORDRE[FLOTTE.rarete(cle).etoiles - 1]].couleur, pourcent = (v) => `${Math.round(v * 100)} %`;
  const enPlus = (salle) => (N.entiere(salle) ? `+${FLOTTE.SPECIALITE.plus}` : `+${pourcent(FLOTTE.SPECIALITE.part)}`);
  const etoilesDe = (el, cle) => el('p', { classe: 'navire-rarete', style: `--rarete:${couleurDe(cle)}` }, AFFICHE.etoiles(el, FLOTTE.rarete(cle).etoiles), el('b', {}, FLOTTE.rarete(cle).nom));
  /** Ce que sa rarete et sa specialite changent aux salles. */
  function atouts(el, cle) {
    const { force } = FLOTTE.rarete(cle), { nom, salles } = FLOTTE.NAVIRES[cle].specialite;
    return el('div', { classe: 'navire-atouts', style: `--rarete:${couleurDe(cle)}` }, el('b', {}, `Spécialité : ${nom}`), el('span', {}, salles.map((k) => `${N.AMELIORATIONS[k].nom} ${enPlus(k)}`).join(', ')), force > 1 ? el('span', {}, `Toutes ses salles rapportent ${pourcent(force - 1)} de plus que sur un navire commun.`) : null);
  }

  // --- le navire, en mer ------------------------------------------------------------------------
  const livreeDe = N.couleurs, montre = (p, vue) => (vue.volet === 'navire' && vue.navire && Object.hasOwn(FLOTTE.NAVIRES, vue.navire) ? vue.navire : FLOTTE.choisi(p));
  /** La mer, et le navire qui y danse avec l'equipe a son bord. Un navire qui n'est pas encore a lui passe a vide. */
  function mer(el, p, cle, vue, { planche, calme }) {
    const livree = livreeDe(FLOTTE.aBord(p, cle)), bord = FLOTTE.possede(p, cle) ? [...p.equipe].reverse().map((id) => planche(P.imageDe(p, id))) : [], { x, y, k, entree, equipage } = MOUILLAGE;
    return LUEURS.animer(el, 'chantier-mer', (c, ms) => {
      const t = calme ? 0 : ms, arrive = calme ? 1 : 1 - (1 - Math.max(0, Math.min(1, (performance.now() - vue.depuis) / entree))) ** 3, X = x - (1 - arrive) * 820, Y = y + Math.sin(t / 900) * 5, tangage = Math.sin(t / 1300 + 1) * 0.012; MARINE.peindre(c, 'mer', CAMERA, t);
      const d = MARINE.vider(); d.translate(X, Y); d.rotate(tangage); d.translate(-X, -Y); const vu = BATEAUX.dessiner(d, cle, livree, { x: X, y: Y, k, ms: t, n: bord.length, porter: (q, places) => places.forEach((o, i) => { if (PANTIN.prete(bord[i])) PANTIN.dessiner(q, bord[i], { x: o.x, y: o.y, haut: equipage, large: 110, ms: t + i * 340 }); }) });
      if (vu) MARINE.poser(c, 'mer', { x: X, y: Y, ...vu }, t);
    }).toile;
  }
  /** Tous les navires, sous celui que l'on regarde. */
  function rade(el, p, cle, gestes) {
    const mien = FLOTTE.choisi(p);
    return el('ul', { classe: 'rade', 'aria-label': 'Les navires' }, ...FLOTTE.CLES.map((c) => {
      const o = FLOTTE.offre(p, c), { nom } = FLOTTE.NAVIRES[c], etat = c === mien ? 'le tien' : !o ? 'à toi' : o.plans ? 'plans à trouver' : 'à construire';
      return el('li', {}, el('button', { classe: `nu rade-navire${c === cle ? ' choisi' : ''}${o ? (o.plans ? ' ferme' : ' plans') : ''}${c === mien ? ' mien' : ''}`, 'data-navire': c, 'aria-pressed': String(c === cle), title: `${nom}, ${FLOTTE.rarete(c).nom.toLowerCase()}`, 'aria-label': `${nom}, ${FLOTTE.rarete(c).nom.toLowerCase()}, ${etat}`, style: `--rarete:${couleurDe(c)}`, clic: () => gestes.regler({ volet: 'navire', navire: c }) }, BATEAUX.vignette(c, livreeDe(FLOTTE.aBord(p, c)), 56), o && !o.bloque ? el('i', { classe: 'prete', title: 'Tu peux le construire' }) : null));
    }));
  }

  /** Les salles d'un navire, d'un coup d'oeil : une icone et un niveau. Celles qui manquent sont pales. */
  const sallesDe = (el, vu) => el('ul', { classe: 'salles-vues', 'aria-label': 'Ses salles' }, ...Object.entries(N.AMELIORATIONS).map(([cle, a]) => { const n = N.niveauDe(vu, cle); return el('li', { classe: n ? '' : 'vide', title: `${a.nom} : ${n ? `niveau ${n}` : 'à construire'}` }, el('i', { classe: 'salle-ico', style: `background-image:url(assets/interface/ico_salle_${cle}.png)` }), el('b', {}, String(n))); }));

  // --- volet du navire ----------------------------------------------------------------------------
  function voletNavire(el, p, vue, vignette, gestes) {
    const cle = montre(p, vue), n = FLOTTE.NAVIRES[cle], o = FLOTTE.offre(p, cle), mien = FLOTTE.choisi(p) === cle, vu = FLOTTE.aBord(p, cle), places = N.emplacements(vu), reste = mien ? N.avantPlace(vu) : null, ile = FLOTTE.ileDes(cle), connue = ile && p.ouvertes.includes(ile.id), offert = n.offert ? `${n.offert} te l'offrira.` : `Son ancien capitaine en garde les plans.`;
    const action = !o ? el('button', { classe: mien ? 'batir' : 'principal batir', disabled: mien, 'data-prendre': cle, clic: () => gestes.prendre(cle) }, el('b', {}, mien ? 'C\'est ton navire' : 'Prendre la mer avec lui'))
      : o.plans ? el('p', { classe: 'plans-ou' }, el('b', {}, connue ? `À gagner : ${ile.nom}` : 'Plus loin sur ta route'), connue ? offert : 'Tu trouveras ses plans sur une île que tu ne connais pas encore.')
        : el('button', { classe: o.bloque ? 'batir' : 'principal batir', disabled: Boolean(o.bloque), 'data-construire': cle, clic: () => gestes.construire(cle) }, el('b', {}, 'Construire'), el('span', {}, ...prix(el, o)), o.bloque ? el('small', {}, o.bloque) : null);
    return [el('h2', {}, n.nom), el('p', { classe: 'navire-de' }, n.de), etoilesDe(el, cle), el('p', {}, FLOTTE.recit(p, cle)), el('p', { classe: 'salle-effet' }, FLOTTE.texte(cle)), atouts(el, cle), action,
      el('h3', {}, 'À son bord'), sallesDe(el, vu), el('p', {}, mien ? 'Ses salles, ses postes, ses pièces montées et ses couleurs sont à lui. Si tu en prends un autre, tu les retrouveras en revenant.' : o ? 'C\'est ce qu\'il a en sortant du chantier. Le reste sera à construire.' : 'Il est comme tu l\'as laissé.'), el('p', { classe: 'suite' }, `Il porte ${places} pièce${places > 1 ? 's' : ''}.${reste ? ` Encore ${reste} niveau${reste > 1 ? 'x' : ''} de salle pour une de plus.` : ''}`)];
  }

  // --- volet des salles ------------------------------------------------------------------------
  function poste(el, p, cle, vignette, gestes) {
    const n = N.niveauDe(p, cle), qui = B.occupant(p, cle), l = B.candidats(p, cle).filter((c) => !qui || c.id !== qui.id), gain = N.entiere(cle) ? '1 de plus' : `${B.METIER * 100} % de plus`, aide = N.entiere(cle) ? 'Quelqu\'un du métier (★) ajoute 1. Les autres tiennent compagnie.' : `Quelqu'un du métier (★) renforce la salle de ${B.METIER * 100} %, un autre de ${B.SEUL * 100} %.`;
    if (!n) return el('p', { classe: 'poste-aide' }, 'Construis la salle pour y donner un poste à quelqu\'un de la réserve.');
    const tenu = qui && el('div', { classe: `poste-tenu${qui.metier ? ' metier' : ''}` }, vignette(P.imageDe(p, qui.id), 64, 64, 'tete'), el('div', {}, el('b', {}, nomDe(qui.id)), el('span', {}, qui.libre ? (qui.metier ? `${B.raison(qui.id)} ${majuscule(gain)}.` : 'Donne un coup de main, sans plus.') : 'Au combat avec toi : le poste attend son retour.')), el('button', { classe: 'petit', clic: () => gestes.poster(cle, null) }, 'Relever'));
    const un = (c) => el('button', { classe: `nu candidat${c.metier ? ' metier' : ''}${c.ailleurs ? ' pris' : ''}`, 'data-candidat': c.id, title: `${nomDe(c.id)}${c.metier ? ` : ${B.raison(c.id)}` : ''}${c.ailleurs ? ` (tient déjà : ${N.AMELIORATIONS[c.ailleurs].nom})` : ''}`, 'aria-label': `Donner le poste à ${nomDe(c.id)}${c.metier ? ', c\'est son métier' : ''}${c.ailleurs ? `, qui quittera : ${N.AMELIORATIONS[c.ailleurs].nom}` : ''}`, clic: () => gestes.poster(cle, c.id) }, vignette(P.imageDe(p, c.id), 48, 48, 'tete'));
    return el('div', { classe: 'poste-salle' }, el('h3', {}, 'Au poste'), tenu || null, el('p', { classe: 'poste-aide' }, l.length || qui ? aide : 'Personne en réserve. Recrute à la taverne pour tenir ton navire.'), l.length ? el('div', { classe: 'candidats' }, ...l.map(un)) : null, l.some((c) => c.ailleurs) ? el('p', { classe: 'poste-aide' }, 'Les plus pâles tiennent déjà un autre poste.') : null);
  }
  /** Les dix salles : leur niveau, qui les tient, et une fleche si l'on peut les agrandir. */
  function salles(el, p, choisie, vignette, gestes) {
    return el('ul', { classe: 'salles' }, ...Object.entries(N.AMELIORATIONS).map(([cle, a]) => {
      const n = N.niveauDe(p, cle), o = N.offre(p, cle), qui = B.occupant(p, cle);
      return el('li', {}, el('button', { classe: `nu salle${choisie === cle ? ' choisie' : ''}${n ? '' : ' vide'}${FLOTTE.specialise(FLOTTE.choisi(p), cle) ? ' sienne' : ''}`, 'data-salle': cle, 'aria-pressed': String(choisie === cle), 'aria-label': `${a.nom}, niveau ${n} sur ${N.niveaux(cle)}${qui ? `, tenue par ${nomDe(qui.id)}` : ''}`, title: a.nom, clic: () => gestes.regler({ volet: 'salles', salle: cle }) },
        el('i', { classe: 'salle-ico', style: `background-image:url(assets/interface/ico_salle_${cle}.png)` }), qui && qui.libre && n ? el('span', { classe: 'salle-marin' }, vignette(P.imageDe(p, qui.id), 26, 26, 'tete')) : null, crans(el, n, N.niveaux(cle)), o && !o.bloque ? el('i', { classe: 'prete', title: 'Tu peux la payer' }) : null));
    }));
  }
  function voletSalles(el, p, { salle: cle }, vignette, gestes) {
    const a = N.AMELIORATIONS[cle], n = N.niveauDe(p, cle), o = N.offre(p, cle), ici = FLOTTE.choisi(p), rang = o && o.bloque && o.bloque.startsWith('Rang');
    return [salles(el, p, cle, vignette, gestes), el('h2', {}, a.nom), el('p', { classe: 'salle-effet' }, n ? a.texte(N.vaut(p, cle, n)) + '.' : 'Pas encore construite.'), FLOTTE.specialise(ici, cle) ? el('p', { classe: 'salle-sienne' }, `Spécialité de ton navire : ${enPlus(cle)}, déjà compté.`) : null,
      o ? el('p', { classe: 'suite' }, N.vaut(p, cle, o.niveau) === N.vaut(p, cle, n) ? 'Elle donne déjà tout ce qu\'elle peut. L\'agrandir aide seulement à porter plus de pièces.' : `Ensuite\u00a0: ${a.texte(N.vaut(p, cle, o.niveau))}.`) : el('p', { classe: 'suite' }, 'On ne fera pas mieux.'),
      o ? el('button', { classe: o.bloque ? 'batir' : 'principal batir', disabled: Boolean(o.bloque), 'data-pose': cle, clic: () => gestes.ameliorer(cle) }, el('b', {}, rang ? o.bloque : n ? 'Agrandir' : 'Construire'), rang ? null : el('span', {}, ...prix(el, o)), o.bloque && !rang ? el('small', {}, o.bloque) : null) : null, poste(el, p, cle, vignette, gestes)];
  }

  // --- volet des pieces ---------------------------------------------------------------------------
  function piece(el, p, places, gestes, cle) {
    const { montees } = B.de(p), n = B.niveauDe(p, cle), montee = montees.includes(cle), r = B.renfort(p, cle);
    return el('li', { classe: montee ? 'montee' : '' }, PIECES2D.dessiner(cle), el('div', {}, el('b', {}, B.PIECES[cle].nom, crans(el, n, B.NIVEAUX)), el('span', {}, B.texte(cle, n)),
      el('span', { classe: 'rangee' }, el('button', { classe: 'petit', 'aria-pressed': String(montee), 'data-monter': cle, disabled: !montee && montees.length >= places, clic: () => gestes.monter(cle) }, montee ? 'Retirer' : 'Monter'),
        r ? el('button', { classe: 'petit renfort', disabled: Boolean(r.bloque), title: `${r.bloque ? r.bloque + '. ' : ''}Niveau ${r.niveau} : ${r.texte}`, 'data-renfort': cle, clic: () => gestes.renforcer(cle) }, 'Renforcer', ...prixCourt(el, r)) : null)));
  }
  function voletPieces(el, p, vue, vignette, gestes) {
    const places = N.emplacements(p), cles = Object.keys(B.PIECES), prises = cles.filter((c) => B.possede(p, c)), { montees } = B.de(p), connue = (c) => p.ouvertes.includes(c), reste = cles.filter((c) => !B.possede(p, c)), ile = (c) => D.ILES.find((i) => i.id === c).nom;
    const ordre = [...montees.filter((c) => prises.includes(c)), ...prises.filter((c) => !montees.includes(c))];
    return [el('h2', {}, `Pièces montées : ${montees.length} sur ${places}`), el('p', {}, 'Chaque île en cache une, et une seule. Plus ton navire a de salles, plus il peut en porter.'), ordre.length ? el('ul', { classe: 'pieces' }, ...ordre.map((c) => piece(el, p, places, gestes, c))) : el('p', { classe: 'poste-aide' }, 'Aucune pour l\'instant. Débarque à pied : chaque île a son épreuve, et sa pièce au bout.'),
      el('h3', {}, `Encore ${reste.length} à trouver`), el('ul', { classe: 'pieces-reste' }, ...reste.filter(connue).map((c) => el('li', {}, PIECES2D.dessiner(c, true), el('span', {}, ile(c)))), reste.some((c) => !connue(c)) ? el('li', { classe: 'loin' }, el('span', {}, `${reste.filter((c) => !connue(c)).length} sur des îles que tu ne connais pas encore`)) : null)];
  }

  // --- volet des couleurs ---------------------------------------------------------------------------
  function sceau(cle, teinte) { const t = document.createElement('canvas'); t.width = 9; t.height = 9; t.className = 'pixel'; const c = t.getContext('2d'); c.fillStyle = teinte; if (N.EMBLEMES[cle]) N.EMBLEMES[cle].split(' ').forEach((l, y) => [...l].forEach((v, x) => { if (v === '1') c.fillRect(x, y, 1, 1); })); return t; }
  /** Une pastille par choix, avec son prix tant qu'il n'est pas acquis. */
  function voletCouleurs(el, p, vue, vignette, gestes) {
    const mise = N.livree(p), pastille = (genre) => ([cle, o]) => {
      const pris = N.acquis(p, genre, cle), choisie = mise[genre] === cle, garde = o.amiral && D.AMIRAUX.find((a) => a.id === o.amiral), enVente = !pris && o.ville ? `En vente à ${D.ILES.find((i) => i.id === o.ville).nom}, dans la grande ville` : '', duRang = enVente || (!pris && o.rang ? `Finis une saison du classé ${CLASSE.RANGS.find((r) => r.cle === o.rang).nom}, ou mieux` : !pris && o.voyage ? `Gagne le palier ${o.voyage} du Log Pose fou` : ''), dessin = el('i', { classe: `teinte${genre === 'sillage' ? ' trace' : ''}` }); if (genre === 'couleur') dessin.style.background = o.teinte; else if (genre === 'sillage') dessin.append(...o.tons.map((ton, k) => { const g = el('i', {}); g.style.background = ton; g.style.width = `${34 - k * 22 / o.tons.length}px`; return g; })); else dessin.append(sceau(cle, N.teinte(p)));
      return el('button', { classe: `nu livree${choisie ? ' choisie' : ''}`, 'aria-pressed': String(choisie), 'aria-label': o.nom + (pris ? '' : garde ? `, à prendre au navire amiral ${garde.nom}` : duRang ? `. ${duRang}` : `, ${o.planches} planches`), title: garde && !pris ? `À prendre au navire amiral ${garde.nom}` : duRang || o.nom, disabled: !pris && (Boolean(garde || duRang) || (p.planches || 0) < o.planches), 'data-livree': cle, clic: () => gestes.choisir(genre, cle) }, dessin, el('b', {}, o.nom), pris ? null : garde ? el('small', {}, 'trophée') : duRang ? el('small', { classe: 'du-rang' }, o.rang ? el('i', { classe: 'rang-emb', 'data-rang': o.rang }) : null, o.ville ? 'en ville' : o.voyage ? 'Log Pose' : 'saison') : el('small', { classe: 'planches' }, String(o.planches)));
    };
    return [el('h2', {}, 'Couleurs du pavillon'), el('p', {}, 'Elles se voient sur la carte et en mer.'), el('div', { classe: 'teintes' }, ...Object.entries(N.LIVREES.couleur).map(pastille('couleur'))), el('h3', {}, 'Emblème de la grand-voile'), el('div', { classe: 'teintes' }, ...Object.entries(N.LIVREES.embleme).filter(([cle, o]) => !o.drapeau || N.acquis(p, 'embleme', cle)).map(pastille('embleme'))), el('h3', {}, 'Sillage'), el('p', {}, 'Ce que ton navire laisse derrière lui sur la carte, en rendu HD.'), el('div', { classe: 'teintes' }, ...Object.entries(N.LIVREES.sillage).map(pastille('sillage')))];
  }

  // --- volets des ordres et du renom --------------------------------------------------------------------
  /** Ordres de bord : ceux pris aux amiraux se choisissent, les autres disent ou les prendre. */
  function voletOrdres(el, p, vue, vignette, gestes) {
    const pris = A.ordres(p), un = (a) => {
      const o = O.lire(a.ordre), choisi = p.ordre === a.ordre; if (!pris.includes(a.ordre)) return el('li', { classe: 'ferme' }, el('b', {}, 'Ordre inconnu'), el('span', {}, `À prendre au navire amiral ${a.nom}, ${a.mer === 1 ? 'dans la Ronde' : 'dans la Mer Haute'}.`));
      return el('li', {}, el('button', { 'aria-pressed': String(choisi), 'data-ordre': a.ordre, clic: () => gestes.ordonner(a.ordre) }, el('b', {}, o.nom), el('span', {}, o.texte)));
    };
    return [el('h2', {}, 'Ordre de bord'), el('p', {}, pris.length ? 'Un ordre par combat, touche 6, sans finir ton tour.' : 'Chaque navire amiral vaincu t\'en apprend un.'), el('ul', { classe: 'ordres-bord' }, ...D.AMIRAUX.map(un))];
  }
  function voletRenom(el, p) {
    const e = N.etape(N.renom(p)), palier = (r, i) => el('li', { classe: i <= e.rang ? 'atteint' : i === e.rang + 1 ? 'prochain' : '' }, el('b', {}, r.nom), el('small', {}, `${r.seuil}`), el('span', {}, r.gain));
    return [el('h2', {}, `Renom : ${e.points}`), el('p', {}, 'Îles, défis, trésors, recrues, contrats et prises en mer : tout ce que tu fais le nourrit.'), el('ol', { classe: 'echelle' }, ...N.RANGS.map(palier))];
  }
  const CONTENUS = { navire: voletNavire, salles: voletSalles, pieces: voletPieces, couleurs: voletCouleurs, ordres: voletOrdres, renom: voletRenom };

  /**
   * L'ecran entier. vue : { volet, salle, navire, depuis }. navire : celui que l'on regarde, le sien par defaut ; depuis : l'heure ou il est entre en scene.
   * @param {{ vignette: Function, planche: Function, calme: boolean, regler: Function, construire: Function, prendre: Function, ameliorer: Function, poster: Function, monter: Function, renforcer: Function, choisir: Function, ordonner: Function }} gestes
   */
  function creer(el, p, vue, gestes) {
    const cle = montre(p, vue), n = FLOTTE.NAVIRES[cle], volet = ([v, titre]) => el('button', { classe: 'petit', 'aria-pressed': String(vue.volet === v), 'data-volet': v, clic: () => gestes.regler({ volet: v }) }, titre);
    return el('section', { classe: 'page chantier' }, mer(el, p, cle, vue, gestes), el('div', { classe: 'navire-nom ardoise' }, el('b', {}, n.nom), el('span', {}, n.de)), rade(el, p, cle, gestes),
      el('div', { classe: 'feuille volet' }, el('div', { classe: 'volets' }, ...Object.entries(VOLETS).map(volet)), el('div', { classe: 'volet-page' }, ...CONTENUS[vue.volet](el, p, vue, gestes.vignette, gestes).filter(Boolean))));
  }

  return { VOLETS, VUE, creer };
})(NAVIRE, BORD, ABORDAGE, ORDRES, DONNEES, PIECES2D, PARTIE, FLOTTE, BATEAUX, MARINE, LUEURS, PANTIN, TAVERNE, AFFICHE, CLASSE);
