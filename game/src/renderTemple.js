// renderTemple.js — a bright sandstone courtyard at dawn, readable shrunk.
// Cream floor tiles, teal pools, magenta bougainvillea on the framing walls
// only, statues with carved faces, a gold altar for the Sun Gem, and a river
// boat at the exit. Everything is drawn from shapes; no image assets.

import { PALETTE } from './palette.js';

export function drawFloor(ctx, w, h, dawnProgress) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, PALETTE.sandstone);
  grad.addColorStop(1, dawnProgress > 0.6 ? '#F3DFB4' : PALETTE.sandstoneDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(185,155,107,0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y <= h; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  // Warm dawn wash from the east edge.
  const wash = ctx.createLinearGradient(w, 0, w * 0.35, 0);
  wash.addColorStop(0, `rgba(255,170,80,${0.16 + dawnProgress * 0.2})`);
  wash.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
}

export function drawFrame(ctx, w, h) {
  ctx.fillStyle = '#8A6B45';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillRect(0, h - 26, w, 26);
  ctx.fillRect(0, 0, 26, h);
  ctx.fillRect(w - 26, 0, 26, h);
  // Bougainvillea clusters spilling over the framing walls.
  const clusters = [];
  for (let x = 40; x < w; x += 92) clusters.push([x, 14], [x + 44, h - 14]);
  for (let y = 60; y < h; y += 104) clusters.push([14, y], [w - 14, y + 50]);
  for (const [cx, cy] of clusters) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 13, cy + Math.sin(a) * 8, 9, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? PALETTE.bougainvillea : PALETTE.bougainvilleaDark;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#E85D8F';
    ctx.fill();
  }
}

export function drawPool(ctx, pool, time) {
  ctx.fillStyle = PALETTE.pool;
  roundRect(ctx, pool.x, pool.y, pool.w, pool.h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.stoneEdge;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const yy = pool.y + 16 + i * ((pool.h - 28) / 2);
    ctx.beginPath();
    for (let x = pool.x + 12; x < pool.x + pool.w - 12; x += 8) {
      const wave = Math.sin((x + time * 60 + i * 40) * 0.05) * 2.4;
      if (x === pool.x + 12) ctx.moveTo(x, yy + wave);
      else ctx.lineTo(x, yy + wave);
    }
    ctx.stroke();
  }
  // Lotus pads.
  ctx.fillStyle = '#3E9B6B';
  for (const [lx, ly] of [[0.25, 0.4], [0.62, 0.62], [0.82, 0.3]]) {
    ctx.beginPath();
    ctx.arc(pool.x + pool.w * lx, pool.y + pool.h * ly, 11, 0.4, Math.PI * 1.85);
    ctx.lineTo(pool.x + pool.w * lx, pool.y + pool.h * ly);
    ctx.fill();
  }
}

