// Joue les airs : les fait calculer a part (Worker), les enchaine en fondu, et ajoute une seconde couche quand le combat s'emballe.
var ORCHESTRE = (function (AIRS, fabriquer) {
  'use strict';

  const CADENCE = 32000; // echantillons par seconde des airs calcules
  const EN_MEMOIRE = 3; // airs gardes prets, une vingtaine de Mo chacun
  const TRANCHE = 1 << 18; // echantillons copies d'un coup : une copie d'un bloc figerait l'image
  const FONDU = { vif: 0.15, doux: 1.1, sortie: 0.8 }, VIFS = ['combat', 'gardien', 'abordage', 'course', 'sabres', 'menace']; // en s
  const REPRIS = ['mer', 'cap', 'clair', 'froid', 'ardent', 'village', 'ciel', 'rangs', 'fantome', 'fonds', 'colisee', 'bonbon', 'wano', 'labo', 'geants', 'fete']; // airs de voyage : ils reprennent ou on les a laisses
  const PATIENCE = 700; // en ms : un air annonce puis remplace aussitot, en passant d'une ile a l'autre sur la carte, n'est pas calcule
  const ENSUITE = { titre: 'mer' }; // l'air a preparer d'avance, quand personne n'en annonce un autre
  const FORCES = { combat: 1.15, gardien: 1.2, abordage: 1.15, course: 1.15, sabres: 1.15, menace: 1.2 }; // les combats jouent un peu plus fort

  /** Atelier a part. Renvoie nom -> promesse des pistes de chaque couche. */
  function ouvrirAtelier() {
    const source = `const S = (${fabriquer})(); onmessage = ({ data }) => { const couches = S.rendre(data.morceau, data.cadence); postMessage({ nom: data.nom, couches }, couches.flat().map((p) => p.buffer)); };`;
    const ouvrier = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))), attentes = new Map();
    ouvrier.onmessage = ({ data }) => { const a = attentes.get(data.nom); attentes.delete(data.nom); if (a) a.ok(data.couches); };
    ouvrier.onerror = (e) => { e.preventDefault(); attentes.forEach((a) => a.non(new Error(e.message || 'atelier de musique indisponible'))); attentes.clear(); };
    return (nom) => new Promise((ok, non) => { attentes.set(nom, { ok, non }); ouvrier.postMessage({ nom, morceau: AIRS.lire(nom), cadence: CADENCE }); });
  }

  const souffler = () => new Promise((ok) => { setTimeout(ok, 0); });
  /** Verse les pistes d'une couche dans un tampon audio, par tranches. */
  async function verser(pistes) {
    const n = pistes[0].length, b = new AudioBuffer({ length: n, numberOfChannels: pistes.length, sampleRate: CADENCE });
    for (let c = 0; c < pistes.length; c++) for (let i = 0; i < n; i += TRANCHE) { b.copyToChannel(pistes[c].subarray(i, i + TRANCHE), c, i); await souffler(); }
    return b;
  }

  /** secourir() : appele une fois si ce navigateur ne sait pas calculer les airs. */
  function creer(secourir) {
    const airs = new Map(), reprises = {}; // airs : nom -> promesse des tampons, le dernier servi a la fin
    let atelier = null, ctx = null, sourdine = null, voulu = null, prevu = null, attente = 0, courant = null, feu = 0, panne = false; // prevu : l'air annonce

    function preparer(nom) {
      if (!airs.has(nom)) { if (!atelier) atelier = ouvrirAtelier(); airs.set(nom, atelier(nom).then(async (couches) => { const l = []; for (const c of couches) l.push(await verser(c)); return l; })); }
      const a = airs.get(nom); airs.delete(nom); airs.set(nom, a); return a;
    }
    const ranger = () => [...airs.keys()].filter((n) => n !== voulu).slice(0, Math.max(0, airs.size - EN_MEMOIRE)).forEach((n) => airs.delete(n));

    function taire(t) {
      if (!courant) return; const c = courant; courant = null; if (REPRIS.includes(c.nom)) reprises[c.nom] = Math.max(0, t - c.debut) % c.duree;
      c.fin.gain.setValueAtTime(1, t); c.fin.gain.linearRampToValueAtTime(0, t + FONDU.sortie); c.sources.forEach((s) => s.stop(t + FONDU.sortie + 0.05));
    }
    function lancer(nom, sons) {
      const t = ctx.currentTime + 0.04, duree = sons[0].duration, depart = (reprises[nom] || 0) % duree, gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
      const entree = gain(0), fin = gain(1), vives = sons.slice(1).map(() => gain(feu)); entree.gain.setValueAtTime(0, t); entree.gain.linearRampToValueAtTime(FORCES[nom] || 1, t + (VIFS.includes(nom) ? FONDU.vif : FONDU.doux)); entree.connect(fin).connect(sourdine);
      const sources = sons.map((b, i) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; (i ? s.connect(vives[i - 1]) : s).connect(entree); s.start(t, depart); return s; });
      taire(t); courant = { nom, fin, sources, vives, debut: t - depart, duree };
    }

    /** Prepare l'air voulu, le lance s'il l'est toujours, puis prepare le suivant. */
    async function servir(nom) {
      try {
        const sons = await preparer(nom); if (voulu !== nom) return;
        if (ctx && !(courant && courant.nom === nom)) lancer(nom, sons);
        const suivant = prevu || ENSUITE[nom]; if (suivant && suivant !== nom) await preparer(suivant); ranger();
      } catch (err) { console.warn('Musique non calculée', err); airs.clear(); if (panne) return; panne = true; voulu = null; if (ctx) taire(ctx.currentTime); secourir(); }
    }

    return {
      brancher(contexte, sortie) { ctx = contexte; sourdine = ctx.createGain(); sourdine.connect(sortie); if (voulu) servir(voulu); },
      /** nom : un air de AIRS, ou null pour le silence. Rejouer l'air en cours ne le relance pas. */
      jouer(nom) { if (nom === voulu || panne) return; voulu = nom; if (prevu === nom) prevu = null; feu = 0; if (nom) servir(nom); else if (ctx) taire(ctx.currentTime); },
      /** Previent de l'air d'apres : il sera calcule des que celui d'avant joue, et partira sans attendre. */
      annoncer(nom) { if (nom === prevu || panne) return; prevu = nom; clearTimeout(attente); if (nom) attente = setTimeout(() => { if (prevu === nom && voulu) servir(voulu); }, PATIENCE); },
      /** De 0 a 1 : part de la seconde couche. */
      fougue(valeur) { if (valeur === feu) return; feu = valeur; if (courant) courant.vives.forEach((g) => g.gain.setTargetAtTime(valeur, ctx.currentTime, 0.5)); },
      /** Laisse la place a un son important, pendant quelques secondes. */
      baisser(secondes) { if (!ctx) return; const t = ctx.currentTime; sourdine.gain.cancelScheduledValues(t); sourdine.gain.setTargetAtTime(0.25, t, 0.04); sourdine.gain.setTargetAtTime(1, t + secondes, 0.35); },
      enPanne: () => panne,
      etat: () => ({ voulu, joue: courant && courant.nom, feu, prets: [...airs.keys()] }),
    };
  }

  return { creer };
})(AIRS, fabriquerSynthe);
