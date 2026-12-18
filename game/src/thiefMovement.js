// thiefMovement.js — walk, crouch, freeze, or dash at a price.
// Dash is fast and loud and burns ten seconds of dawn; freezing in shadow
// nearly stops awareness filling. The choice is made in the arena, in real
// time, with the costs printed on the bottom bar.

export const THIEF = {
  radius: 17,
  walkSpeed: 168,
  crouchSpeed: 92,
  dashSpeed: 430,
  dashSeconds: 0.34,
  dashDawnCost: 10, // seconds of sunrise burned per dash
  dashCooldown: 1.1,
};

export function makeThief(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    facing: -Math.PI / 2,
    crouching: false,
    frozen: false,
    dashing: false,
    dashLeft: 0,
    dashCooldownLeft: 0,
    shadowed: false,
    carryingGem: false,
    stepPhase: 0,
    moving: false,
  };
}

function circleHitsRect(x, y, r, rect) {
  const cx = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const cy = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  return Math.hypot(x - cx, y - cy) < r;
}

export function updateThief(thief, input, dt, colliders, bounds) {
  thief.crouching = input.crouch;
  thief.frozen = input.freeze && !input.moveX && !input.moveY;
  thief.dashCooldownLeft = Math.max(0, thief.dashCooldownLeft - dt);

  let dawnCost = 0;
  if (input.dash && thief.dashCooldownLeft <= 0 && (input.moveX || input.moveY)) {
    thief.dashing = true;
    thief.dashLeft = THIEF.dashSeconds;
    thief.dashCooldownLeft = THIEF.dashCooldown;
    dawnCost = THIEF.dashDawnCost;
  }
  if (thief.dashLeft > 0) {
    thief.dashLeft -= dt;
    if (thief.dashLeft <= 0) thief.dashing = false;
  }

  const speed = thief.dashing ? THIEF.dashSpeed
    : thief.crouching ? THIEF.crouchSpeed
    : THIEF.walkSpeed;
  const len = Math.hypot(input.moveX, input.moveY) || 1;
  const vx = (input.moveX / len) * speed;
  const vy = (input.moveY / len) * speed;
  thief.moving = Boolean(input.moveX || input.moveY) && !thief.frozen;

  if (thief.moving) {
    thief.facing = Math.atan2(vy, vx);
    thief.stepPhase += dt * (thief.dashing ? 16 : thief.crouching ? 6 : 10);
    const nx = thief.x + vx * dt;
    const ny = thief.y + vy * dt;
    if (!colliders.some((r) => circleHitsRect(nx, thief.y, THIEF.radius, r))) {
      thief.x = nx;
    }
    if (!colliders.some((r) => circleHitsRect(thief.x, ny, THIEF.radius, r))) {
      thief.y = ny;
    }
    thief.x = Math.max(bounds.x + THIEF.radius, Math.min(bounds.x + bounds.w - THIEF.radius, thief.x));
    thief.y = Math.max(bounds.y + THIEF.radius, Math.min(bounds.y + bounds.h - THIEF.radius, thief.y));
  }
  return dawnCost;
}
