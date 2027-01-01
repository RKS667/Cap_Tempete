// Cadrer un personnage entier dans une case de menu. Des effets ou une arme tres larges ne doivent pas le rapetisser : on cadre sur son corps, et ce qui depasse s'efface sur les bords.
var CADRER = (function (CORPS, STATURES) {
  'use strict';

  const MARGE = 0.96, VISE = 0.84, DEBORDE = 1.6, PRESQUE = 0.05, FONDU = 14; // PRESQUE : s'il manque moins que cette part de la place, on retrecit l'image au lieu de la couper ; VISE : part de la case que le corps doit remplir ; DEBORDE : l'image fait au plus tant de fois la largeur de la case ; FONDU : bord efface, en %
  /**
   * id ; image : { pl, ph, ax }, taille de la pose et axe du corps ; pose : hauteur de la meme pose en pixels, celle que CORPS mesure ; l, h : la case ; entiere : rien ne deborde, pour une pose d'attaque.
   * { f : echelle, de : premiere colonne montree, sl : colonnes montrees, coupe : [a gauche, a droite], axe : ou sont ses pieds, en part de la largeur de la case }
   */
  function corps(id, { pl, ph, ax }, pose, l, h, entiere = false) {
    const haut = CORPS[id.replace(/(_apogee)?(_sacre|_zombie)?$/, '')], part = haut ? Math.min(1, haut / pose) : 1, entier = Math.min(l / pl, h / ph), voulu = VISE * h / (ph * part), grand = Math.min(h / ph, Math.max(entier, Math.min(voulu, entier * (entiere ? 1 : DEBORDE)))) * MARGE, serre = l / pl, f = serre < grand && serre >= grand * (1 - PRESQUE) ? serre : grand;
    const sl = Math.min(pl, Math.floor(l / f + 1e-6)), de = Math.round(Math.max(0, Math.min(pl - sl, ax - sl / 2))); return { f, de, sl, coupe: [de > 0, de + sl < pl], axe: 0.5 + (ax - de - sl / 2) * f / l };
  }
  /** Efface en fondu les bords coupes d'une toile de l sur h. */
  function estomper(c, l, h, [gauche, droite]) {
    if (!gauche && !droite) return; const bord = l * FONDU / 100; c.save(); c.globalCompositeOperation = 'destination-out';
    [[gauche, 0, bord], [droite, l, l - bord]].forEach(([oui, de, a]) => { if (!oui) return; const g = c.createLinearGradient(de, 0, a, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(Math.min(de, a), 0, bord, h); }); c.restore();
  }
  /** Dit a la page ou sont ses pieds dans sa case : une aura s'y cale (aura_ombre.js). */
  const marquer = (noeud, axe) => { noeud.style.setProperty('--axe', `${Math.round(axe * 1000) / 10}%`); return noeud; };
  /** A ajouter a la classe d'une vignette : un colosse deborde un peu de sa case, voir menus.css. */
  const classe = (id) => (STATURES.colosse(id) ? ' colosse' : '');
  /** L'image d'une vignette : au repos, ou, cadrage « pose », au plus beau de son attaque. */
  function pose(anims, cadrage) { if (cadrage !== 'pose') return anims.attente[0]; const l = [anims.technique, anims.attaque].find((x) => x && x.length) || anims.attente; return l[Math.floor(l.length / 2)]; }
  /** Le carre d'une vignette « tete », dans sa pose de repos : le haut du corps, au milieu. Une bete longue dit elle-meme ou est sa tete : visage [x, y, cote], dans sa fiche. */
  const tete = ({ visage }, { pl, ph, ax }) => { if (visage) return { de: visage[0], haut: visage[1], cote: visage[2] }; const cote = Math.round(ph * 0.6); return { de: Math.max(0, Math.min(pl - cote, ax - cote / 2)), haut: 0, cote }; };
  return { corps, marquer, estomper, classe, pose, tete };
})(typeof CORPS !== 'undefined' ? CORPS : require('../assets/corps.js'), typeof STATURES !== 'undefined' ? STATURES : require('./statures.js'));
if (typeof module !== 'undefined') module.exports = CADRER;
