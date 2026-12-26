// Les bruitages ajoutes a ceux de sons.js : les pas selon le sol, la matiere de chaque attaque, les objets et les betes. Fabriques eux aussi, sans fichier audio.
var BRUITAGES = (function () {
  'use strict';

  const entre = (a, b) => a + Math.random() * (b - a);

  /**
   * Les bruitages, a partir des outils de sons.js.
   * note(freq, duree, { type, vol, glisse, quand, attaque, tremble }) ; bruit(duree, { vol, freq, type, quand, monte, file, serre }) ; heure() : l'instant present, en s.
   */
  function creer({ note, bruit, heure }) {
    /** n fois quelque chose, tous les `ecart` s. f(quand, rang) */
    const fois = (n, ecart, f, retard = 0) => { for (let i = 0; i < n; i++) f(heure() + retard + i * ecart, i); };
    const dans = (s) => heure() + s;
    /** Un petit crepitement electrique. */
    const craquer = (n, sur, vol, retard = 0) => fois(n, sur / n, (q) => bruit(entre(0.018, 0.04), { vol: vol * entre(0.6, 1), freq: entre(3200, 5600), type: 'highpass', quand: q + entre(0, sur / n) }), retard);
    /** Une masse de metal que l'on frappe : trois partiels qui ne tombent pas juste, comme sur une vraie. */
    const frapperFer = (f, vol, tenue, retard = 0) => [[1, 1, 1], [2.76, 0.5, 0.68], [5.4, 0.28, 0.4]].forEach(([r, v, d]) => note(f * r, tenue * d, { type: 'triangle', vol: vol * v, glisse: 0.99, quand: dans(retard) }));

    return {
      // --- les pas, selon ce que l'on a sous les pieds : ils reviennent sans arret, donc ils restent tout bas ---
      pas_terre: () => { bruit(0.06, { vol: 0.38, freq: 560 }); bruit(0.05, { vol: 0.08, freq: 3200, type: 'bandpass', quand: dans(0.012) }); },
      pas_herbe: () => { bruit(0.1, { vol: 0.15, freq: 2600, type: 'bandpass', serre: 0.7, monte: 0.02 }); bruit(0.05, { vol: 0.15, freq: 400 }); },
      pas_sable: () => bruit(0.14, { vol: 0.22, freq: 1500, type: 'bandpass', monte: 0.03, file: 0.7 }),
      pas_neige: () => { bruit(0.05, { vol: 0.26, freq: 1900, type: 'bandpass', serre: 1.5 }); bruit(0.07, { vol: 0.24, freq: 1200, type: 'bandpass', serre: 1.5, quand: dans(0.045) }); },
      pas_bois: () => { note(140, 0.07, { type: 'sine', vol: 0.24, glisse: 0.7 }); bruit(0.035, { vol: 0.2, freq: 900 }); },
      pas_pierre: () => { bruit(0.035, { vol: 0.32, freq: 1700 }); note(230, 0.04, { type: 'triangle', vol: 0.12, glisse: 0.7 }); },
      pas_metal: () => { note(520, 0.09, { type: 'triangle', vol: 0.06 }); note(790, 0.07, { type: 'triangle', vol: 0.035 }); bruit(0.03, { vol: 0.18, freq: 2600 }); },
      pas_nuage: () => { bruit(0.15, { vol: 0.2, freq: 700, type: 'bandpass', monte: 0.05 }); note(620, 0.1, { type: 'sine', vol: 0.018, glisse: 1.3 }); },
      pas_glace: () => { note(1250, 0.05, { type: 'triangle', vol: 0.05 }); bruit(0.04, { vol: 0.13, freq: 3400, type: 'highpass' }); },

      // --- ce que l'on entend avant le coup ---
      elan: () => bruit(0.24, { vol: 0.6, freq: 600, type: 'bandpass', monte: 0.08, file: 2.8 }),
      elastique: () => { note(170, 0.22, { type: 'sine', vol: 0.3, glisse: 2.6 }); note(440, 0.16, { type: 'triangle', vol: 0.12, glisse: 0.4, quand: dans(0.17) }); bruit(0.2, { vol: 0.3, freq: 700, type: 'bandpass', monte: 0.08, file: 2.4 }); },
      charge: () => { note(110, 0.42, { type: 'sawtooth', vol: 0.06, glisse: 3.4, attaque: 0.28 }); note(220, 0.42, { type: 'sine', vol: 0.14, glisse: 3.4, attaque: 0.28 }); bruit(0.42, { vol: 0.4, freq: 500, type: 'bandpass', serre: 1.6, monte: 0.3, file: 5 }); },

      // --- la matiere des coups ---
      bourrasque: () => { bruit(0.65, { vol: 0.9, freq: 420, type: 'bandpass', serre: 0.8, monte: 0.16, file: 2.2 }); bruit(0.5, { vol: 0.4, freq: 1900, type: 'bandpass', serre: 1.8, monte: 0.2, file: 0.6 }); note(300, 0.5, { type: 'sine', vol: 0.05, glisse: 0.5, attaque: 0.1 }); },
      explosion: () => { bruit(0.06, { vol: 0.7, freq: 3200 }); bruit(0.75, { vol: 0.8, freq: 700, file: 0.35 }); note(74, 0.6, { type: 'sine', vol: 0.65, glisse: 0.4 }); bruit(0.8, { vol: 0.2, freq: 2400, type: 'bandpass', quand: dans(0.1), file: 0.5 }); },
      etincelle: () => { craquer(5, 0.24, 0.5); note(95, 0.28, { type: 'sawtooth', vol: 0.14, glisse: 1.4, tremble: [48, 0.4] }); note(1800, 0.1, { type: 'square', vol: 0.045, glisse: 0.3 }); },
      laser: () => { note(2600, 0.3, { type: 'sawtooth', vol: 0.07, glisse: 0.16 }); note(1300, 0.34, { type: 'sine', vol: 0.22, glisse: 0.2 }); bruit(0.2, { vol: 0.16, freq: 5200, type: 'highpass' }); },
      eclat: () => { note(3100, 0.16, { type: 'sine', vol: 0.18, glisse: 0.3 }); note(1550, 0.2, { type: 'sawtooth', vol: 0.05, glisse: 0.2 }); bruit(0.55, { vol: 0.75, freq: 900, quand: dans(0.05), file: 0.4 }); note(84, 0.45, { type: 'sine', vol: 0.6, glisse: 0.45, quand: dans(0.05) }); },
      glace: () => { note(2349, 0.28, { type: 'triangle', vol: 0.13 }); note(3136, 0.2, { type: 'triangle', vol: 0.09, quand: dans(0.03) }); [[0.05, 0.4, 5200, 0], [0.06, 0.32, 4200, 0.06], [0.09, 0.26, 3000, 0.1]].forEach(([d, vol, freq, q]) => bruit(d, { vol, freq, type: 'highpass', quand: dans(q) })); },
      banquise: () => { bruit(0.09, { vol: 0.46, freq: 2600, type: 'highpass' }); bruit(0.6, { vol: 0.66, freq: 460 }); note(66, 0.5, { type: 'sine', vol: 0.5, glisse: 0.6 }); [3520, 2794, 4186].forEach((f, i) => note(f, 0.25, { type: 'triangle', vol: 0.08, quand: dans(0.06 + i * 0.05) })); },
      deferlante: () => { bruit(1, { vol: 0.7, freq: 500, type: 'bandpass', serre: 0.6, monte: 0.22, file: 2.4 }); bruit(0.8, { vol: 0.17, freq: 4200, type: 'highpass', monte: 0.32 }); note(70, 0.7, { type: 'sine', vol: 0.45, glisse: 0.7, attaque: 0.15 }); },
      poison: () => { fois(5, 0.06, (q) => note(entre(170, 330), 0.09, { type: 'sine', vol: 0.3, glisse: 2.1, quand: q })); bruit(0.45, { vol: 0.46, freq: 900, type: 'bandpass', serre: 2.4, file: 0.6 }); },
      gaz: () => { bruit(0.7, { vol: 0.42, freq: 4600, type: 'bandpass', serre: 0.8, monte: 0.12, file: 0.6 }); note(90, 0.4, { type: 'sine', vol: 0.2, glisse: 0.7 }); },
      ombre: () => { note(130, 0.55, { type: 'sawtooth', vol: 0.09, glisse: 0.55, attaque: 0.18, tremble: [7, 0.06] }); note(87, 0.6, { type: 'sine', vol: 0.38, glisse: 0.6, attaque: 0.16 }); bruit(0.55, { vol: 0.5, freq: 760, type: 'bandpass', serre: 2.2, monte: 0.28, file: 0.35 }); },
      abime: () => { note(55, 0.9, { type: 'sine', vol: 0.7, glisse: 0.5 }); note(110, 0.8, { type: 'sawtooth', vol: 0.13, glisse: 0.45, tremble: [9, 0.05] }); bruit(0.8, { vol: 0.65, freq: 340, file: 0.5 }); },
      haki: () => { note(62, 0.5, { type: 'sine', vol: 0.6, glisse: 0.75 }); bruit(0.3, { vol: 0.42, freq: 2200, type: 'bandpass', serre: 2.4, file: 1.9 }); craquer(4, 0.26, 0.3); note(1240, 0.18, { type: 'square', vol: 0.03, glisse: 0.5 }); },
      haki_royal: () => { bruit(0.09, { vol: 0.8, freq: 2200 }); note(48, 1, { type: 'sine', vol: 0.75, glisse: 0.7 }); note(96, 0.7, { type: 'sawtooth', vol: 0.15, glisse: 0.5, tremble: [31, 0.18] }); craquer(7, 0.6, 0.38, 0.05); bruit(0.9, { vol: 0.55, freq: 260 }); },
      onde: () => { note(52, 0.55, { type: 'sine', vol: 0.6, glisse: 0.5 }); bruit(0.5, { vol: 0.7, freq: 320, type: 'bandpass', serre: 0.7, file: 4 }); },
      roche: () => { fois(5, 0.055, (q, i) => bruit(entre(0.06, 0.12), { vol: 0.76 - i * 0.11, freq: entre(380, 760), quand: q + entre(0, 0.02) })); note(120, 0.14, { type: 'sine', vol: 0.45, glisse: 0.5 }); },
      metal: () => { frapperFer(620, 0.2, 0.5); bruit(0.04, { vol: 0.5, freq: 3000 }); },
      enclume: () => { frapperFer(310, 0.24, 0.8); bruit(0.07, { vol: 0.75, freq: 1900 }); note(90, 0.32, { type: 'sine', vol: 0.65, glisse: 0.5 }); },
      grande_lame: () => { bruit(0.3, { vol: 0.65, freq: 2600, type: 'bandpass', monte: 0.09, file: 2.2 }); note(1900, 0.42, { type: 'triangle', vol: 0.11, glisse: 0.92, attaque: 0.05 }); note(2850, 0.3, { type: 'sine', vol: 0.05, attaque: 0.05 }); bruit(0.16, { vol: 0.6, freq: 900, quand: dans(0.1) }); },
      magma: () => { bruit(0.8, { vol: 0.9, freq: 460, file: 0.6 }); note(58, 0.7, { type: 'sawtooth', vol: 0.2, glisse: 0.7, tremble: [13, 0.22] }); fois(3, 0.15, (q) => note(entre(100, 150), 0.12, { type: 'sine', vol: 0.32, glisse: 1.8, quand: q }), 0.12); },
      fil: () => { note(3400, 0.14, { type: 'sawtooth', vol: 0.045, glisse: 1.5 }); bruit(0.1, { vol: 0.26, freq: 6200, type: 'highpass' }); note(4700, 0.2, { type: 'sine', vol: 0.05, glisse: 0.96, quand: dans(0.02) }); },
      petales: () => { bruit(0.36, { vol: 0.42, freq: 3600, type: 'bandpass', serre: 0.8, monte: 0.12, file: 1.5 }); [1175, 1480].forEach((f, i) => note(f, 0.24, { type: 'sine', vol: 0.07, glisse: 1.06, quand: dans(0.04 + i * 0.07) })); },
      bulles: () => fois(6, 0.05, (q) => note(entre(620, 1300), 0.08, { type: 'sine', vol: 0.21, glisse: 1.5, quand: q })),
      charme: () => [1047, 1319, 1568, 2093].forEach((f, i) => note(f, 0.36, { type: 'sine', vol: 0.15, quand: dans(i * 0.045), tremble: [11, 0.012] })),
      tintement: () => [2637, 3136, 3520, 2794, 3951].forEach((f, i) => note(f * entre(0.98, 1.02), 0.18, { type: 'triangle', vol: 0.18, quand: dans(i * 0.042) })),
      bois: () => { note(190, 0.09, { type: 'triangle', vol: 0.42, glisse: 0.7 }); note(420, 0.05, { type: 'triangle', vol: 0.2 }); bruit(0.06, { vol: 0.45, freq: 1300 }); },
      rugissement: () => { note(88, 1.1, { type: 'sawtooth', vol: 0.24, glisse: 0.7, attaque: 0.12, tremble: [23, 0.14] }); note(132, 0.9, { type: 'sawtooth', vol: 0.12, glisse: 0.6, attaque: 0.15, tremble: [19, 0.18] }); bruit(1.1, { vol: 0.75, freq: 560, type: 'bandpass', serre: 1, monte: 0.14, file: 0.6 }); },

      // --- les objets et les gens ---
      coffre: () => { note(180, 0.22, { type: 'sawtooth', vol: 0.04, glisse: 1.6 }); bruit(0.1, { vol: 0.45, freq: 700, quand: dans(0.17) }); [784, 988, 1175, 1568].forEach((f, i) => note(f, 0.34, { type: 'triangle', vol: 0.2, quand: dans(0.26 + i * 0.075) })); },
      piece: () => { note(1319, 0.09, { type: 'triangle', vol: 0.16 }); note(1976, 0.3, { type: 'triangle', vol: 0.16, quand: dans(0.065) }); },
      page: () => { bruit(0.18, { vol: 0.42, freq: 3400, type: 'bandpass', serre: 0.8, monte: 0.05, file: 0.6 }); bruit(0.05, { vol: 0.25, freq: 1600, quand: dans(0.15) }); },
      verrou: () => { bruit(0.03, { vol: 0.45, freq: 3200 }); note(300, 0.06, { type: 'triangle', vol: 0.24, glisse: 0.7, quand: dans(0.05) }); bruit(0.06, { vol: 0.6, freq: 700, quand: dans(0.11) }); },
      chaine: () => fois(6, 0.06, (q) => { note(entre(1400, 2300), 0.09, { type: 'triangle', vol: 0.17, quand: q }); bruit(0.03, { vol: 0.4, freq: entre(2400, 4200), type: 'bandpass', quand: q }); }),
      escargophone: () => fois(2, 0.62, (debut) => { for (let i = 0; i < 7; i++) note(i % 2 ? 540 : 660, 0.055, { type: 'square', vol: 0.17, glisse: 1.08, quand: debut + i * 0.058 }); }),
      foule: () => { bruit(1.5, { vol: 0.62, freq: 900, type: 'bandpass', serre: 0.6, monte: 0.45, file: 1.25 }); fois(8, 0.11, (q) => note(entre(260, 560), entre(0.4, 0.7), { type: 'sawtooth', vol: 0.022, glisse: entre(1.05, 1.3), attaque: 0.18, tremble: [entre(4.5, 6.5), 0.03], quand: q })); },
    };
  }

  // Le sol sous les pieds : la lettre du plan (js/plans.js) d'abord, puis le climat de la zone.
  const DALLE = { mouillage: 'pierre', grotte: 'pierre', ruines: 'pierre', volcan: 'pierre', jungle: 'pierre', desert: 'pierre', neige: 'pierre' }, NU = { plage: 'sable', desert: 'sable', mouillage: 'sable', neige: 'neige', port: 'pierre', volcan: 'pierre', grotte: 'pierre', tempete: 'pierre' };
  const LETTRES = { '=': () => 'bois', '*': () => 'glace', '_': (climat) => DALLE[climat] || 'bois', '/': (climat) => DALLE[climat] || 'bois', '<': (climat) => DALLE[climat] || 'bois', '>': (climat) => DALLE[climat] || 'bois', '"': (climat) => (climat === 'neige' ? 'neige' : 'herbe'), ',': (climat) => (climat === 'neige' ? 'neige' : 'herbe'), ';': (climat) => (climat === 'neige' ? 'neige' : 'herbe') };
  // Les lieux dont le sol n'est pas celui de leur climat : des nuages, des couloirs de metal, la chair d'un serpent.
  const SOLS = { 'cratere/crane': 'terre', 'voliere/ventre': 'terre', 'voliere/ile': 'nuage', 'voliere/sommet': 'nuage', 'balise/labo': 'nuage', 'golfe/couloirs': 'metal', 'golfe/prod': 'metal', 'balise/ville': 'metal', 'balise/punk': 'metal', 'marche/port': 'metal', 'bastion/sousmarin': 'metal', 'gueule/niveau6': 'pierre' };
  /** Le bruit d'un pas. ou : « ile/zone » ; lettre : la case du plan ; lieu : la zone { biome, interieur }. */
  function pasSur({ ou, lettre, lieu }) { if (SOLS[ou] && lettre !== '=') return 'pas_' + SOLS[ou]; if (lieu.interieur && lieu.interieur !== 'grotte') return 'pas_bois'; const climat = lieu.interieur || lieu.biome, l = LETTRES[lettre]; return 'pas_' + (l ? l(climat) : NU[climat] || 'terre'); }

  return { creer, pasSur, SOLS, PAS: ['terre', 'herbe', 'sable', 'neige', 'bois', 'pierre', 'metal', 'nuage', 'glace'] };
})();
if (typeof module !== 'undefined') module.exports = BRUITAGES;
