// footstepRipple.js — footsteps you can see, and wardens can hear.
// Walking sheds soft rings, dashing sheds loud ones, crouching almost none.
// A ring that reaches a warden nudges awareness and turns their head, so
// noise is a route-planning decision, not decoration.

export const NOISE = {
  walkRadius: 92,
  dashRadius: 190,
  crouchRadius: 34,
  walkEvery: 0.34,
  dashEvery: 0.16,
  crouchEvery: 0.5,
};

export function makeRipples() {
  return { list: [], sinceLast: 0 };
}

export function emitFootsteps(ripples, thief, dt) {
  ripples.sinceLast += dt;
  if (!thief.moving) return;
  const every = thief.dashing ? NOISE.dashEvery
    : thief.crouching ? NOISE.crouchEvery
    : NOISE.walkEvery;
  const radius = thief.dashing ? NOISE.dashRadius
    : thief.crouching ? NOISE.crouchRadius
    : NOISE.walkRadius;
  if (ripples.sinceLast >= every) {
    ripples.sinceLast = 0;
    ripples.list.push({
      x: thief.x, y: thief.y, r: 8, maxR: radius,
      loud: thief.dashing, heardBy: new Set(),
    });
  }
}

export function updateRipples(ripples, guards, dt) {
  for (const ripple of ripples.list) {
    ripple.r += dt * 240;
    for (const guard of guards) {
      if (ripple.heardBy.has(guard.name)) continue;
      const dist = Math.hypot(guard.x - ripple.x, guard.y - ripple.y);
      if (dist <= ripple.r && dist <= ripple.maxR) {
        ripple.heardBy.add(guard.name);
        if (guard.state === 'patrol') {
          guard.awareness = Math.min(60, guard.awareness + (ripple.loud ? 26 : 12));
          guard.lastSeen = { x: ripple.x, y: ripple.y };
          if (guard.awareness >= 38) guard.state = 'suspicious';
        }
      }
    }
  }
  ripples.list = ripples.list.filter((r) => r.r < r.maxR);
}

export function drawRipples(ctx, ripples) {
  for (const ripple of ripples.list) {
    const fade = 1 - ripple.r / ripple.maxR;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.r, 0, Math.PI * 2);
    ctx.strokeStyle = ripple.loud
      ? `rgba(255,120,60,${0.55 * fade})`
      : `rgba(35,32,58,${0.4 * fade})`;
    ctx.lineWidth = ripple.loud ? 3 : 2;
    ctx.stroke();
  }
}
