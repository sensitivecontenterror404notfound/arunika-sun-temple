// dawnShadows.js — statue shadows are the safe ground, and dawn eats them.
// As dawnProgress rises 0 -> 1 the sun climbs: every shadow shortens and
// swings, so cover the player trusted a minute ago is gone. A dashed gold
// recede line shows where each shadow's edge will be in 15 seconds.

export function sunDirection(dawnProgress) {
  // Sun rises in the east (right) and climbs: shadows point west-northwest
  // early, shortening and rotating toward west as the sun gets higher.
  const angle = Math.PI + 0.55 - dawnProgress * 0.45; // shadow direction
  const lengthScale = 1 - dawnProgress * 0.65;
  return { dx: Math.cos(angle), dy: Math.sin(angle) * 0.62, lengthScale };
}

export function shadowPolygon(blocker, dawnProgress) {
  // blocker: {x, y, w, h, shadowLength} — a statue base or wall block.
  // The far edge tapers slightly, like a real long dawn shadow.
  const sun = sunDirection(dawnProgress);
  const len = blocker.shadowLength * sun.lengthScale;
  const ox = sun.dx * len;
  const oy = sun.dy * len;
  const { x, y, w, h } = blocker;
  const taper = Math.min(16, h * 0.22);
  return [
    { x, y },
    { x: x + w, y },
    { x: x + w + ox, y: y + oy + taper },
    { x: x + w + ox, y: y + h + oy - taper },
    { x: x + ox, y: y + h + oy },
    { x, y: y + h },
  ];
}

export function recedePolygon(blocker, dawnProgress, campaignSeconds) {
  // Where this shadow's boundary will sit 15 seconds from now.
  const ahead = Math.min(1, dawnProgress + 15 / campaignSeconds);
  return shadowPolygon(blocker, ahead);
}

export function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const crosses = (yi > py) !== (yj > py) &&
      px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function isShadowed(px, py, blockers, dawnProgress) {
  for (const blocker of blockers) {
    if (pointInPolygon(px, py, shadowPolygon(blocker, dawnProgress))) {
      return true;
    }
  }
  return false;
}

export function drawShadow(ctx, blocker, dawnProgress, fillStyle) {
  const poly = shadowPolygon(blocker, dawnProgress);
  ctx.beginPath();
  ctx.moveTo(poly[0].x, poly[0].y);
  for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  return poly;
}

export function drawRecedeLine(ctx, blocker, dawnProgress, campaignSeconds) {
  const poly = recedePolygon(blocker, dawnProgress, campaignSeconds);
  ctx.beginPath();
  ctx.moveTo(poly[0].x, poly[0].y);
  for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
  ctx.closePath();
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(242,179,61,0.75)';
  ctx.stroke();
  ctx.restore();
}
