// L'image d'une note : l'ecran du joueur, recopie sur une toile. Une page ouverte depuis le disque n'a pas le droit de se photographier :
// on repasse donc sur ses toiles, ses cadres et ses mots, chacun a sa place. Les images du disque manquent (voir propre) ; l'endroit exact, lui, est ecrit dans la note.
var CLICHE = (function () {
  'use strict';

  const L = 1280, H = 720, QUALITE = 0.82, ENCRE = '#24130c', ROUGE = '#e8382a', RAYON = 38, MOTS = 1600, PETIT = [336, 189];
  const TEINTES = { feuille: '#f3e2b9', papier: '#f3e2b9', bouton_clair: '#e2c78c', petit_clair: '#e2c78c', bouton_rouge: '#b8342a', petit_rouge: '#b8342a', bouton_bleu: '#2f74a8', petit_bleu: '#2f74a8', bouton_or: '#d89c34', petit_or: '#d89c34', bouton_vert: '#2f7a4c', petit_vert: '#2f7a4c', bouton_sombre: '#40261a', petit_sombre: '#40261a', cadre_bois: '#40261a', cadre_fer: '#4c5660', enseigne_choisie: '#b8342a' }, PLANCHE = '#6b452f'; // ce que montrerait chaque cadre

  /** Une image venue du disque interdit de relire la toile ou on la pose : on l'essaie d'abord a part. */
  function propre(source) { const t = document.createElement('canvas'), c = t.getContext('2d'); t.width = 1; t.height = 1; try { c.drawImage(source, 0, 0, 1, 1); c.getImageData(0, 0, 1, 1); return true; } catch { return false; } }

  /** Des pixels de la fenetre a ceux du jeu, 1280 x 720. */
  function repere() { const b = document.getElementById('cadre').getBoundingClientRect(), k = b.width / L; return (r) => ({ x: (r.left - b.left) / k, y: (r.top - b.top) / k, l: r.width / k, h: r.height / k }); }
  const colore = (c) => c !== 'transparent' && !/, 0\)$/.test(c), dansLImage = (r) => r.l > 0 && r.h > 0 && r.x < L && r.y < H && r.x + r.l > 0 && r.y + r.h > 0;
  const rang = (cs) => (cs.position === 'static' ? 0 : 1) + (Number(cs.zIndex) || 0) * 10;

  /** Le fond et le bord d'un element. */
  function habiller(c, cs, r) {
    const cadre = (cs.borderImageSource.match(/([a-z_]+)\.png/) || [])[1]; if (colore(cs.backgroundColor)) { c.fillStyle = cs.backgroundColor; c.fillRect(r.x, r.y, r.l, r.h); }
    if (cadre) { c.fillStyle = TEINTES[cadre.replace('case_', 'bouton_')] || PLANCHE; c.fillRect(r.x, r.y, r.l, r.h); c.strokeStyle = ENCRE; c.lineWidth = 2; c.strokeRect(r.x + 1, r.y + 1, r.l - 2, r.h - 2); }
    else if (cs.borderTopStyle === 'solid' && parseFloat(cs.borderTopWidth) > 0 && colore(cs.borderTopColor)) { const e = parseFloat(cs.borderTopWidth); c.strokeStyle = cs.borderTopColor; c.lineWidth = e; c.strokeRect(r.x + e / 2, r.y + e / 2, r.l - e, r.h - e); }
  }
  /** Un texte, mot a mot : c'est le navigateur qui dit ou chacun est tombe. */
  function ecrire(c, noeud, cs, jeu, compte) {
    const t = noeud.data, bout = document.createRange(), nominal = parseFloat(cs.fontSize), police = (n) => `${cs.fontStyle} ${cs.fontWeight} ${n}px ${cs.fontFamily}`;
    c.font = police(nominal); const m = c.measureText('x'), haut = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    for (const mot of t.matchAll(/\S+/g)) {
      if (compte.mots >= MOTS) return; bout.setStart(noeud, mot.index); bout.setEnd(noeud, mot.index + mot[0].length); const r = jeu(bout.getBoundingClientRect()); if (!dansLImage(r)) continue; compte.mots += 1;
      const lignes = Math.max(1, Math.round(r.h / haut / 1.6)), k = lignes > 1 ? 1 : r.h / haut, dit = cs.textTransform === 'uppercase' ? mot[0].toUpperCase() : mot[0], y = r.y + m.fontBoundingBoxAscent * k; c.font = police(nominal * k);
      if (cs.textShadow !== 'none') { c.strokeStyle = ENCRE; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeText(dit, r.x, y, r.l + 4); } c.fillStyle = cs.color; c.fillText(dit, r.x, y, r.l + 4);
    }
  }
  /** Un element et tout ce qu'il contient, le fond d'abord. */
  function peindre(c, noeud, jeu, opacite, compte) {
    const cs = getComputedStyle(noeud); if (noeud.inert || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.02) return; const r = jeu(noeud.getBoundingClientRect()), coupe = cs.overflowX !== 'visible' || cs.overflowY !== 'visible'; if (coupe && !dansLImage(r)) return;
    c.save(); c.globalAlpha = opacite * Number(cs.opacity); if (dansLImage(r)) { habiller(c, cs, r); if (/^(CANVAS|IMG|VIDEO)$/.test(noeud.tagName) && propre(noeud)) c.drawImage(noeud, r.x, r.y, r.l, r.h); } if (coupe) { c.beginPath(); c.rect(r.x, r.y, r.l, r.h); c.clip(); }
    const a = c.globalAlpha; [...noeud.childNodes].filter((n) => (n.nodeType === 1 && n.tagName !== 'DIALOG') || (n.nodeType === 3 && n.data.trim())).map((n, i) => ({ n, i, rang: n.nodeType === 1 ? rang(getComputedStyle(n)) : 0 })).sort((p, q) => p.rang - q.rang || p.i - q.i).forEach(({ n }) => (n.nodeType === 3 ? ecrire(c, n, cs, jeu, compte) : peindre(c, n, jeu, a, compte)));
    c.restore();
  }

  /** L'ecran tel qu'il est, fenetres ouvertes comprises, sur une toile neuve. A demander juste apres une image du jeu : une toile 3D s'efface ensuite. */
  function prendre() {
    const toile = document.createElement('canvas'), c = toile.getContext('2d'), jeu = repere(), compte = { mots: 0 }; toile.width = L; toile.height = H; c.fillStyle = '#120a07'; c.fillRect(0, 0, L, H); peindre(c, document.getElementById('cadre'), jeu, 1, compte);
    document.querySelectorAll('dialog[open]').forEach((d) => { if (!d.classList.contains('theatre')) { c.fillStyle = 'rgba(18, 8, 4, .6)'; c.fillRect(0, 0, L, H); } peindre(c, d, jeu, 1, compte); }); return toile;
  }
  /** La meme image, avec les ronds rouges du joueur : l'image entiere, et une petite pour « Mes notes ». */
  function finir(toile, marques) {
    const c = toile.getContext('2d'); marques.forEach(([x, y], n) => { [[ENCRE, 9], [ROUGE, 5]].forEach(([couleur, e]) => { c.strokeStyle = couleur; c.lineWidth = e; c.beginPath(); c.arc(x, y, RAYON, 0, Math.PI * 2); c.stroke(); }); c.font = '900 26px sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = ENCRE; c.strokeText(String(n + 1), x + RAYON, y - RAYON + 12); c.fillStyle = ROUGE; c.fillText(String(n + 1), x + RAYON, y - RAYON + 12); });
    const petite = document.createElement('canvas'); [petite.width, petite.height] = PETIT; petite.getContext('2d').drawImage(toile, 0, 0, ...PETIT); return { image: toile.toDataURL('image/jpeg', QUALITE), vignette: petite.toDataURL('image/jpeg', 0.7) };
  }

  return { L, H, RAYON, prendre, finir, repere, dansLImage };
})();
if (typeof module !== 'undefined') module.exports = CLICHE;
