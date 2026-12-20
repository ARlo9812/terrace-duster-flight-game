// Terrace Duster — keyboard, mouse and touch input.
export function makeInput(canvas) {
  const input = { x: 0, y: 0, spray: false, boost: false, anyKey: false };
  const keys = new Set();
  const apply = () => {
    input.x = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    input.y = (keys.has('arrowup') || keys.has('w') ? 1 : 0) - (keys.has('arrowdown') || keys.has('s') ? 1 : 0);
    input.spray = keys.has(' ') || keys.has('x');
    input.boost = keys.has('shift');
  };
  addEventListener('keydown', e => {
    keys.add(e.key.toLowerCase()); input.anyKey = true; apply();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
  });
  addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); apply(); });
  let pointer = null;
  canvas.addEventListener('pointerdown', e => { pointer = { x: e.clientX, y: e.clientY }; input.spray = true; input.anyKey = true; });
  canvas.addEventListener('pointermove', e => {
    if (!pointer) return;
    input.x = Math.max(-1, Math.min(1, (e.clientX - pointer.x) / 90));
    input.y = Math.max(-1, Math.min(1, (pointer.y - e.clientY) / 90));
  });
  const release = () => { pointer = null; input.x = 0; input.y = 0; input.spray = keys.has(' '); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  return input;
}
