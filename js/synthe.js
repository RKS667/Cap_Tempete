// Synthetiseur : calcule la musique note par note, sans aucun fichier audio. Dans le jeu il tourne a part, dans un Worker, pour ne jamais ralentir l'image.
/** Fonction autonome : son texte part tel quel dans le Worker, elle ne doit donc rien lire au dehors. */
function fabriquerSynthe() {
  'use strict';

  const TOUR = Math.PI * 2, TABLE = 1024, RESTE = 2.6; // RESTE : duree des resonances, repliees au debut de la boucle
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12), cents = (c) => 2 ** (c / 1200);
  /** Hasard reproductible, de -1 a 1. */
  function souffle(graine) { let s = graine | 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return s / 2147483648; }; }
  const cloche = (x, centre, largeur) => Math.exp(-(((x - centre) / largeur) ** 2));

  // --- instruments tenus : une table d'onde par hauteur ---------------------------------
  // spectre(n, f) : force de l'harmonique n. choeur : ecarts en centiemes de demi-ton entre les voix melangees. sec : le coup d'archet s'eteint tout seul, en s.
  const TENUS = {
    accordeon: { spectre: (n) => 1 / n ** 1.05 * (n % 2 ? 1 : 0.8), choeur: [-8, 0, 7], attaque: 0.05, chute: 0.1, vibrato: 0, gonfle: 0.18 },
    violon: { spectre: (n, f) => 1 / n * (0.35 + cloche(n * f, 480, 200) + 0.9 * cloche(n * f, 1150, 380) + 0.8 * cloche(n * f, 2800, 900)), choeur: [-3, 3], attaque: 0.05, chute: 0.1, vibrato: 13, gonfle: 0.12, archet: 0.025 },
    flute: { spectre: (n) => [1, 0.26, 0.13, 0.05, 0.02][n - 1] || 0, choeur: [0], attaque: 0.055, chute: 0.09, vibrato: 8, gonfle: 0.14, archet: 0.05 },
    cuivre: { spectre: (n) => 1 / n ** 0.95, sombre: (n) => 1 / n ** 2.3, choeur: [-5, 5], attaque: 0.06, chute: 0.12, vibrato: 4, gonfle: 0.1 },
    cors: { spectre: (n) => 1 / n ** 1.35, sombre: (n) => 1 / n ** 2.8, choeur: [-6, 0, 6], attaque: 0.07, chute: 0.16, vibrato: 5, gonfle: 0.16 },
    cordes: { spectre: (n, f) => 1 / n * (0.4 + cloche(n * f, 520, 260) + 0.7 * cloche(n * f, 1300, 480) + 0.5 * cloche(n * f, 2900, 1000)), choeur: [-10, -4, 3, 9], attaque: 0.075, chute: 0.2, vibrato: 9, gonfle: 0.14, archet: 0.02 },
    archets: { spectre: (n, f) => 1 / n * (0.45 + cloche(n * f, 420, 220) + 0.8 * cloche(n * f, 1500, 600)), choeur: [-8, 0, 8], attaque: 0.012, chute: 0.07, vibrato: 0, gonfle: 0, archet: 0.06, sec: 0.11 },
    choeur: { spectre: (n, f) => 1 / n ** 0.7 * (0.12 + cloche(n * f, 680, 170) + 0.6 * cloche(n * f, 1150, 220) + 0.25 * cloche(n * f, 2600, 500)), choeur: [-12, -4, 5, 13], attaque: 0.32, chute: 0.5, vibrato: 6, gonfle: 0.1 },
    // les instruments des grands lieux : la flute de bambou, l'orgue, la scie, et deux machines
    shakuhachi: { spectre: (n) => [1, 0.34, 0.26, 0.09, 0.05][n - 1] || 0, choeur: [0], attaque: 0.075, chute: 0.16, vibrato: 15, gonfle: 0.22, archet: 0.13 },
    orgue: { spectre: (n) => [1, 0.7, 0.36, 0.5, 0, 0.2, 0, 0.3][n - 1] || 0, choeur: [-4, 4], attaque: 0.03, chute: 0.09, vibrato: 0, gonfle: 0 },
    scie: { spectre: (n) => [1, 0.05, 0.11, 0.02][n - 1] || 0, choeur: [0], attaque: 0.13, chute: 0.26, vibrato: 26, gonfle: 0.24, archet: 0.012 },
    onde: { spectre: (n) => (n % 2 ? 1 / n ** 1.2 : 0), choeur: [-6, 6], attaque: 0.012, chute: 0.09, vibrato: 5, gonfle: 0 },
    puce: { spectre: (n) => (n % 4 ? 1 / n ** 1.1 : 0), choeur: [0], attaque: 0.004, chute: 0.045, vibrato: 0, gonfle: 0, sec: 0.13 },
  };
  const tables = new Map();
  function table(cle, force, f, sr) {
    if (tables.has(cle)) return tables.get(cle);
    const t = new Float32Array(TABLE + 1), max = Math.min(22, Math.floor(sr * 0.45 / f)); let pic = 1e-6;
    for (let n = 1; n <= max; n++) { const a = force(n, f); if (a < 0.002) continue; for (let i = 0; i < TABLE; i++) t[i] += a * Math.sin(TOUR * n * i / TABLE + n * 0.7); }
    for (let i = 0; i < TABLE; i++) pic = Math.max(pic, Math.abs(t[i])); for (let i = 0; i < TABLE; i++) t[i] /= pic; t[TABLE] = t[0]; tables.set(cle, t); return t;
  }
  function tenu(nom, midi, duree, sr, alea) {
    const v = TENUS[nom], f = hz(midi), n = Math.ceil(sr * (duree + v.chute)), s = new Float32Array(n), claire = table(nom + midi, v.spectre, f, sr), sombre = v.sombre && table(nom + midi + 's', v.sombre, f, sr), k = 0.8 / v.choeur.length; let bruit = 0;
    v.choeur.forEach((ecart, voix) => {
      let phase = voix * 0.37; const base = f * cents(ecart) / sr;
      for (let i = 0; i < n; i++) {
        const t = i / sr, vib = v.vibrato ? v.vibrato * Math.min(1, Math.max(0, (t - 0.16) / 0.25)) * Math.sin(TOUR * 5.4 * t + voix) : 0; phase += base * (vib ? 1 + vib * 0.000578 : 1); phase -= Math.floor(phase);
        const x = phase * TABLE, j = x | 0, r = x - j, montee = Math.min(1, t / v.attaque), fin = t > duree ? Math.max(0, 1 - (t - duree) / v.chute) : 1, env = montee * montee * (3 - 2 * montee) * fin * fin * (1 - v.gonfle + v.gonfle * Math.sin(Math.PI * Math.min(1, t / duree))) * (v.sec ? 0.2 + 0.8 * Math.exp(-t / v.sec) : 1);
        const c = claire[j] + (claire[j + 1] - claire[j]) * r; s[i] += k * env * (sombre ? c * env * env + (sombre[j] + (sombre[j + 1] - sombre[j]) * r) * (1 - env * env) : c);
        if (v.archet && !voix) { bruit += (alea() - bruit) * 0.35; s[i] += bruit * v.archet * env; }
      }
    });
    return s;
  }

  // --- cordes pincees : Karplus-Strong, accorde a la fraction d'echantillon pres -----------
  const CORDES = {
    mandoline: { tenue: 1.2, douceur: 0.22, plume: 0.75, etouffe: 0.12 }, harpe: { tenue: 2.6, douceur: 0.42, plume: 0.42, etouffe: 0.9 },
    oud: { tenue: 1.5, douceur: 0.4, plume: 0.6, etouffe: 0.16 }, basse: { tenue: 1.7, douceur: 0.5, plume: 0.2, etouffe: 0.09, ronde: 0.6 },
    guitare: { tenue: 1.6, douceur: 0.34, plume: 0.6, etouffe: 0.2 }, koto: { tenue: 1.9, douceur: 0.28, plume: 0.7, etouffe: 0.5 }, shamisen: { tenue: 0.6, douceur: 0.2, plume: 0.88, etouffe: 0.09, claque: 0.3 }, // claque : le coup du plectre sur la peau
  };
  function pincee(nom, midi, duree, sr, alea) {
    const v = CORDES[nom], f = hz(midi), n = Math.ceil(sr * (duree + v.etouffe * 2.5)), s = new Float32Array(n), total = sr / f - v.douceur, N = Math.max(2, Math.floor(total - 0.1)), d = total - N, c = (1 - d) / (1 + d), g = 10 ** (-3 / (v.tenue * f));
    const ligne = new Float32Array(N), creux = Math.max(1, Math.round(N * 0.18)); let doux = 0, moyenne = 0; for (let i = 0; i < N; i++) { doux += (alea() - doux) * v.plume; ligne[i] = doux; }
    const attaque = Float32Array.from(ligne, (x, i) => x - ligne[(i + N - creux) % N]); let pic = 1e-6; attaque.forEach((x) => { moyenne += x / N; }); attaque.forEach((x) => { pic = Math.max(pic, Math.abs(x - moyenne)); }); for (let i = 0; i < N; i++) ligne[i] = (attaque[i] - moyenne) / pic;
    let k = 0, avant = 0, xp = 0, yp = 0;
    for (let i = 0; i < n; i++) {
      const y = ligne[k], x = g * ((1 - v.douceur) * y + v.douceur * avant), a = c * (x - yp) + xp; avant = y; xp = x; yp = a; ligne[k] = a; k = k + 1 === N ? 0 : k + 1;
      const t = i / sr, env = t > duree ? Math.exp(-(t - duree) / v.etouffe * 3) : 1, bout = Math.min(1, (i + 1) / 20, (n - i) / 200); s[i] = (y * 0.8 + (v.ronde ? v.ronde * Math.sin(TOUR * f * t) * Math.exp(-t / 0.5) : 0)) * env * bout; if (v.claque && t < 0.06) s[i] += alea() * v.claque * Math.exp(-t / 0.007) * bout;
    }
    return s;
  }

  // --- lames et cloches : quelques partiels qui s'eteignent ----------------------------------
  const LAMES = { marimba: [[1, 1, 0.42], [3.93, 0.3, 0.09], [9.2, 0.1, 0.03]], celesta: [[1, 0.9, 1.1], [2.01, 0.28, 0.7], [3.02, 0.14, 0.35], [5.4, 0.1, 0.16]], boite: [[1, 0.95, 0.75], [2, 0.1, 0.3], [6.27, 0.16, 0.12], [10.6, 0.05, 0.05]] }; // boite : le peigne d'une boite a musique
  function lame(nom, midi, duree, sr) {
    const f = hz(midi), p = LAMES[nom].filter(([r]) => r * f < sr * 0.45), etire = (262 / f) ** 0.45, long = Math.max(...p.map((x) => x[2])) * etire * 4, n = Math.ceil(sr * Math.min(long, 3)), s = new Float32Array(n);
    p.forEach(([r, a, tau]) => { const w = TOUR * r * f / sr, q = Math.exp(-1 / (sr * tau * etire)); let e = a * 0.8; for (let i = 0; i < n; i++) { s[i] += e * Math.sin(w * i); e *= q; } });
    const montee = Math.ceil(sr * 0.002); for (let i = 0; i < montee; i++) s[i] *= i / montee; for (let i = 0; i < 200 && i < n; i++) s[n - 1 - i] *= i / 200; return s;
  }

  // --- percussions -----------------------------------------------------------------------------
  /** Peau : un son grave qui descend, avec le claquement de la main. */
  function peau(f, saut, tau, claque, sr, alea) { const n = Math.ceil(sr * tau * 6), s = new Float32Array(n); let ph = 0, b = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += TOUR * f * (1 + saut * Math.exp(-t / 0.035)) / sr; b += (alea() - b) * 0.3; s[i] = Math.sin(ph) * Math.exp(-t / tau) * Math.min(1, t / 0.0015) + b * claque * Math.exp(-t / 0.014); } return fermer(s); }
  /** Souffle filtre : grave < 0 garde l'aigu seul. */
  function gratte(tau, monte, sr, alea, doux) { const n = Math.ceil(sr * (monte + tau * 6)), s = new Float32Array(n); let b = 0; for (let i = 0; i < n; i++) { const t = i / sr, x = alea(); b += (x - b) * doux; s[i] = (x - b) * Math.min(1, t / monte) * Math.exp(-Math.max(0, t - monte) / tau); } return fermer(s); }
  function fermer(s) { const l = Math.min(160, s.length); for (let i = 0; i < l; i++) s[s.length - 1 - i] *= i / l; return s; }
  const PEAUX = {
    taiko: (sr, a) => peau(58, 1.3, 0.3, 0.5, sr, a), cadre: (sr, a) => peau(92, 0.7, 0.17, 0.35, sr, a), bord: (sr, a) => peau(210, 0.25, 0.05, 0.6, sr, a), tom: (sr, a) => peau(120, 0.6, 0.2, 0.35, sr, a), tomgrave: (sr, a) => peau(84, 0.6, 0.24, 0.35, sr, a),
    pied: (sr, a) => peau(52, 2.4, 0.13, 0.7, sr, a), timbale: (sr, a) => peau(73, 0.12, 0.5, 0.3, sr, a), fracas: (sr, a) => gratte(0.95, 0.003, sr, a, 0.45),
    caisse: (sr, a) => { const p = peau(186, 0.4, 0.06, 0.2, sr, a), g = gratte(0.07, 0.001, sr, a, 0.35), s = new Float32Array(Math.max(p.length, g.length)); s.forEach((_, i) => { s[i] = (p[i] || 0) * 0.55 + (g[i] || 0) * 0.6; }); return s; },
    grains: (sr, a) => gratte(0.022, 0.012, sr, a, 0.55), cymbale: (sr, a) => gratte(0.55, 0.004, sr, a, 0.6), bois: (sr) => { const n = Math.ceil(sr * 0.12), s = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; s[i] = (Math.sin(TOUR * 830 * t) + 0.5 * Math.sin(TOUR * 1270 * t)) * Math.exp(-t / 0.018) * 0.7; } return fermer(s); },
    castagne: (sr) => { const n = Math.ceil(sr * 0.09), s = new Float32Array(n); [[0, 1], [0.017, 0.6]].forEach(([d, k]) => { for (let i = Math.round(d * sr); i < n; i++) { const t = i / sr - d; s[i] += k * (Math.sin(TOUR * 1480 * t) + 0.7 * Math.sin(TOUR * 2310 * t)) * Math.exp(-t / 0.007) * 0.6; } }); return fermer(s); },
    mains: (sr, a) => { const g = gratte(0.028, 0.001, sr, a, 0.3), n = g.length + Math.ceil(sr * 0.03), s = new Float32Array(n); [[0, 0.55], [0.011, 0.7], [0.024, 1]].forEach(([d, k]) => { const i0 = Math.round(d * sr); for (let i = 0; i < g.length && i0 + i < n; i++) s[i0 + i] += g[i] * k * 0.8; }); return fermer(s); },
  };

  const VOIX = [...Object.keys(TENUS), ...Object.keys(CORDES), ...Object.keys(LAMES), ...Object.keys(PEAUX)];
  // part envoyee dans la salle, pour chaque instrument
  const SALLE = { accordeon: 0.22, violon: 0.34, flute: 0.4, cuivre: 0.34, cors: 0.42, cordes: 0.42, archets: 0.26, pied: 0.08, timbale: 0.34, fracas: 0.3, choeur: 0.5, mandoline: 0.22, harpe: 0.42, oud: 0.26, basse: 0.06, marimba: 0.28, celesta: 0.5, taiko: 0.24, cadre: 0.16, bord: 0.16, tom: 0.22, tomgrave: 0.22, caisse: 0.2, grains: 0.1, cymbale: 0.26, bois: 0.28, shakuhachi: 0.46, orgue: 0.4, scie: 0.5, onde: 0.2, puce: 0.24, guitare: 0.24, koto: 0.36, shamisen: 0.2, boite: 0.48, castagne: 0.22, mains: 0.24 };

  function son(o, sr, alea) {
    if (TENUS[o.v]) return tenu(o.v, o.m, o.d, sr, alea); if (CORDES[o.v]) return pincee(o.v, o.m, o.d, sr, alea); if (LAMES[o.v]) return lame(o.v, o.m, o.d, sr); if (PEAUX[o.v]) return PEAUX[o.v](sr, alea); throw new Error('Instrument inconnu : ' + o.v);
  }

  /** Petite salle : quatre echos en parallele, puis deux filtres qui les brouillent. */
  function salle(entree, sr, decalage) {
    const n = entree.length, out = new Float32Array(n);
    [29.7, 37.1, 41.1, 43.7].forEach((ms) => { const L = Math.round((ms + decalage) * sr / 1000), l = new Float32Array(L); let k = 0, amorti = 0; for (let i = 0; i < n; i++) { const y = l[k]; amorti = y * 0.72 + amorti * 0.28; l[k] = entree[i] + amorti * 0.8; k = k + 1 === L ? 0 : k + 1; out[i] += y * 0.25; } });
    [5, 1.7].forEach((ms) => { const L = Math.round((ms + decalage * 0.3) * sr / 1000), l = new Float32Array(L); let k = 0; for (let i = 0; i < n; i++) { const y = l[k], x = out[i] + y * 0.6; l[k] = x; out[i] = y - x * 0.6; k = k + 1 === L ? 0 : k + 1; } });
    return out;
  }

  /** Melange une couche de notes. Renvoie deux pistes de la longueur exacte de la boucle : les resonances de la fin reviennent au debut. */
  function melanger(notes, duree, sr, sons, alea) {
    const n = Math.round(duree * sr), total = n + Math.ceil(RESTE * sr), g = new Float32Array(total), d = new Float32Array(total), envoi = new Float32Array(total);
    for (const o of notes) {
      const cle = `${o.v}|${o.m}|${Math.round(o.d * 200)}`; if (!sons.has(cle)) sons.set(cle, son(o, sr, alea));
      const s = sons.get(cle), i0 = Math.max(0, Math.round(o.t * sr)), a = (o.p + 1) * Math.PI / 4, kg = Math.cos(a) * o.f, kd = Math.sin(a) * o.f, ke = o.f * SALLE[o.v], fin = Math.min(s.length, total - i0); for (let i = 0; i < fin; i++) { const x = s[i], j = i0 + i; g[j] += x * kg; d[j] += x * kd; envoi[j] += x * ke; }
    }
    return [[g, 0], [d, 0.7]].map(([piste, ecart]) => { const eau = salle(envoi, sr, ecart), r = new Float32Array(n); for (let i = 0; i < total; i++) r[i % n] += piste[i] + eau[i]; return r; });
  }

  const GRAVE = 180; // Hz : en dessous, l'oreille et les petites enceintes entendent peu
  /** Force ressentie d'un son : on retire les graves avant de mesurer. */
  function puissance(pistes, sr = 32000) {
    const k = 1 - Math.exp(-TOUR * GRAVE / sr); let s = 0, n = 0;
    pistes.forEach((p) => { let grave = 0; for (let i = 0; i < p.length; i++) { grave += (p[i] - grave) * k; s += (p[i] - grave) ** 2; } n += p.length; }); return Math.sqrt(s / Math.max(1, n));
  }
  /**
   * Joue un air. morceau : { duree, couches: [[{ v, m, t, d, f, p }]] } : instrument, hauteur midi, debut, duree, force, place de -1 a 1.
   * Toutes les couches gardent le meme reglage de volume, donne par la premiere. Renvoie une paire de pistes par couche.
   */
  function rendre(morceau, sr = 32000, niveau = 0.1) {
    const sons = new Map(), alea = souffle(20261222), couches = morceau.couches.map((notes) => melanger(notes, morceau.duree, sr, sons, alea)), k = niveau / Math.max(1e-6, puissance(couches[0], sr));
    couches.forEach((pistes) => pistes.forEach((p) => { for (let i = 0; i < p.length; i++) p[i] = Math.tanh(p[i] * k); })); return couches;
  }

  return { rendre, VOIX, hz, puissance, son: (o, sr) => son(o, sr, souffle(7)) };
}
var SYNTHE = fabriquerSynthe();
if (typeof module !== 'undefined') module.exports = { ...SYNTHE, fabriquerSynthe };
