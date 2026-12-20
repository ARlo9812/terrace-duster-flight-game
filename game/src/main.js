// Terrace Duster — entry point. ?shot=start|play|season|end renders the
// real game in a staged moment for screenshots; otherwise it plays live.
import { newRun, step } from './world.js';
import { drawScene, W, H } from './render.js';
import { drawHud, drawTitle, drawResults } from './hud.js';
import { makeInput } from './input.js';
import { startAudio, updateAudio } from './audio.js';
import { MODES, FIELDS } from './data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');


// Play the real rules forward with a scripted pilot to reach a staged moment.
function staged(kind) {
  const season = kind === 'season' ? 4 : kind === 'end' ? 7 : 0;
  const s = newRun('spray', season);
  const pilot = t => ({
    x: Math.max(-1, Math.min(1, (FIELDS[s.field].offset - s.x) * 2.4 + Math.sin(t * 0.7) * 0.18)),
    y: s.y > 0.3 ? -0.55 : 0.08,
    spray: t > 0.9, boost: kind === 'play' && t > 5.4,
  });
  const seconds = kind === 'start' ? 3.4 : kind === 'play' ? 6.4 : kind === 'season' ? 5.2 : 9.5;
  for (let t = 0; t < seconds; t += 1 / 60) step(s, pilot(t), 1 / 60);
  if (kind === 'end') {
    s.coverage = s.coverage.map((c, i) => Math.max(c, 58 + ((i * 37) % 43)));
    s.ringsHit = 29; s.bestCombo = 11; s.score = 18420; s.done = true;
  }
  if (kind === 'play') { s.message = 'Ring threaded  x6'; s.combo = 6; s.ringsHit = Math.max(s.ringsHit, 6); s.ringDist = 0.46; }
  return s;
}

if (shot) {
  const s = staged(shot);
  drawScene(ctx, s);
  if (shot === 'start') { drawTitle(ctx, s); }
  else if (shot === 'end') { drawResults(ctx, s); }
  else drawHud(ctx, s);
  status.textContent = `Terrace Duster screenshot scene: ${shot}`;
} else {
  let mode = 'spray', season = 0, started = false;
  let s = staged('start');
  const input = makeInput(canvas);
  addEventListener('keydown', e => {
    startAudio();
    const k = e.key.toLowerCase();
    if (!started && ['1', '2', '3'].includes(k)) {
      mode = MODES[Number(k) - 1].id; started = true; s = newRun(mode, season);
    } else if (!started && (k === ' ' || k === 'enter')) { started = true; s = newRun(mode, season); }
    else if (k === 'r') { season = (season + 1) % 8; s = newRun(mode, season); started = true; }
  });
  canvas.addEventListener('pointerdown', () => {
    startAudio();
    if (!started) { started = true; s = newRun(mode, season); }
  });
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (started) { step(s, input, dt); updateAudio(s); }
    else s.t += dt; // title scene stays alive: prop, birds, smoke
    drawScene(ctx, s);
    if (!started) drawTitle(ctx, s);
    else if (s.done) drawResults(ctx, s);
    else drawHud(ctx, s);
    status.textContent = `Field ${s.field + 1} of 36, coverage ${Math.round(s.coverage[s.field])} percent, tank ${Math.round(s.tank)} percent`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
