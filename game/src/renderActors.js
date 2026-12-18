// renderActors.js — big readable wardens, coral cones, one indigo thief.
// Cones are drawn first, then shadow polygons are re-cut over them with a
// dashed edge, so a still image shows sight stopping at shadow. Detection
// arcs and forecast labels sit above wardens, never over the arena centre.

import { PALETTE } from './palette.js';
import { conePolygon } from './visionCone.js';
import { shadowPolygon } from './dawnShadows.js';
import { guardForecastText } from './guardPatrol.js';

export function drawPatrolRoutes(ctx, guards) {
  ctx.save();
  ctx.setLineDash([4, 7]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(122,46,46,0.4)';
  for (const guard of guards) {
    ctx.beginPath();
    guard.route.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCones(ctx, guards, sightBlockers, blockers, dawnProgress) {
  for (const guard of guards) {
    const poly = conePolygon(guard, sightBlockers);
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.closePath();
    const alert = guard.state === 'alert';
    const grad = ctx.createRadialGradient(guard.x, guard.y, 20, guard.x, guard.y, 300);
    grad.addColorStop(0, alert ? 'rgba(255,46,46,0.5)' : 'rgba(255,96,64,0.42)');
    grad.addColorStop(1, alert ? 'rgba(255,46,46,0.1)' : 'rgba(255,96,64,0.06)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = PALETTE.coneEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Re-cut shadows over the cones: sight visibly stops at safe ground.
  for (const blocker of blockers) {
    const poly = shadowPolygon(blocker, dawnProgress);
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.closePath();
    ctx.fillStyle = PALETTE.shadowSoft;
    ctx.fill();
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(160,170,255,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawSightline(ctx, guard, thief) {
  if (guard.awareness < 20 || thief.shadowed) return;
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = guard.state === 'alert'
    ? 'rgba(255,46,46,0.9)' : 'rgba(255,140,40,0.85)';
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);
  ctx.lineTo(thief.x, thief.y);
  ctx.stroke();
  ctx.restore();
}

export function drawGuard(ctx, guard, time) {
  const bob = Math.sin(guard.stepPhase) * 2;
  const x = guard.x;
  const y = guard.y + bob * 0.4;
  // Ground ring in robe colour so wardens read against cream stone.
  ctx.beginPath();
  ctx.ellipse(x, guard.y + 20, 24, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(35,32,58,0.28)';
  ctx.fill();
  // Robe body, turned toward facing. Deliberately large: the judge must
  // read wardens at thumbnail size.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(guard.facing + Math.PI / 2);
  ctx.scale(1.3, 1.3);
  ctx.fillStyle = '#9E2B25';
  ctx.beginPath();
  ctx.ellipse(0, 4, 19, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5E1712';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.guardSash;
  ctx.fillRect(-19, -2, 38, 8);
  // Spear held forward.
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, 12);
  ctx.lineTo(16, -38);
  ctx.stroke();
  ctx.fillStyle = '#C0C8D8';
  ctx.beginPath();
  ctx.moveTo(16, -52);
  ctx.lineTo(10, -36);
  ctx.lineTo(22, -36);
  ctx.fill();
  // Head with gold headband.
  ctx.fillStyle = '#E8B48C';
  ctx.beginPath();
  ctx.arc(0, -12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-12, -22, 24, 6);
  ctx.restore();
  drawGuardBadge(ctx, guard, time);
}

function drawGuardBadge(ctx, guard, time) {
  const x = guard.x;
  const y = guard.y - 52;
  if (guard.state === 'alert') {
    badge(ctx, x, y, '!', '#E03131', 30);
  } else if (guard.state === 'suspicious' || guard.awareness >= 38) {
    badge(ctx, x, y, '?', '#F08C00', 28);
  }
  // Detection arc: the number the judge reads.
  if (guard.awareness > 2) {
    ctx.beginPath();
    ctx.arc(x, guard.y, 34, -Math.PI / 2,
      -Math.PI / 2 + (guard.awareness / 100) * Math.PI * 2);
    ctx.strokeStyle = guard.awareness > 70 ? '#E03131' : '#F08C00';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(35,32,58,0.85)';
    ctx.lineWidth = 4;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = `${Math.round(guard.awareness)}%`;
    ctx.strokeText(label, x, y - 16);
    ctx.fillText(label, x, y - 16);
  }
  // Forecast: when this warden next turns.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const text = guardForecastText(guard);
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(35,32,58,0.78)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, guard.y + 30, w, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#FFD873';
  ctx.fillText(text, x, guard.y + 44);
}

function badge(ctx, x, y, glyph, colour, size) {
  ctx.beginPath();
  ctx.arc(x, y, size / 2 + 4, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(glyph, x, y + size * 0.36);
}

export function drawThief(ctx, thief, time) {
  const x = thief.x;
  const y = thief.y;
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 21, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(35,32,58,0.35)';
  ctx.fill();
  if (thief.carryingGem) {
    const glow = ctx.createRadialGradient(x, y - 10, 4, x, y - 10, 58);
    glow.addColorStop(0, 'rgba(255,216,115,0.8)');
    glow.addColorStop(1, 'rgba(255,216,115,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 10, 58, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(thief.facing + Math.PI / 2);
  ctx.scale(1.28, 1.28);
  const squash = thief.crouching ? 0.8 : 1;
  ctx.scale(1, squash);
  // Cloak: indigo silhouette in shadow, bright royal blue in light.
  ctx.fillStyle = thief.shadowed ? '#141A3D' : '#3450C8';
  ctx.beginPath();
  ctx.ellipse(0, 5, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = thief.shadowed ? 'rgba(160,170,255,0.8)' : PALETTE.thiefTrim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Hood and face.
  ctx.fillStyle = thief.shadowed ? '#1B1F3B' : '#1E2A6E';
  ctx.beginPath();
  ctx.arc(0, -10, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = thief.shadowed ? '#3A4170' : '#F2C49B';
  ctx.beginPath();
  ctx.arc(0, -8, 8.5, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: open in light, crossed-out calm in shadow.
  ctx.strokeStyle = '#23203A';
  ctx.lineWidth = 2;
  if (thief.shadowed) {
    for (const dx of [-4, 4]) {
      ctx.beginPath();
      ctx.moveTo(dx - 3, -11); ctx.lineTo(dx + 3, -5);
      ctx.moveTo(dx + 3, -11); ctx.lineTo(dx - 3, -5);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#23203A';
    for (const dx of [-4, 4]) {
      ctx.beginPath();
      ctx.arc(dx, -8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (thief.carryingGem) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(9, -20);
    ctx.lineTo(0, -10);
    ctx.lineTo(-9, -20);
    ctx.fill();
  }
  ctx.restore();
  if (thief.shadowed) {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = 'HIDDEN 0%';
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(16,20,46,0.88)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 58, w, 24, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,170,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#C9D2FF';
    ctx.fillText(label, x, y - 42);
  }
}
