// hudDawnClock.js — three big edge blocks, centre kept clean.
// Top-left: sunrise arc with a huge clock. Top-centre: objective banner.
// Top-right: stealth status pill and courtyard progress. Bottom bar carries
// the real-time choice hints with their numeric costs.

import { PALETTE, dawnClockText } from './palette.js';
import { roundRect } from './renderTemple.js';

export function drawHud(ctx, state) {
  drawDawnClock(ctx, state.dawnProgress);
  drawObjective(ctx, state);
  drawStatusPill(ctx, state);
  drawBottomHints(ctx, state);
}

function drawDawnClock(ctx, dawnProgress) {
  const x = 44;
  const y = 44;
  const r = 34;
  ctx.fillStyle = 'rgba(20,18,43,0.82)';
  roundRect(ctx, x - 14, y - 14, 196, 76, 16);
  ctx.fill();
  // Sun arc filling as dawn rises; red zone near full sunrise.
  ctx.beginPath();
  ctx.arc(x + 30, y + 26, r, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 30, y + 26, r, Math.PI, Math.PI + dawnProgress * Math.PI);
  ctx.strokeStyle = dawnProgress > 0.85 ? '#E03131' : PALETTE.gold;
  ctx.stroke();
  const sunA = Math.PI + dawnProgress * Math.PI;
  ctx.beginPath();
  ctx.arc(x + 30 + Math.cos(sunA) * r, y + 26 + Math.sin(sunA) * r, 9, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(dawnClockText(dawnProgress), x + 76, y + 30);
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillStyle = '#FFD873';
  ctx.fillText('SUNRISE 06:00', x + 78, y + 50);
}

function drawObjective(ctx, state) {
  const text = state.objective;
  ctx.font = 'bold 22px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 56;
  const x = 640 - w / 2;
  ctx.fillStyle = state.objectiveHot ? 'rgba(224,49,49,0.9)' : 'rgba(20,18,43,0.82)';
  roundRect(ctx, x, 30, w, 44, 22);
  ctx.fill();
  if (state.carryingGem) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.moveTo(x + 26, 40);
    ctx.lineTo(x + 36, 52);
    ctx.lineTo(x + 26, 64);
    ctx.lineTo(x + 16, 52);
    ctx.fill();
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640 + (state.carryingGem ? 12 : 0), 59);
}

function drawStatusPill(ctx, state) {
  const label = state.thief.shadowed
    ? 'SHADOWED 0%'
    : state.peakAwareness > 70
      ? `${Math.round(state.peakAwareness)}% ALERT`
      : state.peakAwareness > 5
        ? `${Math.round(state.peakAwareness)}% SEEN`
        : 'UNSEEN';
  ctx.font = 'bold 24px system-ui, sans-serif';
  const w = Math.max(190, ctx.measureText(label).width + 44);
  const x = 1280 - 44 - w;
  ctx.fillStyle = state.thief.shadowed
    ? 'rgba(16,20,46,0.9)'
    : state.peakAwareness > 70
      ? 'rgba(224,49,49,0.92)'
      : 'rgba(20,18,43,0.82)';
  roundRect(ctx, x, 30, w, 46, 23);
  ctx.fill();
  ctx.strokeStyle = state.thief.shadowed ? 'rgba(160,170,255,0.9)' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, 61);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(20,18,43,0.85)';
  const prog = `COURTYARD ${state.courtyardId}/3 · ${state.courtyardName.toUpperCase()}`;
  const pw = ctx.measureText(prog).width + 28;
  roundRect(ctx, 1280 - 44 - pw, 86, pw, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#FFD873';
  ctx.fillText(prog, 1280 - 44 - pw / 2, 105);
}

function drawBottomHints(ctx, state) {
  const hints = '[WASD] MOVE   [C] CROUCH   [SPACE] DASH −10s   [HOLD F] FREEZE';
  ctx.font = 'bold 16px system-ui, sans-serif';
  const w = ctx.measureText(hints).width + 44;
  ctx.fillStyle = 'rgba(20,18,43,0.78)';
  roundRect(ctx, 640 - w / 2, 720 - 52, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#FFF6E3';
  ctx.textAlign = 'center';
  ctx.fillText(hints, 640, 720 - 30);
  if (state.nearMissFlash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.nearMissFlash);
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillStyle = '#F08C00';
    ctx.strokeStyle = 'rgba(20,18,43,0.9)';
    ctx.lineWidth = 6;
    const text = `NEAR MISS ${Math.round(state.lastNearMissPeak)}%`;
    ctx.strokeText(text, 640, 150);
    ctx.fillText(text, 640, 150);
    ctx.restore();
  }
}
