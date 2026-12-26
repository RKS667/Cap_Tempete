// Les musiques du jeu, composees pour lui. Ici, seulement des notes et des accords : synthe.js les joue. Les airs des grands lieux sont dans partitions_arcs.js.
var AIRS = (function (ARCS) {
  'use strict';

  // --- partitions -----------------------------------------------------------------
  // Chant : « note:duree », en pas ; « - » pour un silence ; « | » entre deux mesures. Accords : un par mesure, ou deux separes par une virgule.
  // Accompagnements : egrene (rang de la note dans l'accord, pas a pas), plaque (x : tout l'accord), basse (R racine, q quinte, o octave, t tierce), frappe (x, X plus fort).
  // forme : les parties dans l'ordre, avec qui chante et qui accompagne. fougue : ce qui s'ajoute quand le combat s'emballe. force : une partie jouee plus ou moins fort.
  const TITRE_A = { chant: 'A4:3 D5:2 C5:1 | A4:3 F4:2 G4:1 | G4:3 C5:2 B4:1 | G4:4 D4:1 E4:1 | F4:2 E4:1 F4:2 G4:1 | A4:3 C5:3 | G4:2 F4:1 E4:3 | D4:5 -:1', accords: 'Dm | F | C | G | Dm | F | C,Am | Dm' };
  const TITRE_B = { chant: 'D5:3 F5:2 E5:1 | C5:4 A4:1 C5:1 | E5:3 D5:2 C5:1 | D5:3 A4:3 | Bb4:2 C5:1 D5:2 Bb4:1 | C5:2 A4:1 F4:3 | G4:2 A4:1 Bb4:2 G4:1 | A4:3 C#5:3', accords: 'Bb | F | C | Dm | Bb | F | Gm | A' };
  const PARTITIONS = {
    titre: {
      tempo: 62, pas: 6, temps: 3, parties: { A: TITRE_A, B: TITRE_B },
      jeux: {
        harpe: { v: 'harpe', egrene: '012321', centre: 57, f: 0.3, p: -0.35 }, basse: { v: 'basse', basse: 'R..q..', f: 0.34 }, nappe: { v: 'choeur', plaque: 'x.....', centre: 60, f: 0.1, p: 0.15 },
        souffle: { v: 'accordeon', plaque: 'x..x..', centre: 60, f: 0.07, p: 0.35 }, peau: { v: 'cadre', frappe: 'x....x', f: 0.24 }, clair: { v: 'celesta', egrene: '4..5..', centre: 60, f: 0.12, p: 0.4 },
      },
      forme: [
        { partie: 'A', chant: [['flute', 0.42]], avec: ['harpe', 'basse'] }, { partie: 'A', chant: [['accordeon', 0.36]], seconde: ['violon', 0.18], avec: ['harpe', 'basse', 'peau'] },
        { partie: 'B', chant: [['violon', 0.44]], avec: ['harpe', 'basse', 'nappe', 'peau', 'clair'] }, { partie: 'A', chant: [['flute', 0.3], ['violon', 0.3]], seconde: ['accordeon', 0.16], avec: ['harpe', 'basse', 'nappe', 'souffle', 'peau'] },
      ],
    },
    mer: {
      tempo: 92, pas: 6, temps: 3,
      parties: {
        A: { chant: 'D4:3 G4:2 F#4:1 | A4:3 F#4:2 E4:1 | G4:3 B4:2 A4:1 | G4:4 E4:1 F#4:1 | G4:2 A4:1 B4:2 G4:1 | A4:2 B4:1 D5:3 | C5:2 B4:1 A4:2 F#4:1 | G4:5 -:1', accords: 'G | D | Em | C | G | D | C,D | G' },
        B: { chant: 'E5:3 D5:2 B4:1 | D5:3 B4:2 A4:1 | C5:2 D5:1 E5:3 | D5:4 B4:1 G4:1 | C5:3 B4:2 A4:1 | B4:3 G4:3 | A4:2 G4:1 E4:2 G4:1 | F#4:2 A4:1 D5:3', accords: 'Em | Bm | C | G | Am | Em | C | D' },
        C: { chant: 'E5:3 G5:2 E5:1 | F#5:3 D5:3 | B4:2 D5:1 F#5:3 | E5:3 B4:3 | C5:2 D5:1 E5:2 C5:1 | A4:2 B4:1 D5:2 A4:1 | B4:3 G4:2 A4:1 | A4:3 -:3', accords: 'C | D | Bm | Em | C | D | G | D' },
      },
      jeux: {
        contretemps: { v: 'mandoline', plaque: '..x..x', centre: 64, f: 0.15, p: -0.4 }, perles: { v: 'mandoline', egrene: '0.12.1', centre: 62, f: 0.22, p: -0.35 }, basse: { v: 'basse', basse: 'R..q..', f: 0.4 }, souffle: { v: 'accordeon', plaque: 'x..x..', centre: 59, f: 0.07, p: 0.35 },
        peau: { v: 'cadre', frappe: 'X..x.x', f: 0.24 }, grains: { v: 'grains', frappe: 'x.xx.x', f: 0.1, p: 0.45 }, clair: { v: 'marimba', egrene: '3..4.5', centre: 60, f: 0.16, p: 0.3 },
      },
      forme: [
        { partie: 'A', chant: [['accordeon', 0.34]], avec: ['perles', 'basse', 'grains'] }, { partie: 'A', chant: [['flute', 0.38]], seconde: ['accordeon', 0.15], avec: ['contretemps', 'basse', 'peau', 'grains', 'clair'] },
        { partie: 'B', chant: [['violon', 0.38]], avec: ['perles', 'basse', 'souffle', 'peau'] }, { partie: 'C', chant: [['flute', 0.34]], seconde: ['violon', 0.17], avec: ['clair', 'basse', 'souffle', 'grains'] },
        { partie: 'A', chant: [['accordeon', 0.26], ['violon', 0.26]], seconde: ['flute', 0.16], avec: ['contretemps', 'perles', 'basse', 'peau', 'grains'] },
      ],
    },
    // Iles douces : plages, jungles et ports.
    clair: {
      tempo: 102, pas: 16, temps: 4,
      parties: {
        A: { chant: 'G4:4 E4:2 G4:2 A4:4 G4:4 | A4:6 C5:2 A4:8 | G4:4 E4:2 G4:2 C5:4 A4:4 | D5:6 B4:2 G4:8 | E5:4 D5:2 C5:2 A4:4 C5:4 | A4:6 G4:2 F4:4 A4:4 | G4:4 C5:4 B4:4 D5:4 | C5:12 -:4', accords: 'C | F | C | G | Am | F | C,G | C' },
        B: { chant: '-:4 C5:2 C5:2 F5:4 E5:4 | D5:6 B4:2 G4:8 | -:4 B4:2 B4:2 E5:4 D5:4 | C5:6 B4:2 A4:8 | A4:2 C5:2 F5:4 E5:2 C5:2 A4:4 | B4:2 D5:2 G5:4 F5:2 D5:2 B4:4 | E5:6 D5:2 C5:4 G4:4 | B4:4 D5:4 G4:8', accords: 'F | G | Em | Am | F | G | C | G' },
      },
      jeux: {
        lames: { v: 'marimba', egrene: '0..2..1.0..2.1..', centre: 60, f: 0.3, p: -0.3 }, basse: { v: 'basse', basse: 'R.....R.q.......', f: 0.38 }, pinces: { v: 'mandoline', plaque: '....x.......x...', centre: 64, f: 0.12, p: 0.35 },
        grains: { v: 'grains', frappe: 'x.xxx.xxx.xxx.xx', f: 0.08, p: 0.4 }, bois: { v: 'bois', frappe: '......x.....x...', f: 0.12, p: -0.45 }, peau: { v: 'cadre', frappe: 'X.....x...x.....', f: 0.2 },
      },
      forme: [{ partie: 'A', chant: [['flute', 0.36]], avec: ['lames', 'basse', 'grains'] }, { partie: 'B', chant: [['mandoline', 0.42]], seconde: ['flute', 0.14], avec: ['lames', 'basse', 'grains', 'bois', 'peau'] }, { partie: 'A', chant: [['accordeon', 0.26], ['flute', 0.2]], avec: ['lames', 'pinces', 'basse', 'peau', 'grains', 'bois'] }],
    },
    // Le Mouillage : un village qui attend ses bateaux.
    village: {
      tempo: 78, pas: 6, temps: 3,
      parties: {
        A: { chant: 'C5:2 A4:1 F4:3 | G4:2 A4:1 G4:3 | F4:1 G4:1 A4:1 D5:3 | D5:1 Bb4:1 C5:1 F4:3 | A4:2 C5:1 F5:3 | D5:2 Bb4:1 G4:3 | G4:1 A4:1 Bb4:1 E4:3 | F4:5 -:1', accords: 'F | C | Dm | Bb | F | Gm | C | F' },
        B: { chant: 'D5:3 F5:2 D5:1 | C5:4 A4:1 F4:1 | Bb4:2 A4:1 G4:3 | A4:3 D5:3 | Bb4:1 C5:1 D5:1 F5:3 | C5:2 Bb4:1 A4:3 | B4:2 D5:1 G5:2 F5:1 | E5:3 C5:3', accords: 'Bb | F | Gm | Dm | Bb | F | G | C' },
      },
      jeux: {
        harpe: { v: 'harpe', egrene: '0.12.1', centre: 58, f: 0.24, p: -0.35 }, basse: { v: 'basse', basse: 'R..q..', f: 0.32 }, pinces: { v: 'mandoline', plaque: '..x..x', centre: 64, f: 0.1, p: 0.35 },
        souffle: { v: 'accordeon', plaque: 'x.....', centre: 59, f: 0.06, p: 0.2 }, grains: { v: 'grains', frappe: 'x..x.x', f: 0.06, p: 0.45 }, clair: { v: 'celesta', egrene: '4..5..', centre: 60, f: 0.09, p: 0.4 },
      },
      forme: [
        { partie: 'A', chant: [['flute', 0.34]], avec: ['harpe', 'basse'] }, { partie: 'A', chant: [['accordeon', 0.3]], seconde: ['violon', 0.13], avec: ['harpe', 'basse', 'pinces', 'grains'] },
        { partie: 'B', chant: [['mandoline', 0.4]], seconde: ['flute', 0.13], avec: ['harpe', 'basse', 'souffle', 'clair'] }, { partie: 'A', chant: [['flute', 0.24], ['violon', 0.2]], avec: ['harpe', 'basse', 'pinces', 'clair', 'grains'] },
      ],
    },
    // La taverne : une danse pour ceux qui ont encore des semelles.
    taverne: {
      tempo: 116, pas: 6, temps: 3,
      parties: {
        A: { chant: 'D5:1 E5:1 F#5:1 A5:2 F#5:1 | E5:2 C5:1 E5:3 | F#5:1 E5:1 D5:1 A4:2 D5:1 | B4:2 D5:1 G5:3 | F#5:1 G5:1 F#5:1 D5:2 A4:1 | C5:1 D5:1 E5:1 G5:3 | D5:2 B4:1 C#5:2 E5:1 | D5:5 -:1', accords: 'D | C | D | G | D | C | G,A | D' },
        B: { chant: 'F#5:2 D5:1 B4:3 | D5:1 B4:1 G4:1 B4:3 | A4:2 D5:1 F#5:2 D5:1 | E5:3 C#5:3 | D5:1 C#5:1 B4:1 F#5:3 | G5:2 F#5:1 D5:3 | E5:1 D5:1 C#5:1 A4:3 | D5:3 D5:2 -:1', accords: 'Bm | G | D | A | Bm | G | A | D' },
      },
      jeux: {
        contretemps: { v: 'mandoline', plaque: '..x..x', centre: 62, f: 0.16, p: -0.4 }, basse: { v: 'basse', basse: 'R..q..', f: 0.38 }, souffle: { v: 'accordeon', plaque: 'x..x..', centre: 59, f: 0.08, p: 0.35 },
        peau: { v: 'cadre', frappe: 'X.xx.x', f: 0.26 }, bois: { v: 'bois', frappe: '..x..x', f: 0.1, p: 0.45 }, grains: { v: 'grains', frappe: 'xxxxxx', f: 0.06, p: -0.45 },
      },
      forme: [
        { partie: 'A', chant: [['violon', 0.36]], avec: ['contretemps', 'basse', 'peau'] }, { partie: 'A', chant: [['flute', 0.32]], seconde: ['violon', 0.15], avec: ['contretemps', 'basse', 'peau', 'bois', 'grains'] },
        { partie: 'B', chant: [['accordeon', 0.3]], avec: ['contretemps', 'basse', 'peau', 'bois'] }, { partie: 'B', chant: [['violon', 0.26], ['accordeon', 0.2]], seconde: ['flute', 0.14], avec: ['contretemps', 'basse', 'souffle', 'peau', 'bois', 'grains'] },
      ],
    },
    // La Gorge aux Ancres : des gouttes, de la pierre, une lueur.
    grotte: {
      tempo: 64, pas: 12, temps: 4,
      parties: {
        A: { chant: 'E4:6 B4:6 | A4:4 G4:2 F#4:6 | G4:6 E5:6 | C5:4 B4:2 A4:6 | B4:6 A4:3 G4:3 | F#4:6 A4:6 | F#4:4 A4:2 D#4:6 | E4:10 -:2', accords: 'Em | D | C | Am | Em | D | B7 | Em' },
        B: { chant: 'G5:6 E5:6 | D5:8 B4:4 | C5:6 E5:6 | B4:10 -:2 | E5:4 G5:4 E5:4 | F#5:6 D5:6 | D#5:6 B4:6 | F#4:8 -:4', accords: 'C | G | Am | Em | C | D | B7 | B7' },
      },
      jeux: { gouttes: { v: 'celesta', egrene: '4.....5.....', centre: 62, f: 0.14, p: 0.45 }, echo: { v: 'celesta', egrene: '...3.....4..', centre: 62, f: 0.05, p: -0.5 }, basse: { v: 'basse', basse: 'R...........', f: 0.24 }, nappe: { v: 'choeur', plaque: 'x...........', centre: 57, f: 0.12, p: 0.1 }, harpe: { v: 'harpe', egrene: '0..1..2..1..', centre: 53, f: 0.18, p: -0.3 }, peau: { v: 'taiko', frappe: 'x...........', f: 0.1 } },
      forme: [{ partie: 'A', chant: [['celesta', 0.26]], avec: ['nappe', 'gouttes', 'echo'] }, { partie: 'B', chant: [['flute', 0.24]], avec: ['nappe', 'basse', 'harpe', 'gouttes'] }, { partie: 'A', chant: [['violon', 0.22]], avec: ['nappe', 'basse', 'harpe', 'echo', 'peau'] }],
    },
    // Iles froides : neiges et ruines.
    froid: {
      tempo: 88, pas: 12, temps: 4,
      parties: {
        A: { chant: 'B4:4 E5:4 D5:2 B4:2 | C5:6 G4:6 | B4:4 D5:4 G5:4 | F#5:6 A4:6 | G5:4 F#5:4 E5:4 | E5:6 C5:4 D5:2 | C5:4 B4:4 A4:4 | B4:6 D#5:6', accords: 'Em | C | G | D | Em | C | Am | B7' },
        B: { chant: 'D5:6 B4:4 D5:2 | A4:6 F#4:6 | C5:4 E5:4 A5:4 | G5:6 E5:6 | E5:4 D5:4 C5:4 | B4:6 G4:4 B4:2 | A4:4 C5:4 E5:4 | D#5:6 F#5:6', accords: 'G | D | Am | Em | C | G | Am | B7' },
      },
      jeux: { harpe: { v: 'harpe', egrene: '0.1.2.3.2.1.', centre: 55, f: 0.26, p: -0.3 }, basse: { v: 'basse', basse: 'R...........', f: 0.26 }, nappe: { v: 'choeur', plaque: 'x...........', centre: 59, f: 0.11, p: 0.2 }, gouttes: { v: 'celesta', egrene: '....4...5...', centre: 62, f: 0.1, p: 0.45 }, peau: { v: 'taiko', frappe: 'x...........', f: 0.14 } },
      forme: [{ partie: 'A', chant: [['celesta', 0.42]], avec: ['harpe', 'basse'] }, { partie: 'A', chant: [['flute', 0.34]], avec: ['harpe', 'basse', 'nappe', 'gouttes'] }, { partie: 'B', chant: [['violon', 0.36]], seconde: ['celesta', 0.16], avec: ['harpe', 'basse', 'nappe', 'peau'] }],
    },
    // Iles ardentes : deserts, volcans et tempetes.
    ardent: {
      tempo: 98, pas: 16, temps: 4,
      parties: {
        A: { chant: 'E4:2 F4:2 G#4:4 A4:2 G#4:2 F4:4 | A4:6 G#4:2 F4:8 | G#4:2 A4:2 B4:4 C5:2 B4:2 G#4:4 | A4:6 F4:2 D4:8 | B4:4 G#4:2 A4:2 B4:4 D5:4 | C5:6 A4:2 F4:4 A4:4 | D5:2 C5:2 A4:4 F4:4 D4:4 | E4:12 -:4', accords: 'E | F | E | Dm | E | F | Dm | E' },
        B: { chant: 'E5:6 D5:2 C5:4 A4:4 | B4:6 C5:2 B4:4 G#4:4 | A4:4 C5:4 F5:6 E5:2 | D5:6 C5:2 A4:8 | C5:2 D5:2 E5:4 D5:2 C5:2 A4:4 | C5:4 A4:4 F4:8 | F4:2 A4:2 D5:4 C5:4 A4:4 | B4:4 G#4:4 E4:8', accords: 'Am | E | F | Dm | Am | F | Dm | E' },
      },
      jeux: {
        sable: { v: 'oud', egrene: '0..0.2..1..0.2..', centre: 50, f: 0.26, p: -0.3 }, basse: { v: 'basse', basse: 'R.....R...q.....', f: 0.27 }, peau: { v: 'cadre', frappe: 'X..x..x...x.x...', f: 0.2 }, bord: { v: 'bord', frappe: '...x..x..x....xx', f: 0.13, p: 0.35 },
        grains: { v: 'grains', frappe: 'x.x.x.x.x.x.x.x.', f: 0.08, p: -0.4 }, bourdon: { v: 'violon', plaque: 'x...............', centre: 52, f: 0.07, p: 0.3 },
      },
      forme: [{ partie: 'A', chant: [['oud', 0.5]], avec: ['basse', 'peau', 'grains'] }, { partie: 'B', chant: [['flute', 0.36]], avec: ['sable', 'basse', 'peau', 'bord', 'bourdon'] }, { partie: 'A', chant: [['violon', 0.34]], seconde: ['oud', 0.24], avec: ['sable', 'basse', 'peau', 'bord', 'grains'] }],
    },
    combat: {
      tempo: 156, pas: 16, temps: 4,
      parties: {
        A: { chant: 'A4:6 D5:2 F5:6 E5:2 | D5:8 Bb4:4 D5:4 | C5:6 E5:2 G5:6 E5:2 | F5:4 E5:2 D5:2 A4:8 | A4:3 D5:3 F5:2 A5:6 G5:2 | F5:6 D5:2 Bb4:4 D5:4 | G5:6 D5:2 E5:4 C5:4 | C#5:6 E5:2 A4:8', accords: 'Dm | Bb | C | Dm | Dm | Bb | Gm,C | A' },
        B: { chant: 'C5:6 F5:2 A5:8 | G5:6 E5:2 C5:8 | F5:6 E5:2 D5:4 A4:4 | D5:6 F5:2 Bb4:8 | A4:4 C5:4 F5:4 A5:4 | G5:6 F5:2 E5:4 G5:4 | Bb5:6 A5:2 G5:4 D5:4 | E5:4 C#5:4 A4:4 E5:4', accords: 'F | C | Dm | Bb | F | C | Gm | A' },
        C: { chant: 'D5:2 D5:2 F5:2 D5:2 A4:4 D5:4 | D5:2 D5:2 F5:2 A5:2 F5:4 D5:4 | Bb4:2 Bb4:2 D5:2 F5:2 D5:4 Bb4:4 | A4:2 A4:2 C#5:2 E5:2 C#5:8 | A5:4 F5:4 D5:4 F5:4 | C5:4 F5:4 A5:8 | G5:4 Bb5:4 G5:4 D5:4 | E5:12 -:4', accords: 'Dm | Dm | Bb | A | Dm | F | Gm | A' },
      },
      jeux: {
        galop: { v: 'archets', egrene: '0.001.002.001.00', centre: 57, f: 0.2, p: -0.4 }, pique: { v: 'archets', plaque: 'x.....x.....x...', centre: 63, f: 0.1, p: 0.4 }, basse: { v: 'basse', basse: 'R.RRR.RRR.RRR.oo', f: 0.24 }, sol: { v: 'archets', basse: 'R.RRR.RRR.RRR.oo', f: 0.17, p: 0.1 }, nappe: { v: 'cordes', plaque: 'x...............', centre: 60, f: 0.09, p: 0.25 },
        pied: { v: 'pied', frappe: 'X.....x.X.....x.', f: 0.24 }, caisse: { v: 'caisse', frappe: '....X.......X..x', f: 0.2, p: 0.1 }, grains: { v: 'grains', frappe: 'x.x.x.x.x.x.x.x.', f: 0.1, p: 0.45 }, taiko: { v: 'taiko', frappe: 'X.......x.x.....', f: 0.2 }, eclat: { v: 'fracas', frappe: 'X...............', f: 0.13, p: 0.2, mesures: 'x...x...' },
        relance: { v: 'tom', frappe: '........x.xxX.XX', f: 0.24, p: -0.3, mesures: '...x...x' }, roule: { v: 'tom', frappe: '..x...x...x.x.xx', f: 0.17, p: -0.3 }, lances: { v: 'cuivre', plaque: 'x..x..x.........', centre: 55, f: 0.09, p: -0.2 }, voix: { v: 'choeur', plaque: 'x.......x.......', centre: 62, f: 0.1, p: 0.1 },
      },
      forme: [
        { partie: 'A', chant: [['cors', 0.4]], avec: ['galop', 'basse', 'sol', 'pied', 'caisse', 'grains', 'eclat', 'relance'], fougue: ['lances', 'roule'], double: ['cordes', 0.17, 12] }, { partie: 'B', chant: [['cordes', 0.38]], seconde: ['cors', 0.22], avec: ['galop', 'basse', 'sol', 'nappe', 'pied', 'caisse', 'grains', 'eclat', 'relance'], fougue: ['voix', 'roule'], double: ['cuivre', 0.17] },
        { partie: 'C', chant: [['cuivre', 0.34]], seconde: ['archets', 0.18], avec: ['pique', 'sol', 'taiko', 'nappe', 'relance'], fougue: ['voix', 'roule', 'basse'], double: ['archets', 0.18, 12] }, { partie: 'B', chant: [['cors', 0.3], ['cordes', 0.28]], seconde: ['cuivre', 0.17], avec: ['galop', 'pique', 'basse', 'sol', 'nappe', 'pied', 'caisse', 'grains', 'taiko', 'eclat', 'relance'], fougue: ['voix', 'lances', 'roule'], double: ['cuivre', 0.16] },
      ],
    },
    // Gardiens d'ile, amiraux et grands chefs.
    gardien: {
      tempo: 138, pas: 16, temps: 4,
      parties: {
        A: { chant: 'G4:8 C5:4 Eb5:4 | Eb5:6 D5:2 C5:8 | Ab4:4 C5:4 F5:6 Eb5:2 | D5:12 B4:4 | G5:8 Eb5:4 C5:4 | Bb4:6 Eb5:2 G5:8 | Ab5:6 G5:2 F5:4 C5:4 | G5:6 F5:2 D5:4 B4:4', accords: 'Cm | Ab | Fm | G | Cm | Eb | Fm | G7' },
        B: { chant: 'C5:4 Eb5:4 Ab5:8 | Bb5:6 Ab5:2 F5:8 | G5:6 Eb5:2 C5:4 G5:4 | Bb5:12 G5:4 | Ab5:4 Eb5:4 C5:4 Eb5:4 | D5:4 F5:4 Bb5:8 | B4:4 D5:4 G5:4 D5:4 | G5:12 -:4', accords: 'Ab | Bb | Cm | Eb | Ab | Bb | G | G' },
        C: { chant: 'C5:3 C5:3 Eb5:2 C5:4 G4:4 | C5:3 C5:3 G5:2 Eb5:4 C5:4 | F5:3 F5:3 Ab5:2 F5:4 C5:4 | Eb5:3 Eb5:3 G5:2 Eb5:8 | Ab4:4 C5:4 Eb5:4 Ab5:4 | F5:4 Ab5:4 C5:8 | B4:3 D5:3 G5:2 F5:4 D5:4 | G5:8 B4:8', accords: 'Cm | Cm | Fm | Cm | Ab | Fm | G7 | G' },
      },
      jeux: {
        houle: { v: 'archets', egrene: '0.1.2.1.0.1.2.1.', centre: 55, f: 0.19, p: -0.4 }, marche: { v: 'archets', basse: 'R..R..R.R..R..o.', f: 0.2, p: 0.15 }, basse: { v: 'basse', basse: 'R..R..R.R..R..o.', f: 0.22 }, nappe: { v: 'choeur', plaque: 'x...............', centre: 60, f: 0.13, p: 0.2 }, lit: { v: 'cordes', plaque: 'x.......x.......', centre: 58, f: 0.08, p: -0.2 },
        taiko: { v: 'taiko', frappe: 'X..x..x.X...x.x.', f: 0.17 }, timbale: { v: 'timbale', frappe: 'X.......x...x...', f: 0.15, p: -0.15 }, pied: { v: 'pied', frappe: 'X..x..x.X.....x.', f: 0.22 }, caisse: { v: 'caisse', frappe: '....x.......X...', f: 0.2, p: 0.1 }, eclat: { v: 'fracas', frappe: 'X...............', f: 0.14, p: 0.2, mesures: 'x...x...' },
        relance: { v: 'tomgrave', frappe: '........X.x.X.XX', f: 0.26, p: 0.3, mesures: '...x...x' }, roule: { v: 'tom', frappe: 'x.xxx.xxx.xxx.xx', f: 0.13, p: -0.35 }, lances: { v: 'cuivre', plaque: 'x..x..x.........', centre: 54, f: 0.1, p: 0.25 }, scande: { v: 'choeur', plaque: 'x..x..x.x...x...', centre: 63, f: 0.11, p: 0 },
      },
      forme: [
        { partie: 'A', chant: [['cuivre', 0.38]], avec: ['houle', 'marche', 'taiko', 'timbale', 'nappe', 'eclat'], fougue: ['basse', 'roule', 'lances'], double: ['cordes', 0.16, 12] }, { partie: 'C', chant: [['cors', 0.36], ['choeur', 0.24]], avec: ['marche', 'basse', 'scande', 'taiko', 'timbale', 'relance'], fougue: ['roule', 'lances', 'houle'], double: ['archets', 0.17, 12] },
        { partie: 'B', force: 1.12, chant: [['cordes', 0.36]], seconde: ['cors', 0.24], avec: ['houle', 'marche', 'basse', 'lit', 'pied', 'caisse', 'eclat', 'relance'], fougue: ['scande', 'taiko', 'roule'], double: ['cuivre', 0.18] }, { partie: 'B', force: 1.1, chant: [['cuivre', 0.3], ['cors', 0.24]], seconde: ['cordes', 0.2], avec: ['houle', 'marche', 'basse', 'nappe', 'pied', 'caisse', 'taiko', 'eclat', 'relance'], fougue: ['scande', 'lances', 'roule'], double: ['cordes', 0.17, 12] },
      ],
    },
    // Quand quelqu'un se releve : d'abord seul, puis tout le monde avec lui.
    epopee: {
      tempo: 88, pas: 16, temps: 4,
      parties: {
        A: { chant: 'F#4:8 B4:6 C#5:2 | D5:12 B4:4 | A4:8 D5:6 E5:2 | C#5:12 E5:4 | F#5:8 D5:4 B4:4 | G5:6 F#5:2 D5:8 | E5:6 G5:2 B4:4 E5:4 | C#5:8 A#4:8', accords: 'Bm | G | D | A | Bm | G | Em | F#' },
        B: { chant: 'B4:4 D5:4 G5:8 | A5:6 G5:2 E5:8 | F#5:6 D5:2 B4:4 D5:4 | A5:12 F#5:4 | B5:6 A5:2 G5:4 D5:4 | E5:4 A5:4 C#5:4 E5:4 | G5:6 F#5:2 E5:4 C#5:4 | D5:12 -:4', accords: 'G | A | Bm | D | G | A | Em,A | D' },
      },
      jeux: {
        harpe: { v: 'harpe', egrene: '0.1.2.3.2.1.0.1.', centre: 57, f: 0.22, p: -0.3 }, fil: { v: 'archets', egrene: '0.0.1.1.2.2.1.1.', centre: 59, f: 0.13, p: 0.35 }, galop: { v: 'archets', egrene: '0000111122221111', centre: 59, f: 0.13, p: 0.35 }, basse: { v: 'basse', basse: 'R.....R.q.....o.', f: 0.28 }, lit: { v: 'cordes', plaque: 'x...............', centre: 58, f: 0.1, p: -0.2 }, nappe: { v: 'choeur', plaque: 'x...............', centre: 62, f: 0.12, p: 0.2 },
        coeur: { v: 'timbale', frappe: 'x..x............', f: 0.18 }, taiko: { v: 'taiko', frappe: 'X.....x.x.....x.', f: 0.22 }, caisse: { v: 'caisse', frappe: '....x.......X.xx', f: 0.15, p: 0.1 }, eclat: { v: 'fracas', frappe: 'X...............', f: 0.15, p: 0.2, mesures: 'x...x...' }, relance: { v: 'tomgrave', frappe: '........x.x.X.XX', f: 0.24, p: 0.3, mesures: '...x...x' },
      },
      forme: [
        { partie: 'A', force: 0.8, chant: [['violon', 0.4]], avec: ['harpe', 'lit', 'coeur'] }, { partie: 'B', chant: [['cors', 0.42]], seconde: ['cordes', 0.18], avec: ['harpe', 'fil', 'basse', 'lit', 'nappe', 'coeur', 'relance'] },
        { partie: 'B', force: 1.12, chant: [['cordes', 0.34], ['cors', 0.3]], seconde: ['cuivre', 0.18], avec: ['galop', 'basse', 'lit', 'nappe', 'taiko', 'caisse', 'eclat', 'relance'] },
      ],
    },
    abordage: {
      tempo: 134, pas: 6, temps: 3,
      parties: {
        A: { chant: 'A4:1 C5:1 E5:1 A5:2 E5:1 | D5:1 B4:1 G4:1 B4:2 D5:1 | C5:1 B4:1 A4:1 E5:2 C5:1 | D5:2 F#5:1 E5:1 D5:1 B4:1 | A4:1 C5:1 E5:1 A5:2 G5:1 | G5:1 F#5:1 D5:1 B4:2 G4:1 | B4:1 C5:1 D5:1 E5:1 D5:1 B4:1 | A4:3 A4:2 -:1', accords: 'Am | G | Am | D | Am | G | Em | Am' },
        B: { chant: 'E5:2 G5:1 G5:1 E5:1 C5:1 | D5:2 G5:1 G5:1 D5:1 B4:1 | C5:2 E5:1 E5:1 C5:1 A4:1 | B4:2 E5:1 G4:1 A4:1 B4:1 | A4:1 C5:1 F5:1 F5:2 C5:1 | G4:1 C5:1 E5:1 E5:2 C5:1 | B4:1 D5:1 E5:1 G5:1 F#5:1 D5:1 | E5:2 C5:1 A4:3', accords: 'C | G | Am | Em | F | C | Em | Am' },
      },
      jeux: {
        basse: { v: 'basse', basse: 'R..q..', f: 0.27 }, contretemps: { v: 'mandoline', plaque: '..x..x', centre: 62, f: 0.17, p: -0.4 }, souffle: { v: 'accordeon', plaque: 'x..x..', centre: 60, f: 0.08, p: 0.35 }, peau: { v: 'cadre', frappe: 'X.xx.x', f: 0.2 }, grains: { v: 'grains', frappe: 'xxxxxx', f: 0.08, p: 0.45 },
        taiko: { v: 'taiko', frappe: 'X..x..', f: 0.22 }, roule: { v: 'tom', frappe: 'x.xxxx', f: 0.17, p: -0.3 }, caisse: { v: 'caisse', frappe: '...X.x', f: 0.17, p: 0.15 }, archets: { v: 'archets', egrene: '012321', centre: 57, f: 0.17, p: 0.4 }, sol: { v: 'archets', basse: 'R.RqRR', f: 0.17, p: 0.1 }, pied: { v: 'pied', frappe: 'X..X.x', f: 0.22 }, eclat: { v: 'fracas', frappe: 'X.....', f: 0.13, p: 0.2, mesures: 'x...x...' }, relance: { v: 'tom', frappe: 'x.xXXX', f: 0.22, p: -0.3, mesures: '...x...x' }, lances: { v: 'cuivre', plaque: 'x.....', centre: 56, f: 0.09, p: 0.2 },
      },
      forme: [
        { partie: 'A', chant: [['cors', 0.38]], avec: ['basse', 'sol', 'contretemps', 'pied', 'peau', 'eclat', 'relance'], fougue: ['taiko', 'roule', 'lances'], double: ['flute', 0.18] }, { partie: 'A', chant: [['cordes', 0.28], ['accordeon', 0.24]], seconde: ['cors', 0.16], avec: ['basse', 'sol', 'archets', 'contretemps', 'pied', 'caisse', 'grains', 'relance'], fougue: ['taiko', 'roule', 'caisse'], double: ['flute', 0.18] },
        { partie: 'B', chant: [['accordeon', 0.32]], seconde: ['violon', 0.2], avec: ['basse', 'contretemps', 'souffle', 'peau', 'grains'], fougue: ['taiko', 'caisse', 'lances'], double: ['flute', 0.16] }, { partie: 'B', chant: [['cuivre', 0.32]], seconde: ['cors', 0.2], avec: ['basse', 'sol', 'archets', 'souffle', 'pied', 'caisse', 'grains', 'eclat', 'relance'], fougue: ['taiko', 'roule', 'caisse'], double: ['violon', 0.18] },
        { partie: 'A', chant: [['cordes', 0.3], ['cors', 0.24]], seconde: ['accordeon', 0.15], avec: ['basse', 'sol', 'archets', 'contretemps', 'souffle', 'pied', 'caisse', 'grains', 'eclat', 'relance'], fougue: ['taiko', 'roule', 'lances'], double: ['cuivre', 0.13] },
      ],
    },
    victoire: {
      tempo: 108, pas: 6, temps: 3,
      parties: {
        A: { chant: 'A4:3 D5:2 C#5:1 | E5:3 C#5:3 | D5:3 F#5:2 E5:1 | D5:3 B4:3 | A4:2 B4:1 D5:2 F#5:1 | E5:3 A4:3 | B4:2 D5:1 E5:2 C#5:1 | D5:5 -:1', accords: 'D | A | Bm | G | D | A | G,A | D' },
        B: { chant: 'B4:3 D5:3 | A4:3 F#4:3 | G4:2 A4:1 B4:3 | D5:3 B4:3 | G4:2 B4:1 D5:3 | F#5:3 D5:3 | E5:2 D5:1 B4:3 | C#5:3 E5:3', accords: 'G | D | Em | Bm | G | D | Em | A' },
      },
      jeux: { perles: { v: 'mandoline', egrene: '0.12.1', centre: 62, f: 0.22, p: -0.35 }, basse: { v: 'basse', basse: 'R..q..', f: 0.4 }, souffle: { v: 'accordeon', plaque: 'x..x..', centre: 60, f: 0.09, p: 0.35 }, peau: { v: 'cadre', frappe: 'X.xx.x', f: 0.24 }, grains: { v: 'grains', frappe: 'x.xx.x', f: 0.1, p: 0.45 } },
      forme: [{ partie: 'A', chant: [['accordeon', 0.3], ['violon', 0.2]], avec: ['perles', 'basse', 'souffle', 'peau', 'grains'] }, { partie: 'B', chant: [['flute', 0.36]], seconde: ['violon', 0.17], avec: ['perles', 'basse', 'grains'] }, { partie: 'A', chant: [['violon', 0.3], ['flute', 0.22]], seconde: ['accordeon', 0.16], avec: ['perles', 'basse', 'souffle', 'peau', 'grains'] }],
    },
    // Le theme du titre, a bout de forces.
    defaite: { tempo: 48, pas: 6, temps: 3, parties: { A: TITRE_A }, jeux: { harpe: { v: 'harpe', egrene: '0.12..', centre: 52, f: 0.28, p: -0.2 }, basse: { v: 'basse', basse: 'R.....', f: 0.26 }, nappe: { v: 'choeur', plaque: 'x.....', centre: 57, f: 0.08, p: 0.2 } }, forme: [{ partie: 'A', chant: [['violon', 0.3]], avec: ['harpe', 'basse', 'nappe'] }] },
    ...ARCS,
  };

  // --- lecture ---------------------------------------------------------------------
  const TONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, ALTERE = { '#': 1, b: -1 }, QUALITES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], s: [0, 5, 7] }; // s : ouvert, ni gai ni triste
  function midi(nom) { const m = /^([A-G])([#b]?)(\d)$/.exec(nom); if (!m) throw new Error('Note illisible : ' + nom); return 12 * (Number(m[3]) + 1) + TONS[m[1]] + (ALTERE[m[2]] || 0); }
  /** Notes d'un accord, de 0 a 11, racine en tete. */
  function accord(nom) { const m = /^([A-G])([#b]?)(.*)$/.exec(nom.trim()); if (!m || !QUALITES[m[3]]) throw new Error('Accord illisible : ' + nom); return QUALITES[m[3]].map((i) => (TONS[m[1]] + (ALTERE[m[2]] || 0) + i + 12) % 12); }
  /** Chant d'une partie : [{ debut, duree, m }], en pas depuis le debut de la partie. */
  function lireChant(texte, pas) {
    return texte.split('|').flatMap((mesure, k) => {
      let q = 0; const l = mesure.trim().split(/\s+/).map((mot) => { const [nom, long] = mot.split(':'), duree = Number(long), o = { debut: k * pas + q, duree, m: nom === '-' ? null : midi(nom) }; q += duree; return o; }); if (q !== pas) throw new Error(`Mesure ${k + 1} : ${q} pas au lieu de ${pas} (${mesure.trim()})`); return l;
    });
  }
  /** Accords d'une partie : [{ debut, duree, notes }]. */
  const lireAccords = (texte, pas) => texte.split('|').flatMap((mesure, k) => { const l = mesure.split(','); return l.map((nom, i) => ({ debut: k * pas + i * pas / l.length, duree: pas / l.length, notes: accord(nom) })); });
  /** L'accord etale autour d'une hauteur, du grave a l'aigu. */
  const etaler = (notes, centre) => notes.map((n) => { const b = centre - 6; return b + ((n - b) % 12 + 12) % 12; }).sort((a, b) => a - b);
  const MOTIFS_BASSE = { R: 0, q: 1, o: 2, t: 3 };
  function graves(notes) { const r = 33 + ((notes[0] - 33) % 12 + 12) % 12, au = (n) => r + ((n - r) % 12 + 12) % 12; return [r, au(notes[2]), r + 12, au(notes[1])]; }

  // --- mise en notes ------------------------------------------------------------------
  /** Notes d'un accompagnement sur une mesure. jeu : voir plus haut. accords : ceux de la mesure. */
  function accompagner(jeu, accords, debut, pas) {
    const motif = jeu.egrene || jeu.plaque || jeu.basse || jeu.frappe, l = []; if (motif.length !== pas) throw new Error(`Motif de ${motif.length} pas au lieu de ${pas} : ${motif}`);
    for (let i = 0; i < pas; i++) {
      const s = motif[i]; if (s === '.') continue; const a = [...accords].reverse().find((x) => x.debut <= debut + i); let long = 1; while (i + long < pas && motif[i + long] === '.') long++;
      const note = (m, f = 1) => l.push({ v: jeu.v, m, debut: debut + i, duree: long, f: jeu.f * f, p: jeu.p || 0 });
      if (jeu.frappe) note(60, s === 'X' ? 1.25 : 0.85); else if (jeu.basse) note(graves(a.notes)[MOTIFS_BASSE[s]]); else if (jeu.plaque) etaler(a.notes, jeu.centre).forEach((m) => note(m)); else { const t = etaler(a.notes, jeu.centre), k = Number(s); note(t[k % t.length] + 12 * Math.floor(k / t.length), i ? 1 : 1.12); }
    }
    return l;
  }
  /** Une seconde voix sous le chant : la plus haute note de l'accord, au moins une tierce plus bas. */
  function dessous(chant, accords) { return chant.filter((o) => o.m !== null).map((o) => { const a = [...accords].reverse().find((x) => x.debut <= o.debut); let m = o.m - 3; while (!a.notes.includes(((m % 12) + 12) % 12)) m--; return { ...o, m }; }); }

  /** mesures : 'x...' ne joue qu'une mesure sur quatre. */
  const tait = (jeu, k) => Boolean(jeu.mesures) && jeu.mesures[k % jeu.mesures.length] === '.';
  const longueurs = (p) => p.forme.map((s) => p.parties[s.partie].accords.split('|').length * p.pas);
  /** Toutes les notes d'un air. Renvoie { duree, couches: [fond, fougue] }, en secondes. La fougue est vide pour les airs calmes. */
  function lire(nom) {
    const p = PARTITIONS[nom], pasS = 60 / p.tempo / p.temps, fond = [], fougue = []; let debut = 0;
    p.forme.forEach((s, n) => {
      const { chant: texte, accords: suite } = p.parties[s.partie], chant = lireChant(texte, p.pas), accords = lireAccords(suite, p.pas), total = longueurs(p)[n], voix = (l, [v, f, saut = 0], place) => l.filter((o) => o.m !== null).map((o) => ({ v, m: o.m + saut, debut: o.debut, duree: o.duree, f, p: place }));
      const jouer = (cles) => cles.flatMap((cle) => { if (!p.jeux[cle]) throw new Error(`${nom} : accompagnement inconnu ${cle}`); return Array.from({ length: total / p.pas }, (_, k) => (tait(p.jeux[cle], k) ? [] : accompagner(p.jeux[cle], accords, k * p.pas, p.pas))).flat(); }), poser = (couche, l) => l.forEach((o) => couche.push({ ...o, f: o.f * (s.force || 1), debut: o.debut + debut }));
      s.chant.forEach((c, k) => poser(fond, voix(chant, c, k ? 0.18 : -0.06))); if (s.seconde) poser(fond, voix(dessous(chant, accords), s.seconde, 0.28)); poser(fond, jouer(s.avec)); if (s.fougue) poser(fougue, jouer(s.fougue)); if (s.double) poser(fougue, voix(chant, s.double, -0.25)); debut += total;
    });
    const enSecondes = (l) => l.map(({ debut: d, duree, ...o }, k) => ({ ...o, t: Math.max(0, d * pasS + ((k * 7919) % 13 - 6) / 1500), d: duree * pasS * 0.94 })); // un rien d'ecart, comme des musiciens
    return { duree: debut * pasS, couches: [enSecondes(fond), enSecondes(fougue)].filter((l) => l.length) };
  }

  // --- quel air, a quel moment -----------------------------------------------------------
  const CLIMATS = { plage: 'clair', jungle: 'clair', port: 'clair', neige: 'froid', ruines: 'froid', desert: 'ardent', volcan: 'ardent', tempete: 'ardent', mouillage: 'village', maison: 'village', cartes: 'village', taverne: 'taverne', grotte: 'grotte' };
  const pourIle = (biome) => CLIMATS[biome] || 'clair';
  // Les grands lieux ont leur air a eux, dehors comme dedans. « tout » : l'ile entiere ; un nom de zone : cet endroit-la seulement.
  const LIEUX = {
    cratere: { camps: 'geants', crane: 'grotte' }, sablier: { gargote: 'taverne', casino: 'taverne', tombeau: 'grotte', cage: 'grotte' }, coques: { bar: 'taverne' }, voliere: { tout: 'ciel', ventre: 'grotte' }, lanterne: { pub: 'taverne' },
    serre: { bar_blueno: 'taverne' }, citadelle: { tout: 'rangs', greve: 'clair' }, brumes: { tout: 'fantome', aube: 'froid' }, ambrelune: { bar: 'taverne', vente: 'froid' }, treille: { arene: 'ardent' },
    gueule: { tout: 'ardent', ile: 'rangs', glace: 'froid', newkama: 'fete', niveau6: 'grotte' }, bastion: { tout: 'rangs', studio: 'village', sousmarin: 'fonds' }, miroirs: { tout: 'fonds' }, golfe: { tout: 'labo', ile: 'ardent', lac: 'froid', cour: 'froid' },
    marche: { tout: 'colisee', port: 'grotte', terrier: 'village' }, plateau: { baleine: 'ciel', coeur: 'ciel', tete: 'ciel' }, fonderie: { tout: 'bonbon' }, quilles: { tout: 'wano' }, forge: { tout: 'wano', toit: 'menace' }, balise: { tout: 'labo' }, col: { tout: 'geants', racine: 'froid' },
  };
  const FESTIFS = ['confettis', 'guirlandes', 'lampions', 'feux']; // les fetes (js/ciels.js) ou l'on danse ; sous les petales ou la pluie, l'ile garde son air
  /** L'air d'un endroit. biome : le climat de la zone ; fete : ce qui remplit l'air de la zone, s'il y a de quoi. */
  function pourLieu({ ile, zone, biome, fete = null }) { const l = LIEUX[ile] || {}; return FESTIFS.includes(fete) ? 'fete' : l[zone] || l.tout || pourIle(biome); }
  // Ceux devant qui l'on baisse la voix, et les pays du sabre. Ailleurs, les duels ont deux airs, une ile sur deux le long de la route.
  const CHEFS = { voliere: 'menace', ambrelune: 'menace', gueule: 'menace', bastion: 'menace', marche: 'menace', fonderie: 'menace', quilles: 'sabres', forge: 'menace', balise: 'menace', col: 'menace' }, DUELS = { quilles: 'sabres', forge: 'sabres', ...Object.fromEntries(['tonneaux', 'baratie', 'lanterne', 'salines', 'coques', 'serre', 'brumes', 'treille', 'bastion', 'golfe', 'plateau', 'balise', 'duel', 'veilleurs', 'craie'].map((i) => [i, 'course'])) };
  /** L'air d'un combat. ile : son nom, ou rien en pleine mer ; genre : « combat », « gardien » ou « abordage ». */
  const pourCombat = (ile, genre) => (genre === 'gardien' ? CHEFS[ile] || 'gardien' : genre === 'abordage' ? 'abordage' : DUELS[ile] || 'combat');
  /** L'air de la carte. mer : 1 ou 2. */
  const pourMer = (mer) => (mer === 2 ? 'cap' : 'mer');

  const PRESSE = 0.5; // part de vie sous laquelle un camp est au bord de la rupture
  const vie = (unites) => unites.reduce((n, u) => n + Math.max(0, u.pv), 0) / Math.max(1, unites.reduce((n, u) => n + u.pvMax, 0));
  /** Vrai quand un combat s'emballe : grand chef dechaine, ton equipe a mal, ou derniers adversaires a bout. */
  function emballe({ unites, vague = 1, vaguesTotal = 1 }) {
    const camp = (c) => unites.filter((u) => u.camp === c), eux = camp('ennemi');
    return eux.some((u) => u.dechaine && u.pv > 0) || vie(camp('joueur')) < PRESSE || (vague >= vaguesTotal && vie(eux) < PRESSE);
  }

  return { NOMS: Object.keys(PARTITIONS), PARTITIONS, lire, lireChant, lireAccords, midi, accord, LIEUX, FESTIFS, pourIle, pourLieu, pourCombat, pourMer, emballe };
})(typeof PARTITIONS_ARCS !== 'undefined' ? PARTITIONS_ARCS : require('./partitions_arcs.js'));
if (typeof module !== 'undefined') module.exports = AIRS;
