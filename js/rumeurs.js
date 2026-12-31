// Les rumeurs : ce que l'on entend d'un lieu, tres bas, sous la musique. La mer, le vent, la foret, la pluie, les braises, une grotte, le fond de l'eau, des machines, une foule.
// Un lit = des souffles qui durent (du bruit filtre, qui enfle et retombe) et des grains poses au hasard (un oiseau, une goutte, une etincelle). Rien n'est enregistre.
var RUMEURS = (function () {
  'use strict';

  const FONDU = 1.4, NAPPE = 5, VEILLE = 500, AVANCE = 1.1; // en s, sauf VEILLE en ms : la pose des grains, toujours un peu en avance
  const entre = (a, b) => a + Math.random() * (b - a);

  // souffles : { type, freq, serre, vol, houle: [fois par s, part du volume, retard], derive: [fois par s, part de la frequence] } ; bourdons : [frequence, volume]
  // grains : { tous: [au plus tot, au plus tard], faire(outils, quand, vers) }, en s
  const LITS = {
    vagues: { souffles: [{ type: 'lowpass', freq: 620, vol: 0.5, houle: [0.105, 0.72] }, { type: 'bandpass', freq: 2300, serre: 0.5, vol: 0.14, houle: [0.105, 0.95, 1.6] }] },
    vent: { souffles: [{ type: 'bandpass', freq: 470, serre: 1.5, vol: 0.62, houle: [0.083, 0.55], derive: [0.057, 0.34] }, { type: 'bandpass', freq: 1250, serre: 5, vol: 0.2, houle: [0.061, 0.8, 3], derive: [0.093, 0.22] }] },
    foret: {
      souffles: [{ type: 'bandpass', freq: 3000, serre: 0.5, vol: 0.24, houle: [0.09, 0.6] }],
      grains: [{ tous: [2.2, 6.5], faire: ({ note }, q, vers) => { const f = entre(2100, 3700), n = 2 + Math.floor(Math.random() * 4), monte = Math.random() < 0.5 ? 1.22 : 0.82; for (let i = 0; i < n; i++) note(f * (i % 2 ? 1.12 : 1), entre(0.06, 0.12), { type: 'sine', vol: entre(0.08, 0.16), glisse: monte, quand: q + i * 0.13, vers, attaque: 0.02 }); } }],
    },
    nuit: {
      souffles: [{ type: 'bandpass', freq: 900, serre: 0.7, vol: 0.24, houle: [0.07, 0.6] }],
      grains: [{ tous: [0.8, 1.5], faire: ({ note }, q, vers) => { for (let i = 0; i < 4; i++) note(4300, 0.034, { type: 'sine', vol: 0.085, quand: q + i * 0.052, vers }); } }, { tous: [11, 26], faire: ({ note }, q, vers) => [[392, 0], [349, 0.42], [349, 0.68]].forEach(([f, d]) => note(f, 0.3, { type: 'sine', vol: 0.2, glisse: 0.94, quand: q + d, vers, attaque: 0.06 })) }],
    },
    pluie: { souffles: [{ type: 'highpass', freq: 2100, vol: 0.16, houle: [0.11, 0.22] }, { type: 'bandpass', freq: 800, serre: 0.5, vol: 0.2, houle: [0.07, 0.25] }] },
    tonnerre: { souffles: [], grains: [{ tous: [9, 22], faire: ({ bruit }, q, vers) => { bruit(2.6, { vol: 1.5, freq: 170, monte: 0.25, file: 0.5, quand: q, vers }); bruit(1.4, { vol: 0.5, freq: 420, monte: 0.1, file: 0.4, quand: q + 0.3, vers }); } }] },
    braises: { souffles: [{ type: 'lowpass', freq: 260, vol: 0.62, houle: [0.21, 0.4] }], grains: [{ tous: [0.1, 0.55], faire: ({ bruit }, q, vers) => bruit(entre(0.018, 0.05), { vol: entre(0.06, 0.2), freq: entre(1800, 4600), type: 'bandpass', serre: 1.4, quand: q, vers }) }] },
    grotte: {
      souffles: [{ type: 'lowpass', freq: 190, vol: 0.55, houle: [0.06, 0.45] }],
      grains: [{ tous: [1.6, 5], faire: ({ note }, q, vers) => { const f = entre(900, 1500); [1, 0.42, 0.18, 0.08].forEach((v, i) => note(f, 0.09, { type: 'sine', vol: 0.12 * v, glisse: 1.5, quand: q + i * 0.27, vers })); } }],
    },
    fonds: {
      souffles: [{ type: 'lowpass', freq: 240, vol: 0.62, houle: [0.075, 0.5], derive: [0.05, 0.25] }],
      grains: [{ tous: [1.6, 4.4], faire: ({ note }, q, vers) => { const n = 3 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) note(entre(380, 980), 0.09, { type: 'sine', vol: entre(0.03, 0.075), glisse: 1.6, quand: q + i * entre(0.05, 0.09), vers }); } }],
    },
    machines: { souffles: [{ type: 'lowpass', freq: 210, vol: 0.4, houle: [0.9, 0.3] }], bourdons: [[55, 0.05], [110.6, 0.025]], grains: [{ tous: [4, 10], faire: ({ bruit }, q, vers) => bruit(0.8, { vol: 0.12, freq: 3600, type: 'bandpass', serre: 0.7, monte: 0.18, file: 0.6, quand: q, vers }) }] },
    foule: {
      souffles: [{ type: 'bandpass', freq: 640, serre: 0.7, vol: 0.34, houle: [0.13, 0.4], derive: [0.17, 0.18] }],
      grains: [{ tous: [0.5, 1.6], faire: ({ note }, q, vers) => note(entre(190, 420), entre(0.18, 0.4), { type: 'sawtooth', vol: entre(0.008, 0.02), glisse: entre(0.9, 1.25), attaque: 0.06, tremble: [5.5, 0.03], quand: q, vers }) }],
    },
  };

  // --- quel lit pour quel lieu --------------------------------------------------------------
  const DEDANS = { taverne: [['foule', 0.5]], maison: [], cartes: [] }, NOCTURNE = 2.05, AU_BORD = 0.36, PLUS_LOIN = 0.1; // NOCTURNE : la force du soleil sous laquelle il fait nuit ; AU_BORD, PLUS_LOIN : la part de mer d'un lieu ou l'on entend les vagues, fort ou a peine
  const PAR_AIR = { pluie: [['pluie', 0.8]], neige: [['vent', 0.7]], braise: [['braises', 0.8]], braises: [['braises', 1]], bulles: [['fonds', 1]] };
  const PAR_CLIMAT = { desert: [['vent', 0.55]], volcan: [['braises', 0.7]], neige: [['vent', 0.6]], tempete: [['vent', 0.9], ['pluie', 0.5], ['tonnerre', 0.7]], grotte: [['grotte', 1]], ruines: [['vent', 0.4]] };
  // Les lieux dont le climat ne dit pas tout. « tout » : l'ile entiere, sauf ses zones nommees.
  const LIEUX = {
    quilles: { ville: [['foule', 0.45]] },
    miroirs: { ville: [['fonds', 0.8], ['foule', 0.35]] },
    ambrelune: { ville: [['foule', 0.55]] },
    serre: { ville: [['foule', 0.45], ['vagues', 0.45]] },
    lanterne: { ville: [['foule', 0.5], ['vagues', 0.3]], digue: [['pluie', 1], ['vagues', 0.7], ['tonnerre', 1]] }, cratere: { crane: [['grotte', 1]] }, sablier: { ville: [['foule', 0.5], ['vent', 0.3]], tombeau: [['grotte', 1]] }, voliere: { ventre: [['grotte', 1]], tout: [['vent', 0.6]], foret_ciel: [['foret', 1]], shandora: [['vent', 0.7], ['tonnerre', 0.8]], sommet: [['vent', 1], ['tonnerre', 0.8]] }, tonneaux: { toit: [['foule', 0.8]] },
    citadelle: { place: [['vent', 0.6]], toit: [['vent', 0.8]] }, golfe: { couloirs: [['machines', 1]], prod: [['machines', 1]] }, balise: { ville: [['machines', 0.5]], ferraille: [['machines', 0.7], ['vent', 0.4]] }, marche: { ville: [['foule', 0.6]], corrida: [['foule', 1]], port: [['machines', 0.9]] },
    gueule: { ile: [['vagues', 0.8]], cramoisi: [['vent', 0.6]], betes: [['grotte', 1]], brasier: [['braises', 1]] }, forge: { fete: [['foule', 0.9], ['braises', 0.4]], etage: [['braises', 0.6]], toit: [['vent', 0.9], ['braises', 0.5]] }, plateau: { tete: [['vent', 0.7]] },
    col: { ville: [['foule', 0.4], ['vent', 0.35]], racine: [['vent', 0.8]], briques: [['foret', 0.6]], aurust: [['vent', 0.6]] }, fonderie: { boulevards: [['foule', 0.45]], foret: [['nuit', 1]], miroir: [['grotte', 0.8]] }, treille: { arene: [['foret', 0.6], ['foule', 0.5]] }, bastion: { remparts: [['braises', 1]], place: [['vent', 0.6], ['braises', 0.5]] }, passe: { tout: [['nuit', 0.7], ['vagues', 0.5]] }, duel: { tout: [['vent', 0.8], ['vagues', 0.4]] },
  };
  /**
   * Ce que l'on entend d'un lieu : [[lit, force 0 a 1]...], ou rien dans une maison qui n'a pas ses bruits a elle.
   * lieu : la zone telle que js/contrees.js la donne { biome, interieur, plan, teintes }. enFete : les habitants fetent ta victoire.
   */
  function pour({ ile, zone = 'ile', lieu, enFete = false }) {
    const propre = (LIEUX[ile] || {})[zone]; if (lieu.interieur) return propre || DEDANS[lieu.interieur] || PAR_CLIMAT[lieu.interieur] || [];
    const t = lieu.teintes || {}, cases = lieu.plan.join(''), mer = cases.split('~').length / cases.length, dit = propre || (LIEUX[ile] || {}).tout, nuit = Boolean(t.soleil) && t.soleil[1] < NOCTURNE;
    const lits = dit || PAR_AIR[(t.air || [])[1]] || PAR_CLIMAT[lieu.biome] || (lieu.biome === 'jungle' ? [[nuit ? 'nuit' : 'foret', 0.9]] : []), vagues = dit || lits.some(([n]) => n === 'fonds') || mer < (lits.length ? AU_BORD : PLUS_LOIN) ? [] : [['vagues', lits.length || mer < AU_BORD ? 0.5 : 0.9]];
    return [...lits, ...vagues, ...(enFete && !lits.some(([n]) => n === 'foule') ? [['foule', 0.5]] : [])];
  }

  const ECRANS = { carte: [['vagues', 0.7]], taverne: [['foule', 0.5]], chantier: [['vagues', 0.5]], colisee: [['foule', 0.6]] };
  // Une scene : la mer peinte et le temps qu'il fait. Les autres decors se taisent, la musique suffit.
  const FONDS = { mer: [['vagues', 0.8]], aube: [['vagues', 0.8]], soir: [['vagues', 0.8]], nuit: [['vagues', 0.7]], tempete: [['vagues', 1], ['vent', 0.8], ['tonnerre', 0.9]] }, TEMPS = { pluie: [['pluie', 0.9]], neige: [['vent', 0.7]], braises: [['braises', 0.8]], bulles: [['fonds', 1]] };
  const deScene = (fond, ambiance = []) => [...(FONDS[fond] || []), ...ambiance.flatMap((n) => TEMPS[n] || [])].filter(([n], i, l) => l.findIndex(([m]) => m === n) === i);

  // --- les faire entendre -------------------------------------------------------------------
  /** ctx : la sortie audio ; vers : ou aller ; outils : { note, bruit } de sons.js. */
  function creer(ctx, vers, outils) {
    const poses = new Map(); let nappe = null, minuterie = null;
    /** Un bruit qui boucle sans couture : la fin se fond dans le debut. */
    function tisser() {
      const n = Math.floor(ctx.sampleRate * NAPPE), joint = Math.floor(n * 0.1), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let grave = 0;
      const tirer = () => { const blanc = Math.random() * 2 - 1; grave += (blanc - grave) * 0.12; return blanc * 0.35 + grave * 1.6; }, suite = Array.from({ length: joint }, () => 0);
      for (let i = 0; i < n; i++) d[i] = tirer(); for (let i = 0; i < joint; i++) suite[i] = tirer(); for (let i = 0; i < joint; i++) { const k = i / joint; d[i] = d[i] * Math.sqrt(k) + suite[i] * Math.sqrt(1 - k); } return b;
    }
    function balancer(param, base, [cadence, part, retard = 0], arrets) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = cadence; g.gain.value = base * part; o.connect(g).connect(param); o.start(ctx.currentTime + retard); arrets.push(o); }
    function etendre(nom) {
      const l = LITS[nom], entree = ctx.createGain(), arrets = []; entree.gain.value = 0; entree.connect(vers); if (!nappe) nappe = tisser();
      l.souffles.forEach((s, i) => {
        const source = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); source.buffer = nappe; source.loop = true; f.type = s.type; f.frequency.value = s.freq; if (s.serre) f.Q.value = s.serre; g.gain.value = s.vol * (s.houle ? 1 - s.houle[1] / 2 : 1);
        if (s.houle) balancer(g.gain, s.vol / 2, s.houle, arrets); if (s.derive) balancer(f.frequency, s.freq, s.derive, arrets); source.connect(f).connect(g).connect(entree); source.start(ctx.currentTime, i * 1.7 % NAPPE); arrets.push(source);
      });
      (l.bourdons || []).forEach(([freq, vol]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = freq; g.gain.value = vol; o.connect(g).connect(entree); o.start(); arrets.push(o); });
      return { entree, arrets, suivants: (l.grains || []).map((g) => ctx.currentTime + entre(...g.tous)) };
    }
    /** Pose les grains de la seconde qui vient. Apres une mise en veille, on repart de maintenant. */
    function semer() {
      const t = ctx.currentTime; if (ctx.state !== 'running') return;
      poses.forEach((p, nom) => (LITS[nom].grains || []).forEach((g, i) => { if (p.suivants[i] < t - 1) p.suivants[i] = t + entre(...g.tous); while (p.suivants[i] < t + AVANCE) { g.faire(outils, p.suivants[i], p.entree); p.suivants[i] += entre(...g.tous); } }));
    }
    function oter(nom, p) { const t = ctx.currentTime; poses.delete(nom); p.entree.gain.cancelScheduledValues(t); p.entree.gain.setTargetAtTime(0, t, FONDU / 4); p.arrets.forEach((n) => n.stop(t + FONDU * 1.5)); setTimeout(() => p.entree.disconnect(), FONDU * 1500 + 200); }
    return {
      /** Passe en fondu a ces lits-la ; ceux qui restent continuent, a leur nouvelle force. */
      poser(lits) {
        [...poses].filter(([nom]) => !lits.some(([n]) => n === nom)).forEach(([nom, p]) => oter(nom, p));
        lits.forEach(([nom, force]) => { if (!poses.has(nom)) poses.set(nom, etendre(nom)); poses.get(nom).entree.gain.setTargetAtTime(force, ctx.currentTime, FONDU / 3); });
        const graines = lits.some(([nom]) => LITS[nom].grains); if (graines && !minuterie) { minuterie = setInterval(semer, VEILLE); semer(); } if (!graines && minuterie) { clearInterval(minuterie); minuterie = null; }
      },
      etat: () => [...poses.keys()],
    };
  }

  return { creer, pour, deScene, LITS: Object.keys(LITS), LIEUX, ECRANS, FONDS, TEMPS };
})();
if (typeof module !== 'undefined') module.exports = RUMEURS;
