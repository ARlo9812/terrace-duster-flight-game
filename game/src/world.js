// Terrace Duster — flight model and spray rules. Pure state updates, no DOM,
// so the screenshot scenes can play the real rules forward deterministically.
import { FIELDS, WINDS, SEASONS } from './data.js';

export function newRun(mode = 'spray', season = 0) {
  return {
    mode, season, t: 0, dist: 0,
    x: 0, y: 0.42,            // lateral -1..1, altitude 0..1 (0 = skimming)
    vx: 0, vy: 0, bank: 0, pitch: 0,
    speed: 118, heading: 90,   // knots, degrees
    spraying: false, tank: 100,
    field: 0, ring: 0, ringDist: 1,
    coverage: FIELDS.map(() => 0),
    ringsHit: 0, score: 0, combo: 0, bestCombo: 0,
    wind: WINDS[season % WINDS.length],
    particles: [], done: false, message: '',
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function step(s, input, dt) {
  if (s.done) return s;
  s.t += dt;
  const windPush = Math.sin((s.wind.dir - 90) * Math.PI / 180) * s.wind.kt * 0.0016;
  s.vx += (input.x * 1.7 + windPush * 60 * dt) * dt;
  s.vy += input.y * 1.5 * dt;
  s.vx *= 0.92; s.vy *= 0.90;
  s.x = clamp(s.x + s.vx * dt, -0.92, 0.92);
  s.y = clamp(s.y + s.vy * dt, 0.04, 0.95);
  s.bank += ((input.x * 0.55 + s.vx * 0.35) - s.bank) * Math.min(1, dt * 6);
  s.pitch += ((-input.y * 0.28) - s.pitch) * Math.min(1, dt * 6);
  const targetSpeed = 96 + (1 - s.y) * 46 + (input.boost ? 34 : 0);
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 1.6);
  s.heading = 90 + s.bank * 38 + windPush * 900;
  s.dist += s.speed * dt * 0.011;

  // Target ring approaches; threading it low and centred scores a combo.
  s.ringDist -= dt * (0.16 + s.speed / 900);
  if (s.ringDist <= 0) {
    const centred = Math.abs(s.x - FIELDS[s.field].offset) < 0.34 && s.y < 0.62;
    if (centred) {
      s.ringsHit++; s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.score += 120 + s.combo * 25;
      s.message = `Ring threaded  x${s.combo}`;
    } else { s.combo = 0; s.message = 'Ring missed — stay low, stay centred'; }
    s.ring++; s.ringDist = 1;
    if (s.ring % 3 === 0 && s.field < FIELDS.length - 1) s.field++;
    if (s.ring >= FIELDS.length * 3) s.done = true;
  }

  // Spraying coats the field below. Low and slow coats best; the plume
  // drifts downwind, so the effective centre shifts with the wind.
  s.spraying = !!input.spray && (s.mode === 'free' || s.tank > 0);
  if (s.spraying) {
    if (s.mode !== 'free') s.tank = Math.max(0, s.tank - dt * 2.6);
    const f = FIELDS[s.field];
    const drift = Math.sin((s.wind.dir - 90) * Math.PI / 180) * s.wind.kt * 0.008;
    const aim = 1 - Math.min(1, Math.abs(s.x + drift - f.offset) / (f.width * 0.62));
    const heightFactor = clamp(1.15 - s.y, 0.15, 1);
    const gain = aim * heightFactor * dt * 9;
    s.coverage[s.field] = clamp(s.coverage[s.field] + gain, 0, 100);
    s.score += gain * 6;
    for (let i = 0; i < 7; i++) {
      s.particles.push({
        x: s.x + (Math.sin(s.t * 37 + i * 2.4) * 0.012),
        y: s.y, vx: drift * 2.2 + Math.sin(i * 1.7 + s.t * 9) * 0.05,
        vy: -0.55 - (i % 3) * 0.12, life: 1, size: 14 + (i % 4) * 9,
      });
    }
  }
  for (const p of s.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.85; p.size += dt * 46;
  }
  s.particles = s.particles.filter(p => p.life > 0).slice(-260);

  // Coverage dries slowly in hot seasons; finished fields stay finished.
  const dry = SEASONS[s.season].dry;
  if (s.coverage[s.field] < FIELDS[s.field].target) {
    s.coverage[s.field] = Math.max(0, s.coverage[s.field] - dry * dt * 0.35);
  }
  if (s.mode !== 'free' && s.tank <= 0 && !s.spraying) s.message = 'Tank dry — land the run or switch to Free Flight';
  return s;
}

export function fieldsDone(s) {
  return s.coverage.filter((c, i) => c >= FIELDS[i].target).length;
}
export function averageCoverage(s) {
  return s.coverage.reduce((a, b) => a + b, 0) / s.coverage.length;
}
