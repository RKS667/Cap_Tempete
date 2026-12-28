// Les pierres : des blocs tailles par des plans, une peau aussi fine que le sol, et une coiffe de mousse ou de neige selon le climat. Globale PIERRES3D.
var PIERRES3D = (function (T, X, TERRAINS) {
  'use strict';

  const SORTES = 6, COUPS = 15, CRAN = 0.25, TONS = 7, MOTIF = 8; // SORTES : formes differentes ; COUPS : plans qui taillent la pierre ; CRAN : deux tailles voisines partagent leur figure ; MOTIF : cases couvertes par l'image avant de se repeter
  const geos = new Map(), mats = new Map(), garder = (cache, cle, faire) => { if (!cache.has(cle)) cache.set(cle, faire()); return cache.get(cle); };

  /** Etale une rampe de couleurs sur n tons : les passages de l'un a l'autre sont plus doux. */
  function etaler(rampe, n = TONS) {
    const cs = rampe.map(X.rvb), m = cs.length - 1;
    return Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * m, k = Math.min(m - 1, Math.floor(t)), f = t - k; return '#' + [0, 1, 2].map((c) => Math.round(cs[k][c] * (1 - f) + cs[k + 1][c] * f).toString(16).padStart(2, '0')).join(''); });
  }

  // --- la forme ------------------------------------------------------------------------------------
  /** Une boule que des plans viennent tailler, comme au burin : des faces nettes, des aretes usees, et le pied a plat. Diametre 1. */
  function figure(sorte, taille, coups = COUPS, creux = 0.15) {
    const d = X.des(sorte * 97 + 11), v = new T.Vector3(); d();
    const plans = Array.from({ length: coups }, (_, i) => { const y = 1 - 2 * (i + 0.5) / coups, r = Math.sqrt(1 - y * y), a = i * 2.39996 + (d() - 0.5) * 0.9; return { n: new T.Vector3(Math.cos(a) * r, y + (d() - 0.5) * 0.3, Math.sin(a) * r).normalize(), loin: 0.5 - creux + d() * creux }; });
    const q = new T.IcosahedronGeometry(1, taille > 3 ? 6 : taille > 1.1 ? 4 : 3), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let r = 0.52; for (const { n, loin } of plans) { const c = v.dot(n); if (c > 0.05 && loin / c < r) r = loin / c; } p.setXYZ(i, v.x * r, Math.max(-0.3, v.y * r * 0.86), v.z * r); }
    q.computeVertexNormals(); habiller(q, taille, sorte); return q;
  }
  /** Pose l'image a plat sur chaque face, a la finesse du sol, et assombrit le pied. clair(k) : la lumiere d'un sommet, de 0 a 1 ; sans lui, le pied d'une pierre a demi enfoncee. */
  function habiller(q, taille, sorte, clair) {
    const p = q.attributes.position, n = q.attributes.normal, uv = q.attributes.uv, ton = new Float32Array(p.count * 3), dx = sorte * 0.37, dy = sorte * 0.61; // des dizaines de milliers de sommets par lieu : rien que des nombres
    for (let i = 0; i < p.count; i += 3) {
      const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), x = Math.abs(nx), y = Math.abs(ny), z = Math.abs(nz), dessus = y > x && y > z, flanc = !dessus && x > z, facette = 0.95 + (Math.sin(nx * 41 + ny * 67 + nz * 23) * 0.5 + 0.5) * 0.1;
      for (let k = i; k < i + 3; k++) {
        const haut = p.getY(k), a = (flanc ? p.getZ(k) : p.getX(k)) * taille, b = (dessus ? p.getZ(k) : haut) * taille; uv.setXY(k, a / MOTIF + dx, b / MOTIF + dy);
        const jour = clair ? clair(k) : Math.min(1, Math.max(0, (haut + 0.26) / 0.42)); ton[k * 3] = ton[k * 3 + 1] = ton[k * 3 + 2] = (0.66 + 0.34 * jour) * facette;
      }
    }
    q.setAttribute('color', new T.BufferAttribute(ton, 3));
  }

  // --- la coiffe : ce qui se depose sur le dessus -----------------------------------------------------
  const COIFFES = { neige: { seuil: 0.5, part: 1 }, mousse: { seuil: 0.74, part: 0.7 } }; // seuil : plus haut, il en reste moins ; part : combien de pierres en portent
  let saison = null;
  /** A dire avant de monter un lieu : ce que son climat depose sur les pierres. sols : ceux de l'ambiance ; rien : des pierres nues. */
  function climat(sols) {
    const haut = sols && sols.crete ? sols.crete : null, genre = haut && { neige: 'neige', herbe: 'mousse' }[haut[0]]; saison = genre ? { genre, rampe: genre === 'mousse' ? sols.herbe[1] : haut[1] } : null;
  }
  const clarte = (c) => { const q = new T.Color(c); return q.r * 0.3 + q.g * 0.59 + q.b * 0.11; };
  /** Le dessus change de matiere, pixel par pixel, avec un bord ronge et une ombre dessous. seuil : plus bas, la coiffe descend ; montee : ce qu'elle gagne par case de hauteur. */
  function coiffer(m, { genre, rampe, seuil = COIFFES[genre].seuil, montee = 0 }, tons) {
    const n = rampe.length - 1, valeurs = { coiffe: { value: [rampe[Math.max(0, n - 2)], rampe[Math.max(0, n - 1)], rampe[n]].map((c) => new T.Color(c)) }, bornes: { value: new T.Vector2(clarte(tons[0]), clarte(tons[tons.length - 1])) }, seuil: { value: seuil }, montee: { value: montee } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, valeurs);
      s.vertexShader = 'uniform float montee;\nvarying float vDessus;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDessus = normalize(mat3(modelMatrix) * normal).y + position.y * montee;');
      s.fragmentShader = 'uniform vec3 coiffe[3];\nuniform vec2 bornes;\nuniform float seuil;\nvarying float vDessus;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float grain = clamp((dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) - bornes.x) / (bornes.y - bornes.x), 0.0, 1.0), large = clamp((dot(texture2D(map, vMapUv * 0.31).rgb, vec3(0.3, 0.59, 0.11)) - bornes.x) / (bornes.y - bornes.x), 0.0, 1.0), k = vDessus + (grain - 0.5) * 0.26 + (large - 0.5) * 0.3;
          if (k > seuil) diffuseColor.rgb = grain > 0.62 ? coiffe[2] : grain > 0.34 ? coiffe[1] : coiffe[0]; else if (k > seuil - 0.07) diffuseColor.rgb *= 0.66; }`);
    };
    m.customProgramCacheKey = () => 'coiffe'; return m;
  }

  // --- la pierre ------------------------------------------------------------------------------------------
  function matiere(rampe, coiffe) {
    const cle = 'pierre' + rampe.join() + (coiffe ? coiffe.genre + coiffe.rampe.join() + (coiffe.seuil || '') + (coiffe.montee || '') : '');
    return garder(mats, cle, () => { const tons = etaler(rampe), m = new T.MeshLambertMaterial({ map: X.texture('pierre' + rampe.join(), () => TERRAINS.toile('pierre', tons)), flatShading: true, vertexColors: true }); return coiffe ? coiffer(m, coiffe, tons) : m; });
  }
  /** Une pierre a demi enfoncee dans le sol. rampe : ses couleurs, de la plus sombre a la plus claire ; g : sa forme ; taille : son diametre. */
  function rocher(rampe, g, taille = 1) {
    const sorte = ((Math.round(g) % SORTES) + SORTES) % SORTES, cran = Math.max(CRAN, Math.round(taille / CRAN) * CRAN), porte = saison && ((sorte * 7 + 3) % 10) / 10 < COIFFES[saison.genre].part;
    const m = new T.Mesh(garder(geos, sorte + '_' + cran, () => figure(sorte, cran)), matiere(rampe, porte ? saison : null)); m.scale.setScalar(taille); m.position.y = taille * 0.25; m.rotation.y = g; m.castShadow = m.receiveShadow = true; const q = new T.Group(); q.add(m); return q;
  }

  /** Une grosse pierre d'une taille donnee, ses couleurs a elle, posee par son milieu. dims : [largeur, hauteur, profondeur]. Au-dela de trois cases elle garde mieux sa rondeur : plus de coups, moins profonds. */
  function bloc(rampe, sorte, dims) {
    const n = ((sorte % SORTES) + SORTES) % SORTES, [l, h, e] = dims, q = garder(geos, 'bloc' + n + '_' + dims.map((v) => v.toFixed(2)).join('_'), () => { const grosse = Math.max(l, h, e) > 3, f = figure(n, grosse ? 4 : 2, grosse ? 38 : COUPS, grosse ? 0.06 : 0.15); f.scale(l, h / 0.86, e); f.computeVertexNormals(); const p = f.attributes.position; habiller(f, 1, n, (k) => Math.min(1, Math.max(0, p.getY(k) / h + 0.86))); return f; }), m = new T.Mesh(q, matiere(rampe, null)); m.castShadow = m.receiveShadow = true; return m;
  }

  return { rocher, bloc, climat, etaler, habiller, matiere };
})(THREE, TEXTURES, TERRAINS);