export function drawHedge(ctx, hedge) {
  ctx.fillStyle = PALETTE.hedgeDark;
  roundRect(ctx, hedge.x, hedge.y, hedge.w, hedge.h, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.hedge;
  const step = 22;
  for (let x = hedge.x + 12; x < hedge.x + hedge.w; x += step) {
    for (let y = hedge.y + 12; y < hedge.y + hedge.h; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawWall(ctx, wall) {
  ctx.fillStyle = '#C8A878';
  ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
  ctx.fillStyle = '#E3CB9E';
  ctx.fillRect(wall.x, wall.y, wall.w, 7);
  ctx.strokeStyle = PALETTE.stoneEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
}

export function drawStatue(ctx, statue) {
  const cx = statue.x + statue.w / 2;
  const cy = statue.y + statue.h / 2;
  // Stepped plinth.
  ctx.fillStyle = '#B99B6B';
  ctx.fillRect(statue.x - 6, statue.y - 6, statue.w + 12, statue.h + 12);
  ctx.fillStyle = '#D9BE8E';
  ctx.fillRect(statue.x, statue.y, statue.w, statue.h);
  // Seated guardian figure, big enough to read at thumbnail size.
  ctx.fillStyle = '#6E5A8E';
  ctx.beginPath();
  ctx.arc(cx, cy - 8, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57467A';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 14, 21, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Crown spikes and calm closed eyes.
  ctx.fillStyle = PALETTE.gold;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx - 5, cy - 20);
    ctx.lineTo(cx + dx, cy - 34);
    ctx.lineTo(cx + dx + 5, cy - 20);
    ctx.fill();
  }
  ctx.strokeStyle = '#2E2450';
  ctx.lineWidth = 2.4;
  for (const dx of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy - 10, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
}

export function drawGemAltar(ctx, gem, time, taken) {
  const { x, y } = gem;
  ctx.fillStyle = '#B99B6B';
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 52, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D9BE8E';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 42, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  if (taken) return;
  const bob = Math.sin(time * 2.4) * 4;
  const glow = ctx.createRadialGradient(x, y - 22 + bob, 4, x, y - 22 + bob, 84);
  glow.addColorStop(0, 'rgba(255,216,115,0.9)');
  glow.addColorStop(1, 'rgba(255,216,115,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 22 + bob, 84, 0, Math.PI * 2);
  ctx.fill();
  // Faceted sun gem, large enough to be the cover's focal point.
  ctx.fillStyle = PALETTE.goldBright;
  ctx.beginPath();
  ctx.moveTo(x, y - 62 + bob);
  ctx.lineTo(x + 28, y - 22 + bob);
  ctx.lineTo(x, y + 8 + bob);
  ctx.lineTo(x - 28, y - 22 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#B97A1E';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 22 + bob);
  ctx.lineTo(x + 28, y - 22 + bob);
  ctx.moveTo(x, y - 62 + bob);
  ctx.lineTo(x, y + 8 + bob);
  ctx.stroke();
}

export function drawExit(ctx, exit, time, open) {
  const { x, y, w, h } = exit;
  if (exit.label === 'BOAT') {
    // River strip and a waiting boat with sail and lantern.
    ctx.fillStyle = PALETTE.pool;
    ctx.fillRect(x - 10, y - 26, w + 36, h + 52);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 2, y + 6 + i * 34);
      ctx.lineTo(x + w + 18, y + 6 + i * 34);
      ctx.stroke();
    }
    ctx.fillStyle = '#8A5A33';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h / 2);
    ctx.quadraticCurveTo(x + w / 2, y + h + 6, x + w + 6, y + h / 2);
    ctx.quadraticCurveTo(x + w / 2, y + h - 26, x + 2, y + h / 2);
    ctx.fill();
    ctx.strokeStyle = '#5C3A21';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#5C3A21';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h - 8);
    ctx.lineTo(x + w / 2, y - 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.paper;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + 3, y - 10);
    ctx.lineTo(x + w / 2 + 40, y + h / 2);
    ctx.lineTo(x + w / 2 + 3, y + h - 14);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 16, y + h / 2 - 14, 7, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fill();
  } else {
    ctx.fillStyle = open ? '#3E9B6B' : '#8A6B45';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(x + 8, y + 8, w - 16, 8);
    ctx.fillRect(x + 8, y + h - 16, w - 16, 8);
  }
  const pulse = 0.65 + Math.sin(time * 3) * 0.35;
  const labelText = open ? `EXIT · ${exit.label}` : exit.label;
  ctx.font = 'bold 15px system-ui, sans-serif';
  const labelW = ctx.measureText(labelText).width + 28;
  const labelX = Math.max(34, Math.min(1280 - 34 - labelW, x + w / 2 - labelW / 2));
  ctx.save();
  ctx.globalAlpha = open ? pulse : 0.45;
  ctx.fillStyle = open ? '#0E6E5C' : '#5C4A33';
  roundRect(ctx, labelX, y - 34, labelW, 26, 13);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(labelText, labelX + labelW / 2, y - 16);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
