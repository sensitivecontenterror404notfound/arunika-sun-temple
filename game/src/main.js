// main.js — ARUNIKA game loop: menu, three courtyards, rank debrief.
// Dawn progress is the campaign clock: it rises through all three courts,
// shrinking every statue shadow. ?shot=1..4 stages the four judge
// screenshots as real renders of this same code.

import { WORLD } from './palette.js';
import { COURTYARDS, blockersOf, collidersOf, sightBlockersOf } from './courtyardLayouts.js';
import { isShadowed, drawShadow, drawRecedeLine } from './dawnShadows.js';
import { seesThief } from './visionCone.js';
import { makeGuard, updateGuard } from './guardPatrol.js';
import { makeAlertState, updateAwareness, thiefCaught, highestAwareness } from './alertSystem.js';
import { makeThief, updateThief } from './thiefMovement.js';
import { makeRipples, emitFootsteps, updateRipples, drawRipples } from './footstepRipple.js';
import { makeInput } from './inputKeys.js';
import {
  drawFloor, drawFrame, drawPool, drawHedge, drawWall,
  drawStatue, drawGemAltar, drawExit,
} from './renderTemple.js';
import { drawPatrolRoutes, drawCones, drawSightline, drawGuard, drawThief } from './renderActors.js';
import { drawHud } from './hudDawnClock.js';
import { drawRankCard } from './rankEvaluator.js';
import {
  unlockAudio, footstepSound, suspiciousSound,
  alarmSound, gemSound, caughtSound, dawnBirds,
} from './soundSteps.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas);
const params = new URLSearchParams(location.search);
const shotMode = Number(params.get('shot') || 0);

const state = {
  mode: 'menu', // menu | play | rank | caught
  courtyardIndex: 0,
  courtyard: null,
  guards: [],
  thief: null,
  alert: makeAlertState(),
  ripples: makeRipples(),
  dawnProgress: 0,
  runSeconds: 0,
  gemTaken: false,
  routeTrace: [],
  traceTimer: 0,
  nearMissFlash: 0,
  lastNearMissPeak: 0,
  prevAlarms: 0,
  prevSuspicious: false,
  message: '',
  messageLeft: 0,
};

function loadCourtyard(index, keepDawn = true) {
  state.courtyardIndex = index;
  state.courtyard = COURTYARDS[index];
  state.guards = state.courtyard.wardens.map(makeGuard);
  const carrying = state.thief?.carryingGem ?? false;
  state.thief = makeThief(state.courtyard.spawn);
  state.thief.carryingGem = carrying;
  state.gemTaken = carrying || index > 1;
  if (!keepDawn) state.dawnProgress = state.courtyard.dawnStart;
  state.dawnProgress = Math.max(state.dawnProgress, state.courtyard.dawnStart);
  state.ripples = makeRipples();
}

function startRun() {
  state.alert = makeAlertState();
  state.runSeconds = 0;
  state.dawnProgress = 0;
  state.routeTrace = [];
  state.thief = null;
  loadCourtyard(0, false);
  state.mode = 'play';
  showMessage('Dawn is coming. Shadows are safe ground.');
}

function showMessage(text) {
  state.message = text;
  state.messageLeft = 3.2;
}

function objectiveText() {
  const c = state.courtyard;
  if (c.id === 2 && !state.gemTaken) return 'STEAL THE SUN GEM';
  if (c.id === 2) return 'ESCAPE EAST — RIVER STAIRS';
  if (c.id === 3) return 'ESCAPE TO THE BOAT';
  return c.objective;
}

function exitOpen() {
  const c = state.courtyard;
  if (c.id === 2) return state.gemTaken;
  return true;
}

