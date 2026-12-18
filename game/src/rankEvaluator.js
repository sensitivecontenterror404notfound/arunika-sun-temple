// rankEvaluator.js — the debrief stamp: GHOST, S, A, or B.
// Zero alarms and a fast dawn earns GHOST; every alarm and near miss is
// counted in the open, so the rank screen proves depth at a glance.

export function evaluateRank(run) {
  const { alarms, nearMisses, seconds, caught } = run;
  if (caught) {
    return { stamp: 'CAUGHT', grade: '—', line: 'The wardens keep the Sun Gem tonight.' };
  }
  if (alarms === 0 && nearMisses <= 1) {
    return { stamp: 'GHOST', grade: 'S', line: 'No warden ever knew you were there.' };
  }
  if (alarms === 0) {
    return { stamp: 'UNSEEN', grade: 'S', line: 'Seen by shadows only. The gem is yours.' };
  }
  if (alarms <= 1 && seconds < 300) {
    return { stamp: 'DAWN THIEF', grade: 'A', line: 'One shout, then river mist. Clean enough.' };
  }
  if (alarms <= 3) {
    return { stamp: 'SHADOW RUNNER', grade: 'B', line: 'Loud at the edges, gone by sunrise.' };
  }
  return { stamp: 'STORM IN THE COURT', grade: 'C', line: 'You escaped. The temple will talk of it.' };
}

export function formatRunTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function drawRankCard(ctx, run, routeTrace) {
  const rank = evaluateRank(run);
  ctx.fillStyle = 'rgba(20,18,43,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  // Route trace across the lit courtyard, above the dim, behind the card.
  if (routeTrace && routeTrace.length > 1) {
    ctx.save();
    ctx.setLineDash([3, 9]);
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,216,115,0.95)';
    ctx.beginPath();
    routeTrace.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(255,246,227,0.96)';
  ctx.beginPath();
  ctx.roundRect(340, 130, 600, 460, 28);
  ctx.fill();
  ctx.strokeStyle = '#B99B6B';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7A2E2E';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('ARUNIKA · SUN TEMPLE', 640, 196);
  ctx.fillStyle = '#23203A';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText(rank.stamp, 640, 300);
  ctx.fillStyle = '#B97A1E';
  ctx.font = 'bold 120px system-ui, sans-serif';
  ctx.fillText(rank.grade, 640, 428);
  ctx.fillStyle = '#23203A';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(
    `${run.alarms} ALERTS  •  ${formatRunTime(run.seconds)}  •  ${run.courtyardsDone}/3`,
    640, 492,
  );
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#5C4A33';
  ctx.fillText(rank.line, 640, 538);
}
