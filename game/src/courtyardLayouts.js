// courtyardLayouts.js — three courtyards, three route problems.
// I  Gate of First Light: learn shadows, two wardens, reach the inner gate.
// II Court of the Sun Gem: steal the gem from the altar, three wardens.
// III River Stairs: escape to the boat while dawn eats the shadows, four wardens.
// Coordinates are logical pixels in the 1280x720 arena. Statues and walls
// cast the indigo shadows; hedges and pools block sight and movement.

function statue(x, y, shadowLength = 215) {
  return { x, y, w: 54, h: 54, shadowLength, kind: 'statue' };
}
function wall(x, y, w, h, shadowLength = 150) {
  return { x, y, w, h, shadowLength, kind: 'wall' };
}
function hedge(x, y, w, h) {
  return { x, y, w, h, kind: 'hedge' };
}
function pool(x, y, w, h) {
  return { x, y, w, h, kind: 'pool' };
}
function warden(name, route, speed = 62) {
  return { name, route, speed };
}

export const COURTYARDS = [
  {
    id: 1,
    name: 'Gate of First Light',
    objective: 'REACH THE INNER GATE',
    dawnStart: 0.0,
    spawn: { x: 96, y: 612 },
    exit: { x: 1160, y: 84, w: 84, h: 64, label: 'INNER GATE' },
    gem: null,
    statues: [statue(330, 470), statue(610, 300), statue(880, 500), statue(1010, 210)],
    walls: [wall(180, 250, 150, 34), wall(520, 540, 170, 34), wall(760, 150, 150, 34)],
    hedges: [hedge(430, 130, 34, 150), hedge(700, 430, 34, 160), hedge(950, 360, 150, 34)],
    pools: [pool(210, 90, 170, 86), pool(560, 620, 210, 64)],
    wardens: [
      warden('Warden Sari', [
        { x: 300, y: 360, pause: 1.6, face: -0.4 },
        { x: 640, y: 360, pause: 1.2, face: 0.5 },
        { x: 640, y: 560, pause: 1.6, face: 2.6 },
        { x: 300, y: 560, pause: 1.2, face: 3.4 },
      ]),
      warden('Warden Bima', [
        { x: 1080, y: 560, pause: 1.4, face: -1.8 },
        { x: 1080, y: 300, pause: 1.8, face: -2.4 },
        { x: 860, y: 300, pause: 1.2, face: 2.9 },
        { x: 860, y: 560, pause: 1.4, face: 0.9 },
      ]),
    ],
  },
  {
    id: 2,
    name: 'Court of the Sun Gem',
    objective: 'STEAL THE SUN GEM',
    dawnStart: 0.34,
    spawn: { x: 92, y: 360 },
    exit: { x: 1164, y: 322, w: 84, h: 76, label: 'RIVER STAIRS' },
    gem: { x: 640, y: 330 },
    statues: [
      statue(300, 150), statue(300, 516), statue(640, 120),
      statue(640, 546), statue(980, 150), statue(980, 516),
    ],
    walls: [wall(470, 300, 34, 120), wall(776, 300, 34, 120), wall(560, 238, 160, 30)],
    hedges: [hedge(150, 250, 130, 32), hedge(1000, 438, 130, 32), hedge(560, 452, 160, 32)],
    pools: [pool(120, 90, 190, 80), pool(970, 550, 190, 80), pool(545, 620, 190, 62)],
    wardens: [
      warden('Warden Sari', [
        { x: 470, y: 180, pause: 1.5, face: 0.2 },
        { x: 810, y: 180, pause: 1.5, face: 2.8 },
        { x: 810, y: 540, pause: 1.5, face: 3.4 },
        { x: 470, y: 540, pause: 1.5, face: -0.2 },
      ], 66),
      warden('Warden Bima', [
        { x: 640, y: 470, pause: 2.0, face: -1.57 },
        { x: 880, y: 360, pause: 1.4, face: 3.14 },
        { x: 640, y: 250, pause: 2.0, face: 1.57 },
        { x: 400, y: 360, pause: 1.4, face: 0 },
      ], 58),
      warden('Warden Laras', [
        { x: 1120, y: 140, pause: 1.6, face: 2.4 },
        { x: 1120, y: 580, pause: 1.6, face: -2.4 },
        { x: 900, y: 580, pause: 1.2, face: 3.14 },
        { x: 900, y: 140, pause: 1.2, face: 0 },
      ], 70),
    ],
  },
  {
    id: 3,
    name: 'River Stairs',
    objective: 'ESCAPE TO THE BOAT',
    dawnStart: 0.68,
    spawn: { x: 96, y: 120 },
    exit: { x: 1120, y: 560, w: 124, h: 96, label: 'BOAT' },
    gem: null,
    statues: [statue(320, 300), statue(580, 140), statue(580, 500), statue(850, 320), statue(1020, 130)],
    walls: [wall(200, 470, 180, 34), wall(700, 250, 34, 170), wall(430, 360, 150, 34)],
    hedges: [hedge(420, 90, 34, 150), hedge(920, 470, 160, 34), hedge(180, 220, 140, 32)],
    pools: [pool(120, 580, 220, 84), pool(760, 90, 200, 78), pool(430, 590, 180, 70)],
    wardens: [
      warden('Warden Sari', [
        { x: 260, y: 180, pause: 1.3, face: 0.6 },
        { x: 520, y: 180, pause: 1.3, face: 2.5 },
        { x: 520, y: 430, pause: 1.3, face: 3.6 },
        { x: 260, y: 430, pause: 1.3, face: -0.6 },
      ], 72),
      warden('Warden Bima', [
        { x: 800, y: 520, pause: 1.5, face: -1.2 },
        { x: 800, y: 180, pause: 1.5, face: 1.9 },
        { x: 1040, y: 180, pause: 1.2, face: 3.14 },
        { x: 1040, y: 520, pause: 1.2, face: 0 },
      ], 68),
      warden('Warden Laras', [
        { x: 640, y: 640, pause: 1.8, face: -1.57 },
        { x: 640, y: 360, pause: 1.4, face: 0.4 },
        { x: 380, y: 640, pause: 1.4, face: 2.8 },
      ], 64),
      warden('Warden Jagat', [
        { x: 1140, y: 360, pause: 2.2, face: 3.14 },
        { x: 940, y: 360, pause: 1.6, face: -0.5 },
        { x: 1140, y: 120, pause: 1.6, face: 2.2 },
      ], 60),
    ],
  },
];

export function blockersOf(courtyard) {
  return [...courtyard.statues, ...courtyard.walls];
}
export function collidersOf(courtyard) {
  return [...courtyard.statues, ...courtyard.walls, ...courtyard.hedges, ...courtyard.pools];
}
export function sightBlockersOf(courtyard) {
  return [...courtyard.statues, ...courtyard.walls, ...courtyard.hedges];
}
