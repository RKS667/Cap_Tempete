// Les fruits du demon : dix, uniques, caches au hasard dans les coffres des iles. Qui en mange un gagne un don pour toujours, et ne sait plus nager.
// Fonctions pures. Ce que donne un fruit est un don comme un autre : voir dons.js, cle « fruit@mera ».
var FRUITIER = (function (D) {
  'use strict';

  const CHANCE = 200, ENCORE = 400; // un coffre sur tant ; ENCORE : la meme chose pour un coffre qui s'est rempli, deux fois plus rare
  const DOUBLE = 'teach'; // le seul a avoir survecu a deux fruits
  // de : ceux dont c'est le fruit dans l'histoire. role : ce qu'il change, en un mot.
  const LISTE = {
    gomu: { nom: 'Gomu Gomu no Mi', de: 'de Luffy', role: 'Vie', texte: 'Le fruit du caoutchouc.', effet: { pv: 1.25 } },
    mera: { nom: 'Mera Mera no Mi', de: 'd\'Ace', role: 'Attaque', texte: 'Le fruit du feu.', effet: { atk: 1.2 } },
    gura: { nom: 'Gura Gura no Mi', de: 'de Barbe Blanche', role: 'Techniques', texte: 'Le fruit des séismes.', effet: { inflige: { si: 'technique', facteur: 1.25 } } },
    yami: { nom: 'Yami Yami no Mi', de: 'de Barbe Noire', role: 'Vol de vie', texte: 'Le fruit des ténèbres.', effet: { vol: 0.15 } },
    hie: { nom: 'Hie Hie no Mi', de: 'd\'Aokiji', role: 'Défense', texte: 'Le fruit de la glace.', effet: { def: 1.25 } },
    pika: { nom: 'Pika Pika no Mi', de: 'de Kizaru', role: 'Vitesse', texte: 'Le fruit de la lumière.', effet: { vit: 4, mouvement: 1 } },
    magu: { nom: 'Magu Magu no Mi', de: 'd\'Akainu', role: 'Brûlure', texte: 'Le fruit du magma.', effet: { pose: ['brule'], inflige: { si: 'cibleMalade', facteur: 1.15 } } },
    goro: { nom: 'Goro Goro no Mi', de: 'd\'Eneru', role: 'Portée', texte: 'Le fruit de la foudre.', effet: { portee: 1, atk: 1.1 } },
    ope: { nom: 'Ope Ope no Mi', de: 'de Law', role: 'Soin', texte: 'Le fruit du bistouri.', effet: { soins: 1.35, regen: 0.04 } },
    suna: { nom: 'Suna Suna no Mi', de: 'de Crocodile', role: 'Résistance', texte: 'Le fruit du sable.', effet: { subit: { si: 'toujours', facteur: 0.85 } } },
  };
  const CLES = Object.keys(LISTE), lire = (cle) => (Object.hasOwn(LISTE, cle) ? { cle, ...LISTE[cle] } : null), don = (cle) => `fruit@${cle}`;

  /** Toujours le meme nombre pour le meme texte, bien melange. */
  function melanger(texte) {
    let h = 2166136261; for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0;
  }
  const trouves = (p) => p.fruits || [];
  /** Le fruit cache dans ce coffre, ou null : presque toujours null. Chacun ne se trouve qu'une fois par partie. coffre : son adresse, ile comprise. fois : combien de fois on l'a deja vide. */
  function tirer(p, coffre, fois = 0) {
    const n = melanger(`${p.graine}|${coffre}|${fois}`), chance = fois ? ENCORE : CHANCE, restent = CLES.filter((cle) => !trouves(p).includes(cle));
    return restent.length && n % chance === 0 ? restent[Math.floor(n / chance) % restent.length] : null;
  }
  const trouver = (p, cle) => (lire(cle) && !trouves(p).includes(cle) ? { ...p, fruits: [...trouves(p), cle] } : p);

  /** Ceux qu'on a trouves et que personne n'a manges. */
  const enReserve = (p) => trouves(p).filter((cle) => !p.equipage.some((m) => m.fruit === cle));
  /** Un seul fruit par personne, sauf pour Barbe Noire : c'est la regle de la mer, un second tue. */
  const libre = (id) => !D.PERSOS[id].fruit || id === DOUBLE, peut = (m) => !m.fruit && libre(m.id);
  const candidats = (p) => p.equipage.filter(peut);
  /** Il le mange. Rien ne le defait. La meme partie si ce n'est pas possible. */
  function manger(p, cle, id) {
    const m = p.equipage.find((x) => x.id === id); if (!m || !peut(m) || !enReserve(p).includes(cle)) return p;
    return { ...p, equipage: p.equipage.map((x) => (x === m ? { ...x, fruit: cle } : x)) };
  }
  /** Une sauvegarde : des fruits connus, chacun une fois, et manges par ceux qui le peuvent. */
  function valide(p) {
    if (p.fruits !== undefined && !(Array.isArray(p.fruits) && p.fruits.every(lire) && new Set(p.fruits).size === p.fruits.length)) return false;
    const pris = p.equipage.filter((m) => m.fruit !== undefined); return pris.every((m) => libre(m.id) && trouves(p).includes(m.fruit)) && new Set(pris.map((m) => m.fruit)).size === pris.length;
  }

  return { melanger, libre, CHANCE, ENCORE, LISTE, CLES, lire, don, tirer, trouver, trouves, enReserve, peut, candidats, manger, valide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'));
if (typeof module !== 'undefined') module.exports = FRUITIER;
