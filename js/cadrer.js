// Cadrer un personnage entier dans une case de menu. Des effets ou une arme tres larges ne doivent pas le rapetisser : on cadre sur son corps, et ce qui depasse s'efface sur les bords.
var CADRER = (function (CORPS) {
  'use strict';

  const MARGE = 0.96, VISE = 0.84, DEBORDE = 1.6, FONDU = 14; // VISE : part de la case que le corps doit remplir ; DEBORDE : l'image fait au plus tant de fois la largeur de la case ; FONDU : bord efface, en %
  /**
   * id ; image : { pl, ph, ax }, taille de la pose et axe du corps ; pose : hauteur de la meme pose en pixels, celle que CORPS mesure ; l, h : la case.
   * { f : echelle, de : premiere colonne montree, sl : colonnes montrees, coupe : [a gauche, a droite] }
   */
  function corps(id, { pl, ph, ax }, pose, l, h) {
    const part = CORPS[id] ? Math.min(1, CORPS[id] / pose) : 1, entier = Math.min(l / pl, h / ph), voulu = VISE * h / (ph * part), f = Math.min(h / ph, Math.max(entier, Math.min(voulu, entier * DEBORDE))) * MARGE;
    const sl = Math.min(pl, Math.floor(l / f)), de = Math.round(Math.max(0, Math.min(pl - sl, ax - sl / 2))); return { f, de, sl, coupe: [de > 0, de + sl < pl] };
  }
  /** Efface en fondu les bords coupes d'une toile de l sur h. */
  function estomper(c, l, h, [gauche, droite]) {
    if (!gauche && !droite) return; const bord = l * FONDU / 100; c.save(); c.globalCompositeOperation = 'destination-out';
    [[gauche, 0, bord], [droite, l, l - bord]].forEach(([oui, de, a]) => { if (!oui) return; const g = c.createLinearGradient(de, 0, a, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(Math.min(de, a), 0, bord, h); }); c.restore();
  }
  return { corps, estomper };
})(typeof CORPS !== 'undefined' ? CORPS : require('../assets/corps.js'));
if (typeof module !== 'undefined') module.exports = CADRER;
