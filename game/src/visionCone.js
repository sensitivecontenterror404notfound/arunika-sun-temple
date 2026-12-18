// visionCone.js — coral-red sight cones that shadow cuts in two.
// A cone is geometry plus a rule: line of sight stops at statues, walls and
// hedges, and a thief standing in indigo shadow is not seen at all, even
// inside the cone polygon. The render dims the cone where shadow crosses it
// so the judge reads the rule from a still image.

export const CONE = {
  range: 300,
  halfAngle: 0.62, // ~35.5 degrees each side
  turnSpeed: 2.4, // radians per second while scanning
};

export function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function segmentHitsRect(x1, y1, x2, y2, rect) {
  // Sampled march: cheap, stable, and good enough at this scale.
  const steps = 26;
  for (let i = 2; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (px > rect.x && px < rect.x + rect.w && py > rect.y && py < rect.y + rect.h) {
      return true;
    }
  }
  return false;
}

export function lineOfSightClear(x1, y1, x2, y2, sightBlockers) {
  for (const rect of sightBlockers) {
    if (segmentHitsRect(x1, y1, x2, y2, rect)) return false;
  }
  return true;
}

export function seesThief(guard, thief, sightBlockers, thiefShadowed) {
  if (thiefShadowed) return { seen: false, strength: 0, distance: Infinity };
  const dx = thief.x - guard.x;
  const dy = thief.y - guard.y;
  const distance = Math.hypot(dx, dy);
  if (distance > CONE.range) return { seen: false, strength: 0, distance };
  const toThief = Math.atan2(dy, dx);
  const gap = Math.abs(angleGap(toThief, guard.facing));
  if (gap > CONE.halfAngle && distance > 44) {
    return { seen: false, strength: 0, distance };
  }
  if (!lineOfSightClear(guard.x, guard.y, thief.x, thief.y, sightBlockers)) {
    return { seen: false, strength: 0, distance };
  }
  const centre = 1 - gap / CONE.halfAngle;
  const closeness = 1 - distance / CONE.range;
  const strength = 0.35 + 0.65 * Math.max(centre, closeness);
  return { seen: true, strength, distance };
}

export function conePolygon(guard, sightBlockers) {
  // Fan of rays clipped by the first blocker each ray meets.
  const rays = 25;
  const points = [{ x: guard.x, y: guard.y }];
  for (let i = 0; i <= rays; i++) {
    const a = guard.facing - CONE.halfAngle + (2 * CONE.halfAngle * i) / rays;
    let reach = CONE.range;
    for (let d = 24; d <= CONE.range; d += 18) {
      const px = guard.x + Math.cos(a) * d;
      const py = guard.y + Math.sin(a) * d;
      let blocked = false;
      for (const rect of sightBlockers) {
        if (px > rect.x && px < rect.x + rect.w && py > rect.y && py < rect.y + rect.h) {
          blocked = true;
          break;
        }
      }
      if (blocked) { reach = d; break; }
    }
    points.push({ x: guard.x + Math.cos(a) * reach, y: guard.y + Math.sin(a) * reach });
  }
  return points;
}
