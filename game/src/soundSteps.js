// soundSteps.js — synthesised footsteps, alarm sting, gem chime.
// No audio assets: every sound is a short WebAudio envelope, started only
// after the player's first key press so browsers allow it.

let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function tone(freq, seconds, type, gain, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  }
  env.gain.setValueAtTime(gain, ctx.currentTime);
  env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(env).connect(master);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

export function footstepSound(loud) {
  tone(loud ? 140 : 190, 0.09, 'sine', loud ? 0.22 : 0.1, 80);
}

export function suspiciousSound() {
  tone(620, 0.14, 'triangle', 0.16, 840);
}

export function alarmSound() {
  tone(880, 0.32, 'square', 0.14, 660);
  setTimeout(() => tone(880, 0.32, 'square', 0.14, 660), 180);
}

export function gemSound() {
  tone(1046, 0.22, 'sine', 0.2);
  setTimeout(() => tone(1568, 0.3, 'sine', 0.18), 110);
}

export function caughtSound() {
  tone(220, 0.6, 'sawtooth', 0.16, 90);
}

export function dawnBirds(dawnProgress) {
  if (Math.random() < dawnProgress * 0.01) {
    tone(2400 + Math.random() * 800, 0.12, 'sine', 0.04, 3200);
  }
}
