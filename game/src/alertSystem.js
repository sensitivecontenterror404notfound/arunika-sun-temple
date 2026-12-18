// alertSystem.js — awareness fills, drains, and gives the thief a chance.
// Being glimpsed is not death: break line of sight or reach shadow and the
// meter falls. Only a full meter at close range raises the alarm and starts
// a chase; a near miss above 70% that decays is counted and celebrated.

export const ALERT = {
  fillPerSecond: 62,
  drainPerSecond: 26,
  shadowDrainBonus: 34,
  suspiciousAt: 38,
  nearMissAt: 70,
  alarmAt: 100,
  catchDistance: 34,
};

export function makeAlertState() {
  return {
    peak: 0,
    nearMisses: 0,
    alarms: 0,
    chaseTarget: null,
    wasNearMiss: false,
  };
}

export function updateAwareness(guard, sight, thief, dt, alert) {
  if (sight.seen) {
    const stance = thief.crouching ? 0.55 : thief.dashing ? 1.5 : 1;
    const frozen = thief.frozen ? 0.35 : 1;
    guard.awareness += ALERT.fillPerSecond * sight.strength * stance * frozen * dt;
    guard.lastSeen = { x: thief.x, y: thief.y };
  } else {
    const drain = ALERT.drainPerSecond + (thief.shadowed ? ALERT.shadowDrainBonus : 0);
    guard.awareness -= drain * dt;
  }
  guard.awareness = Math.max(0, Math.min(ALERT.alarmAt, guard.awareness));
  alert.peak = Math.max(alert.peak, guard.awareness);

  if (guard.awareness >= ALERT.alarmAt && guard.state !== 'alert') {
    guard.state = 'alert';
    alert.alarms += 1;
    alert.chaseTarget = { x: thief.x, y: thief.y };
  } else if (guard.state === 'alert') {
    if (sight.seen) {
      alert.chaseTarget = { x: thief.x, y: thief.y };
      guard.searchLeft = 3.2;
    } else {
      guard.searchLeft -= dt;
      if (guard.searchLeft <= 0) {
        guard.state = 'search';
        guard.searchLeft = 3.6;
        alert.chaseTarget = null;
      }
    }
  } else if (guard.awareness >= ALERT.suspiciousAt) {
    guard.state = 'suspicious';
  } else if (guard.state === 'suspicious' && guard.awareness < 14) {
    guard.state = 'patrol';
  }

  const near = guard.awareness >= ALERT.nearMissAt && guard.state !== 'alert';
  if (near) alert.wasNearMiss = true;
  if (alert.wasNearMiss && guard.awareness < 30 && guard.state !== 'alert') {
    alert.nearMisses += 1;
    alert.wasNearMiss = false;
    alert.lastNearMissAt = performance.now();
  }
  return guard.awareness;
}

export function thiefCaught(guards, thief) {
  for (const guard of guards) {
    const dist = Math.hypot(guard.x - thief.x, guard.y - thief.y);
    if (dist < ALERT.catchDistance && !thief.shadowed) return guard;
    if (guard.state === 'alert' && dist < ALERT.catchDistance + 8) return guard;
  }
  return null;
}

export function highestAwareness(guards) {
  return guards.reduce((m, g) => Math.max(m, g.awareness), 0);
}
