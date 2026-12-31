// Les airs des grands lieux de la route : meme ecriture que js/airs.js, qui explique la notation. Toutes ces melodies sont composees pour le jeu.
// Ils ont pris leur allure, leur ton et leur elan dans des mesures (vitesse, force, grave et aigu) faites sur une compilation fournie par le joueur ; aucune note n'en vient.
var PARTITIONS_ARCS = (function () {
  'use strict';

  const ECLAT = { v: 'fracas', frappe: 'X...............', f: 0.14, p: 0.2, mesures: 'x...x...' }, RELANCE = { v: 'tom', frappe: '........x.xxX.XX', f: 0.24, p: -0.3, mesures: '...x...x' };
  return {
    // --- la mer et les fetes -------------------------------------------------------------
    // Le Nouveau Monde : la meme mer, en plus grand.
    cap: {
      tempo: 104, pas: 6, temps: 3,
      parties: {
        A: { chant: 'A4:2 D5:1 F#5:3 | E5:2 C#5:1 A4:3 | B4:2 D5:1 F#5:2 B5:1 | G5:3 D5:2 B4:1 | F#5:2 E5:1 D5:2 F#5:1 | A5:4 E5:2 | G5:2 D5:1 E5:2 C#5:1 | D5:5 -:1', accords: 'D | A | Bm | G | D | A | G,A | D' },
        B: { chant: 'F#5:3 D5:2 B4:1 | G5:2 F#5:1 D5:3 | A4:2 D5:1 F#5:2 A5:1 | E5:4 C#5:2 | D5:2 F#5:1 B5:3 | G5:2 B4:1 D5:3 | E5:2 G5:1 B5:2 G5:1 | A5:3 E5:3', accords: 'Bm | G | D | A | Bm | G | Em | A' },
        C: { chant: 'E5:2 G5:1 E5:2 C5:1 | D5:3 B4:3 | F#5:2 A5:1 F#5:2 D5:1 | F#5:3 B4:3 | G5:2 E5:1 C5:3 | B4:2 D5:1 G5:3 | C#5:2 E5:1 A5:3 | E5:3 A4:2 -:1', accords: 'C | G | D | Bm | C | G | A | A' },
      },
      jeux: {
        perles: { v: 'mandoline', egrene: '0.12.1', centre: 62, f: 0.2, p: -0.35 }, contretemps: { v: 'mandoline', plaque: '..x..x', centre: 64, f: 0.14, p: -0.4 }, basse: { v: 'basse', basse: 'R.Rq.q', f: 0.36 }, houle: { v: 'archets', egrene: '012321', centre: 57, f: 0.13, p: 0.35 }, souffle: { v: 'accordeon', plaque: 'x..x..', centre: 60, f: 0.07, p: 0.3 },
        peau: { v: 'cadre', frappe: 'X..x.x', f: 0.24 }, taiko: { v: 'taiko', frappe: 'X....x', f: 0.17 }, caisse: { v: 'caisse', frappe: '...X..', f: 0.12, p: 0.1 }, grains: { v: 'grains', frappe: 'x.xx.x', f: 0.1, p: 0.45 }, clair: { v: 'marimba', egrene: '3..4.5', centre: 60, f: 0.14, p: 0.3 }, lit: { v: 'cordes', plaque: 'x.....', centre: 60, f: 0.09, p: 0.2 },
      },
      forme: [
        { partie: 'A', chant: [['flute', 0.36]], avec: ['perles', 'basse', 'peau', 'grains'] }, { partie: 'A', chant: [['cors', 0.34]], seconde: ['violon', 0.17], avec: ['contretemps', 'houle', 'basse', 'peau', 'taiko', 'grains', 'clair'] },
        { partie: 'B', chant: [['violon', 0.36]], seconde: ['flute', 0.14], avec: ['perles', 'basse', 'lit', 'peau', 'grains'] }, { partie: 'C', chant: [['accordeon', 0.3]], seconde: ['cors', 0.16], avec: ['clair', 'houle', 'basse', 'souffle', 'taiko', 'caisse'] },
        { partie: 'A', force: 1.08, chant: [['cors', 0.28], ['violon', 0.24]], seconde: ['flute', 0.16], avec: ['contretemps', 'perles', 'houle', 'basse', 'lit', 'taiko', 'caisse', 'grains'] },
      ],
    },
    // Quand tout est fini et que les tables sont mises.
    fete: {
      tempo: 132, pas: 8, temps: 4,
      parties: {
        A: { chant: 'D5:2 G4:1 B4:1 D5:2 G5:2 | F#5:1 E5:1 D5:2 B4:4 | C5:2 E5:1 G5:1 E5:2 C5:2 | D5:2 A4:1 D5:1 F#5:4 | G5:2 D5:1 B4:1 G4:2 B4:2 | E5:2 B4:1 E5:1 G5:4 | E5:1 D5:1 C5:2 F#4:2 A4:2 | G4:6 -:2', accords: 'G | G | C | D | G | Em | C,D | G' },
        B: { chant: 'G5:3 F#5:1 E5:2 B4:2 | F#5:3 E5:1 D5:4 | E5:2 G5:2 C5:4 | B4:2 D5:2 G5:4 | C5:1 D5:1 E5:2 A5:4 | F#5:2 D5:1 E5:1 F#5:2 A4:2 | B4:2 D5:2 C5:1 D5:1 A4:2 | G4:6 -:2', accords: 'Em | Bm | C | G | Am | D | G,D | G' },
        C: { chant: 'A5:2 F#5:1 D5:1 A4:2 D5:2 | B4:1 D5:1 G5:2 B5:4 | A5:2 G5:1 F#5:1 D5:4 | E5:2 C#5:1 E5:1 A5:4 | F#5:2 D5:1 F#5:1 A5:2 F#5:2 | G5:2 E5:1 C5:1 G4:4 | F#5:1 E5:1 D5:2 A4:2 F#5:2 | D5:4 A4:2 -:2', accords: 'D | G | D | A | D | C | D | D' },
      },
      jeux: {
        pompe: { v: 'accordeon', plaque: '..x...x.', centre: 60, f: 0.1, p: 0.35 }, contretemps: { v: 'mandoline', plaque: '..x...x.', centre: 64, f: 0.16, p: -0.4 }, basse: { v: 'basse', basse: 'R...q...', f: 0.4 }, peau: { v: 'cadre', frappe: 'X..xX.x.', f: 0.24 }, mains: { v: 'mains', frappe: '..X...X.', f: 0.16, p: 0.15 }, grains: { v: 'grains', frappe: 'xxxxxxxx', f: 0.06, p: -0.45 },
        bois: { v: 'bois', frappe: 'x..x..x.', f: 0.09, p: 0.45 }, clair: { v: 'marimba', egrene: '0.121.21', centre: 62, f: 0.16, p: 0.3 }, taiko: { v: 'taiko', frappe: 'X.......', f: 0.16 },
      },
      forme: [
        { partie: 'A', chant: [['violon', 0.36]], avec: ['contretemps', 'basse', 'mains'] }, { partie: 'A', chant: [['accordeon', 0.28], ['flute', 0.2]], seconde: ['violon', 0.15], avec: ['contretemps', 'basse', 'peau', 'mains', 'grains'] },
        { partie: 'B', chant: [['mandoline', 0.42]], seconde: ['flute', 0.14], avec: ['pompe', 'basse', 'peau', 'clair', 'bois'] }, { partie: 'C', chant: [['flute', 0.34]], seconde: ['violon', 0.18], avec: ['pompe', 'contretemps', 'basse', 'peau', 'mains', 'grains'] },
        { partie: 'A', force: 1.06, chant: [['violon', 0.3], ['accordeon', 0.22]], seconde: ['flute', 0.16], avec: ['contretemps', 'pompe', 'basse', 'peau', 'mains', 'grains', 'bois', 'taiko'] },
      ],
    },
    // Ce que l'on raconte tout bas : les retours en arriere.
    souvenir: {
      tempo: 56, pas: 6, temps: 3,
      parties: {
        A: { chant: 'E5:3 C5:2 A4:1 | A4:2 C5:1 F5:3 | E5:2 D5:1 C5:2 G4:1 | B4:4 D5:2 | C5:2 B4:1 A4:2 E5:1 | F5:3 C5:2 A4:1 | D5:2 F5:1 E5:2 G#4:1 | A4:5 -:1', accords: 'Am | F | C | G | Am | F | Dm,E | Am' },
        B: { chant: 'C5:2 F5:1 A5:3 | G5:3 D5:2 B4:1 | B4:2 E5:1 G5:3 | E5:4 C5:2 | A4:2 C5:1 F5:2 E5:1 | E5:3 G4:3 | F5:2 E5:1 D5:2 A4:1 | G#4:2 B4:1 E5:3', accords: 'F | G | Em | Am | F | C | Dm | E' },
      },
      jeux: { harpe: { v: 'harpe', egrene: '0.12.1', centre: 57, f: 0.24, p: -0.3 }, boite: { v: 'boite', egrene: '3..4..', centre: 62, f: 0.1, p: 0.4 }, basse: { v: 'basse', basse: 'R.....', f: 0.24 }, nappe: { v: 'choeur', plaque: 'x.....', centre: 60, f: 0.08, p: 0.15 }, lit: { v: 'cordes', plaque: 'x.....', centre: 57, f: 0.08, p: -0.15 } },
      forme: [{ partie: 'A', chant: [['boite', 0.4]], avec: ['harpe'] }, { partie: 'A', chant: [['violon', 0.32]], avec: ['harpe', 'basse', 'boite'] }, { partie: 'B', chant: [['flute', 0.32]], seconde: ['violon', 0.14], avec: ['harpe', 'basse', 'nappe', 'lit'] }],
    },
    // Le grand mystere : les pierres, le rire de Roger, ce que l'on a efface. Le meme air a chaque fois que l'histoire y revient.
    enigme: {
      tempo: 62, pas: 6, temps: 3,
      parties: {
        A: { chant: 'E4:1 B4:2 G5:3 | F#5:3 D5:2 B4:1 | E4:1 C5:2 G5:3 | F#5:2 D#5:1 B4:3 | E4:1 B4:2 G5:3 | A5:3 E5:2 C5:1 | F#5:2 E5:1 D#5:3 | E5:4 -:2', accords: 'Em | Bm | C | B | Em | Am | B | Em' },
        B: { chant: 'C5:3 G5:2 E5:1 | D5:3 A4:3 | B4:2 D5:1 G5:3 | F#5:4 D#5:2 | E5:3 C5:2 G4:1 | A5:3 F#5:2 D5:1 | G5:2 F#5:1 B4:3 | B4:4 -:2', accords: 'C | D | G | B | C | D | Em | B' },
      },
      jeux: { harpe: { v: 'harpe', egrene: '0.1.2.', centre: 52, f: 0.22, p: -0.3 }, goutte: { v: 'celesta', egrene: '....4.', centre: 66, f: 0.1, p: 0.4 }, basse: { v: 'basse', basse: 'R.....', f: 0.26 }, nappe: { v: 'choeur', plaque: 'x.....', centre: 55, f: 0.08, p: 0.15 }, lit: { v: 'cordes', plaque: 'x.....', centre: 52, f: 0.07, p: -0.15 } },
      forme: [{ partie: 'A', chant: [['celesta', 0.34]], avec: ['harpe'] }, { partie: 'A', chant: [['shakuhachi', 0.3]], avec: ['harpe', 'basse', 'goutte', 'nappe'] }, { partie: 'B', chant: [['violon', 0.28]], seconde: ['cors', 0.1], avec: ['harpe', 'basse', 'nappe', 'lit'] }, { partie: 'A', chant: [['celesta', 0.26], ['cors', 0.16]], avec: ['harpe', 'goutte', 'basse', 'lit'] }],
    },
    // On chuchote, on guette, quelqu'un ment : le danger qui n'a pas encore frappe.
    complot: {
      tempo: 92, pas: 8, temps: 4,
      parties: {
        A: { chant: 'D4:2 F4:1 A4:3 -:2 | Bb4:2 A4:1 F4:1 D4:3 -:1 | G4:2 Bb4:1 D5:3 -:2 | C#5:2 E5:1 C#5:1 A4:4 | D5:2 A4:1 F4:3 -:2 | Bb4:2 D5:1 F5:3 -:2 | E5:2 D5:1 C#5:1 A4:2 E4:2 | D4:5 -:3', accords: 'Dm | Bb | Gm | A | Dm | Bb | A | Dm' },
        B: { chant: 'F4:2 C5:2 A4:4 | E4:2 G4:2 C5:4 | D5:2 Bb4:1 G4:1 D5:4 | C#5:3 A4:1 E5:4 | F5:2 D5:2 A4:4 | G5:2 D5:2 Bb4:4 | A4:2 C#5:2 E5:4 | A4:6 -:2', accords: 'F | C | Gm | A | Dm | Gm | A | A' },
      },
      jeux: { pas: { v: 'marimba', egrene: '0.1.2.1.', centre: 50, f: 0.2, p: 0.3 }, archets: { v: 'archets', plaque: '..x...x.', centre: 55, f: 0.1, p: -0.35 }, basse: { v: 'basse', basse: 'R..R..q.', f: 0.36 }, bois: { v: 'bois', frappe: 'x..x..x.', f: 0.09, p: 0.45 }, peau: { v: 'cadre', frappe: 'X.....x.', f: 0.18 }, lit: { v: 'cordes', plaque: 'x.......', centre: 50, f: 0.08, p: 0.15 } },
      forme: [{ partie: 'A', chant: [['marimba', 0.36]], avec: ['basse', 'bois'] }, { partie: 'A', chant: [['cors', 0.26]], avec: ['pas', 'basse', 'bois', 'peau'] }, { partie: 'B', chant: [['violon', 0.28]], seconde: ['cors', 0.12], avec: ['archets', 'basse', 'peau', 'lit'] }, { partie: 'A', chant: [['marimba', 0.3], ['violon', 0.14]], avec: ['archets', 'pas', 'basse', 'bois', 'peau', 'lit'] }],
    },
    // Une main tendue, une promesse, le jour qui se leve : la joie, sans les tambours.
    espoir: {
      tempo: 76, pas: 6, temps: 3,
      parties: {
        A: { chant: 'C5:2 F5:1 A5:3 | G5:2 E5:1 C5:3 | D5:2 F5:1 A5:2 F5:1 | F5:3 D5:3 | C5:2 F5:1 A5:2 C6:1 | C6:3 G5:3 | D5:2 F5:1 E5:2 G5:1 | F5:5 -:1', accords: 'F | C | Dm | Bb | F | C | Bb,C | F' },
        B: { chant: 'A5:3 F5:2 D5:1 | D5:2 F5:1 Bb5:3 | A5:2 G5:1 F5:3 | E5:3 G5:3 | F5:2 D5:1 A4:3 | Bb4:2 D5:1 G5:3 | A5:2 F5:1 D5:3 | G5:3 E5:2 C5:1', accords: 'Dm | Bb | F | C | Dm | Gm | Dm | C' },
      },
      jeux: { harpe: { v: 'harpe', egrene: '0.12.1', centre: 57, f: 0.22, p: -0.3 }, houle: { v: 'archets', egrene: '012321', centre: 57, f: 0.1, p: 0.35 }, basse: { v: 'basse', basse: 'R..q..', f: 0.32 }, lit: { v: 'cordes', plaque: 'x.....', centre: 60, f: 0.09, p: 0.15 }, peau: { v: 'cadre', frappe: 'X..x..', f: 0.12 } },
      forme: [{ partie: 'A', chant: [['flute', 0.34]], avec: ['harpe'] }, { partie: 'A', chant: [['violon', 0.32]], avec: ['harpe', 'basse', 'lit'] }, { partie: 'B', chant: [['accordeon', 0.26]], seconde: ['violon', 0.14], avec: ['harpe', 'houle', 'basse', 'lit', 'peau'] }, { partie: 'A', force: 1.05, chant: [['violon', 0.28], ['cors', 0.2]], seconde: ['flute', 0.14], avec: ['harpe', 'houle', 'basse', 'lit', 'peau'] }],
    },

    // --- les grands lieux ------------------------------------------------------------------
    // Skypiea : au-dessus des nuages, personne ne marche tout a fait par terre.
    ciel: {
      tempo: 84, pas: 12, temps: 4,
      parties: {
        A: { chant: 'F#5:6 D5:2 A4:4 | E5:8 C#5:4 | B4:4 D5:4 G5:4 | F#5:8 A4:4 | D5:4 F#5:4 B5:4 | B4:4 G5:2 F#5:2 D5:4 | E5:6 G5:2 B4:4 | E5:10 -:2', accords: 'D | A | G | D | Bm | G | Em | A' },
        B: { chant: 'B5:8 G5:4 | A5:6 F#5:2 D5:4 | G5:4 E5:4 B4:4 | D5:8 F#5:4 | G5:4 A5:4 B5:4 | A5:8 E5:4 | F#5:4 E5:2 D5:2 A4:4 | D5:10 -:2', accords: 'G | D | Em | Bm | G | A | D | D' },
      },
      jeux: {
        harpe: { v: 'harpe', egrene: '0.1.2.3.4.3.', centre: 57, f: 0.26, p: -0.3 }, gouttes: { v: 'celesta', egrene: '....5...4...', centre: 62, f: 0.1, p: 0.45 }, nappe: { v: 'choeur', plaque: 'x...........', centre: 62, f: 0.12, p: 0.15 }, basse: { v: 'basse', basse: 'R...........', f: 0.24 },
        lit: { v: 'cordes', plaque: 'x...........', centre: 59, f: 0.07, p: -0.2 }, peau: { v: 'cadre', frappe: 'x.....x.x...', f: 0.13 }, clair: { v: 'marimba', egrene: '0...2...1...', centre: 64, f: 0.13, p: 0.3 },
      },
      forme: [{ partie: 'A', chant: [['flute', 0.36]], avec: ['harpe', 'gouttes'] }, { partie: 'B', chant: [['violon', 0.3]], seconde: ['flute', 0.13], avec: ['harpe', 'nappe', 'basse', 'peau'] }, { partie: 'A', chant: [['flute', 0.28], ['celesta', 0.18]], avec: ['harpe', 'nappe', 'lit', 'basse', 'clair', 'peau'] }],
    },
    // La Marine en rangs : Enies Lobby, Impel Down vu du large, Marineford.
    rangs: {
      tempo: 112, pas: 16, temps: 4,
      parties: {
        A: { chant: 'E4:4 E4:2 F#4:2 G4:4 B4:4 | E5:8 B4:8 | C5:4 B4:2 A4:2 G4:4 C5:4 | A4:6 F#4:2 D5:8 | E5:4 D5:2 B4:2 G4:4 E5:4 | C5:6 B4:2 A4:4 C5:4 | B4:4 D#5:4 F#5:8 | D#5:4 B4:4 F#4:8', accords: 'Em | Em | C | D | Em | Am | B7 | B7' },
        B: { chant: 'G5:6 D5:2 B4:4 D5:4 | F#5:6 D5:2 A4:8 | G5:4 F#5:2 E5:2 B4:4 E5:4 | E5:6 C5:2 G4:8 | B4:4 D5:4 G5:8 | A5:6 F#5:2 D5:4 F#5:4 | E5:4 C5:4 A4:4 E5:4 | D#5:8 F#5:8', accords: 'G | D | Em | C | G | D | Am | B7' },
      },
      jeux: {
        pas: { v: 'caisse', frappe: 'x..xx.x.x..xx.xx', f: 0.12, p: 0.1 }, bottes: { v: 'pied', frappe: 'X...x...X...x...', f: 0.2 }, basse: { v: 'basse', basse: 'R...q...R...q...', f: 0.26 }, sol: { v: 'archets', basse: 'R...q...R...q.R.', f: 0.16, p: 0.1 }, pique: { v: 'archets', plaque: '..x...x...x...x.', centre: 61, f: 0.09, p: -0.35 }, nappe: { v: 'choeur', plaque: 'x...............', centre: 60, f: 0.09, p: 0.2 },
        timbale: { v: 'timbale', frappe: 'X.......x.....xx', f: 0.13, p: -0.15 }, lances: { v: 'cuivre', plaque: 'x.......x.......', centre: 56, f: 0.08, p: 0.25 }, eclat: ECLAT,
      },
      forme: [
        { partie: 'A', chant: [['cors', 0.36]], avec: ['pas', 'bottes', 'basse', 'pique'] }, { partie: 'A', chant: [['cuivre', 0.32]], seconde: ['cors', 0.18], avec: ['pas', 'bottes', 'basse', 'sol', 'pique', 'timbale', 'eclat'] },
        { partie: 'B', chant: [['cordes', 0.34]], seconde: ['cors', 0.2], avec: ['pas', 'bottes', 'basse', 'sol', 'nappe', 'timbale', 'lances', 'eclat'] },
      ],
    },
    // Thriller Bark : une valse, jouee par des gens qui n'ont plus tout a fait de mains.
    fantome: {
      tempo: 126, pas: 12, temps: 4,
      parties: {
        A: { chant: 'E5:4 B4:2 C5:2 B4:4 | A4:4 C5:4 F5:4 | E5:6 D#5:2 E5:4 | F#5:8 B4:4 | G5:4 E5:2 F#5:2 G5:4 | E5:4 C5:4 G4:4 | A4:4 F5:4 C5:4 | B4:4 D#5:8', accords: 'Em | F | Em | B7 | Em | C | F | B7' },
        B: { chant: 'A5:8 E5:4 | G5:6 F#5:2 E5:4 | C5:4 E5:4 G5:4 | D5:8 B4:4 | C5:4 E5:4 A5:4 | F5:6 E5:2 C5:4 | D#5:4 F#5:4 A5:4 | E5:10 -:2', accords: 'Am | Em | C | G | Am | F | B7 | Em' },
      },
      jeux: {
        valse: { v: 'archets', plaque: '....x...x...', centre: 60, f: 0.12, p: -0.35 }, basse: { v: 'basse', basse: 'R...........', f: 0.32 }, os: { v: 'marimba', egrene: '0.1.2.3.2.1.', centre: 62, f: 0.17, p: 0.35 }, cliquetis: { v: 'bois', frappe: '....x...x.x.', f: 0.08, p: 0.45 }, orgue: { v: 'orgue', plaque: 'x...........', centre: 57, f: 0.09, p: 0.1 },
        nappe: { v: 'choeur', plaque: 'x...........', centre: 63, f: 0.08, p: -0.15 }, gouttes: { v: 'celesta', egrene: '....4...5...', centre: 64, f: 0.09, p: -0.45 }, coeur: { v: 'taiko', frappe: 'x...........', f: 0.12 },
      },
      forme: [
        { partie: 'A', chant: [['boite', 0.36]], avec: ['basse', 'valse'] }, { partie: 'A', chant: [['scie', 0.26]], avec: ['basse', 'valse', 'os', 'cliquetis', 'orgue'] }, { partie: 'B', chant: [['violon', 0.36]], seconde: ['celesta', 0.14], avec: ['basse', 'valse', 'orgue', 'nappe', 'coeur', 'cliquetis'] },
        { partie: 'A', chant: [['violon', 0.24], ['scie', 0.18]], avec: ['basse', 'valse', 'os', 'nappe', 'gouttes', 'cliquetis', 'coeur'] },
      ],
    },
    // L'ile des hommes-poissons : la lumiere arrive de tres loin.
    fonds: {
      tempo: 62, pas: 6, temps: 3,
      parties: {
        A: { chant: 'A5:3 G5:2 F5:1 | E5:3 C5:3 | D5:2 F5:1 A5:3 | F5:4 D5:2 | C5:2 F5:1 A5:2 C6:1 | G5:4 E5:2 | Bb5:2 G5:1 D5:3 | E5:3 G5:3', accords: 'F | C | Dm | Bb | F | C | Gm | C' },
        B: { chant: 'D5:2 F5:1 Bb5:3 | A5:3 F5:2 C5:1 | Bb4:2 D5:1 G5:3 | F5:3 D5:3 | D5:2 Bb4:1 F5:3 | A5:2 F5:1 C5:3 | E5:2 G5:1 C5:3 | F5:5 -:1', accords: 'Bb | F | Gm | Dm | Bb | F | C | F' },
      },
      jeux: {
        vagues: { v: 'harpe', egrene: '012343', centre: 55, f: 0.2, p: -0.3 }, bulles: { v: 'celesta', egrene: '..4..5', centre: 65, f: 0.09, p: 0.45 }, basse: { v: 'basse', basse: 'R..q..', f: 0.24 }, nappe: { v: 'choeur', plaque: 'x.....', centre: 60, f: 0.1, p: 0.15 }, lames: { v: 'marimba', egrene: '0.1.2.', centre: 60, f: 0.16, p: 0.3 }, lit: { v: 'cordes', plaque: 'x.....', centre: 58, f: 0.07, p: -0.2 }, peau: { v: 'cadre', frappe: 'x....x', f: 0.1 },
      },
      forme: [{ partie: 'A', chant: [['celesta', 0.34]], avec: ['vagues', 'bulles'] }, { partie: 'A', chant: [['flute', 0.34]], avec: ['vagues', 'basse', 'nappe', 'lames'] }, { partie: 'B', chant: [['violon', 0.3]], seconde: ['flute', 0.13], avec: ['vagues', 'bulles', 'basse', 'nappe', 'lit', 'peau'] }],
    },
    // Dressrosa : le soleil, les talons, et quelque chose de casse dessous.
    colisee: {
      tempo: 112, pas: 12, temps: 3,
      parties: {
        A: { chant: 'E5:3 C5:2 B4:1 A4:3 C5:3 | D5:3 B4:2 A4:1 G4:6 | A4:2 C5:1 F5:3 E5:2 D5:1 C5:3 | B4:6 G#4:6 | A4:1 B4:1 C5:1 E5:3 A5:6 | G5:3 F5:2 E5:1 D5:6 | C5:3 F5:3 E5:1 F5:1 E5:1 C5:3 | E5:9 -:3', accords: 'Am | G | F | E | Am | G | F | E' },
        B: { chant: 'F5:3 D5:3 A4:6 | E5:3 C5:3 A4:6 | G#4:2 B4:1 D5:3 B4:6 | C5:6 A4:6 | A5:3 F5:3 C5:6 | G5:3 E5:3 C5:6 | B4:2 D5:1 F5:3 D5:6 | E5:3 B4:3 G#4:6', accords: 'Dm | Am | E7 | Am | F | C | G7 | E' },
      },
      jeux: {
        guitare: { v: 'guitare', egrene: '0.12.13.21.2', centre: 55, f: 0.22, p: -0.35 }, rasgueado: { v: 'guitare', plaque: 'x..x.xx..x.x', centre: 60, f: 0.12, p: 0.35 }, basse: { v: 'basse', basse: 'R.....q.....', f: 0.32 }, castagnettes: { v: 'castagne', frappe: 'x..xxxx..x.x', f: 0.1, p: 0.45 }, talons: { v: 'cadre', frappe: 'X..x..X..x.x', f: 0.2 }, mains: { v: 'mains', frappe: '...X..x..X..', f: 0.12, p: -0.3 },
        lit: { v: 'cordes', plaque: 'x.....x.....', centre: 58, f: 0.07, p: 0.15 },
      },
      forme: [{ partie: 'A', chant: [['guitare', 0.46]], avec: ['basse', 'castagnettes', 'mains'] }, { partie: 'B', chant: [['violon', 0.36]], avec: ['guitare', 'basse', 'talons', 'castagnettes'] }, { partie: 'A', chant: [['violon', 0.28], ['guitare', 0.26]], seconde: ['flute', 0.13], avec: ['rasgueado', 'guitare', 'basse', 'talons', 'castagnettes', 'mains', 'lit'] }],
    },
    // Whole Cake : une boite a musique tres jolie, avec une dent dedans.
    bonbon: {
      tempo: 144, pas: 6, temps: 2,
      parties: {
        A: { chant: 'C5:2 A4:2 C5:2 | F#5:4 D5:2 | D5:2 Bb4:2 G4:2 | E5:4 C5:2 | A5:2 F5:2 C5:2 | Ab5:4 F5:2 | G5:2 E5:2 Bb4:2 | F5:4 -:2', accords: 'F | D7 | Gm | C7 | F | Db | C7 | F' },
        B: { chant: 'F5:2 Ab5:2 F5:2 | Db5:4 Ab4:2 | Eb5:2 G5:2 Bb5:2 | Ab5:4 Eb5:2 | C5:2 F5:2 Ab5:2 | F5:4 Db5:2 | E5:2 G5:2 Bb5:2 | C5:6', accords: 'Fm | Db | Eb | Ab | Fm | Db | C7 | C7' },
        C: { chant: 'A4:2 C5:2 F5:2 | G5:4 E5:2 | F5:2 D5:2 A4:2 | Bb4:4 D5:2 | F5:2 A5:2 C6:2 | Bb5:4 G5:2 | A5:2 G5:2 E5:2 | F5:4 -:2', accords: 'F | C | Dm | Bb | F | Gm | C | F' },
      },
      jeux: {
        boum: { v: 'basse', basse: 'R.....', f: 0.34 }, tchac: { v: 'archets', plaque: '..x.x.', centre: 61, f: 0.13, p: -0.35 }, sucre: { v: 'boite', egrene: '3.4.5.', centre: 62, f: 0.1, p: 0.4 }, pompe: { v: 'accordeon', plaque: '..x.x.', centre: 60, f: 0.08, p: 0.35 }, clochettes: { v: 'celesta', egrene: '4.....', centre: 65, f: 0.12, p: 0.45 }, bois: { v: 'bois', frappe: '..x.x.', f: 0.07, p: -0.45 }, ombre: { v: 'cors', plaque: 'x.....', centre: 53, f: 0.09, p: 0.05 }, coeur: { v: 'taiko', frappe: 'x.....', f: 0.13 },
      },
      forme: [
        { partie: 'A', chant: [['boite', 0.42]], avec: ['boum', 'tchac'] }, { partie: 'A', chant: [['flute', 0.32]], seconde: ['celesta', 0.14], avec: ['boum', 'tchac', 'sucre', 'bois'] }, { partie: 'B', chant: [['violon', 0.34]], seconde: ['cors', 0.16], avec: ['boum', 'tchac', 'ombre', 'coeur', 'clochettes'] },
        { partie: 'C', chant: [['accordeon', 0.3]], seconde: ['flute', 0.13], avec: ['boum', 'tchac', 'sucre', 'pompe', 'bois'] }, { partie: 'A', chant: [['flute', 0.24], ['boite', 0.24]], seconde: ['violon', 0.13], avec: ['boum', 'tchac', 'pompe', 'clochettes', 'bois'] },
      ],
    },
    // Wano : cinq notes, et tout ce qu'on ne joue pas entre elles.
    wano: {
      tempo: 84, pas: 16, temps: 4,
      parties: {
        A: { chant: 'D5:4 Eb5:2 D5:2 A4:4 G4:4 | Bb4:6 A4:2 G4:8 | G4:4 A4:2 Bb4:2 D5:8 | A4:10 G4:2 A4:4 | D5:4 G5:4 Eb5:2 D5:2 Bb4:4 | Eb5:6 D5:2 Bb4:4 G4:4 | Bb4:4 A4:4 G4:4 Eb4:4 | D4:12 -:4', accords: 'Ds | Eb | Gm | Ds | Gm | Eb | Eb | Ds' },
        B: { chant: 'G5:8 D5:4 G5:4 | A5:2 Bb5:6 A5:4 G5:4 | G5:6 Eb5:2 Bb4:8 | A4:4 D5:4 Eb5:2 D5:2 A4:4 | Bb4:4 D5:4 G5:8 | Eb5:4 G5:4 Bb5:6 A5:2 | G5:6 Eb5:2 Bb4:4 G4:4 | A4:4 G4:4 D5:8', accords: 'Gm | Gm | Eb | Ds | Gm | Eb | Eb | Ds' },
      },
      jeux: {
        koto: { v: 'koto', egrene: '0...2.1.3...2...', centre: 57, f: 0.29, p: -0.35 }, perles: { v: 'koto', egrene: '..3..4....3..5..', centre: 60, f: 0.16, p: 0.4 }, basse: { v: 'basse', basse: 'R...............', f: 0.24 }, taiko: { v: 'taiko', frappe: 'X.........x...x.', f: 0.16 }, claves: { v: 'bois', frappe: '............x...', f: 0.1, p: 0.4, mesures: '.x.x.x.x' }, nappe: { v: 'cordes', plaque: 'x...............', centre: 58, f: 0.06, p: 0.15 }, bord: { v: 'bord', frappe: '....x.....x.x...', f: 0.08, p: -0.3 },
      },
      forme: [{ partie: 'A', chant: [['shamisen', 0.42]], avec: ['koto', 'claves'] }, { partie: 'B', chant: [['shakuhachi', 0.38]], avec: ['koto', 'basse', 'taiko', 'nappe', 'claves'] }, { partie: 'A', chant: [['shakuhachi', 0.28], ['shamisen', 0.26]], avec: ['koto', 'perles', 'basse', 'taiko', 'bord', 'nappe'] }],
    },
    // Egghead, Punk Hazard : des machines qui savent compter jusqu'a seize.
    labo: {
      tempo: 118, pas: 16, temps: 4,
      parties: {
        A: { chant: 'C#5:3 A4:3 F#4:2 A4:4 C#5:4 | D5:3 A4:3 F#4:2 D5:8 | E5:3 C#5:3 A4:2 C#5:4 E5:4 | B4:3 G#4:3 E4:2 B4:8 | F#5:3 C#5:3 A4:2 F#5:4 E5:4 | D5:6 F#5:2 A5:8 | B4:4 D5:4 F#5:4 D5:4 | F5:4 C#5:4 G#4:8', accords: 'F#m | D | A | E | F#m | D | Bm | C#' },
        B: { chant: 'A5:8 F#5:4 D5:4 | G#5:6 E5:2 B4:8 | A5:4 F#5:4 C#5:8 | E5:12 C#5:4 | D5:4 F#5:4 A5:4 F#5:4 | E5:4 G#5:4 B5:8 | G#5:6 F5:2 C#5:8 | F#5:12 -:4', accords: 'D | E | F#m | A | D | E | C# | F#m' },
      },
      jeux: {
        compteur: { v: 'puce', egrene: '0120120120120121', centre: 62, f: 0.13, p: -0.4 }, reponse: { v: 'puce', egrene: '...3...4...3..5.', centre: 64, f: 0.1, p: 0.45 }, basse: { v: 'basse', basse: 'R..R..R...R.R.o.', f: 0.3 }, nappe: { v: 'onde', plaque: 'x...............', centre: 60, f: 0.05, p: 0.15 }, lit: { v: 'cordes', plaque: 'x...............', centre: 58, f: 0.07, p: -0.2 },
        pied: { v: 'pied', frappe: 'X.....x...X.....', f: 0.22 }, clac: { v: 'mains', frappe: '....X.......X...', f: 0.12, p: 0.1 }, grains: { v: 'grains', frappe: 'x.x.x.xxx.x.x.x.', f: 0.09, p: 0.45 }, gouttes: { v: 'celesta', egrene: '4.......5.......', centre: 66, f: 0.1, p: 0.4 },
      },
      forme: [{ partie: 'A', chant: [['puce', 0.3]], avec: ['compteur', 'basse', 'grains'] }, { partie: 'A', chant: [['flute', 0.3], ['onde', 0.12]], avec: ['compteur', 'reponse', 'basse', 'pied', 'clac', 'grains', 'nappe'] }, { partie: 'B', chant: [['onde', 0.2], ['violon', 0.18]], seconde: ['puce', 0.14], avec: ['compteur', 'basse', 'pied', 'clac', 'grains', 'lit', 'gouttes'] }],
    },
    // Elbaf : ici, meme les chansons ont de grandes bottes.
    geants: {
      tempo: 100, pas: 16, temps: 4,
      parties: {
        A: { chant: 'D4:6 G4:2 A4:4 D4:4 | A4:12 D4:4 | G4:6 E4:2 C4:4 E4:4 | D4:4 G4:4 B4:8 | A4:6 F4:2 D5:8 | C5:6 A4:2 F4:8 | G4:4 E4:4 C5:4 G4:4 | A4:4 G4:4 D4:8', accords: 'Ds | Dm | C | G | Dm | F | C | Ds' },
        B: { chant: 'C5:6 D5:2 F5:8 | E5:6 D5:2 C5:4 G4:4 | B4:4 D5:4 G5:8 | F5:6 E5:2 D5:8 | F5:4 C5:4 A4:4 C5:4 | G4:4 C5:4 E5:8 | D5:4 C5:4 G4:8 | D5:4 A4:4 D4:8', accords: 'F | C | G | Dm | F | C | Gs | Ds' },
      },
      jeux: {
        rames: { v: 'archets', basse: 'R...R.q.R...R.q.', f: 0.2, p: 0.1 }, bourdon: { v: 'violon', plaque: 'x...............', centre: 53, f: 0.07, p: 0.3 }, basse: { v: 'basse', basse: 'R...R.q.R...R.q.', f: 0.26 }, taiko: { v: 'taiko', frappe: 'X...x...X...x.x.', f: 0.2 }, bois: { v: 'bord', frappe: '..x...x...x...xx', f: 0.09, p: -0.35 }, voix: { v: 'choeur', plaque: 'x.......x.......', centre: 57, f: 0.13, p: 0.1 }, cordes: { v: 'archets', egrene: '0.120.210.120.21', centre: 58, f: 0.12, p: -0.4 }, timbale: { v: 'timbale', frappe: 'X...............', f: 0.14 }, relance: RELANCE,
      },
      forme: [{ partie: 'A', chant: [['cors', 0.4]], avec: ['rames', 'taiko', 'bourdon'] }, { partie: 'B', chant: [['violon', 0.36]], seconde: ['cors', 0.16], avec: ['rames', 'basse', 'cordes', 'taiko', 'bois', 'voix'] }, { partie: 'A', force: 1.08, chant: [['cors', 0.32], ['choeur', 0.24]], seconde: ['cuivre', 0.13], avec: ['rames', 'basse', 'cordes', 'taiko', 'bois', 'timbale', 'relance'] }],
    },

    // --- les combats --------------------------------------------------------------------------
    // Les duels : on court, on frappe, on recommence.
    course: {
      tempo: 168, pas: 16, temps: 4,
      parties: {
        A: { chant: 'A4:3 E4:3 A4:2 C5:4 B4:4 | C5:3 B4:3 A4:2 E4:8 | F4:3 C5:3 F5:2 E5:4 C5:4 | D5:6 B4:2 G4:8 | A4:3 C5:3 E5:2 A5:8 | A5:3 F5:3 D5:2 F5:4 D5:4 | E5:6 D5:2 B4:4 G#4:4 | B4:4 E5:4 G#5:8', accords: 'Am | Am | F | G | Am | Dm | E | E' },
        B: { chant: 'C5:6 A4:2 F5:8 | D5:6 B4:2 G5:8 | E5:4 G5:4 B5:6 G5:2 | A5:12 E5:4 | F5:6 E5:2 C5:4 A4:4 | G5:6 D5:2 B4:4 D5:4 | E5:4 C5:4 G5:8 | G#5:6 E5:2 B4:8', accords: 'F | G | Em | Am | F | G | C | E' },
        C: { chant: 'A4:2 A4:2 -:2 A4:2 C5:4 A4:4 | G4:2 G4:2 -:2 B4:2 D5:4 B4:4 | F4:2 F4:2 -:2 A4:2 C5:4 F5:4 | E5:2 D5:2 B4:2 G#4:2 E4:8 | A4:2 C5:2 E5:4 D5:2 C5:2 E5:4 | D5:2 B4:2 G5:4 F5:2 D5:2 B4:4 | F5:4 D5:4 A4:4 D5:4 | E5:4 G#4:4 B4:4 E5:4', accords: 'Am | G | F | E | Am | G | Dm | E' },
      },
      jeux: {
        moteur: { v: 'archets', egrene: '0.0.1.0.2.0.1.0.', centre: 57, f: 0.2, p: -0.4 }, sol: { v: 'archets', basse: 'R.RR.RR.R.RR.RoR', f: 0.18, p: 0.1 }, basse: { v: 'basse', basse: 'R.RR.RR.R.RR.RoR', f: 0.24 }, pique: { v: 'archets', plaque: 'x..x..x.x..x..x.', centre: 63, f: 0.1, p: 0.4 }, nappe: { v: 'cordes', plaque: 'x...............', centre: 60, f: 0.09, p: 0.25 },
        pied: { v: 'pied', frappe: 'X..x..x.X..x..x.', f: 0.22 }, caisse: { v: 'caisse', frappe: '....X..x....X.xx', f: 0.19, p: 0.1 }, grains: { v: 'grains', frappe: 'xxxxxxxxxxxxxxxx', f: 0.07, p: 0.45 }, eclat: ECLAT, relance: RELANCE, taiko: { v: 'taiko', frappe: 'X..x..x.x..x..x.', f: 0.2 }, roule: { v: 'tom', frappe: 'x..x..x.x..x.xxx', f: 0.16, p: -0.3 },
        lances: { v: 'cuivre', plaque: 'x..x..x.........', centre: 56, f: 0.09, p: -0.2 }, voix: { v: 'choeur', plaque: 'x.......x.......', centre: 62, f: 0.1, p: 0.1 },
      },
      forme: [
        { partie: 'A', chant: [['cuivre', 0.36]], avec: ['moteur', 'sol', 'basse', 'pied', 'caisse', 'grains', 'eclat', 'relance'], fougue: ['taiko', 'lances', 'roule'], double: ['cordes', 0.16, 12] }, { partie: 'B', chant: [['cordes', 0.38]], seconde: ['cors', 0.22], avec: ['moteur', 'sol', 'basse', 'nappe', 'pied', 'caisse', 'grains', 'eclat', 'relance'], fougue: ['voix', 'roule'], double: ['cuivre', 0.17] },
        { partie: 'C', chant: [['cors', 0.36]], seconde: ['archets', 0.18], avec: ['pique', 'sol', 'taiko', 'nappe', 'relance'], fougue: ['basse', 'voix', 'roule'], double: ['archets', 0.18, 12] }, { partie: 'B', force: 1.06, chant: [['cuivre', 0.28], ['cordes', 0.28]], seconde: ['cors', 0.2], avec: ['moteur', 'pique', 'sol', 'basse', 'nappe', 'pied', 'caisse', 'grains', 'taiko', 'eclat', 'relance'], fougue: ['voix', 'lances', 'roule'], double: ['cuivre', 0.16] },
      ],
    },
    // Wano et Onigashima : les memes cinq notes, l'epee sortie.
    sabres: {
      tempo: 150, pas: 16, temps: 4,
      parties: {
        A: { chant: 'D5:2 D5:2 Eb5:2 D5:2 A4:4 D5:4 | G5:6 Eb5:2 D5:8 | Bb4:2 Bb4:2 Eb5:2 D5:2 Bb4:4 G4:4 | D5:6 Bb4:2 G4:8 | A4:2 D5:2 G5:4 A5:4 G5:4 | Bb5:6 A5:2 G5:4 Eb5:4 | D5:4 G5:4 Bb4:4 D5:4 | A4:3 A4:3 G4:2 D5:8', accords: 'Ds | Ds | Eb | Gm | Ds | Eb | Gm | Ds' },
        B: { chant: 'G5:6 A5:2 Bb5:8 | G5:6 Eb5:2 Bb4:8 | D5:4 G5:4 Bb5:6 A5:2 | A5:12 G5:4 | Eb5:4 G5:4 Bb5:6 G5:2 | A5:2 G5:2 D5:4 G5:8 | G5:4 Eb5:4 Bb4:4 Eb5:4 | D5:12 -:4', accords: 'Gm | Eb | Gm | Ds | Eb | Gm | Eb | Ds' },
      },
      jeux: {
        shamisen: { v: 'shamisen', egrene: '0.00.01.0.00.02.', centre: 57, f: 0.24, p: -0.35 }, sol: { v: 'archets', basse: 'R.R.RRR.R.R.RRR.', f: 0.19, p: 0.1 }, basse: { v: 'basse', basse: 'R.R.RRR.R.R.RRR.', f: 0.24 }, koto: { v: 'koto', egrene: '3..4..5.3..4..5.', centre: 60, f: 0.13, p: 0.4 }, lit: { v: 'cordes', plaque: 'x...............', centre: 59, f: 0.09, p: 0.2 },
        taiko: { v: 'taiko', frappe: 'X..x..x.X.x.x.xx', f: 0.24 }, bord: { v: 'bord', frappe: '..x..x..x.x..x..', f: 0.12, p: -0.3 }, caisse: { v: 'caisse', frappe: '....X.......X...', f: 0.16, p: 0.1 }, claves: { v: 'bois', frappe: 'x...............', f: 0.12, p: 0.4, mesures: 'x...x...' }, eclat: ECLAT, relance: { v: 'tomgrave', frappe: '........X.x.X.XX', f: 0.26, p: 0.3, mesures: '...x...x' },
        roule: { v: 'tom', frappe: 'x.xxx.xxx.xxx.xx', f: 0.14, p: -0.35 }, voix: { v: 'choeur', plaque: 'x..x..x.x...x...', centre: 60, f: 0.11, p: 0 }, lances: { v: 'cuivre', plaque: 'x.......x.......', centre: 55, f: 0.1, p: 0.2 },
      },
      forme: [
        { partie: 'A', chant: [['shamisen', 0.46], ['shakuhachi', 0.22]], avec: ['shamisen', 'sol', 'taiko', 'bord', 'claves', 'eclat', 'relance'], fougue: ['basse', 'roule', 'lances'], double: ['cordes', 0.16, 12] }, { partie: 'B', chant: [['shakuhachi', 0.4]], seconde: ['cordes', 0.2], avec: ['shamisen', 'sol', 'basse', 'koto', 'lit', 'taiko', 'caisse', 'eclat', 'relance'], fougue: ['voix', 'roule'], double: ['cors', 0.18] },
        { partie: 'A', chant: [['cors', 0.36]], seconde: ['shamisen', 0.24], avec: ['shamisen', 'sol', 'basse', 'taiko', 'bord', 'caisse', 'relance'], fougue: ['roule', 'lances', 'voix'], double: ['archets', 0.17, 12] }, { partie: 'B', force: 1.08, chant: [['cordes', 0.32], ['shakuhachi', 0.24]], seconde: ['cors', 0.2], avec: ['shamisen', 'koto', 'sol', 'basse', 'lit', 'taiko', 'bord', 'caisse', 'eclat', 'relance'], fougue: ['voix', 'lances', 'roule'], double: ['cuivre', 0.16] },
      ],
    },
    // Ceux devant qui l'on baisse la voix : empereurs, amiraux, et pire.
    menace: {
      tempo: 92, pas: 16, temps: 4,
      parties: {
        A: { chant: 'G4:6 Bb4:2 A4:4 G4:4 | D5:12 -:4 | Eb5:6 D5:2 Bb4:4 G4:4 | A4:8 F#4:8 | G4:6 Bb4:2 D5:8 | C5:6 Eb5:2 D5:4 C5:4 | Bb4:4 G4:4 Eb5:8 | D5:6 C5:2 A4:4 F#4:4', accords: 'Gm | Gm | Eb | D | Gm | Cm | Eb | D7' },
        B: { chant: 'G5:8 Eb5:4 Bb4:4 | A4:4 C5:4 F5:8 | D5:6 Bb4:2 G4:8 | F5:8 D5:4 Bb4:4 | Eb5:6 D5:2 C5:4 G4:4 | Bb4:4 D5:4 G5:8 | E5:6 C#5:2 A4:8 | D5:4 F#5:4 A5:8', accords: 'Eb | F | Gm | Bb | Cm | Gm | A | D' },
      },
      jeux: {
        pesant: { v: 'archets', basse: 'R...R.R.R...R.o.', f: 0.22, p: 0.1 }, basse: { v: 'basse', basse: 'R...R.R.R...R.o.', f: 0.26 }, ronde: { v: 'archets', egrene: '0.1.0.2.0.1.0.2.', centre: 55, f: 0.15, p: -0.4 }, nappe: { v: 'choeur', plaque: 'x...............', centre: 58, f: 0.14, p: 0.15 }, cors: { v: 'cors', plaque: 'x.......x.......', centre: 53, f: 0.1, p: -0.1 },
        timbale: { v: 'timbale', frappe: 'X.....x.X.......', f: 0.18, p: -0.15 }, taiko: { v: 'taiko', frappe: 'X.......x...x...', f: 0.22 }, eclat: ECLAT, relance: { v: 'tomgrave', frappe: '........x.x.X.XX', f: 0.26, p: 0.3, mesures: '...x...x' },
        galop: { v: 'archets', egrene: '0000111122221111', centre: 57, f: 0.15, p: 0.35 }, pied: { v: 'pied', frappe: 'X..x..x.X..x..x.', f: 0.22 }, caisse: { v: 'caisse', frappe: '....X..x....X.xx', f: 0.18, p: 0.1 }, scande: { v: 'choeur', plaque: 'x.x...x.x.x...x.', centre: 62, f: 0.1, p: 0 },
      },
      forme: [
        { partie: 'A', chant: [['cors', 0.42]], avec: ['pesant', 'timbale', 'nappe'], fougue: ['galop', 'pied', 'caisse', 'basse'], double: ['cordes', 0.16, 12] }, { partie: 'B', chant: [['cuivre', 0.34], ['choeur', 0.2]], seconde: ['cors', 0.22], avec: ['pesant', 'basse', 'ronde', 'timbale', 'taiko', 'eclat', 'relance'], fougue: ['galop', 'pied', 'caisse', 'scande'], double: ['cordes', 0.17, 12] },
        { partie: 'A', force: 1.08, chant: [['cordes', 0.34], ['cors', 0.26]], seconde: ['cuivre', 0.16], avec: ['pesant', 'basse', 'ronde', 'nappe', 'cors', 'timbale', 'taiko', 'eclat', 'relance'], fougue: ['galop', 'pied', 'caisse', 'scande'], double: ['cuivre', 0.15] },
      ],
    },
  };
})();
if (typeof module !== 'undefined') module.exports = PARTITIONS_ARCS;
