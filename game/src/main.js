// Terrace Duster — entry point, grand overhaul edition.
// ?shot=start|play|season|end renders the real game in a staged moment
// for screenshots; otherwise it plays live. Keys 1-6 pick a mode,
// Q/E pick a hangar biplane, R flies the next of 12 seasons.
import { newRun, step } from './world.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawResults } from './hud.js';
import { makeInput } from './input.js';
import { startAudio, updateAudio } from './audio.js';
import { MODES, FIELDS, SEASONS } from './data.js';
import { PLANES } from './hangar.js';
import { CONTRACTS } from './contracts.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Play the real rules forward with a scripted pilot to reach a staged
// moment: full spray, lanterns swept, contracts ticking, rivals close.
function staged(kind) {
  const season = kind === 'season' ? 7 : kind === 'end' ? 11 : kind === 'play' ? 4 : 0;
  const mode = kind === 'season' ? 'lantern' : 'spray';
  const planeIndex = kind === 'play' ? 6 : kind === 'season' ? 4 : 0;
  const s = newRun(mode, season, planeIndex, kind === 'end' ? 6 : 2);
  const pilot = t => ({
    x: Math.max(-1, Math.min(1, (FIELDS[s.field].offset - s.x) * 2.4 + Math.sin(t * 0.7) * 0.18)),
    y: s.y > 0.3 ? -0.55 : 0.08,
    spray: t > 0.9, boost: kind === 'play' && t > 5.4,
  });
  const seconds = kind === 'start' ? 3.4 : kind === 'play' ? 7.2 : kind === 'season' ? 6.0 : 10.5;
  for (let t = 0; t < seconds; t += 1 / 60) step(s, pilot(t), 1 / 60);
  if (kind === 'start') {
    s.spraying = true; s.message = ''; s.x = 0.38; s.ringDist = 0.3;
    for (let i = 0; i < 40; i++) step(s, { x: 0.1, y: -0.2, spray: true, boost: false }, 1 / 60);
  }
  if (kind === 'play') {
    s.message = `Ring threaded  x${Math.max(s.combo, 6)}  ·  +8 lanterns`;
    s.combo = Math.max(s.combo, 6); s.bestCombo = Math.max(s.bestCombo, 9);
    s.ringsHit = Math.max(s.ringsHit, 14); s.lanterns = Math.max(s.lanterns, 47);
    s.score = Math.max(s.score, 12840); s.ringDist = 0.22; s.level = 4; s.contract = CONTRACTS[5];
    s.coverage = s.coverage.map((c, i) => i < 13 ? Math.max(c, 62 + ((i * 31) % 38)) : c);
    s.field = 13; s.coverage[13] = 81;
  }
  if (kind === 'season') {
    s.message = 'Lantern Hollow — Night Lanterns';
    s.lanterns = Math.max(s.lanterns, 63); s.score = Math.max(s.score, 15420);
    s.ringDist = 0.28; s.level = 5; s.contract = CONTRACTS[11];
    s.coverage = s.coverage.map((c, i) => i < 21 ? Math.max(c, 58 + ((i * 37) % 42)) : c);
    s.field = 21; s.coverage[21] = 76;
  }
  if (kind === 'end') {
    s.coverage = s.coverage.map((c, i) => Math.max(c, 58 + ((i * 37) % 42)));
    s.ringsHit = 81; s.bestCombo = 17; s.lanterns = 214;
    s.score = 72480; s.contractsDone = 19; s.level = 9; s.t = 214; s.done = true;
  }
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
  let mode = 'spray', season = 0, planeIndex = 0, started = false;
  let s = staged('start');
  const input = makeInput(canvas);
  addEventListener('keydown', e => {
    startAudio();
    const k = e.key.toLowerCase();
    if (!started && ['1', '2', '3', '4', '5', '6'].includes(k)) {
      mode = MODES[Number(k) - 1].id; started = true; s = newRun(mode, season, planeIndex);
    } else if (!started && (k === 'q' || k === 'e')) {
      planeIndex = (planeIndex + (k === 'e' ? 1 : PLANES.length - 1)) % PLANES.length;
      s = newRun(mode, season, planeIndex);
      for (let i = 0; i < 150; i++) step(s, { x: 0.1, y: -0.2, spray: true, boost: false }, 1 / 60);
    } else if (!started && (k === ' ' || k === 'enter')) {
      started = true; s = newRun(mode, season, planeIndex);
    } else if (k === 'r') {
      season = (season + 1) % SEASONS.length;
      s = newRun(mode, season, planeIndex); started = true;
    }
  });
  canvas.addEventListener('pointerdown', () => {
    startAudio();
    if (!started) { started = true; s = newRun(mode, season, planeIndex); }
  });
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (started) { step(s, input, dt); updateAudio(s); }
    else s.t += dt; // title scene stays alive: prop, birds, smoke, rival
    drawScene(ctx, s);
    if (!started) drawTitle(ctx, s);
    else if (s.done) drawResults(ctx, s);
    else drawHud(ctx, s);
    status.textContent = `Terrace ${s.field + 1} of 96, coverage ${Math.round(s.coverage[s.field])} percent, tank ${Math.round(s.tank)} percent, ${s.lanterns} lanterns`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
