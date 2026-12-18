// inputKeys.js — keyboard and mouse, one plain state object.
// WASD/arrows move, C or Ctrl crouches, Space dashes, holding F freezes,
// mouse click sets a walk-to point for players who prefer pointing.

export function makeInput(canvas) {
  const keys = new Set();
  const input = {
    moveX: 0, moveY: 0, crouch: false, dash: false, freeze: false,
    clickTarget: null, anyKey: false,
  };
  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    input.anyKey = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.clickTarget = {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
    input.anyKey = true;
  });

  input.poll = (thief) => {
    let mx = 0;
    let my = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
    if ((mx || my) && input.clickTarget) input.clickTarget = null;
    if (!mx && !my && input.clickTarget && thief) {
      const dx = input.clickTarget.x - thief.x;
      const dy = input.clickTarget.y - thief.y;
      if (Math.hypot(dx, dy) < 12) {
        input.clickTarget = null;
      } else {
        mx = Math.sign(dx);
        my = Math.sign(dy);
        if (Math.abs(dx) < 14) mx = 0;
        if (Math.abs(dy) < 14) my = 0;
      }
    }
    input.moveX = mx;
    input.moveY = my;
    input.crouch = keys.has('KeyC') || keys.has('ControlLeft') || keys.has('ShiftLeft');
    input.dash = keys.has('Space');
    input.freeze = keys.has('KeyF');
    return input;
  };
  return input;
}
