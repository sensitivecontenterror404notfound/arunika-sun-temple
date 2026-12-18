// palette.js — the one dawn palette every screen shares.
// Cream sandstone floor, indigo-violet shadow as safe ground, coral-red
// vision cones, teal pools, magenta bougainvillea only on the framing walls.
export const PALETTE = {
  sandstone: '#EAD7B7',
  sandstoneDark: '#DCC49B',
  stoneEdge: '#B99B6B',
  shadow: '#1B1F3B',
  shadowSoft: 'rgba(27,31,59,0.88)',
  coneCalm: 'rgba(255,96,64,0.30)',
  coneEdge: 'rgba(255,84,54,0.85)',
  coneAlert: 'rgba(255,46,46,0.42)',
  pool: '#1F8A8C',
  poolLight: '#3FBFB4',
  bougainvillea: '#D6336C',
  bougainvilleaDark: '#A61E4D',
  hedge: '#2E7D5B',
  hedgeDark: '#1F5C41',
  gold: '#F2B33D',
  goldBright: '#FFD873',
  ink: '#23203A',
  paper: '#FFF6E3',
  guardRobe: '#7A2E2E',
  guardSash: '#F2B33D',
  thiefCloak: '#2B3A8F',
  thiefTrim: '#FFD873',
};

export const WORLD = {
  width: 1280,
  height: 720,
  // Sunrise campaign clock: 05:30 -> 06:00 shown on the HUD arc.
  dawnStartMinute: 5 * 60 + 30,
  dawnEndMinute: 6 * 60,
  // Real seconds for the whole three-courtyard run at normal pace.
  campaignSeconds: 360,
};

export function dawnClockText(dawnProgress) {
  const total = WORLD.dawnStartMinute +
    (WORLD.dawnEndMinute - WORLD.dawnStartMinute) * dawnProgress;
  const hh = Math.floor(total / 60);
  const mm = Math.floor(total % 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
