// Terrace Duster — flight model and spray rules, grand overhaul edition.
// Pure state updates, no DOM, so the screenshot scenes can play the real
// rules forward deterministically. The plume is the game: it pours from
// the boom, drifts with 24 crosswinds and living weather, and coats
// 96 terraces across 12 zones while 12 rivals chase your score.
import { FIELDS, WINDS, SEASONS, MODES } from './data.js';
import { planeStats } from './hangar.js';
import { contractFor, contractProgress } from './contracts.js';
import { weatherAt, gustKt } from './weather.js';

export function modeOf(id) { return MODES.find(m => m.id === id) || MODES[0]; }

export function newRun(mode = 'spray', season = 0, planeIndex = 0, unlocked = 0) {
  const plane = planeStats(planeIndex, unlocked);
  return {
    mode, season, planeIndex, unlocked, plane,
    t: 0, dist: 0,
    x: 0, y: 0.42,
    vx: 0, vy: 0, bank: 0, pitch: 0,
    speed: 118, heading: 90,
    spraying: false, tank: plane.tank, tankMax: plane.tank,
    field: 0, ring: 0, ringDist: 1,
    coverage: FIELDS.map(() => 0),
    ringsHit: 0, lanterns: 0, score: 0, combo: 0, bestCombo: 0,
    wind: WINDS[season % WINDS.length],
    weather: weatherAt(0, season),
    contract: contractFor(0, season), contractsDone: 0, contractPaid: false,
    xp: 0, level: 1,
    particles: [], done: false, message: '',
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function step(s, input, dt) {
  if (s.done) return s;
  const mode = modeOf(s.mode);
  s.t += dt;
  s.weather = weatherAt(s.t, s.season);
  const gust = gustKt(s.wind, s.weather, mode.wind);
  const windPush = Math.sin((s.wind.dir - 90) * Math.PI / 180) * gust * 0.0016
    + s.weather.push * s.weather.strength * 0.012;
  s.vx += (input.x * 1.7 * s.plane.agility + windPush * 60 * dt) * dt;
  s.vy += (input.y * 1.5 * s.plane.agility + s.weather.lift * s.weather.strength * 0.35) * dt;
  s.vx *= 0.92; s.vy *= 0.90;
  s.x = clamp(s.x + s.vx * dt, -0.92, 0.92);
  s.y = clamp(s.y + s.vy * dt, 0.04, 0.95);
  s.bank += ((input.x * 0.55 + s.vx * 0.35) - s.bank) * Math.min(1, dt * 6);
  s.pitch += ((-input.y * 0.28) - s.pitch) * Math.min(1, dt * 6);
  const targetSpeed = (96 + (1 - s.y) * 46 + (input.boost ? 34 : 0)) * s.plane.speed;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 1.6);
  s.heading = 90 + s.bank * 38 + windPush * 900;
  s.dist += s.speed * dt * 0.011;

  // Target ring approaches over the current terrace. Threading it low and
  // centred scores a combo and sweeps up the lanterns strung through it.
  s.ringDist -= dt * (0.17 + s.speed / 900);
  if (s.ringDist <= 0) {
    const f = FIELDS[s.field];
    const centred = Math.abs(s.x - f.offset) < 0.34 && s.y < 0.62;
    if (centred) {
      s.ringsHit++; s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
      const got = Math.round(f.lanterns * (s.combo >= 4 ? 2 : 1));
      s.lanterns += got;
      s.score += (120 + Math.min(s.combo, 12) * 25) * mode.ringScore * s.weather.score
        + got * 18 * mode.lantern;
      s.xp += 18 + s.combo * 2;
      s.message = `Ring threaded  x${s.combo}  ·  +${got} lanterns`;
    } else { s.combo = 0; s.message = 'Ring missed — stay low, stay centred'; }
    s.ring++; s.ringDist = 1;
    if (s.field < FIELDS.length - 1) {
      s.field++;
      const zone = FIELDS[s.field].zone;
      if (s.field % 8 === 0) {
        s.wind = WINDS[(zone * 2 + s.season) % WINDS.length];
        s.contract = contractFor(zone, s.season);
        s.contractPaid = false;
        s.message = `${FIELDS[s.field].name.split(' ').slice(0, -1).join(' ')} — ${s.contract.name}`;
      }
    } else if (s.ring >= FIELDS.length) s.done = true;
  }

  // Spraying coats the field below. Low and slow coats best; the plume
  // drifts downwind, so the effective centre shifts with wind and weather.
  s.spraying = !!input.spray && (s.mode === 'free' || s.tank > 0);
  if (s.spraying) {
    if (s.mode !== 'free') s.tank = Math.max(0, s.tank - dt * 0.3 * mode.tank);
    const f = FIELDS[s.field];
    const drift = Math.sin((s.wind.dir - 90) * Math.PI / 180) * gust * 0.008
      + s.weather.push * s.weather.strength * 0.05;
    const aim = 1 - Math.min(1, Math.abs(s.x + drift - f.offset) / (f.width * 0.62 * s.plane.width));
    const heightFactor = clamp(1.15 - s.y, 0.15, 1);
    const gain = aim * heightFactor * dt * 44 * s.plane.width;
    s.coverage[s.field] = clamp(s.coverage[s.field] + gain, 0, 100);
    s.score += gain * 2.5 * s.weather.score;
    s.xp += gain * 0.6;
    for (let i = 0; i < 9; i++) {
      s.particles.push({
        x: s.x + (Math.sin(s.t * 37 + i * 2.4) * 0.016 * s.plane.width),
        y: s.y, vx: drift * 2.2 + Math.sin(i * 1.7 + s.t * 9) * 0.06,
        vy: -0.55 - (i % 3) * 0.12, life: 1, size: 14 + (i % 4) * 10,
      });
    }
  }
  for (const p of s.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.85; p.size += dt * 52;
  }
  s.particles = s.particles.filter(p => p.life > 0).slice(-340);

  // Coverage dries slowly in hot seasons; finished fields stay finished.
  const dry = SEASONS[s.season].dry;
  if (s.coverage[s.field] < FIELDS[s.field].target) {
    s.coverage[s.field] = Math.max(0, s.coverage[s.field] - dry * dt * 0.3);
  }

  // Contract payout the moment its live objective is met.
  if (!s.contractPaid && contractProgress(s.contract, s) >= s.contract.at) {
    s.contractPaid = true; s.contractsDone++;
    s.score += s.contract.bonus;
    s.unlocked = Math.min(18, s.unlocked + 1);
    s.plane = planeStats(s.planeIndex, s.unlocked);
    s.message = `Contract complete: ${s.contract.name}  +${s.contract.bonus}`;
  }
  s.level = 1 + Math.floor(s.xp / 420);
  if (s.mode !== 'free' && s.tank <= 0 && !s.spraying) s.message = 'Tank dry — land the run or switch to Free Flight';
  return s;
}

export function fieldsDone(s) {
  return s.coverage.filter((c, i) => c >= FIELDS[i].target).length;
}
export function medalCount(s, at) {
  return s.coverage.filter(c => c >= at).length;
}
export function averageCoverage(s) {
  return s.coverage.reduce((a, b) => a + b, 0) / s.coverage.length;
}
