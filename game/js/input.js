// Keyboard and mouse state: held keys, fresh presses and pointer aim.
export function makeInput(canvas) {
  const input = {
    keys: new Set(), pressed: new Set(),
    mouse: { x: 640, y: 374, down: false, clicked: false, released: false },
    moveVector() {
      let x = 0, y = 0;
      if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
      if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
    },
    endFrame() { this.pressed.clear(); this.mouse.clicked = false; this.mouse.released = false; },
  };
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
    if (!e.repeat) input.pressed.add(k);
    input.keys.add(k);
  });
  addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  const place = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  };
  canvas.addEventListener('pointermove', place);
  canvas.addEventListener('pointerdown', (e) => { place(e); input.mouse.down = true; input.mouse.clicked = true; });
  addEventListener('pointerup', () => { if (input.mouse.down) input.mouse.released = true; input.mouse.down = false; });
  return input;
}
