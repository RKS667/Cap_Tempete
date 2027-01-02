// L'atelier des animations, pour le rendu classique et le dos des cartes : une toile cachee ou la carte graphique calcule tous les effets du moment, cote a cote, avant qu'on les recopie dans la scene.
var VFX_ATELIER = (function (VFX) {
  'use strict';

  const COTE = 1536, FINESSE = 0.5, MAX = 420, BORD = 2; // FINESSE : pixels calcules par pixel de scene ; MAX : le plus grand cote d'une case
  const SOMMET = 'attribute vec2 a; varying vec2 vU; void main(){ vU = a; gl_Position = vec4(a*2.-1., 0., 1.); }';
  let toile = null, gl = null, absent = false, tampon = null; const programmes = new Map(), couleurs = new Map(), places = new Map();

  const teinte = (hex) => { if (!couleurs.has(hex)) couleurs.set(hex, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)); return couleurs.get(hex); };

  function ouvrir() {
    if (gl && !gl.isContextLost()) return true; if (absent || typeof document === 'undefined') return false;
    toile = document.createElement('canvas'); toile.width = toile.height = COTE; programmes.clear();
    gl = toile.getContext && toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true }); if (!gl || !gl.createShader) { gl = null; absent = true; return false; }
    tampon = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tampon); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); return true;
  }

  function compiler(nom) {
    const faire = (genre, texte) => { const o = gl.createShader(genre); gl.shaderSource(o, texte); gl.compileShader(o); return o; }, pr = gl.createProgram(), fs = faire(gl.FRAGMENT_SHADER, VFX.source(nom));
    gl.attachShader(pr, faire(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(pr, fs); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); return { pr, fs, lieux: null };
  }
  /** Prepare d'avance le programme de ces formes : la carte graphique y travaille pendant que le jeu continue. */
  const amorcer = (noms) => { if (ouvrir()) noms.forEach((nom) => { if (!programmes.has(nom)) programmes.set(nom, compiler(nom)); }); };
  function programme(nom) {
    if (!programmes.has(nom)) programmes.set(nom, compiler(nom)); const q = programmes.get(nom); if (q.lieux) return q;
    if (!gl.getProgramParameter(q.pr, gl.LINK_STATUS)) throw new Error(`Animation ${nom} : ${gl.getShaderInfoLog(q.fs) || gl.getProgramInfoLog(q.pr)}`);
    return Object.assign(q, { lieux: Object.fromEntries(['p', 's', 'g', 'asp', 'm', 'boucle', 'fondu', 'c', 'c2', 'c3', 'pix'].map((k) => [k, gl.getUniformLocation(q.pr, k)])) });
  }

  function peindre(f, q, x, y, l, h, t) {
    const { pr, lieux: u } = programme(f.fx); gl.useProgram(pr); gl.viewport(x, y, l, h); gl.scissor(x, y, l, h); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.p, f.p); gl.uniform1f(u.s, VFX.horloge(f, t)); gl.uniform1f(u.g, f.graine % 97); gl.uniform1f(u.asp, q.asp); gl.uniform1f(u.m, f.m); gl.uniform1f(u.boucle, f.boucle ? 1 : 0); gl.uniform1f(u.fondu, 1); gl.uniform2f(u.pix, l, h);
    gl.uniform3fv(u.c, teinte(f.couleur)); gl.uniform3fv(u.c2, teinte(f.couleur2)); gl.uniform3fv(u.c3, teinte(f.couleur3)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Calcule d'un coup tous les effets du moment. Renvoie faux si la carte graphique manque : on dessine alors a l'ancienne. */
  function preparer(effets, t = performance.now() / 1000) {
    places.clear(); const l = effets.filter((f) => f.fx && f.p >= 0 && f.p < 1); if (!l.length) return true; if (!ouvrir()) return false;
    let x = 0, y = 0, rang = 0; const taille = (q) => { const k = FINESSE * Math.min(1, MAX / (Math.max(q.l, q.h) * FINESSE)); return [q.l, q.h].map((v) => Math.max(8, Math.round(v * k))); };
    l.map((f) => { const q = VFX.cadrer(f); return { f, q, t: taille(q) }; }).sort((a, b) => b.t[1] - a.t[1]).forEach(({ f, q, t: [w, h] }) => {
      if (x + w > COTE) { x = 0; y += rang + BORD; rang = 0; } if (y + h > COTE) return; // plus de place : les plus petits attendront
      peindre(f, q, x, y, w, h, t); places.set(f, { q, x, y: COTE - y - h, w, h }); x += w + BORD; rang = Math.max(rang, h);
    });
    return true;
  }

  /** Recopie un effet prepare dans la scene. ecrase : de combien un cercle au sol s'aplatit a l'ecran. */
  function poser(c, f, ecrase = 0.42) {
    const o = places.get(f); if (!o) return false; const { q } = o; c.imageSmoothingEnabled = false; c.translate(q.x, VFX.auSol(f.fx) ? q.sol : q.y); if (VFX.auSol(f.fx)) c.scale(1, ecrase); c.rotate(-q.angle); c.scale(q.miroir, 1);
    c.drawImage(toile, o.x, o.y, o.w, o.h, -q.l / 2, -q.h / 2, q.l, q.h); return true;
  }
  return { preparer, poser, amorcer, disponible: () => ouvrir() };
})(typeof VFX !== 'undefined' ? VFX : require('./vfx.js'));
if (typeof module !== 'undefined') module.exports = VFX_ATELIER;
