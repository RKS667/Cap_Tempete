// Les foules des tribunes : de vrais habitants (assets/villageois.js), a leur taille, tous dans une seule figure. Globale FOULES3D.
var FOULES3D = (function (T, X, K) {
  'use strict';

  const UNITE = 70, ETIRE = 1 / Math.cos(27 * Math.PI / 180), MARGE = 1, SOURDINE = 0.84; // UNITE, ETIRE : comme les personnages (vuehd.js) ; SOURDINE : une foule reste un peu en retrait de ceux qui jouent
  const GENS = {
    kuja: ['kuja_garde', 'sweetpea', 'kikyo', 'aphelandra', 'kuja_petite', 'promeneuse'],
    dressrosa: ['dress_danseuse', 'dress_gambia', 'dress_papa', 'dress_meme', 'dress_fleuriste', 'dress_ours', 'dress_joueur', 'dress_robot', 'dress_gladiatrice', 'dress_lina'],
    ryugu: ['poisson_passant', 'poisson_passante', 'ishilly', 'poisson_vieux', 'petite_sirene', 'garde_ryugu', 'poisson_petit'],
    recif: ['mer_garde', 'poisson_passante', 'mer_gamin', 'ishilly', 'mer_ancien', 'poisson_passant'],
    desert: ['plomb', 'ecoutille', 'cabillot', 'tampon', 'mirliton', 'regain'],
    port: ['docker', 'lavandiere', 'sonnaille'], archipel: ['promeneuse', 'petit_curieux', 'bulleur', 'loueur'], eau: ['masque_bleu', 'masque_or', 'loueur', 'mousse_quai'], garde: ['garde_enies', 'agent'], zombie: ['zombie_valet', 'zombie_mariee'], marine: ['bleu_marine', 'beret_blanc'],
    prison: ['detenu', 'detenu_gros'], geolier: ['geolier', 'saldeath'], gaz: ['homme_gaz', 'g5'], zou: ['zou_garde', 'zou_gorille', 'zou_lion', 'zou_dame', 'zou_petit', 'zou_vieux'], cake: ['cake_biscotte', 'cake_petitbeurre', 'cake_dame', 'cake_pion'], wano: ['wano_villageois', 'wano_villageoise', 'wano_marchand', 'wano_samourai'],
    udon: ['wano_prisonnier', 'wano_gardien'], oni: ['oni_fetard', 'oni_serveuse', 'oni_masque'], egg: ['egg_chercheur', 'egg_savante', 'egg_petite', 'egg_bip'], elbaf: ['elb_chasseuse', 'elb_gamin', 'elb_gamine', 'elb_cuisiniere', 'elb_forgeron'],
  }, POSES = [['attente', 0], ['parle', 0]];
  const planche = (id) => PIXELS['v_' + id], encours = new Set(), secondes = () => (document.documentElement.dataset.animations === 'calmes' ? 0 : performance.now() / 1000);

  /** Ou va chaque pose de chacun dans l'image commune : { l, h, places: [{ x, y, pose }] }, deux par personne. */
  function ranger(ids) {
    const places = []; let x = MARGE, h = 0;
    ids.forEach((id) => { const { anims } = planche(id); POSES.forEach(([nom, k]) => { const pose = (anims[nom] && anims[nom][k]) || anims.attente[0]; places.push({ x, y: MARGE, pose, id }); x += pose[2] + MARGE * 2; h = Math.max(h, pose[3]); }); });
    return { l: x, h: h + MARGE * 2, places };
  }
  /** L'image commune : vide d'abord, chacun s'y dessine des que sa planche est lue. Une planche sans son image la demande a part (images.js). */
  function image(cle, ids, plan) {
    return X.texture('foule' + cle, () => {
      const toile = X.creerToile(plan.l, plan.h); if (typeof Image === 'undefined') return toile;
      ids.forEach((id) => { const im = new Image(), attente = new Promise((ok) => { im.onload = () => { const c = toile.getContext('2d'); plan.places.filter((p) => p.id === id).forEach(({ x, y, pose }) => c.drawImage(im, pose[0], pose[1], pose[2], pose[3], x, y, pose[2], pose[3])); X.texture('foule' + cle).needsUpdate = true; ok(); }; im.onerror = () => { console.warn('Habitant illisible : ' + id); ok(); }; }); encours.add(attente); attente.then(() => encours.delete(attente)); const { src } = planche(id); if (src) im.src = src; else IMAGES.parScript('v_' + id).then((s) => { im.src = s; }).catch(() => im.onerror()); });
      return toile;
    }, { repete: false, net: true });
  }
  /** Ils sautent sur place, chacun a son rythme : `color` porte leur teinte, et leur rythme avec. */
  const matiere = (cle, ids, plan) => K.materiau('foule' + cle, () => {
    const temps = { value: 0 }, m = new T.MeshLambertMaterial({ map: image(cle, ids, plan), alphaTest: 0.5, side: T.DoubleSide, vertexColors: true });
    m.onBeforeCompile = (s) => { s.uniforms.foule = temps; s.vertexShader = 'uniform float foule;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float rythme = fract(color.r * 91.7 + color.g * 47.3); transformed.y += max(0., sin(foule * (4.2 + rythme * 2.4) + rythme * 40.)) * .1 * step(.4, rythme);'); };
    m.customProgramCacheKey = () => 'foule'; m.onBeforeRender = () => { temps.value = secondes(); }; return m;
  });
  /** Des rangs de monde. cle : une des listes de GENS ; rangs : [y, z, largeur], du premier au dernier ; ecart : cases entre deux personnes. Un rang en ovale : [y, rayon en z, longueur, rayon en x, jusqu'ou il tourne, en degres], autour de l'origine. */
  function rangs(cle, rangees, { graine = 0, ecart = 0.62 } = {}) {
    const ids = GENS[cle], plan = ranger(ids);
    const m = new T.Mesh(K.geo(['foule', cle, graine, ecart, ...rangees.flat()].join('_'), () => {
      const d = X.des(graine * 53 + 11), pos = [], uv = [], nor = [], ton = [], idx = []; let avant = -1;
      rangees.forEach(([y, z, large, rayon, tour], r) => {
        const n = Math.floor(large / ecart);
        for (let i = 0; i < n; i++) {
          let q = Math.floor(d() * ids.length); if (q === avant) q = (q + 1) % ids.length; avant = q; const crie = d() < 0.4 ? 1 : 0, { x, y: haut, pose } = plan.places[q * 2 + crie], [, , l, h, ax, ay] = pose, sens = d() < 0.5 ? -1 : 1, clair = SOURDINE - r * 0.02 + d() * 0.1, chaud = (d() - 0.5) * 0.08, k = pos.length / 3;
          const X0 = (i + 0.5 - n / 2) * ecart + (r % 2 ? ecart * 0.25 : -ecart * 0.25) + (d() - 0.5) * 0.14, envers = sens < 0, [g, e] = (envers ? [ax - l, ax] : [-ax, l - ax]).map((v) => v / UNITE), [ug, ue] = envers ? [x + l, x] : [x, x + l], [t, b] = [ay / UNITE * ETIRE, (ay - h) / UNITE * ETIRE], angle = rayon ? X0 / large * 2 * tour * Math.PI / 180 : 0, [px, pz] = rayon ? [Math.sin(angle) * rayon, -Math.cos(angle) * z] : [X0, z];
          [[g, t, ug, haut], [e, t, ue, haut], [g, b, ug, haut + h], [e, b, ue, haut + h]].forEach(([a, c, u, v]) => { pos.push(px + a, y + c, pz + (i % 2) * 0.02); uv.push(u / plan.l, 1 - v / plan.h); nor.push(0, 0.85, 0.53); ton.push(clair + chaud, clair, clair - chaud); });
          idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
        }
      });
      const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setAttribute('color', new T.Float32BufferAttribute(ton, 3)); o.setIndex(idx); return o;
    }), matiere(cle, ids, plan)); m.castShadow = m.receiveShadow = false; return m;
  }

  /** Lit d'avance les images de toutes les foules : l'atelier des photos en a besoin avant de tirer. */
  const preparer = () => { Object.keys(GENS).forEach((cle) => rangs(cle, [[0, 0, 1]])); return Promise.all([...encours]); };

  return { rangs, preparer };
})(THREE, TEXTURES, KIT);
