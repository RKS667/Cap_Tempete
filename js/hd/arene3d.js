// L'arene d'un combat dans le vrai lieu ou il se passe : la zone ou l'on marchait, une place degagee au milieu. Meme interface que DECOR3D.construire.
var ARENE3D = (function (T, K, X, PLANS, PLACETTES, DECOR3D, ZONE3D) {
  'use strict';

  const CENTRE = { x: -3.5, z: -1.5 }, DERRIERE = 3, LAMPES = 3, PORTEE = 9; // CENTRE : ou tombe la premiere case de l'arene ; DERRIERE : ecart entre le fond du decor et le ciel ; PORTEE : une lampe plus loin n'eclaire pas le combat
  const BORD_SUD = 2, VUE = 9, PENTE_REGARD = 0.62, COTE = 8; // un decor place entre la camera et l'arene s'efface s'il depasse cette pente
  const QUADRILLAGE = 0.2, LEVEE = 0.014;

  const creuxDe = (terrain) => Object.entries(terrain).filter(([, type]) => ['mer', 'passerelle'].includes(type)).map(([c]) => c);

  /** Les cases, a peine tracees : sur un sol peint, on ne les verrait pas. */
  function quadriller(terrain) {
    const g = new T.Group(), dessus = K.geo('dessusCase', () => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; }), m = K.materiau('quadrillage', () => new T.MeshBasicMaterial({ map: X.texture('cadre', X.cadre, { repete: false }), transparent: true, depthWrite: false, opacity: QUADRILLAGE, color: '#fff4d6' }));
    for (let y = 0; y < PLACETTES.H; y++) for (let x = 0; x < PLACETTES.L; x++) { if (terrain[`${x},${y}`] === 'mer') continue; const q = new T.Mesh(dessus, m); q.position.set(CENTRE.x + x, LEVEE, CENTRE.z + y); q.scale.setScalar(0.98); g.add(q); } return g;
  }
  /** Un grand decor devant l'arene cacherait le combat. */
  function degagerVue(grands, d) {
    grands.forEach((v) => { const p = v.g.position, x = (v.x === undefined ? p.x : v.x) + d.x, z = (v.z === undefined ? p.z : v.z) + d.z, haut = p.y + d.y + (v.h || 3); if (z > BORD_SUD - 0.4 && z < BORD_SUD + VUE && Math.abs(x) < COTE && haut > (z - BORD_SUD) * PENTE_REGARD) v.g.visible = false; });
  }

  /** lieu : { ile, objets, etats, x, y } ; x, y : la case de l'adversaire. cases : dessiner le quadrillage du combat. Batie morceau par morceau. Renvoie null si le lieu est trop petit. */
  function* dresser({ ile, objets, etats = {}, x, y }, graine, { terrain = {}, cases = true } = {}) {
    const lue = PLANS.lire(ile), place = PLACETTES.choisir(lue, { x, y }); if (!place) return null;
    const { lue: degagee, garde } = PLACETTES.degager(lue, place, creuxDe(terrain)), scenette = { ...ile }; PLANS.retenir(scenette, degagee);
    const vus = objets.filter((o) => etats[o.cle] && etats[o.cle].visible && garde(o)), monde = yield* ZONE3D.dresser(scenette, vus, graine), d = { x: CENTRE.x - monde.versX(place.x), y: -monde.hauteur(place.x + 3, place.y + (degagee.plan[place.y + 1][place.x + 3] === '~' ? 0 : 1)), z: CENTRE.z - monde.versZ(place.y) };
    vus.forEach((o) => { const q = monde.poses.get(o.cle), e = etats[o.cle], u = q && q.userData; if (!u) return; if (u.ouvrir) u.ouvrir(e.ouvert); if (u.allumer) u.allumer(e.allume); if (u.orienter) u.orienter(e.angle); });
    const trous = DECOR3D.trousDe(terrain), mares = DECOR3D.construireMares(monde.ambiance, (i, j) => (trous.has(`${i},${j}`) ? null : 0), trous), scene = new T.Scene(), dedans = Boolean(monde.ambiance.dedans || monde.ambiance.ferme), ciel = dedans || monde.horizon ? null : DECOR3D.construireCiel(monde.ambiance, graine); scene.fog = monde.scene.fog; scene.background = monde.scene.background; monde.scene.fog = null; monde.scene.background = null;
    monde.scene.position.set(d.x, d.y, d.z); monde.suivre(-d.x, -d.z); scene.add(monde.scene); if (cases) scene.add(quadriller(terrain)); if (ciel) { ciel.position.z = monde.fond + d.z - DERRIERE - DECOR3D.FOND; ciel.position.y = d.y; scene.add(ciel); } if (mares) scene.add(mares); // l'eau d'un trou affleure, meme quand la mer est bien plus bas
    monde.scene.traverse((m) => { const u = m.material && m.material.uniforms; if (u && u.cadre && u.rive) { u.cadre.value.x += d.x; u.cadre.value.y += d.z; } }); degagerVue(monde.grands, d); // l'ecume se calcule dans le monde, pas dans le lieu
    const feux = monde.lampes.filter((l) => ZONE3D.brille(l, etats)).map((l) => ({ ou: [l.lieu[0] + d.x, l.lieu[1] + d.y, l.lieu[2] + d.z], teinte: l.teinte, force: l.force })).sort((a, b) => Math.hypot(a.ou[0], a.ou[2]) - Math.hypot(b.ou[0], b.ou[2])).filter((l) => Math.hypot(l.ou[0], l.ou[2]) < PORTEE).slice(0, LAMPES).map((l) => [l.ou, l.teinte, l.force]);
    const liberer = () => { monde.liberer(); if (ciel) ciel.children.forEach((m) => { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); if (mares) { mares.userData.matiere.uniforms.rive.value.dispose(); mares.userData.matiere.dispose(); } };
    const animer = (t, calme) => { monde.animer(t, calme); if (mares) mares.userData.matiere.uniforms.temps.value = calme ? 0 : t; };
    const suivre = ({ position }) => { if (monde.horizon) monde.horizon.suivre({ position: { x: position.x - d.x } }); };
    return { scene, suivre, eclat: monde.eclat, ambiance: monde.ambiance, nom: ZONE3D.teindre(ile).nom, feux, mare: DECOR3D.MARE, animer, liberer };
  }

  const construire = (...x) => X.finir(dresser(...x));
  return { construire, dresser };
})(THREE, KIT, TEXTURES, PLANS, PLACETTES, DECOR3D, ZONE3D);
