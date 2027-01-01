// Affichage du combat sur le canvas : grille, personnages, effets, textes flottants.
var RENDU = (function (D, R, B, PLANCHES, DECORS, DONS, IMAGES, EVOLUTIONS, ECLATS, STATURES, SOIGNEURS, ANNEAU, DIVINS, FOUDRES, PHASES, AURA_OMBRE, EMBLEMES) {
  'use strict';

  const L = DECORS.L, H = DECORS.H, HAUTEUR_MIN = 132, HAUTEUR_MAX = 196, ECHELLE = 0.78, HABITANT = 1.5; // HABITANT : les gens et les betes des lieux gardent entre eux leurs vraies proportions, comme en HD
  const VIOLET = '#d3a6ff'; // coups annonces
  const POLICE = '"Enseigne du Cap", "Arial Narrow", sans-serif', AMPLEUR = 1.14; // la police des menus est etroite : un peu plus grande, elle se lit aussi bien
  const FANTOME = 0.4; // ce qu'il reste des persos quand on voit a travers
  const NOTES_MAX = 6; // raisons affichees au-dessus d'une cible, les plus fortes d'abord
  const images = IMAGES.reserve((id) => (PLANCHES[id].src ? Promise.resolve(PLANCHES[id].src) : IMAGES.parFichier(id))), image = (id) => images.prendre(id).im;

  function charger(progres) {
    const ids = Object.keys(PLANCHES).filter((id) => !PLANCHES[id].e); let faits = 0; // e : une image qui attend qu'on la voie
    return Promise.all(ids.map((id) => images.prendre(id).pret.then((la) => { if (!la) throw new Error('Image introuvable : ' + id); faits += 1; progres(faits / ids.length); })));
  }
  /** Fait venir a l'avance les images de ceux qu'on va voir. ids : des images, voir EVOLUTIONS.image. */
  const appreter = (ids) => ids.forEach((id) => images.prendre(id));

  // --- geometrie -------------------------------------------------------------
  const { zoom, sol: proj } = DECORS;
  function coins(x, y, marge = 0.04) {
    const m = 0.5 - marge; return [[-m, -m], [m, -m], [m, m], [-m, m]].map(([dx, dy]) => proj(x + dx, y + dy));
  }
  function caseSous(px, py) {
    for (let y = 0; y < R.LIGNES; y++) {
      const haut = proj(0, y - 0.5).y, bas = proj(0, y + 0.5).y;
      if (py < haut || py >= bas) continue;
      const x = Math.round((px - 640) / (126 * zoom(y - 0.5 + (py - haut) / (bas - haut))) + 3.5);
      return x >= 0 && x < R.COLS ? { x, y } : null;
    }
    return null;
  }
  const taille = (id) => { const { h, e } = PLANCHES[id]; return (e || (/^[vb]_/.test(id) ? HABITANT : h * ECHELLE < HAUTEUR_MIN ? HAUTEUR_MIN / h : Math.min(ECHELLE, HAUTEUR_MAX / h))) * STATURES.de(id); };
  /** Hauteur a l'ecran d'un personnage au premier rang. */
  const hauteur = (id) => PLANCHES[id].h * taille(id);
  /**
   * Qui est sous le pointeur, du premier rang au dernier. Au-dela d'une carrure d'homme, le corps d'un geant passe apres ceux qu'il cache : on peut toujours viser derriere lui.
   * lieu(u) : { x, y, h, carrure }, ses pieds, sa hauteur a l'ecran et son agrandissement. pres : ne compte pas ce qu'un geant a de plus qu'un homme.
   */
  function designer(unites, px, py, lieu, pres = false) {
    const l = [...unites].sort((a, b) => b.y - a.y).map((u) => ({ u, q: lieu(u) })), dans = ({ q }, h) => Math.abs(px - q.x) < 34 && py < q.y + 6 && py > q.y - h;
    return (l.find((x) => dans(x, x.q.h * Math.min(1, 1.1 / x.q.carrure))) || (!pres && l.find((x) => dans(x, x.q.h))) || {}).u;
  }
  function uniteSous(S, px, py, pres) {
    return designer(R.vivants(S.e), px, py, (u) => { const v = S.vis[u.uid], id = EVOLUTIONS.image(u), carrure = (u.carrure || 1) * STATURES.de(id); return { x: v.x, y: v.y, h: hauteur(id) * (u.carrure || 1) * zoom(u.y), carrure }; }, pres);
  }

  // --- petites briques -------------------------------------------------------
  function trace(c, pts) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); }
  function texte(c, t, x, y, corps, couleur, { gras = 400, contour = 'rgba(16,24,30,.92)', epais = 4 } = {}) {
    c.font = `${gras} ${corps * AMPLEUR}px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (epais) { c.lineWidth = epais; c.strokeStyle = contour; c.strokeText(t, x, y); }
    c.fillStyle = couleur; c.fillText(t, x, y);
  }

  // --- grille ----------------------------------------------------------------
  /** Case ou un coup annonce va tomber : hachures violettes, lisibles meme sans distinguer les couleurs. */
  function hachurer(c, pts, t) {
    const x1 = Math.min(...pts.map((q) => q.x)), x2 = Math.max(...pts.map((q) => q.x)), y1 = Math.min(...pts.map((q) => q.y)), y2 = Math.max(...pts.map((q) => q.y)), h = y2 - y1;
    c.save(); trace(c, pts); c.fillStyle = 'rgba(120,60,190,.34)'; c.fill(); c.strokeStyle = VIOLET; c.lineWidth = 3; c.stroke(); c.clip();
    c.globalAlpha = 0.55 + Math.sin(t / 240) * 0.2; c.lineWidth = 5; c.beginPath();
    for (let x = x1 - h; x < x2; x += 20) { c.moveTo(x, y2); c.lineTo(x + h, y1); }
    c.stroke(); c.restore();
  }

  const VAGUES = [-13, 1, 15];
  /** Trou de mer dans le sol : une paroi au fond, l'eau en contrebas. Sur un navire, la mer est deja partout autour. */
  function dessinerMer(c, S, x, y, t) {
    const p = DECORS.palette(S.biome), pts = coins(x, y, 0), voisine = (vx, vy) => !R.dansGrille(vx, vy) || ['mer', 'passerelle'].includes(R.terrainEn(S.e, vx, vy)), m = proj(x, y);
    c.save(); trace(c, pts); c.clip(); if (!S.e.large) { c.fillStyle = p.mer; c.fillRect(pts[3].x - 4, pts[0].y, pts[2].x - pts[3].x + 8, pts[2].y - pts[0].y); c.fillStyle = 'rgba(6,20,34,.28)'; c.fillRect(pts[3].x - 4, pts[0].y, pts[2].x - pts[3].x + 8, (pts[2].y - pts[0].y) * 0.42); } // entre deux navires, le decor montre deja la mer
    if (!S.e.large && !voisine(x, y - 1)) { c.fillStyle = p.grille; c.fillRect(pts[0].x - 4, pts[0].y, pts[1].x - pts[0].x + 8, 13); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(pts[0].x - 4, pts[0].y + 9, pts[1].x - pts[0].x + 8, 5); }
    c.strokeStyle = 'rgba(230,250,252,.7)'; c.lineWidth = 2.4; VAGUES.forEach((d, i) => { const g = S.calme ? 0 : Math.sin(t / 800 + i * 2 + x * 1.7 + y) * 9; c.beginPath(); for (let k = -58; k <= 58; k += 6) c.lineTo(m.x + k + g, m.y + d + Math.sin(k / 8 + i + x) * 2.4); c.stroke(); });
    c.restore(); if (S.e.large) return; c.strokeStyle = 'rgba(240,252,250,.85)'; c.lineWidth = 3; const bord = (a, b, vx, vy) => { if (voisine(vx, vy)) return; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }; bord(pts[3], pts[2], x, y + 1); bord(pts[0], pts[3], x - 1, y); bord(pts[1], pts[2], x + 1, y);
  }
  /** Planches jetees au-dessus de l'eau. */
  function dessinerPasserelle(c, S, x, y, t) {
    dessinerMer(c, S, x, y, t); const pts = coins(x, y, 0), mel = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }), haut = [mel(pts[0], pts[3], 0.14), mel(pts[1], pts[2], 0.14), mel(pts[1], pts[2], 0.86), mel(pts[0], pts[3], 0.86)];
    trace(c, [haut[3], haut[2], { x: haut[2].x, y: haut[2].y + 6 }, { x: haut[3].x, y: haut[3].y + 6 }]); c.fillStyle = '#3f2a1a'; c.fill();
    for (let k = 0; k < 6; k++) { trace(c, [mel(haut[0], haut[1], k / 6), mel(haut[0], haut[1], (k + 0.92) / 6), mel(haut[3], haut[2], (k + 0.92) / 6), mel(haut[3], haut[2], k / 6)]); c.fillStyle = k % 2 ? '#a0743f' : '#b98a52'; c.fill(); }
  }
  /** Verglas : une plaque pale et des reflets en travers. */
  function dessinerGlace(c, x, y) {
    const pts = coins(x, y, 0.02), m = proj(x, y), g = c.createLinearGradient(pts[3].x, pts[0].y, pts[1].x, pts[2].y); g.addColorStop(0, '#d9f3fb'); g.addColorStop(0.5, '#9fd4ea'); g.addColorStop(1, '#c9ecf7'); trace(c, pts); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.stroke();
    c.save(); trace(c, pts); c.clip(); c.lineWidth = 5; [-34, -8, 24].forEach((d, i) => { c.globalAlpha = 0.75 - i * 0.18; c.beginPath(); c.moveTo(m.x + d - 14, m.y + 24); c.lineTo(m.x + d + 14, m.y - 24); c.stroke(); }); c.restore();
  }

  function dessinerCase(c, S, x, y, t) {
    const p = DECORS.palette(S.biome), cle = x + ',' + y, type = R.terrainEn(S.e, x, y), pts = coins(x, y), s = S.surbrillance;
    if (type === 'mer') { dessinerMer(c, S, x, y, t); if (!s.zone.has(cle) && !s.menaces.has(cle)) return; }
    else if (type === 'passerelle') dessinerPasserelle(c, S, x, y, t);
    trace(c, pts); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = p.grille + '66'; c.stroke();
    if (type === 'hauteur') {
      const haut = pts.map((q) => ({ x: q.x, y: q.y - 9 }));
      trace(c, [haut[3], haut[2], pts[2], pts[3]]); c.fillStyle = p.grille; c.globalAlpha = 0.75; c.fill(); c.globalAlpha = 1; trace(c, haut); c.fillStyle = p.sol; c.fill(); c.strokeStyle = p.grille; c.stroke();
      const m = proj(x, y); c.strokeStyle = p.grille; c.globalAlpha = 0.55; c.lineWidth = 4; [0, 9].forEach((d) => { c.beginPath(); c.moveTo(m.x - 13, m.y - 6 + d); c.lineTo(m.x, m.y - 14 + d); c.lineTo(m.x + 13, m.y - 6 + d); c.stroke(); }); c.globalAlpha = 1;
    }
    if (type === 'piege') {
      const m = proj(x, y), g = c.createRadialGradient(m.x, m.y, 4, m.x, m.y, 54); g.addColorStop(0, `rgba(255,150,50,${0.75 + Math.sin(t / 260) * 0.15})`); g.addColorStop(1, 'rgba(200,50,20,.15)');
      trace(c, pts); c.fillStyle = '#2b1a18'; c.fill(); c.fillStyle = g; c.fill();
      for (let i = 0; i < 12; i++) { const bx = m.x - 44 + i * 8, by = m.y + Math.sin(i * 9) * 15, chaud = Math.sin(t / 300 + i * 2) > 0; c.fillStyle = chaud ? '#ff9a3c' : '#4a2a22'; c.beginPath(); c.moveTo(bx - 6, by + 3); c.lineTo(bx - 1, by - 5); c.lineTo(bx + 6, by - 1); c.lineTo(bx + 3, by + 5); c.fill(); }
    }
    if (type === 'glace') dessinerGlace(c, x, y);
    if (type === 'borne') { trace(c, coins(x, y, 0.04)); c.fillStyle = DRAPEAUX[tenant(S, x, y)] + '40'; c.fill(); c.strokeStyle = DRAPEAUX[tenant(S, x, y)]; c.lineWidth = 3.5; c.stroke(); }
    if (type === 'eau') {
      const m = proj(x, y); trace(c, pts); c.fillStyle = 'rgba(34,112,140,.88)'; c.fill(); c.strokeStyle = 'rgba(200,240,240,.75)'; c.lineWidth = 2.5;
      [-12, 2, 15].forEach((d, i) => { const glisse = S.calme ? 0 : Math.sin(t / 700 + i * 2 + x) * 6; c.beginPath(); for (let k = -36; k <= 36; k += 6) c.lineTo(m.x + k + glisse, m.y + d + Math.sin(k / 7 + i) * 2.2); c.stroke(); });
    }
    const teinte = s.zone.has(cle) ? 'rgba(255,120,40,.6)' : s.cibles.has(cle) ? 'rgba(222,68,43,.42)' : s.allies.has(cle) ? 'rgba(90,210,150,.42)' : s.deplacements.has(cle) ? 'rgba(70,190,200,.38)' : null;
    if (teinte && type !== 'bloc') { trace(c, type === 'hauteur' ? coins(x, y, 0.09).map((q) => ({ x: q.x, y: q.y - 9 })) : coins(x, y, 0.09)); c.fillStyle = teinte; c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.stroke(); }
    if (s.menaces.has(cle) && type !== 'bloc') hachurer(c, type === 'hauteur' ? coins(x, y, 0.05).map((q) => ({ x: q.x, y: q.y - 9 })) : coins(x, y, 0.05), t);
    if (s.flots.has(cle) && !s.menaces.has(cle)) { trace(c, coins(x, y, 0.05)); c.fillStyle = `rgba(36,86,235,${0.34 + (S.calme ? 0 : Math.sin(t / 240) * 0.08)})`; c.fill(); c.strokeStyle = '#a9c4ff'; c.lineWidth = 2; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]); }
    if (S.survol && S.survol.x === x && S.survol.y === y) { trace(c, coins(x, y, 0.02)); c.strokeStyle = '#fff6d8'; c.lineWidth = 3.5; c.stroke(); }
  }

  const PIED = { bloc: 6, abri: 26 }; // ou pose le pied de la photo, sous le milieu de la case
  /** La photo d'un obstacle, dans la matiere de l'ile (js/obstacles.js). Tant qu'elle n'est pas la, il est dessine en bois. */
  function photoObstacle(c, famille, type) { const cle = `obstacles.${famille}.${type}`; if (typeof BATI2D === 'undefined' || !BATI2D.prete('obstacles') || !BATI2D.vue(cle)) return false; BATI2D.dessiner(c, cle, 0, PIED[type]); return true; }
  function dessinerObjet(c, x, y, type, famille) {
    const m = proj(x, y), z = zoom(y); c.save(); c.translate(m.x, m.y); c.scale(z, z); if (PIED[type] && photoObstacle(c, famille, type)) { c.restore(); return; }
    if (type === 'bloc') {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 12, 56, 15, 0, 0, 7); c.fill();
      [[-46, -44, 48, 54], [4, -36, 44, 46], [-26, -86, 46, 44]].forEach(([bx, by, l, h]) => { c.fillStyle = '#8d6334'; c.fillRect(bx, by, l, h); c.fillStyle = '#a97a43'; c.fillRect(bx + 4, by + 4, l - 8, h - 8); c.strokeStyle = '#5a3c1c'; c.lineWidth = 3; c.strokeRect(bx + 1.5, by + 1.5, l - 3, h - 3); c.beginPath(); c.moveTo(bx + 4, by + 4); c.lineTo(bx + l - 4, by + h - 4); c.stroke(); });
    } else if (type === 'baril') {
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 14, 34, 11, 0, 0, 7); c.fill(); c.fillStyle = '#8a3b2a'; c.beginPath(); c.moveTo(-22, 14); c.quadraticCurveTo(-32, -20, -22, -52); c.lineTo(22, -52); c.quadraticCurveTo(32, -20, 22, 14); c.closePath(); c.fill(); c.strokeStyle = '#4b1d16'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#a85038'; c.beginPath(); c.ellipse(0, -52, 22, 7, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#2f3438'; c.lineWidth = 5; [-38, 2].forEach((y0) => { c.beginPath(); c.moveTo(-27, y0); c.quadraticCurveTo(0, y0 + 8, 27, y0); c.stroke(); });
      c.fillStyle = '#ffd257'; c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(13, -20, 7, -9); c.quadraticCurveTo(0, -3, -7, -9); c.quadraticCurveTo(-11, -17, -4, -24); c.closePath(); c.fill();
    } else if (type === 'canon' || type === 'affut') dessinerCanon(c, x < R.COLS / 2 ? 1 : -1, type === 'affut');
    else {
      c.fillStyle = '#6f5130'; [-44, -20, 4, 28].forEach((bx, i) => { c.fillRect(bx, -2 - (i % 2) * 5, 20, 30 + (i % 2) * 5); }); c.fillStyle = '#4b351d'; c.fillRect(-48, 8, 100, 7); c.fillStyle = '#d9c69a'; [-34, -10, 14, 38].forEach((bx) => c.fillRect(bx, 10, 3, 3));
    }
    c.restore();
  }

  /** Canon sur son affut, pointe vers l'autre camp. Vide, il pique du nez et sa meche est eteinte. */
  function dessinerCanon(c, sens, vide) {
    c.scale(sens, 1); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 14, 46, 11, 0, 0, 7); c.fill();
    c.fillStyle = '#6b4526'; c.beginPath(); c.moveTo(-36, 6); c.lineTo(-30, -14); c.lineTo(20, -14); c.lineTo(28, 6); c.closePath(); c.fill(); c.strokeStyle = '#2f1d10'; c.lineWidth = 2.5; c.stroke();
    c.save(); c.translate(-8, -20); c.rotate(vide ? 0.2 : -0.1); c.fillStyle = vide ? '#54585e' : '#363b42'; c.beginPath(); c.moveTo(-34, -11); c.quadraticCurveTo(-44, 0, -34, 11); c.lineTo(46, 9); c.lineTo(46, -9); c.closePath(); c.fill(); c.strokeStyle = '#14181c'; c.stroke(); c.fillStyle = vide ? '#6c7178' : '#59616b'; c.fillRect(-28, -8, 68, 4); c.fillStyle = '#1b1f24'; c.fillRect(40, -12, 9, 24); c.fillStyle = '#c9963a'; [-18, 10].forEach((bx) => c.fillRect(bx, -10.5, 5, 21));
    if (!vide) { c.strokeStyle = '#e8d9ae'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-26, -11); c.quadraticCurveTo(-30, -24, -20, -27); c.stroke(); c.fillStyle = '#ffd257'; c.beginPath(); c.arc(-19, -28, 4.5, 0, 7); c.fill(); }
    c.restore(); [-20, 14].forEach((bx) => { c.fillStyle = '#4a2f1a'; c.beginPath(); c.arc(bx, 7, 11, 0, 7); c.fill(); c.strokeStyle = '#22140a'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#c9963a'; c.beginPath(); c.arc(bx, 7, 3.5, 0, 7); c.fill(); });
  }

  const DRAPEAUX = { joueur: '#58d08c', ennemi: '#ee6a4f', libre: '#e9e2cd' };
  /** Camp qui tient la borne de cette case, ou 'libre'. */
  const tenant = (S, x, y) => { const u = R.uniteEn(S.e, x, y); return u ? u.camp : 'libre'; };
  /** Borne a tenir : une pierre au coin de la case, et un drapeau de la couleur de celui qui la tient. */
  function dessinerBorne(c, S, x, y, t) {
    const m = proj(x, y), z = zoom(y), camp = tenant(S, x, y), souffle = S.calme ? 0 : Math.sin(t / 260 + x) * 4; c.save(); c.translate(m.x - 44 * z, m.y - 16); c.scale(z, z); c.fillStyle = '#6d7278'; c.fillRect(-11, -8, 22, 14); c.fillStyle = '#979da3'; c.fillRect(-11, -10, 22, 5); c.fillStyle = '#4a3a2a'; c.fillRect(-2, -84, 4, 76);
    c.fillStyle = DRAPEAUX[camp]; c.strokeStyle = '#10181e'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, -84); c.quadraticCurveTo(20, -88 + souffle, 40, -78 + souffle); c.lineTo(34, -68 + souffle); c.lineTo(40, -58 + souffle); c.quadraticCurveTo(20, -64 + souffle, 2, -58); c.closePath(); c.fill(); c.stroke(); c.restore();
  }

  // --- personnages -----------------------------------------------------------
  function poseDe(id, v, t) {
    const anims = PLANCHES[id].anims, liste = (anims[v.anim] && anims[v.anim].length) ? anims[v.anim] : anims.attente, n = liste.length;
    if (v.anim === 'attaque') return liste[Math.min(n - 1, Math.floor(v.prog * n))];
    if (n === 1) return liste[0];
    const i = Math.floor((t + v.decalage) / (v.anim === 'ko' ? 420 : 190)) % (2 * n - 2); return liste[i < n ? i : 2 * n - 2 - i];
  }

  const AURA = '#ffd75a'; // l'or de ceux qui sont a leur apogee
  function dessinerPerso(c, id, v, t, z = 1) {
    const [x, y, l, h, ax, ay] = poseDe(id, v, t), f = taille(id) * z, sansKo = v.anim === 'ko' && !PLANCHES[id].anims.ko.length;
    const souffle = v.anim === 'attente' ? 1 + Math.sin((t + v.decalage) / 320) * 0.012 : 1;
    c.save(); c.globalAlpha = v.alpha; c.translate(v.x, v.y + v.dy - (v.vol || 0)); if (sansKo || v.couche) c.rotate(-1.25 * v.sens);
    c.scale(f * v.sens, f * souffle); if (v.transe) { const bat = Math.sin(t / 150); c.shadowColor = bat > 0.2 ? '#ffffff' : v.transe; c.shadowBlur = 20 + 9 * Math.abs(bat); } else if (PLANCHES[id].aura) { const bat = Math.sin(t / 260); c.shadowColor = PLANCHES[id].sacre ? (bat > 0 ? '#ffffff' : PLANCHES[id].sacre) : AURA; c.shadowBlur = PLANCHES[id].sacre ? 16 + 8 * Math.abs(bat) : 10 + 4 * bat; } if (v.ombre) { c.shadowColor = '#9a6cff'; c.shadowBlur = 14; c.filter = 'brightness(.38) saturate(.6)'; } if (v.flash > 0.05) c.filter = `brightness(${1 + v.flash * 1.6})`;
    const vu = h * (1 - (v.plonge || 0)); if (vu > 1) c.drawImage(image(id), x, y, l, vu, -ax, -ay + (h - vu), l, vu); c.restore(); // il s'enfonce : le bas disparait d'abord
  }

  /** La lueur de la Zone, dans son dos : elle bat, et ne cache personne. */
  function dessinerHalo(c, v, h, t) {
    const r = Math.max(84, h * 0.72), y = v.y - (v.vol || 0) - h * 0.48, lueur = c.createRadialGradient(v.x, y, r * 0.2, v.x, y, r); lueur.addColorStop(0, `${v.transe}f0`); lueur.addColorStop(0.55, `${v.transe}78`); lueur.addColorStop(1, `${v.transe}00`);
    c.save(); c.globalAlpha = v.alpha * (0.8 + 0.2 * Math.sin(t / 150)); c.fillStyle = lueur; c.beginPath(); c.ellipse(v.x, y, r, r, 0, 0, 7); c.fill(); c.restore();
  }

  function dessinerUnite(c, S, u, t) {
    const v = S.vis[u.uid], z = zoom(u.y); if (v.alpha <= 0.01) return;
    const actif = S.e.actif === u.uid && !S.e.fini;
    c.fillStyle = `rgba(0,0,0,${0.3 * v.alpha * (1 - (v.plonge || 0))})`; c.beginPath(); c.ellipse(v.x, v.y + 2, 42 * z, 11 * z, 0, 0, 7); c.fill();
    if (actif) { c.strokeStyle = u.camp === S.moi ? '#ffe08a' : '#ff8d76'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(v.x, v.y + 2, (48 + Math.sin(t / 180) * 4) * z, (14 + Math.sin(t / 180) * 1.5) * z, 0, 0, 7); c.stroke(); }
    if (u.garde || u.etats.bouclier) { c.strokeStyle = 'rgba(150,215,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(v.x, v.y - 58 * z, 52 * z, 72 * z, 0, 0, 7); c.stroke(); }
    if (v.transe) dessinerHalo(c, v, hauteur(EVOLUTIONS.image(u)) * (u.carrure || 1) * z, S.calme ? 0 : t);
    const eclairs = FOUDRES.de(u), foudre = eclairs && v.anim !== 'ko' ? { x: v.x, y: v.y + v.dy - (v.vol || 0), haut: hauteur(EVOLUTIONS.image(u)) * (u.carrure || 1) * z, n: FOUDRES.image(t, v.decalage, S.calme), alpha: v.alpha * S.presence, ...eclairs } : null; if (foudre) FOUDRES.dessiner(c, { ...foudre, rang: 0 });
    const noire = AURA_OMBRE.de(u) && v.anim !== 'ko' && !v.transe ? { x: v.x, y: v.y + v.dy - (v.vol || 0), haut: hauteur(EVOLUTIONS.image(u)) * (u.carrure || 1) * z, un: hauteur('luffy') * z, n: AURA_OMBRE.image(t, v.decalage, S.calme), teinte: u.halo, alpha: v.alpha * S.presence } : null; if (noire) { if (!v.plonge) AURA_OMBRE.dessiner(c, { ...noire, y: v.y, rang: 2 }); AURA_OMBRE.dessiner(c, { ...noire, rang: 0 }); }
    dessinerPerso(c, EVOLUTIONS.image(u), S.presence < 1 ? { ...v, alpha: v.alpha * S.presence } : v, t, z * (u.carrure || 1)); if (noire) AURA_OMBRE.dessiner(c, { ...noire, rang: 1 }); if (foudre) FOUDRES.dessiner(c, { ...foudre, rang: 1 });
  }

  /** Pied et hauteur d'une unite a l'ecran, en rendu classique. */
  const lieuDe = (S) => (uid) => { const u = R.unite(S.e, uid), v = S.vis[uid]; return { x: v.x, y: v.y, h: hauteur(EVOLUTIONS.image(u)) * (u.carrure || 1) * zoom(u.y) }; };

  /** Jeton d'etat : fleche vers le haut (bonus) ou le bas (malus), etoile (la Zone), et tours restants. */
  function dessinerJeton(c, etat, tours, x, y) {
    const sens = etat.type === 'bonus' ? -1 : 1, my = y + 6.5, etoile = etat.type === 'transe';
    c.fillStyle = '#10181e'; c.fillRect(x, y, 22, 13); c.fillStyle = etat.couleur; c.fillRect(x + 1.5, y + 1.5, 19, 10);
    c.fillStyle = '#10181e'; c.beginPath(); if (etoile) for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 1.7 : 4; c.lineTo(x + 6.5 + Math.cos(a) * r, my + Math.sin(a) * r); } else { c.moveTo(x + 3, my - 2.6 * sens); c.lineTo(x + 10, my - 2.6 * sens); c.lineTo(x + 6.5, my + 3 * sens); } c.closePath(); c.fill();
    texte(c, String(tours), x + 15.5, my + 0.5, 10.5, '#10181e', { epais: 0 });
  }

  /** Jeton blanc de qui porte une fleche en demi-tour : son prochain coup reviendra vers les siens. */
  function dessinerDemiTour(c, x, y) {
    c.fillStyle = '#10181e'; c.fillRect(x, y, 22, 13); c.fillStyle = '#f4f0e4'; c.fillRect(x + 1.5, y + 1.5, 19, 10); c.strokeStyle = c.fillStyle = '#10181e'; c.lineWidth = 2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x + 6, y + 4); c.lineTo(x + 14, y + 4); c.lineTo(x + 16.5, y + 6.2); c.lineTo(x + 14, y + 8.5); c.lineTo(x + 9, y + 8.5); c.stroke(); c.beginPath(); c.moveTo(x + 4, y + 8.5); c.lineTo(x + 9.5, y + 5.6); c.lineTo(x + 9.5, y + 11.2); c.closePath(); c.fill();
  }

  /** Couronne au-dessus de la barre du chef : lui seul decide de la fin du combat. */
  function dessinerCouronne(c, x, y) {
    c.beginPath(); [[-11, 0], [-13, -13], [-5, -7], [0, -16], [5, -7], [13, -13], [11, 0]].forEach(([dx, dy]) => c.lineTo(x + dx, y + dy)); c.closePath();
    c.fillStyle = '#ffd257'; c.strokeStyle = '#10181e'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); c.fill();
  }

  /** Au fond du terrain, la tete d'un colosse passe derriere le bandeau du haut : sa barre reste juste en dessous. */
  let sousBandeau = () => 106; // une barre de vie ne monte pas plus haut : la commencent les boutons
  /** Un ecran d'une autre forme dit lui-meme ou s'arretent ses boutons. lire() => hauteur, en px du jeu. */
  const degager = (lire) => { sousBandeau = lire; };
  function dessinerBarre(c, S, u, v, q) {
    const x = q.x - 36, y = Math.max(sousBandeau(), q.y - q.h - 15), ap = S.apercu.find((a) => a.uid === u.uid);
    c.globalAlpha = v.alpha; c.fillStyle = 'rgba(14,22,28,.88)'; c.fillRect(x - 13, y - 3, 88, 13);
    c.fillStyle = D.STYLES[u.style].couleur; c.fillRect(x - 11, y - 1, 9, 9);
    if (SOIGNEURS.de(u.id)) { c.fillStyle = '#ffffff'; c.fillRect(x - 8, y, 3, 7); c.fillRect(x - 10, y + 2, 7, 3); } // une croix blanche : il soigne
    if (DIVINS.est(u.id)) { c.fillStyle = '#2a1408'; c.fillRect(x - 12, y - 2, 11, 11); c.fillStyle = '#ffd23f'; [[-7, -2, 1, 11], [-12, 3, 11, 1], [-10, 0, 7, 7]].forEach(([a, b, l, h]) => c.fillRect(x + a, y + b, l, h)); c.fillStyle = '#fffbe0'; c.fillRect(x - 8, y + 2, 3, 3); } // un soleil d'or : c'est un divin
    const part = Math.max(0, v.pv / u.pvMax); c.fillStyle = '#3b2a2a'; c.fillRect(x, y, 72, 7); c.fillStyle = u.camp === S.moi ? '#63c98d' : '#e8674f'; c.fillRect(x, y, 72 * part, 7);
    if (u.phase) { c.fillStyle = '#10181e'; for (let k = 1; k < PHASES.N; k++) c.fillRect(x + 72 * k / PHASES.N - 1.5, y - 1, 3, 9); } // un cran par tiers : la, il change de phase
    if (ap && ap.montant) { const reste = Math.max(0, u.pv - ap.montant) / u.pvMax; c.fillStyle = '#fff3c9'; c.fillRect(x + 72 * reste, y, 72 * (part - reste), 7); }
    if (R.prepare(u)) { c.fillStyle = '#10181e'; c.fillRect(x - 32, y - 6, 18, 19); c.fillStyle = VIOLET; c.fillRect(x - 30, y - 4, 14, 15); texte(c, '!', x - 23, y + 4, 14, '#10181e', { epais: 0 }); }
    const couronne = S.e.but && S.e.but.uid === u.uid; if (couronne && !ap) dessinerCouronne(c, q.x, y - 6);
    if (u.marques.length && !ap) { const m = DONS.lire(u.marques[0]); texte(c, u.phase ? `Phase ${u.phase} sur ${PHASES.N}` : m.nom, q.x, y - (couronne ? 34 : 13), 15, m.couleur, { epais: 4 }); }
    const place = (i) => [x - 13 + (i % 4) * 23, y + 11 + Math.floor(i / 4) * 15], etats = Object.entries(u.etats); etats.forEach(([k, tours], i) => dessinerJeton(c, B.ETATS[k], tours, ...place(i))); if (R.flechee(S.e, u)) dessinerDemiTour(c, ...place(etats.length));
    c.globalAlpha = 1;
  }

  /** Degats annonces, ecrits au pied de chaque combattant vise. */
  function dessinerAlertes(c, S, ou) {
    const total = S.alertes.reduce((t, a) => ({ ...t, [a.uid]: { montant: (t[a.uid] ? t[a.uid].montant : 0) + a.montant, allie: a.allie } }), {});
    Object.entries(total).forEach(([uid, a]) => { const v = ou(uid); texte(c, `−${a.montant}${a.allie ? ' Discorde' : ''}`, v.x, v.y + 13, 19, VIOLET); });
  }

  const pourcent = (f) => (f > 1 ? '+' : '−') + Math.round(Math.abs(f - 1) * 100) + ' %';
  const poids = (n) => Math.abs(Math.log(n.facteur || 1)); // sans facteur : simple remarque
  const raisonsFortes = (notes) => [...notes].sort((a, b) => poids(b) - poids(a)).slice(0, NOTES_MAX);

  function dessinerApercus(c, S, ou) {
    S.apercu.forEach((a) => {
      const v = ou(a.uid), y = v.y - v.h - 38;
      texte(c, a.libelle, v.x, y, 23, a.bon ? '#9ff0bd' : '#ffd36b'); raisonsFortes(a.notes).forEach((n, i) => texte(c, n.facteur === undefined ? n.texte : `${n.texte} ${pourcent(n.facteur)}`, v.x, y - 21 - i * 17, 14, n.bon ? '#b9f3c9' : '#ffb3a1', { epais: 3 }));
    });
  }

  // --- effets ----------------------------------------------------------------
  const EFFETS = {
    ...FORMES2D,
    arc(c, f, p) { c.strokeStyle = f.couleur; c.lineCap = 'round'; c.globalAlpha = 1 - p; [16, 7].forEach((l, i) => { c.lineWidth = l * (1 - p * 0.6); c.strokeStyle = i ? '#fff' : f.couleur; c.beginPath(); c.arc(f.x, f.y, 62 * f.z, -1.5 * f.sens + (f.sens < 0 ? Math.PI : 0), (-1.5 + 3 * Math.min(1, p * 2.4)) * f.sens + (f.sens < 0 ? Math.PI : 0), f.sens < 0); c.stroke(); }); },
    onde(c, f, p) { c.globalAlpha = 1 - p; c.strokeStyle = f.couleur; c.lineWidth = 12 * (1 - p) + 2; c.beginPath(); c.ellipse(f.x, f.y, f.r * (0.2 + p), f.r * 0.45 * (0.2 + p), 0, 0, 7); c.stroke(); },
    boule(c, f, p) { const g = c.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * (0.4 + p * 0.7)); g.addColorStop(0, '#fff'); g.addColorStop(0.35, f.couleur); g.addColorStop(1, f.couleur + '00'); c.globalAlpha = 1 - p; c.fillStyle = g; c.fillRect(f.x - f.r * 1.2, f.y - f.r * 1.2, f.r * 2.4, f.r * 2.4); },
    trait(c, f, p) { const q = Math.min(1, p * 1.8); c.globalAlpha = 1 - p; c.lineCap = 'round'; [[22, f.couleur], [8, '#fff']].forEach(([l, k]) => { c.lineWidth = l * (1 - p * 0.7); c.strokeStyle = k; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + (f.x2 - f.x) * q, f.y + (f.y2 - f.y) * q); c.stroke(); }); },
    projectile(c, f, p) { const x = f.x + (f.x2 - f.x) * p, y = f.y + (f.y2 - f.y) * p; c.fillStyle = f.couleur; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = f.couleur + '88'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (f.x2 - f.x) * 0.14, y - (f.y2 - f.y) * 0.14); c.stroke(); },
    eclair(c, f, p) { c.globalAlpha = p < 0.75 ? 1 : (1 - p) * 4; [[11, f.couleur], [4, '#fff']].forEach(([l, k]) => { c.lineWidth = l; c.strokeStyle = k; c.beginPath(); c.moveTo(f.x + 34, -10); for (let i = 1; i < 7; i++) c.lineTo(f.x + Math.sin(i * 7.3 + f.graine) * 30 * (1 - i / 7), f.y * i / 7); c.lineTo(f.x, f.y); c.stroke(); }); },
  };

  /** Une image de la planche du lanceur, centree en x, y et tournee de `angle`. */
  function tamponner(c, f, p, x, y, angle) {
    const { pose: [px, py, l, h], echelle, alpha } = ECLATS.image(PLANCHES[f.image].anims[f.serie], p, f.r), sens = f.x2 < f.x ? -1 : f.x2 > f.x ? 1 : f.sens;
    c.globalAlpha = alpha * (f.pale ? 0.45 : 1); c.translate(x, y); c.rotate(angle * sens); c.scale(echelle * sens, echelle); c.drawImage(image(f.image), px, py, l, h, -l / 2, -h / 2, l, h);
  }
  Object.assign(EFFETS, {
    eclat: (c, f, p) => tamponner(c, f, p, f.x, f.y, f.angle || 0),
    jet: (c, f, p) => tamponner(c, f, p * 0.6, f.x + (f.x2 - f.x) * p, f.y + (f.y2 - f.y) * p, Math.atan2(f.y2 - f.y, Math.abs(f.x2 - f.x))),
  });

  const auSol = (f) => f.type === 'trace' || f.mouv === 'marque', derriere = (f) => f.mouv === 'dresse'; // derriere : ce qui se dresse dans le dos du lanceur
  const sousLesPersos = (f) => auSol(f) || derriere(f);
  const jouerEffets = (c, liste) => liste.filter((f) => f.p >= 0).forEach((f) => { c.save(); EFFETS[f.type](c, f, f.p); c.restore(); });
  /** Ce qui passe sous les personnages : les marques laissees au sol, puis l'ombre qui tombe sur la scene pendant une grosse attaque. */
  function dessinerDessous(c, S) {
    jouerEffets(c, S.effets.filter(auSol)); if (S.voile.force >= 0.01) { c.fillStyle = `rgba(8,9,26,${0.56 * S.voile.force})`; c.fillRect(-20, -20, L + 40, H + 40); }
    jouerEffets(c, S.effets.filter(derriere));
  }
  function dessinerEffets(c, S) {
    jouerEffets(c, S.effets.filter((f) => !sousLesPersos(f)));
    S.particules.forEach((q) => { c.globalAlpha = Math.max(0, q.vie); c.fillStyle = q.couleur; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
  }

  function dessinerTextes(c, S, placer) {
    S.textes.forEach((f) => { const q = placer(f), s = f.p < 0.12 ? 0.6 + f.p * 4 : 1.08; c.globalAlpha = f.p > 0.7 ? (1 - f.p) / 0.3 : 1; texte(c, f.texte, q.x, q.y - 46 * f.p, f.corps * s, f.couleur, { epais: 5 }); }); c.globalAlpha = 1;
  }

  const FLECHE = [[0, -0.1], [0.62, -0.1], [0.62, -0.24], [1, 0], [0.62, 0.24], [0.62, 0.1], [0, 0.1]]; // en long et en large, posee au sol
  /** Ou finira celui qu'on repousse : une fleche au sol, bleue si c'est a l'eau. sol(x, y) : point de la case a l'ecran. */
  function dessinerReculs(c, S, sol) {
    const t = S.calme ? 0 : performance.now() / 260;
    S.surbrillance.reculs.forEach(({ de, a, eau }) => { const dx = a.x - de.x, dy = a.y - de.y, long = Math.hypot(dx, dy) || 1, ux = dx / long, uy = dy / long, portee = long - 0.34; c.globalAlpha = 0.82 + Math.sin(t) * 0.12; trace(c, FLECHE.map(([k, l]) => { const d = 0.36 + (k === 1 ? portee : k === 0 ? 0 : Math.max(0.05, portee - 0.34)); return sol(de.x + ux * d - uy * l, de.y + uy * d + ux * l); })); c.fillStyle = eau ? '#4fd0f2' : '#ffe08a'; c.fill(); c.strokeStyle = '#10181e'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); }); c.globalAlpha = 1;
  }

  /** Barres de vie, degats prevus, textes et anneau : commun aux deux rendus. sol(x, y) : point d'une case a l'ecran. */
  function dessinerInterface(c, S, ou, placer, sol) {
    dessinerReculs(c, S, sol);
    R.vivants(S.e).filter((u) => S.vis[u.uid].alpha > 0.01).sort((a, b) => a.y - b.y).forEach((u) => dessinerBarre(c, S, u, S.vis[u.uid], ou(u.uid)));
    dessinerAlertes(c, S, ou); dessinerTextes(c, S, placer); dessinerApercus(c, S, ou); dessinerAnneau(c, S, ou);
  }

  // L'anneau du bon moment est une boussole de laiton. Teintes : le cercle qui se referme, puis le mot ecrit dessus ; la parade n'est pas du bleu de « Garde ».
  const TEINTES = { attaque: ['#ff7a3d', '#ffdcb0'], defense: ['#2ff0d2', '#c8fff3'] }, LAITON = { trait: '#ffdf8a', clair: '#fff2c0', fonce: '#e09a2c', vif: '#ffd257', grave: '#b06a10', ombre: '#1a1208' }, NORD = -Math.PI / 2;
  const cerner = (c, x, y, r, epais, couleur, alpha = 1) => { c.globalAlpha = alpha; c.lineWidth = epais; c.strokeStyle = couleur; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
  /** Une couronne en degrade, du rayon r1 au rayon r2. arrets : [[place de 0 a 1, couleur]]. */
  const couronne = (c, x, y, r1, r2, arrets, alpha) => { const g = c.createRadialGradient(x, y, r1, x, y, r2); arrets.forEach(([k, t]) => g.addColorStop(k, t)); c.globalAlpha = alpha; c.fillStyle = g; c.beginPath(); c.arc(x, y, r2, 0, 7); c.arc(x, y, r1, 7, 0, true); c.fill(); };
  /** n fois le meme dessin, en rond. dessin(k) : l'axe des x part du centre. */
  const autour = (c, x, y, n, depart, dessin) => { for (let k = 0; k < n; k++) { c.save(); c.translate(x, y); c.rotate(depart + k / n * Math.PI * 2); dessin(k); c.restore(); } };
  const pointe = (c, pts, couleur, bord) => { c.beginPath(); pts.forEach(([a, b], k) => (k ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); if (bord) { c.lineWidth = 3; c.strokeStyle = LAITON.ombre; c.stroke(); } c.fillStyle = couleur; c.fill(); };
  /** Quatre coins autour d'un corps : lui aussi va prendre le coup. */
  function marquerVise(c, { x, y, h }, couleur) {
    const l = Math.max(26, h * 0.3), haut = y - h * 0.92, bas = y - 4, k = 12;
    [['#10181e', 6], [couleur, 3]].forEach(([teinte, epais]) => { c.lineWidth = epais; c.strokeStyle = teinte; c.beginPath(); [[x - l, haut, 1, 1], [x + l, haut, -1, 1], [x - l, bas, 1, -1], [x + l, bas, -1, -1]].forEach(([a, b, i, j]) => { c.moveTo(a + i * k, b); c.lineTo(a, b); c.lineTo(a, b + j * k); }); c.stroke(); });
  }
  /** Le cadran : une piste sombre large comme « Bien », une couronne de laiton large comme « Parfait », ses graduations et quatre aiguilles qui la traversent. Ce qu'on voit est ce qui compte. */
  function dessinerCadran(c, x, y, { r, bande, marge }, juste, alpha) {
    couronne(c, x, y, r - marge, r + marge, [[0, 'rgba(8,12,20,0)'], [0.3, 'rgba(8,12,20,.46)'], [0.7, 'rgba(8,12,20,.46)'], [1, 'rgba(8,12,20,0)']], alpha);
    couronne(c, x, y, r - bande, r + bande, juste ? [[0, '#ffcf57'], [0.5, '#fff8e2'], [1, '#ffcf57']] : [[0, 'rgba(255,200,80,.42)'], [0.5, 'rgba(255,200,80,.14)'], [1, 'rgba(255,200,80,.42)']], alpha);
    autour(c, x, y, 32, NORD, (k) => { if (k % 8 === 0) return; const l = k % 4 ? 3 : 5; c.globalAlpha = 0.8 * alpha; c.fillStyle = juste ? LAITON.grave : LAITON.clair; c.fillRect(r + bande - l - 1, -0.6, l, 1.2); });
    [-bande, bande].forEach((d) => { cerner(c, x, y, r + d, 4, LAITON.ombre, 0.55 * alpha); cerner(c, x, y, r + d, 2, LAITON.trait, alpha); });
    const l = bande + 4, h = 4.5; c.globalAlpha = alpha; autour(c, x, y, 4, NORD, () => { pointe(c, [[r - l, 0], [r, -h], [r + l, 0], [r, h]], LAITON.clair, true); pointe(c, [[r - l, 0], [r + l, 0], [r, h]], juste ? LAITON.vif : LAITON.fonce); });
  }
  /** Le cercle qui se referme : un trait clair, sa trainee dehors, et quatre dards tournes vers le centre. */
  function dessinerCercle(c, x, y, r, ton, alpha) {
    couronne(c, x, y, r, r + 14, [[0, ton], [0.3, `${ton}66`], [1, `${ton}00`]], 0.6 * alpha); cerner(c, x, y, r, 5.5, LAITON.ombre, 0.75 * alpha); cerner(c, x, y, r, 3, ton, alpha);
    c.globalAlpha = alpha; autour(c, x, y, 4, NORD + Math.PI / 4, () => pointe(c, [[r - 8, 0], [r + 3, -5], [r + 3, 5]], ton, true));
  }
  /** L'eclat d'un appui parfait. k : de 0 a 1. */
  function dessinerEclat(c, x, y, r, k) {
    const e = 1 - (1 - k) ** 2, vif = 1 - k * k; cerner(c, x, y, r + 24 * e, 6 * (1 - k) + 2, LAITON.ombre, 0.5 * vif); cerner(c, x, y, r + 24 * e, 5 * (1 - k) + 0.5, LAITON.vif, vif); c.globalAlpha = vif;
    autour(c, x, y, 12, NORD + Math.PI / 12, (n) => pointe(c, [[r + 8 + 22 * e, -3], [r + (n % 2 ? 19 : 28) + 24 * e, 0], [r + 8 + 22 * e, 3]], LAITON.vif, true));
  }
  /** L'anneau du bon moment, sur le corps du premier vise. S.echo : celui qui vient de finir s'efface. */
  function dessinerAnneau(c, S, ou) {
    const a = S.anneau || S.echo, reste = !a || S.anneau ? 1 : 1 - a.age / ANNEAU.TEMPS.fondu; if (!a || reste <= 0) return;
    const v = ou(a.vises[0]), g = ANNEAU.cercles(a, v.h), y = v.y - g.centre, [teinte, clair] = TEINTES[a.defense ? 'defense' : 'attaque'], juste = a.note ? a.note !== 'rate' : g.dedans; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.globalAlpha = reste; a.vises.slice(1).forEach((uid) => marquerVise(c, ou(uid), teinte)); dessinerCadran(c, v.x, y, g, juste, reste);
    dessinerCercle(c, v.x, y, g.cercle + a.pouls * 5, a.note === 'rate' ? '#ff5a4d' : juste ? '#ffffff' : teinte, Math.min(1, 0.5 + Math.max(0, a.ms) / 600) * reste);
    if (a.note === 'parfait' && !S.calme) dessinerEclat(c, v.x, y, g.r + g.bande, Math.min(1, (a.depuis + (a.age || 0)) / (ANNEAU.TEMPS.suite + ANNEAU.TEMPS.fondu)));
    if (S.anneau && !a.note) { c.globalAlpha = 1; texte(c, a.defense ? 'PARE !' : 'FRAPPE !', v.x, v.y - g.mot, 19, clair, { epais: 4 }); if (S.presse) texte(c, 'Relâche Espace, puis appuie', v.x, y + g.r + g.marge + 16, 15, '#fff6d8'); }
    c.restore();
  }

  const TOMBEE = 220, LEVEE = 480; // en ms : la scene s'assombrit vite et s'eclaire plus doucement
  const voiler = ({ but, force }, dt) => ({ but, force: but > force ? Math.min(but, force + dt / TOMBEE) : Math.max(but, force - dt / LEVEE) });
  /** Avance les effets de dt millisecondes. Un effet en boucle recommence tant qu'on ne l'enleve pas. */
  function avancer(S, dt) {
    if (!S.effets.length) EMBLEMES.avancer(); // un temps mort : on peint l'embleme d'une attaque a venir
    const vite = dt * (S.allure || 1); // les effets suivent la vitesse du combat, comme les gestes
    S.effets = S.effets.map((f) => ({ ...f, p: f.boucle ? (f.p + vite / f.duree) % 1 : f.p + vite / f.duree })).filter((f) => f.p < 1); S.voile = voiler(S.voile, vite);
    S.textes = S.textes.map((f) => ({ ...f, p: f.p + dt / f.duree })).filter((f) => f.p < 1);
    const k = dt / 16; S.particules = S.particules.map((q) => ({ ...q, x: q.x + q.vx * k, y: q.y + q.vy * k, vy: q.vy + q.g * k, vie: q.vie - q.usure * k })).filter((q) => q.vie > 0);
    const voulue = S.cases && !S.devant ? FANTOME : 1, reste = voulue - S.presence; S.presence = Math.abs(reste) < 0.01 ? voulue : S.presence + reste * Math.min(1, 0.22 * k); // S.cases : on voit a travers les persos, sauf pendant une attaque
    S.secousse *= 0.86 ** k; Object.values(S.vis).forEach((v) => { v.flash *= 0.82 ** k; }); R.vivants(S.e).forEach((u) => { const v = S.vis[u.uid]; v.pv += (u.pv - v.pv) * Math.min(1, 0.16 * k); });
  }

  function dessinerAir(c, S, t) {
    const a = DECORS.palette(S.biome).air; if (!a || S.calme) return; c.fillStyle = a.couleur;
    for (let i = 0; i < a.n; i++) { const v = 0.6 + (i % 5) * 0.2, x = (((i * 197 + t * 0.06 * a.vx * v) % (L + 40)) + L + 40) % (L + 40) - 20, y = (((i * 131 + t * 0.06 * a.vy * v) % (H + 20)) + H + 20) % (H + 20) - 10; c.globalAlpha = 0.3 + (i % 4) * 0.12; c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }

  function dessiner(c, S, t) {
    c.save(); c.drawImage(S.fond, 0, 0, L, H);
    if (S.secousse > 0.4 && !S.calme) c.translate(0, Math.sin(t / 24) * Math.min(3, S.secousse * 0.15)); // battement regulier : un tremblement au hasard donne l'impression que le jeu saccade
    for (let y = 0; y < R.LIGNES; y++) for (let x = 0; x < R.COLS; x++) dessinerCase(c, S, x, y, t);
    dessinerDessous(c, S);
    const objets = Object.entries(S.e.terrain).filter(([, type]) => ['bloc', 'abri', 'baril', 'borne', 'canon', 'affut'].includes(type)).map(([k, type]) => { const [x, y] = k.split(',').map(Number); return type === 'borne' ? { z: proj(x, y).y - 18, f: () => dessinerBorne(c, S, x, y, t) } : { z: proj(x, y).y + (type === 'abri' ? 20 : 0), f: () => dessinerObjet(c, x, y, type, S.barrage) }; });
    const persos = S.e.unites.map((u) => ({ z: S.vis[u.uid].y + (S.devant === u.uid ? 30 : 0), f: () => dessinerUnite(c, S, u, t) }));
    [...objets, ...persos].sort((a, b) => a.z - b.z).forEach((o) => o.f());
    dessinerEffets(c, S); dessinerInterface(c, S, lieuDe(S), (f) => f, proj); dessinerAir(c, S, t); c.restore();
  }

  /** Vue classique : meme interface que la vue HD. */
  function creerVue(S, config) {
    const toile = document.createElement('canvas'); toile.className = 'toile'; toile.width = L * 1.5; toile.height = H * 1.5; const c = toile.getContext('2d'); S.fond = DECORS.fond(config.biome, config.graine, config.livrees); S.barrage = OBSTACLES.famille(config.lieu && config.lieu.ile, config.biome); if (typeof BATI2D !== 'undefined') BATI2D.charger('obstacles');
    return { noeuds: [toile], toile, dessiner: (ms) => { c.setTransform(1.5, 0, 0, 1.5, 0, 0); dessiner(c, S, ms); }, caseSous, uniteSous, tete: lieuDe(S), sol: proj, liberer: () => {} };
  }

  // --- images pour les menus -------------------------------------------------
  /** Petit canvas : 'tete' (portrait) ou 'corps' (personnage entier). */
  function vignette(id, l, h, cadrage = 'corps') {
    const toile = document.createElement('canvas'); toile.width = l * 2; toile.height = h * 2; toile.style.width = l + 'px'; toile.style.height = h + 'px'; toile.setAttribute('aria-hidden', 'true'); if (PLANCHES[id].aura) toile.classList.add('aura'); if (PLANCHES[id].sacre) { toile.classList.add('sacree'); toile.style.setProperty('--sacre', PLANCHES[id].sacre); } if (cadrage !== 'tete' && CADRER.classe(id)) toile.classList.add('colosse');
    if (cadrage !== 'tete') { const [, , pl, ph, ax] = CADRER.pose(PLANCHES[id].anims, cadrage); CADRER.marquer(toile, CADRER.corps(id, { pl, ph, ax }, hautDe(id, ph), l, h, cadrage === 'pose').axe); }
    const peindre = () => dessinerVignette(toile.getContext('2d'), id, l, h, cadrage); if (images.prete(id)) peindre(); else IMAGES.aLaVue(toile, () => images.prendre(id).pret.then((la) => { if (la) peindre(); })); return toile;
  }
  /** La hauteur de sa pose de repos en pixels d'art : celle que CADRER attend. */
  const hautDe = (id, ph) => (typeof PIXELS !== 'undefined' && PIXELS[id] ? PIXELS[id].anims.attente[0][3] : ph);
  function dessinerVignette(c, id, l, h, cadrage) {
    const [x, y, pl, ph, ax] = CADRER.pose(PLANCHES[id].anims, cadrage); c.imageSmoothingQuality = 'high';
    if (cadrage === 'tete') { const { de, haut, cote } = CADRER.tete(PLANCHES[id], { pl, ph, ax }); c.drawImage(image(id), x + de, y + haut, Math.min(cote, pl), cote, 0, 0, l * 2 * Math.min(1, pl / cote), h * 2); return; }
    const { f, de, sl, coupe } = CADRER.corps(id, { pl, ph, ax }, hautDe(id, ph), l * 2, h * 2, cadrage === 'pose'); c.drawImage(image(id), x + de, y, sl, ph, l - sl * f / 2, h * 2 - ph * f, sl * f, ph * f); CADRER.estomper(c, l * 2, h * 2, coupe);
  }

  /** Planche d'un personnage, pour l'animer hors combat. */
  const planche = (id) => ({ anims: PLANCHES[id].anims, get image() { return image(id); }, pixel: false });

  return { degager, L, H, EFFETS, sousLesPersos, DRAPEAUX, tenant, texte, hauteur, designer, planche, charger, appreter, proj, zoom, creerVue, dessinerInterface, dessinerPerso, avancer, vignette };
})(DONNEES, REGLES, BONUS, EVOLUTIONS.avecApogees(PLANCHES), DECORS, DONS, IMAGES, EVOLUTIONS, ECLATS, STATURES, SOIGNEURS, ANNEAU, DIVINS, FOUDRES, PHASES, AURA_OMBRE, EMBLEMES);
