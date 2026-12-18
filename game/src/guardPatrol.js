// guardPatrol.js — wardens walk learnable routes, pause, and scan.
// Each route point carries the facing the warden holds while paused, so a
// patient player can memorise exactly when a corridor is safe. The forecast
// helper tells the HUD when the next turn comes (TURN 1.8s).

import { angleGap, CONE } from './visionCone.js';

export function makeGuard(spec) {
  const first = spec.route[0];
  return {
    name: spec.name,
    route: spec.route,
    speed: spec.speed,
    x: first.x,
    y: first.y,
    facing: first.face ?? 0,
    targetIndex: 1 % spec.route.length,
    pauseLeft: first.pause ?? 1,
    awareness: 0,
    state: 'patrol', // patrol | suspicious | alert | search
    lastSeen: null,
    searchLeft: 0,
    stepPhase: Math.random() * Math.PI * 2,
  };
}

function turnToward(guard, desired, dt, speed = CONE.turnSpeed) {
  const gap = angleGap(desired, guard.facing);
  const step = Math.sign(gap) * Math.min(Math.abs(gap), speed * dt);
  guard.facing += step;
  return Math.abs(gap) < 0.03;
}

export function updateGuard(guard, dt, thief, alert) {
  guard.stepPhase += dt * (guard.state === 'alert' ? 11 : 7);
  if (guard.state === 'alert' && alert.chaseTarget) {
    const t = alert.chaseTarget;
    const dx = t.x - guard.x;
    const dy = t.y - guard.y;
    const dist = Math.hypot(dx, dy);
    turnToward(guard, Math.atan2(dy, dx), dt, 3.4);
    if (dist > 30) {
      guard.x += (dx / dist) * guard.speed * 1.55 * dt;
      guard.y += (dy / dist) * guard.speed * 1.55 * dt;
    }
    return;
  }
  if (guard.state === 'search' && guard.lastSeen) {
    const t = guard.lastSeen;
    const dx = t.x - guard.x;
    const dy = t.y - guard.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 26) {
      turnToward(guard, Math.atan2(dy, dx), dt, 3);
      guard.x += (dx / dist) * guard.speed * 1.2 * dt;
      guard.y += (dy / dist) * guard.speed * 1.2 * dt;
    } else {
      guard.searchLeft -= dt;
      guard.facing += Math.sin(guard.searchLeft * 2.2) * dt * 1.6;
      if (guard.searchLeft <= 0) {
        guard.state = 'patrol';
        guard.awareness = Math.min(guard.awareness, 30);
      }
    }
    return;
  }
  // Patrol: pause and scan at route points, walk between them.
  const target = guard.route[guard.targetIndex];
  if (guard.pauseLeft > 0) {
    guard.pauseLeft -= dt;
    const scan = (target.face ?? guard.facing) +
      Math.sin((target.pause - guard.pauseLeft) * 1.5) * 0.38;
    turnToward(guard, scan, dt, 1.7);
    if (guard.pauseLeft <= 0) {
      guard.targetIndex = (guard.targetIndex + 1) % guard.route.length;
    }
    return;
  }
  const dx = target.x - guard.x;
  const dy = target.y - guard.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 8) {
    guard.pauseLeft = target.pause ?? 1.2;
    return;
  }
  turnToward(guard, Math.atan2(dy, dx), dt, 3);
  guard.x += (dx / dist) * guard.speed * dt;
  guard.y += (dy / dist) * guard.speed * dt;
}

export function secondsUntilTurn(guard) {
  if (guard.state !== 'patrol') return null;
  if (guard.pauseLeft > 0) return guard.pauseLeft;
  const target = guard.route[guard.targetIndex];
  const dist = Math.hypot(target.x - guard.x, target.y - guard.y);
  return dist / guard.speed;
}

export function guardForecastText(guard) {
  if (guard.state === 'alert') return 'CHASING';
  if (guard.state === 'search') return 'SEARCHING';
  if (guard.state === 'suspicious') return 'SUSPICIOUS';
  const s = secondsUntilTurn(guard);
  return `TURN ${s.toFixed(1)}s`;
}
