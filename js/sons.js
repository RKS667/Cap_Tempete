// Bruitages et musique fabriques par le navigateur : aucun fichier audio. Les airs sont dans airs.js, joues par orchestre.js ; les autres bruitages, dans bruitages.js.
var SONS = (function (ORCHESTRE, BRUITAGES, RUMEURS) {
  'use strict';

  const NIVEAUX = { bruits: 0.5, musique: 0.5, ancienne: 0.16, rumeurs: 0.16 }; // force de chaque sortie quand son volume est au maximum
  const PLAFOND = { large: 4, net: 0.6, reste: 0.37 }; // jusqu'a 0,6 le son passe tel quel ; au-dela il s'arrondit et reste sous 1, meme avec plusieurs gros coups
  const VARIES = ['pas', 'coup', 'coupFort', 'lame', 'tir', 'elan', 'metal', 'roche', 'bois', 'fil', 'feu', 'explosion', ...BRUITAGES.PAS.map((s) => 'pas_' + s)], ECART = 0.08; // sons repetes : jamais deux fois la meme hauteur
  const PLACE = { victoire: 1.1, defaite: 1, recrue: 0.8, colere: 0.7 }; // sons qui font taire un peu la musique, en s

  let ctx = null, sortie = null, sortieMusique = null, sortieAncienne = null, sortieRumeurs = null, alentour = null, lits = [], attente = 0, minuterie = null, air = null, voulu = null, ton = 1, ardeur = 0, geste = false; // ardeur : part de la seconde couche ; geste : le joueur a clique ou tape ; lits : ce que l'on entend du lieu (rumeurs.js), alentour : de quoi le faire entendre
  let reglages = { muet: false, musique: 0.1, bruits: 0.1, ancienne: false }; // comme OPTIONS_BASE d'ecrans.js
  const orchestre = ORCHESTRE.creer(() => accorder());

  /** Arrondit les pics au lieu de les couper net. */
  function plafonner() {
    const { large, net, reste } = PLAFOND, entree = ctx.createGain(), rond = ctx.createWaveShaper(); entree.gain.value = 1 / large;
    rond.curve = Float32Array.from({ length: 4097 }, (_, i) => { const x = (i / 2048 - 1) * large, a = Math.abs(x); return a <= net ? x : Math.sign(x) * (net + reste * Math.tanh((a - net) / reste)); });
    entree.connect(rond).connect(ctx.destination); return entree;
  }

  /** Ouvre la sortie audio. Les navigateurs ne le permettent qu'apres un clic ou une touche. */
  function pret() {
    if (!ctx) {
      const Contexte = window.AudioContext || window.webkitAudioContext;
      if (!Contexte) return false;
      ctx = new Contexte(); const plafond = plafonner();
      [sortie, sortieMusique, sortieAncienne, sortieRumeurs] = [0, 0, 0, 0].map(() => { const g = ctx.createGain(); g.connect(plafond); return g; }); doser(true); orchestre.brancher(ctx, sortieMusique); alentour = RUMEURS.creer(ctx, sortieRumeurs, { note, bruit }); if (lits.length) entourer();
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch((err) => console.warn('Son bloqué', err));
    return true;
  }
  /** Regle le volume des quatre sorties, en douceur sauf a l'ouverture. */
  function doser(aussitot = false) {
    if (!ctx) return; const { muet, musique: m, bruits } = reglages, t = ctx.currentTime;
    [[sortie, NIVEAUX.bruits * bruits], [sortieMusique, NIVEAUX.musique * m], [sortieAncienne, NIVEAUX.ancienne * m], [sortieRumeurs, NIVEAUX.rumeurs * bruits]].forEach(([g, v]) => { const force = muet ? 0 : v; if (aussitot) g.gain.value = force; else g.gain.setTargetAtTime(force, t, 0.02); });
  }

  /** Une note. glisse : la hauteur a la fin, par rapport au debut ; attaque : le temps de monter ; tremble : [fois par s, part de la hauteur]. */
  function note(freq, duree, { type = 'square', vol = 0.2, glisse = 1, quand = 0, vers, attaque = 0.008, tremble = null } = {}) {
    const t = Math.max(ctx.currentTime, quand || ctx.currentTime), o = ctx.createOscillator(), g = ctx.createGain();
    const f = freq * ton; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f * glisse), t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    if (tremble) { const l = ctx.createOscillator(), p = ctx.createGain(); l.frequency.value = tremble[0]; p.gain.value = f * tremble[1]; l.connect(p).connect(o.frequency); l.start(t); l.stop(t + duree + 0.02); }
    o.connect(g).connect(vers || sortie); o.start(t); o.stop(t + duree + 0.02);
  }

  /** Un souffle filtre. monte : le temps d'arriver au plus fort, sinon il part d'un coup ; file : ou finit le filtre, par rapport au debut ; serre : filtre etroit. */
  function bruit(duree, { vol = 0.3, freq = 1200, type = 'lowpass', quand = 0, vers, monte = 0, file = 1, serre = 0 } = {}) {
    const t = Math.max(ctx.currentTime, quand || ctx.currentTime), n = Math.floor(ctx.sampleRate * duree), tampon = ctx.createBuffer(1, n, ctx.sampleRate), d = tampon.getChannelData(0);
    const m = Math.floor(ctx.sampleRate * monte); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (i < m ? i / m : (1 - (i - m) / (n - m)) ** 2);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = tampon; f.type = type; f.frequency.value = freq * ton; g.gain.value = vol; if (serre) f.Q.value = serre; if (file !== 1) { f.frequency.setValueAtTime(freq * ton, t); f.frequency.exponentialRampToValueAtTime(freq * ton * file, t + duree); }
    s.connect(f).connect(g).connect(vers || sortie); s.start(t);
  }

  const suite = (freqs, ecart, options) => freqs.forEach((f, i) => note(f, options.duree || 0.18, { ...options, quand: ctx.currentTime + i * ecart }));

  const EFFETS = {
    clic: () => note(520, 0.05, { type: 'triangle', vol: 0.15 }),
    pas: () => bruit(0.07, { vol: 0.42, freq: 620 }),
    coup: () => { bruit(0.14, { vol: 0.6, freq: 900 }); note(150, 0.14, { type: 'sine', vol: 0.5, glisse: 0.4 }); },
    coupFort: () => { bruit(0.32, { vol: 0.8, freq: 700 }); note(110, 0.34, { type: 'sine', vol: 0.7, glisse: 0.3 }); },
    lame: () => { bruit(0.16, { vol: 0.35, freq: 4200, type: 'highpass' }); note(1500, 0.12, { type: 'triangle', vol: 0.12, glisse: 0.5 }); },
    tir: () => { bruit(0.12, { vol: 0.6, freq: 2400 }); note(300, 0.08, { vol: 0.12, glisse: 0.3 }); },
    feu: () => { bruit(0.5, { vol: 0.8, freq: 1000 }); bruit(0.22, { vol: 0.12, freq: 3200, type: 'highpass' }); },
    orage: () => { bruit(0.7, { vol: 0.75, freq: 1700 }); note(70, 0.6, { type: 'sawtooth', vol: 0.3, glisse: 0.5 }); },
    vent: () => { bruit(0.42, { vol: 0.65, freq: 900, type: 'bandpass' }); note(420, 0.4, { type: 'sine', vol: 0.06, glisse: 0.45 }); },
    seisme: () => { bruit(0.8, { vol: 0.85, freq: 260 }); note(52, 0.75, { type: 'sine', vol: 0.65, glisse: 0.55 }); },
    cristal: () => suite([1568, 2093, 2637], 0.035, { type: 'triangle', vol: 0.16, duree: 0.3 }),
    parade: () => { note(900, 0.1, { type: 'triangle', vol: 0.3 }); note(1350, 0.14, { type: 'triangle', vol: 0.2 }); },
    parfait: () => suite([784, 1047, 1568], 0.045, { type: 'triangle', vol: 0.25 }),
    manque: () => { note(208, 0.13, { type: 'triangle', vol: 0.3, glisse: 0.62 }); bruit(0.05, { vol: 0.2, freq: 480 }); },
    soin: () => suite([523, 659, 784, 1047], 0.07, { type: 'sine', vol: 0.25 }),
    cri: () => suite([262, 330, 392], 0.06, { type: 'sawtooth', vol: 0.18, duree: 0.25 }),
    plouf: () => { note(420, 0.16, { type: 'sine', vol: 0.35, glisse: 0.3 }); bruit(0.55, { vol: 0.55, freq: 1300, type: 'bandpass' }); note(95, 0.3, { type: 'sine', vol: 0.35, glisse: 0.6 }); },
    canon: () => { bruit(0.5, { vol: 0.95, freq: 420 }); note(82, 0.42, { type: 'sine', vol: 0.75, glisse: 0.35 }); },
    cloche: () => { note(880, 0.7, { type: 'triangle', vol: 0.26, glisse: 0.99 }); note(1320, 0.5, { type: 'sine', vol: 0.12, glisse: 0.99 }); },
    porte: () => { bruit(0.05, { vol: 0.45, freq: 1500 }); note(210, 0.2, { type: 'sawtooth', vol: 0.035, glisse: 1.5 }); bruit(0.16, { vol: 0.6, freq: 340, quand: ctx.currentTime + 0.19 }); },
    chope: () => { bruit(0.09, { vol: 0.75, freq: 520 }); note(172, 0.11, { type: 'sine', vol: 0.5, glisse: 0.55 }); note(2350, 0.09, { type: 'triangle', vol: 0.07 }); note(3120, 0.07, { type: 'triangle', vol: 0.05 }); bruit(0.32, { vol: 0.12, freq: 5200, type: 'highpass' }); },
    affiche: () => { bruit(0.05, { vol: 0.42, freq: 2100 }); bruit(0.07, { vol: 0.34, freq: 340 }); },
    retourne: () => { bruit(0.17, { vol: 0.34, freq: 2700, type: 'bandpass' }); note(620, 0.12, { type: 'triangle', vol: 0.06, glisse: 1.7 }); },
    coeur: () => { note(58, 0.13, { type: 'sine', vol: 0.8, glisse: 0.7 }); note(52, 0.16, { type: 'sine', vol: 0.55, glisse: 0.65, quand: ctx.currentTime + 0.15 }); },
    souffle: () => bruit(0.24, { vol: 0.16, freq: 1500, type: 'bandpass', file: 0.4 }),
    cran_recrue: () => { note(262, 0.16, { type: 'triangle', vol: 0.2 }); bruit(0.05, { vol: 0.2, freq: 900 }); },
    cran_veteran: () => { suite([330, 494], 0.05, { type: 'triangle', vol: 0.22, duree: 0.24 }); bruit(0.08, { vol: 0.26, freq: 1100 }); },
    cran_elite: () => { suite([440, 659, 880, 1319], 0.045, { type: 'triangle', vol: 0.24, duree: 0.42 }); bruit(0.2, { vol: 0.36, freq: 1500 }); note(110, 0.3, { type: 'sine', vol: 0.45, glisse: 0.6 }); },
    cran_legende: () => { suite([523, 784, 1047, 1319, 1568], 0.05, { type: 'triangle', vol: 0.27, duree: 0.75 }); bruit(0.5, { vol: 0.6, freq: 700 }); note(82, 0.6, { type: 'sine', vol: 0.7, glisse: 0.5 }); },
    cran_souverain: () => { suite([392, 587, 784, 1175, 1568, 2349], 0.055, { type: 'triangle', vol: 0.28, duree: 1.2 }); note(196, 1.2, { type: 'sawtooth', vol: 0.12, attaque: 0.08 }); bruit(0.95, { vol: 0.85, freq: 420 }); note(49, 1.1, { type: 'sine', vol: 0.85, glisse: 0.5 }); },
    montee: () => { note(98, 0.85, { type: 'sawtooth', vol: 0.09, glisse: 3.2 }); note(147, 0.85, { type: 'triangle', vol: 0.16, glisse: 3.2 }); },
    envol: () => { [0, 0.09, 0.19, 0.31].forEach((d, i) => bruit(0.07, { vol: 0.17 - i * 0.03, freq: 1500 + i * 260, type: 'bandpass', quand: ctx.currentTime + d })); },
    voile: () => { bruit(0.7, { vol: 0.5, freq: 620, type: 'bandpass' }); note(196, 0.5, { type: 'triangle', vol: 0.1, glisse: 1.3 }); },
    colere: () => { bruit(1, { vol: 0.6, freq: 320 }); note(98, 0.95, { type: 'sawtooth', vol: 0.24, glisse: 0.55 }); note(147, 0.8, { type: 'sawtooth', vol: 0.12, glisse: 0.6 }); },
    ko: () => note(330, 0.5, { type: 'sawtooth', vol: 0.3, glisse: 0.25 }),
    recrue: () => suite([392, 494, 587, 784, 988], 0.09, { type: 'triangle', vol: 0.3, duree: 0.28 }),
    refus: () => note(170, 0.18, { vol: 0.17, glisse: 0.8 }),
    victoire: () => suite([440, 440, 587, 740, 880], 0.13, { type: 'triangle', vol: 0.32, duree: 0.34 }),
    defaite: () => suite([349, 330, 294, 220], 0.2, { type: 'triangle', vol: 0.28, duree: 0.4 }),
    ...BRUITAGES.creer({ note, bruit, heure: () => ctx.currentTime }),
  };

  // Gamme des cloches, cornes et bras : cinq notes qui vont toujours bien ensemble.
  const GAMME = [392, 440, 523.25, 587.33, 659.25, 783.99, 880], TIMBRES = { cloche: [['triangle', 1, 0.3, 1.1], ['sine', 2.76, 0.09, 0.6], ['sine', 0.5, 0.1, 1.3]], corne: [['sawtooth', 0.5, 0.13, 0.9], ['triangle', 0.25, 0.3, 1]], metal: [['square', 1, 0.07, 0.25], ['triangle', 1.5, 0.22, 0.4]] };
  /** Une note des epreuves. rang : dans la gamme ; force : 0 a 1 ; cote : -1 a gauche, 1 a droite. */
  function tinter(rang, timbre = 'cloche', { force = 1, cote = 0 } = {}) {
    if (reglages.muet || !reglages.bruits || !pret()) return; let vers = sortie; if (cote && ctx.createStereoPanner) { vers = ctx.createStereoPanner(); vers.pan.value = cote; vers.connect(sortie); }
    (TIMBRES[timbre] || TIMBRES.cloche).forEach(([type, k, vol, duree]) => note(GAMME[rang % GAMME.length] * k, duree, { type, vol: Math.max(0.001, vol * force), glisse: 0.995, vers }));
  }

  function jouer(nom) {
    if (reglages.muet || !reglages.bruits || !EFFETS[nom] || !pret()) return;
    ton = VARIES.includes(nom) ? 1 - ECART + Math.random() * ECART * 2 : 1; EFFETS[nom](); ton = 1; if (PLACE[nom]) orchestre.baisser(PLACE[nom]);
  }

  // --- musique d'origine : une petite phrase inventee par marche aleatoire, puis variee ---
  // Elle reste au choix dans les reglages du son, et prend le relais si les airs ne peuvent pas etre calcules.
  const GAMMES = { mer: [0, 2, 3, 5, 7, 9, 10], combat: [0, 2, 3, 5, 7, 8, 10] };
  const AIRS = { mer: { tempo: 104, base: 146.8, basse: [0, 3, 4, 2] }, combat: { tempo: 148, base: 130.8, basse: [0, 5, 3, 4] } };

  function composer(nom) {
    const phrase = () => { let d = 4; return Array.from({ length: 8 }, (_, i) => { d = Math.max(0, Math.min(11, d + Math.floor(Math.random() * 5) - 2)); return i % 2 && Math.random() < 0.35 ? null : d; }); };
    const a = phrase(), b = phrase();
    return { ...AIRS[nom], nom, gamme: GAMMES[nom], phrases: [a, a, b, a], pas: 0, prochain: ctx.currentTime + 0.1 };
  }
  const hauteur = (m, degre, octave) => m.base * 2 ** (octave + Math.floor(degre / 7) + m.gamme[degre % 7] / 12);

  function programmer() {
    if (!air || !ctx) return;
    const croche = 30 / air.tempo;
    // apres une mise en veille de l'onglet, on repart de maintenant
    if (air.prochain < ctx.currentTime - 1) air.prochain = ctx.currentTime + 0.05;
    while (air.prochain < ctx.currentTime + 0.35) {
      const mesure = Math.floor(air.pas / 8) % 4, temps = air.pas % 8, quand = air.prochain, vers = sortieAncienne;
      const degre = air.phrases[mesure][temps], racine = air.basse[mesure];
      if (degre !== null) note(hauteur(air, degre, 1), croche * 1.5, { type: 'triangle', vol: 0.3, quand, vers });
      if (temps % 2 === 0) note(hauteur(air, racine + (temps === 6 ? 4 : 0), -1), croche * 1.7, { type: 'square', vol: 0.13, quand, vers });
      if (air.nom === 'combat' ? temps % 2 === 0 : temps % 4 === 0) bruit(0.07, { vol: 0.4, freq: 260, quand, vers });
      if (temps % 4 === 2) bruit(0.05, { vol: 0.16, freq: 5000, type: 'highpass', quand, vers });
      air.prochain += croche; air.pas += 1;
      if (air.pas % 64 === 0) { const pas = air.pas, prochain = air.prochain; air = { ...composer(air.nom), pas, prochain }; }
    }
  }

  const ANCIENS = Object.fromEntries([...['mer', 'cap', 'clair', 'froid', 'ardent', 'ciel', 'rangs', 'fantome', 'fonds', 'colisee', 'bonbon', 'wano', 'labo', 'geants', 'fete', 'souvenir'].map((n) => [n, 'mer']), ...['combat', 'gardien', 'abordage', 'course', 'sabres', 'menace'].map((n) => [n, 'combat'])]);
  function jouerAncien(nom) {
    if (!nom) { air = null; clearInterval(minuterie); minuterie = null; return; }
    if (air && air.nom === nom) return;
    air = composer(nom);
    if (!minuterie) minuterie = setInterval(programmer, 120);
  }

  // --- musique ----------------------------------------------------------------
  /** Fait jouer l'air voulu par la musique choisie, si le son est permis. */
  function accorder() {
    const nom = reglages.muet || !reglages.musique ? null : voulu, ancienne = reglages.ancienne || orchestre.enPanne();
    orchestre.jouer(ancienne ? null : nom); orchestre.fougue(ardeur); jouerAncien(ancienne && ctx ? ANCIENS[nom] || null : null);
  }
  /** nom : un air de airs.js, ou null pour le silence. ensuite : l'air qui a des chances de suivre, prepare d'avance. */
  function musique(nom, ensuite = null) { voulu = nom; ardeur = 0; accorder(); orchestre.annoncer(reglages.muet || !reglages.musique || reglages.ancienne ? null : ensuite); }
  function entourer() { clearTimeout(attente); attente = setTimeout(() => { if (alentour) alentour.poser(reglages.muet || !reglages.bruits ? [] : lits); }, 60); }
  /** Ce que l'on entend du lieu, sous la musique : une liste de rumeurs.js. Sans rien, dit seulement ce que l'on entend deja. Un ecran qui en remplace un autre ne coupe pas le vent. */
  function rumeur(nouveaux) { if (nouveaux) { lits = nouveaux; entourer(); } return lits; }
  /** De 0 a 1 : part de la seconde couche de l'air en cours. */
  function fougue(valeur) { ardeur = valeur; orchestre.fougue(valeur); }
  function regler(champs) { reglages = { ...reglages, ...champs }; if (geste && !reglages.muet) pret(); doser(); accorder(); entourer(); }

  // un premier geste peut ne pas suffire (son coupe, touche ignoree par le navigateur) : on ecoute jusqu'a ce que le son soit ouvert
  const GESTES = ['pointerdown', 'keydown'];
  function reveiller() { geste = true; if (ctx && ctx.state === 'running') { GESTES.forEach((type) => window.removeEventListener(type, reveiller, true)); return; } if (!reglages.muet && pret()) accorder(); }
  GESTES.forEach((type) => window.addEventListener(type, reveiller, true));
  document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch((err) => console.warn('Son bloqué', err)); });

  /** Le volume d'un film, de 0 a 1 : le plus fort des deux reglages, ou rien si le son est coupe. */
  const volumeFilm = () => (reglages.muet ? 0 : Math.max(reglages.musique, reglages.bruits));

  return { jouer, tinter, musique, rumeur, regler, fougue, volumeFilm, etat: () => ({ ...orchestre.etat(), rumeurs: alentour ? alentour.etat() : [], ancien: air && air.nom, ouvert: Boolean(ctx) && ctx.state === 'running' }) };
})(ORCHESTRE, typeof BRUITAGES !== 'undefined' ? BRUITAGES : require('./bruitages.js'), typeof RUMEURS !== 'undefined' ? RUMEURS : require('./rumeurs.js'));