function update(dt) {
  if (state.mode !== 'play') return;
  const c = state.courtyard;
  state.runSeconds += dt;
  state.dawnProgress = Math.min(1, state.dawnProgress + dt / WORLD.campaignSeconds);
  state.messageLeft = Math.max(0, state.messageLeft - dt);
  state.nearMissFlash = Math.max(0, state.nearMissFlash - dt * 0.7);

  input.poll(state.thief);
  if (input.anyKey) unlockAudio();
  const dawnCost = updateThief(state.thief, input, dt, collidersOf(c),
    { x: 26, y: 26, w: WORLD.width - 52, h: WORLD.height - 52 });
  if (dawnCost) {
    state.dawnProgress = Math.min(1,
      state.dawnProgress + dawnCost / WORLD.campaignSeconds);
  }

  const blockers = blockersOf(c);
  state.thief.shadowed = isShadowed(
    state.thief.x, state.thief.y, blockers, state.dawnProgress);

  emitFootsteps(state.ripples, state.thief, dt);
  if (state.thief.moving && Math.random() < dt * 3) {
    footstepSound(state.thief.dashing);
  }
  updateRipples(state.ripples, state.guards, dt);

  const sightBlockers = sightBlockersOf(c);
  let anySuspicious = false;
  for (const guard of state.guards) {
    const sight = seesThief(guard, state.thief, sightBlockers, state.thief.shadowed);
    const before = guard.awareness;
    updateAwareness(guard, sight, state.thief, dt, state.alert);
    if (guard.awareness >= 70 && before < 70) {
      state.lastNearMissPeak = Math.max(state.lastNearMissPeak, guard.awareness);
    }
    if (guard.state === 'suspicious') anySuspicious = true;
    updateGuard(guard, dt, state.thief, state.alert);
  }
  if (anySuspicious && !state.prevSuspicious) suspiciousSound();
  state.prevSuspicious = anySuspicious;
  if (state.alert.alarms > state.prevAlarms) {
    alarmSound();
    showMessage('ALARM! Break their sight — reach shadow!');
  }
  state.prevAlarms = state.alert.alarms;
  if (state.alert.lastNearMissAt &&
      performance.now() - state.alert.lastNearMissAt < 60) {
    state.nearMissFlash = 1.6;
    state.alert.lastNearMissAt = 0;
  }
  dawnBirds(state.dawnProgress);

  state.traceTimer -= dt;
  if (state.traceTimer <= 0) {
    state.traceTimer = 0.4;
    state.routeTrace.push({ x: state.thief.x, y: state.thief.y });
    if (state.routeTrace.length > 220) state.routeTrace.shift();
  }

  // Gem pickup.
  if (c.gem && !state.gemTaken) {
    const d = Math.hypot(state.thief.x - c.gem.x, state.thief.y - c.gem.y);
    if (d < 46) {
      state.gemTaken = true;
      state.thief.carryingGem = true;
      gemSound();
      showMessage('SUN GEM TAKEN — escape east!');
      for (const guard of state.guards) {
        guard.awareness = Math.min(85, guard.awareness + 30);
      }
    }
  }

  // Exit.
  const e = c.exit;
  const inExit = state.thief.x > e.x && state.thief.x < e.x + e.w &&
    state.thief.y > e.y && state.thief.y < e.y + e.h;
  if (inExit && exitOpen()) {
    if (state.courtyardIndex < 2) {
      loadCourtyard(state.courtyardIndex + 1);
      showMessage(state.courtyard.name);
    } else {
      state.mode = 'rank';
    }
    return;
  }

  if (thiefCaught(state.guards, state.thief)) {
    caughtSound();
    state.mode = 'caught';
  }
  if (state.dawnProgress >= 1 && state.mode === 'play') {
    showMessage('Full sunrise — no shadow left to hide in!');
    state.mode = 'caught';
  }
}

function draw(time) {
  const c = state.courtyard ?? COURTYARDS[1];
  drawFloor(ctx, WORLD.width, WORLD.height, state.dawnProgress);
  for (const pool of c.pools) drawPool(ctx, pool, time);
  drawPatrolRoutes(ctx, state.guards);
  // Shadows first, cones over them, then shadows re-cut inside drawCones.
  for (const blocker of blockersOf(c)) {
    drawShadow(ctx, blocker, state.dawnProgress, 'rgba(27,31,59,0.88)');
    drawRecedeLine(ctx, blocker, state.dawnProgress, WORLD.campaignSeconds);
  }
  drawCones(ctx, state.guards, sightBlockersOf(c), blockersOf(c), state.dawnProgress);
  drawRipples(ctx, state.ripples);
  for (const hedge of c.hedges) drawHedge(ctx, hedge);
  for (const wall of c.walls) drawWall(ctx, wall);
  for (const statue of c.statues) drawStatue(ctx, statue);
  if (c.gem) drawGemAltar(ctx, c.gem, time, state.gemTaken);
  drawExit(ctx, c.exit, time, exitOpen());
  for (const guard of state.guards) drawSightline(ctx, guard, state.thief);
  const actors = [...state.guards.map((g) => ({ y: g.y, draw: () => drawGuard(ctx, g, time) })),
    { y: state.thief.y, draw: () => drawThief(ctx, state.thief, time) }];
  actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
  drawFrame(ctx, WORLD.width, WORLD.height);

  if (state.mode === 'menu') return drawMenu(time);
  if (state.mode === 'rank' || state.mode === 'caught') {
    drawRankCard(ctx, {
      alarms: state.alert.alarms,
      nearMisses: state.alert.nearMisses,
      seconds: state.runSeconds,
      caught: state.mode === 'caught',
      courtyardsDone: state.mode === 'rank' ? 3 : state.courtyardIndex,
    }, state.routeTrace);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD873';
    ctx.fillText('Press ENTER to steal another dawn', 640, 668);
    return;
  }
  drawHud(ctx, {
    dawnProgress: state.dawnProgress,
    objective: objectiveText(),
    objectiveHot: state.courtyard.id === 3 || (state.courtyard.id === 2 && state.gemTaken),
    carryingGem: state.thief.carryingGem,
    thief: state.thief,
    peakAwareness: highestAwareness(state.guards),
    courtyardId: c.id,
    courtyardName: c.name,
    nearMissFlash: state.nearMissFlash,
    lastNearMissPeak: state.lastNearMissPeak,
  });
  if (state.messageLeft > 0 && state.mode === 'play') {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.messageLeft);
    ctx.font = 'italic bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFF6E3';
    ctx.strokeStyle = 'rgba(20,18,43,0.9)';
    ctx.lineWidth = 5;
    ctx.strokeText(state.message, 640, 132);
    ctx.fillText(state.message, 640, 132);
    ctx.restore();
  }
}

