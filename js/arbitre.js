// Pendant la marche : montre ce qu'il y a a prendre ou a attraper, et previent quand c'est fait. Les regles sont dans js/epreuves.js.
var ARBITRE = (function (E, SONS) {
  'use strict';

  const CONTACT = 1.2, LARGE = 2.2, RIEN = { sols: [], jets: [], acteurs: [] }; // CONTACT : distance, en cases, ou l'on attrape une bete ; LARGE : la lueur deborde de ce qu'elle montre, sinon un gros objet la cache

  /** jeu : { lire(), epreuve(), reussirEpreuve() }. bilan(r) : ce qu'il faut dire et payer. */
  function creer(jeu, bilan) {
    let d = null; // ce qui attend l'equipage ici
    /** A appeler en ouvrant l'ile, et chaque fois que la partie change. */
    const relire = () => { d = jeu.epreuve(); };
    function reussir() { d = null; SONS.jouer('parfait'); bilan(jeu.reussirEpreuve()); }
    /** Le joueur touche un objet. Faux si ce n'est pas celui qu'on attend. */
    function toucher(o) { if (!d || !E.geste(d, o, jeu.lire())) return false; reussir(); return true; }
    /** A chaque image : arriver sur la bete suffit. */
    function tic(ici) { const b = d && E.bete(d); if (b && Math.hypot(b.x - ici.x, b.y - ici.y) < CONTACT) reussir(); }
    /** Ce que l'image montre en plus : une lueur sous ce qu'il faut toucher, et ceux qui attendent. */
    function photo(ici) {
      if (!d) return RIEN; const c = E.cible(d, jeu.lire());
      return { ...RIEN, sols: c ? [{ x: c.x, y: c.y, ton: 'or', ...(E.bete(d) ? {} : { l: LARGE, p: LARGE }) }] : [], acteurs: E.presents(d).map((a) => ({ anim: 'attente', decalage: a.x * 90, pas: a.x + a.y, sens: ici.x < a.x ? -1 : 1, ...a })) };
    }
    return { relire, toucher, tic, photo };
  }
  return { creer };
})(EPREUVES, SONS);