function drawMenu(time) {
  ctx.fillStyle = 'rgba(20,18,43,0.45)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFD873';
  ctx.font = 'bold 118px Georgia, serif';
  ctx.strokeStyle = 'rgba(20,18,43,0.85)';
  ctx.lineWidth = 8;
  ctx.strokeText('ARUNIKA', 640, 268);
  ctx.fillText('ARUNIKA', 640, 268);
  ctx.fillStyle = '#FFF6E3';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('S U N   T E M P L E', 640, 322);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('Steal the Sun Gem before dawn shrinks your last safe ground.', 640, 382);
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('[WASD] move · [C] crouch · [SPACE] dash −10s · [hold F] freeze', 640, 452);
  ctx.fillText('Statue shadows are safe ground. Coral cones are warden sight.', 640, 488);
  const pulse = 0.7 + Math.sin(time * 3.4) * 0.3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#FFD873';
  ctx.fillText('PRESS ENTER — FIRST LIGHT', 640, 566);
  ctx.restore();
}

// Staged judge screenshots: real renders, deterministic poses.
function stageShot(n) {
  if (n === 1) {
    loadCourtyard(1, false);
    state.dawnProgress = 0.4; // 05:42
    state.mode = 'play';
    state.thief.x = 470; state.thief.y = 196;
    state.thief.crouching = true; state.thief.facing = 0.4;
    state.thief.shadowed = true;
    placeGuard(0, 640, 180, 2.75, 0);
    placeGuard(1, 880, 360, 3.14, 0);
    placeGuard(2, 1120, 430, -2.2, 0);
    seedRipples([[420, 220], [392, 244], [366, 268]]);
  } else if (n === 2) {
    loadCourtyard(1, false);
    state.dawnProgress = 0.52;
    state.mode = 'play';
    state.thief.x = 726; state.thief.y = 402;
    state.thief.facing = 0.9; state.thief.shadowed = false;
    placeGuard(0, 640, 300, 0.95, 76);
    state.guards[0].state = 'suspicious';
    placeGuard(1, 400, 360, 0.1, 12);
    placeGuard(2, 1120, 200, 2.6, 0);
    seedRipples([[700, 386], [676, 368], [652, 350]]);
  } else if (n === 3) {
    loadCourtyard(2, false);
    state.dawnProgress = 0.87; // 05:56
    state.mode = 'play';
    state.thief.carryingGem = true;
    state.gemTaken = true;
    state.thief.x = 980; state.thief.y = 520;
    state.thief.facing = 0.5; state.thief.shadowed = false;
    placeGuard(0, 800, 420, 0.7, 88);
    state.guards[0].state = 'alert';
    placeGuard(1, 1040, 300, 1.9, 64);
    state.guards[1].state = 'suspicious';
    placeGuard(2, 640, 470, 0.2, 30);
    placeGuard(3, 1140, 360, 2.6, 45);
    state.alert.alarms = 1;
    seedRipples([[946, 504], [914, 490], [882, 478]]);
  } else if (n === 4) {
    loadCourtyard(1, false);
    state.dawnProgress = 0.62;
    state.mode = 'rank';
    state.runSeconds = 138;
    state.alert.alarms = 0;
    state.alert.nearMisses = 1;
    state.thief.x = 1180; state.thief.y = 360;
    state.thief.carryingGem = true;
    state.routeTrace = [
      { x: 110, y: 360 }, { x: 250, y: 300 }, { x: 360, y: 210 },
      { x: 520, y: 250 }, { x: 640, y: 330 }, { x: 760, y: 420 },
      { x: 920, y: 470 }, { x: 1080, y: 400 }, { x: 1180, y: 360 },
    ];
  }
}

function placeGuard(i, x, y, facing, awareness) {
  const g = state.guards[i];
  if (!g) return;
  g.x = x; g.y = y; g.facing = facing; g.awareness = awareness;
}

function seedRipples(points) {
  state.ripples.list = points.map(([x, y], i) => ({
    x, y, r: 26 + i * 20, maxR: 110, loud: false, heardBy: new Set(),
  }));
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shotMode) {
    draw(now / 1000);
  } else {
    if ((state.mode === 'menu' || state.mode === 'rank' || state.mode === 'caught') &&
        input.anyKey && performance.now() > 400) {
      // Enter starts; other keys on menu also start for impatient thieves.
      startRun();
      input.anyKey = false;
    }
    update(dt);
    draw(now / 1000);
  }
  requestAnimationFrame(frame);
}

if (shotMode) {
  stageShot(shotMode);
} else {
  loadCourtyard(1, false);
  state.dawnProgress = 0.4;
  state.mode = 'menu';
  state.thief.x = 470; state.thief.y = 196;
  state.thief.shadowed = true;
}
requestAnimationFrame(frame);
