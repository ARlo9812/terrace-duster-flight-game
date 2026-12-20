// Terrace Duster — rendering, grand overhaul edition. Chase view at
// sunset: layered sky with god rays, a smoking volcano, 96 terraced rice
// fields rushing below, palm silhouettes, a string of glowing lanterns
// through the gold ring, a rival duster on your wing, and your hangar
// biplane large in frame with its shadow racing over the paddies and a
// thick mist plume pouring from the boom.
import { FIELDS, SEASONS, ZONES } from './data.js';
import { RIVALS } from './contracts.js';

export const W = 1280, H = 720, HORIZON = 318;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Deterministic pseudo-random from an integer seed (stable scenery).
const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

function sky(ctx, s) {
  const cols = SEASONS[s.season].sky;
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 60);
  g.addColorStop(0, cols[0]); g.addColorStop(0.45, cols[1]);
  g.addColorStop(0.78, cols[2]); g.addColorStop(1, cols[3]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON + 60);
  // Sun disc with halo, low over the volcano shoulder.
  const sx = W * 0.79, sy = HORIZON - 118;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 260);
  halo.addColorStop(0, 'rgba(255,214,140,0.85)');
  halo.addColorStop(0.25, 'rgba(255,160,90,0.35)');
  halo.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 280, sy - 280, 560, 560);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,225,0.9)';
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  // God rays fanning from the sun over the valley.
  ctx.save();
  ctx.translate(sx, sy);
  for (let i = 0; i < 7; i++) {
    const a = 0.5 + i * 0.32 + Math.sin(s.t * 0.11 + i) * 0.02;
    ctx.fillStyle = `rgba(255,196,110,${0.055 + (i % 3) * 0.02})`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 980, Math.sin(a) * 980);
    ctx.lineTo(Math.cos(a + 0.07) * 980, Math.sin(a + 0.07) * 980);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Early stars in the deep part of the sky.
  for (let i = 0; i < 46; i++) {
    const tw = 0.25 + 0.55 * Math.abs(Math.sin(s.t * 1.4 + i * 2.7));
    ctx.fillStyle = `rgba(255,244,214,${tw * (1 - rnd(i * 13) * 0.6)})`;
    ctx.beginPath();
    ctx.arc(rnd(i * 17) * W, rnd(i * 29) * 150, 1.1 + rnd(i * 7) * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Streaked sunset clouds.
  for (let i = 0; i < 26; i++) {
    const cy = 26 + rnd(i * 3 + s.season) * 220;
    const cx = ((rnd(i * 7) * W + s.dist * (6 + i % 5)) % (W + 420)) - 210;
    const cw = 130 + rnd(i * 11) * 300;
    ctx.fillStyle = i % 3 ? 'rgba(255,170,130,0.20)' : 'rgba(90,40,90,0.28)';
    ctx.beginPath(); ctx.ellipse(cx, cy, cw / 2, 5 + rnd(i) * 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Birds heading home.
  ctx.strokeStyle = 'rgba(30,16,40,0.75)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 173 + s.t * 26) % (W + 160)) - 80;
    const by = 84 + (i % 4) * 26 + Math.sin(s.t * 2 + i) * 5;
    const flap = Math.sin(s.t * 9 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 4, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 13, by + flap); ctx.stroke();
  }
}

function mountains(ctx, s) {
  // Far ridge.
  ctx.fillStyle = 'rgba(74,44,96,0.85)';
  ctx.beginPath(); ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, HORIZON - 52 - rnd(x / 64 + 40) * 74);
  ctx.lineTo(W, HORIZON); ctx.closePath(); ctx.fill();
  // Volcano with a smoke plume, left of the sun.
  const vx = W * 0.30, vy = HORIZON + 4, peak = HORIZON - 196;
  const vg = ctx.createLinearGradient(vx - 260, peak, vx + 260, vy);
  vg.addColorStop(0, '#5e3a6e'); vg.addColorStop(0.55, '#7a4460'); vg.addColorStop(1, '#4a2c50');
  ctx.fillStyle = vg;
  ctx.beginPath();
  ctx.moveTo(vx - 300, vy); ctx.quadraticCurveTo(vx - 90, peak + 66, vx - 34, peak);
  ctx.lineTo(vx + 38, peak); ctx.quadraticCurveTo(vx + 110, peak + 80, vx + 320, vy);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,150,90,0.5)';
  ctx.beginPath(); ctx.ellipse(vx + 2, peak + 3, 36, 7, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const px = vx + 14 + i * 26 + Math.sin(s.t * 0.7 + i) * 7;
    const py = peak - 18 - i * 15;
    ctx.fillStyle = `rgba(240,220,225,${0.34 - i * 0.04})`;
    ctx.beginPath(); ctx.ellipse(px, py, 22 + i * 11, 9 + i * 3.4, -0.18, 0, Math.PI * 2); ctx.fill();
  }
  // Near ridge, darker, scrolling slowly.
  ctx.fillStyle = 'rgba(43,30,66,0.95)';
  ctx.beginPath(); ctx.moveTo(0, HORIZON + 26);
  for (let x = 0; x <= W; x += 52) {
    const n = Math.floor(x / 52 + s.dist * 0.35);
    ctx.lineTo(x, HORIZON - 8 - rnd(n + 90) * 46);
  }
  ctx.lineTo(W, HORIZON + 26); ctx.closePath(); ctx.fill();
}

// One terrace cell in perspective: row z (0 far .. 1 near), lateral span.
function cell(ctx, zFar, zNear, x0, x1, fill) {
  const yF = HORIZON + Math.pow(zFar, 2.15) * (H - HORIZON + 90);
  const yN = HORIZON + Math.pow(zNear, 2.15) * (H - HORIZON + 90);
  const spreadF = 0.52 + zFar * 1.25, spreadN = 0.52 + zNear * 1.25;
  const cx = W / 2;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx + x0 * W * 0.5 * spreadF, yF);
  ctx.lineTo(cx + x1 * W * 0.5 * spreadF, yF);
  ctx.lineTo(cx + x1 * W * 0.5 * spreadN, yN);
  ctx.lineTo(cx + x0 * W * 0.5 * spreadN, yN);
  ctx.closePath(); ctx.fill();
}

function ground(ctx, s) {
  const season = SEASONS[s.season];
  const rows = 26;
  const scroll = (s.dist * 2.4) % 1;
  for (let r = rows - 1; r >= 0; r--) {
    const zFar = (r + scroll) / rows, zNear = (r + 1 + scroll) / rows;
    const worldRow = Math.floor(s.dist * 2.4) + r;
    const zone = ZONES[Math.abs(worldRow) % ZONES.length];
    const cols = 7;
    for (let c = 0; c < cols; c++) {
      const x0 = -1.25 + (c / cols) * 2.5 + Math.sin(worldRow * 0.7 + c) * 0.03;
      const x1 = -1.25 + ((c + 1) / cols) * 2.5 + Math.sin(worldRow * 0.7 + c + 1) * 0.03;
      const n = worldRow * 13 + c * 7;
      const water = rnd(n) > 0.74;
      const light = 26 + zFar * 30 + rnd(n + 1) * 12;
      const fill = water
        ? `hsl(${24 + rnd(n) * 22}, 76%, ${40 + zFar * 22}%)`   // sunset mirrored in flooded paddies
        : `hsl(${zone.hue + rnd(n + 2) * 30 - 15}, 52%, ${light * 0.82}%)`;
      cell(ctx, zFar, zNear, x0, x1, fill);
      // Terrace lip highlight on the near edge.
      cell(ctx, zNear - 0.016, zNear, x0, x1, 'rgba(38,52,26,0.55)');
      cell(ctx, zFar, zFar + 0.008, x0, x1, 'rgba(255,224,168,0.28)');
    }
    // River braid winding through the valley.
    const riverX = Math.sin(worldRow * 0.45) * 0.42;
    cell(ctx, zFar, zNear, riverX - 0.035, riverX + 0.035, 'rgba(255,196,120,0.75)');
  }
  // Village rooftops and palms near the horizon edges.
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const hx = W / 2 + side * (330 + rnd(i * 5) * 300);
    const hy = HORIZON + 16 + rnd(i * 9) * 42;
    const hs = 7 + rnd(i * 3) * 9;
    ctx.fillStyle = 'rgba(46,28,52,0.9)';
    ctx.fillRect(hx - hs, hy, hs * 2, hs * 0.9);
    ctx.beginPath(); ctx.moveTo(hx - hs * 1.3, hy); ctx.lineTo(hx, hy - hs); ctx.lineTo(hx + hs * 1.3, hy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,205,110,0.95)';
    ctx.fillRect(hx - 2, hy + hs * 0.3, 4, 4);
  }
  void season;
}

function ringAndTarget(ctx, s) {
  const f = FIELDS[s.field];
  // Highlight the field being sprayed on the ground below.
  const gx = W / 2 + f.offset * W * 0.42;
  ctx.strokeStyle = 'rgba(255,214,90,0.9)'; ctx.lineWidth = 3;
  ctx.setLineDash([14, 9]); ctx.lineDashOffset = -s.t * 60;
  ctx.beginPath();
  ctx.ellipse(gx, H - 96, f.width * W * 0.34, 52, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  // Target ring ahead, growing as it approaches.
  const p = 1 - s.ringDist;
  const rx = W / 2 + f.offset * W * 0.30 * (0.4 + p * 0.6);
  const ry = HORIZON + 26 + p * 210;
  const rr = 16 + p * 128;
  const glow = ctx.createRadialGradient(rx, ry, rr * 0.4, rx, ry, rr * 1.5);
  glow.addColorStop(0, 'rgba(255,220,120,0.30)'); glow.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(rx, ry, rr * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd65a'; ctx.lineWidth = 4 + p * 7;
  ctx.beginPath(); ctx.ellipse(rx, ry, rr, rr * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,210,0.95)'; ctx.lineWidth = 2 + p * 2.5;
  ctx.beginPath(); ctx.ellipse(rx, ry, rr * 0.9, rr * 0.74, 0, 0, Math.PI * 2); ctx.stroke();
  // Next ring, small on the horizon.
  ctx.strokeStyle = 'rgba(255,214,90,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(W / 2 - f.offset * 120, HORIZON + 14, 22, 17, 0, 0, Math.PI * 2); ctx.stroke();
  // A string of glowing lanterns threaded through the ring — sweep them
  // up by flying the centre line low.
  const n = f.lanterns + 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + s.t * 0.6;
    const lx = rx + Math.cos(a) * rr * 0.72;
    const ly = ry + Math.sin(a) * rr * 0.58;
    const lr = 4 + p * 9;
    const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, lr * 2.6);
    lg.addColorStop(0, 'rgba(255,236,170,0.95)');
    lg.addColorStop(0.45, 'rgba(255,178,84,0.55)');
    lg.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lx, ly, lr * 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath(); ctx.ellipse(lx, ly, lr * 0.62, lr * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(146,84,30,0.8)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(lx, ly, lr * 0.62, lr * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// Palm silhouettes whipping past at the valley edges sell the speed.
function palms(ctx, s) {
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1;
    const prog = ((i * 0.37 + s.dist * 0.9) % 1);
    const px = W / 2 + side * (300 + prog * 430);
    const py = HORIZON + 40 + prog * prog * 330;
    const ph = 26 + prog * 120;
    ctx.strokeStyle = 'rgba(26,20,38,0.88)';
    ctx.lineWidth = 3 + prog * 6;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + side * ph * 0.16, py - ph * 0.6, px + side * ph * 0.3, py - ph);
    ctx.stroke();
    ctx.lineWidth = 2 + prog * 3.4;
    for (let f = 0; f < 6; f++) {
      const a = -0.4 - f * 0.42;
      ctx.beginPath();
      ctx.moveTo(px + side * ph * 0.3, py - ph);
      ctx.quadraticCurveTo(
        px + side * ph * 0.3 + Math.cos(a) * ph * 0.42,
        py - ph + Math.sin(a) * ph * 0.3 - ph * 0.12,
        px + side * ph * 0.3 + Math.cos(a) * ph * 0.62,
        py - ph + Math.sin(a) * ph * 0.42 + ph * 0.1);
      ctx.stroke();
    }
  }
}

// The nearest rival duster, flying your wing and spraying their own line.
function rival(ctx, s) {
  const r = RIVALS[(s.field + s.season) % RIVALS.length];
  const rx = W / 2 + (s.x * 0.55 + 0.52 + Math.sin(s.t * 0.7) * 0.05) * W * 0.34;
  const ry = 500 - (s.y + 0.16 + Math.sin(s.t * 1.3) * 0.02) * 300;
  const sc = 0.42;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(Math.sin(s.t * 0.9) * 0.14);
  ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(255,250,235,0.30)';
  ctx.beginPath(); ctx.ellipse(0, 92, 150, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = r.paint;
  ctx.beginPath(); ctx.roundRect(-196, -58, 392, 26, 13); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-165, 14, 330, 24, 12); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -78); ctx.quadraticCurveTo(30, -50, 24, 20);
  ctx.quadraticCurveTo(18, 66, 8, 84); ctx.lineTo(-8, 84);
  ctx.quadraticCurveTo(-18, 66, -24, 20); ctx.quadraticCurveTo(-30, -50, 0, -78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(30,20,40,0.85)';
  ctx.beginPath(); ctx.ellipse(0, -38, 15, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = r.paint;
  ctx.beginPath();
  ctx.moveTo(0, 52); ctx.lineTo(56, 94); ctx.lineTo(0, 80); ctx.lineTo(-56, 94);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,243,218,0.92)';
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(r.name, rx, ry - 52);
}

export function planePos(s) {
  return { x: W / 2 + s.x * W * 0.34, y: 560 - s.y * 330 };
}

function spray(ctx, s) {
  const p = planePos(s);
  // Thick mist cone pouring from the boom under the wings.
  if (s.spraying) {
    for (let i = 0; i < 5; i++) {
      const spread = 60 + i * 46;
      const drift = Math.sin((s.wind.dir - 90) * Math.PI / 180) * s.wind.kt * (4 + i * 3.4);
      const g = ctx.createRadialGradient(p.x + drift, p.y + 66 + i * 44, 6, p.x + drift, p.y + 66 + i * 44, spread);
      g.addColorStop(0, `rgba(${s.plane.plume},${0.55 - i * 0.08})`);
      g.addColorStop(1, `rgba(${s.plane.plume},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(p.x + drift, p.y + 66 + i * 44, spread * 1.5, spread * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const q of s.particles) {
    const qx = W / 2 + q.x * W * 0.34, qy = 560 - q.y * 330 + 40;
    ctx.fillStyle = `rgba(255,250,235,${clamp(q.life, 0, 1) * 0.34})`;
    ctx.beginPath(); ctx.ellipse(qx, qy, q.size * 1.7, q.size * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function plane(ctx, s) {
  const p = planePos(s);
  // Shadow racing over the paddies — sells the height.
  const shY = H - 74 - s.y * 30;
  const shScale = 1.25 - s.y * 0.55;
  ctx.fillStyle = `rgba(20,26,18,${0.30 - s.y * 0.14})`;
  ctx.beginPath(); ctx.ellipse(p.x + 46, shY, 150 * shScale, 17 * shScale, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(s.bank * 0.5);
  const bob = Math.sin(s.t * 7) * 2.2;
  ctx.translate(0, bob);
  ctx.scale(1, 1 + s.pitch * 0.35);
  // Lower wing, then fuselage, then upper wing: a proper biplane from behind-above.
  const wing = (y, wdt, col) => {
    const g = ctx.createLinearGradient(-wdt / 2, y, wdt / 2, y);
    g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[0]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wdt / 2, y + 8); ctx.quadraticCurveTo(-wdt / 2, y - 9, -wdt / 2 + 26, y - 10);
    ctx.lineTo(wdt / 2 - 26, y - 10); ctx.quadraticCurveTo(wdt / 2, y - 9, wdt / 2, y + 8);
    ctx.quadraticCurveTo(0, y + 20, -wdt / 2, y + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,10,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  };
  wing(26, 330, s.plane.paint);
  // Spray boom under the lower wing, nozzles lit while spraying.
  ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-158, 44); ctx.lineTo(158, 44); ctx.stroke();
  for (let i = -6; i <= 6; i++) {
    ctx.fillStyle = s.spraying ? '#fff6d8' : '#8a6a44';
    ctx.beginPath(); ctx.arc(i * 25, 50, s.spraying ? 4.6 : 3.2, 0, Math.PI * 2); ctx.fill();
  }
  // Fuselage.
  const fg = ctx.createLinearGradient(0, -66, 0, 66);
  fg.addColorStop(0, s.plane.paint[1]); fg.addColorStop(0.55, s.plane.paint[1]); fg.addColorStop(1, s.plane.paint[0]);
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(30, -60, 27, -8); ctx.quadraticCurveTo(24, 44, 10, 78);
  ctx.lineTo(-10, 78); ctx.quadraticCurveTo(-24, 44, -27, -8);
  ctx.quadraticCurveTo(-30, -60, 0, -78); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,60,10,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // Trim cheatline and tail in the hangar paint.
  ctx.fillStyle = s.plane.trim;
  ctx.beginPath(); ctx.moveTo(-25, 26); ctx.lineTo(25, 26); ctx.lineTo(19, 44); ctx.lineTo(-19, 44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e04a38';
  ctx.beginPath(); ctx.moveTo(0, 52); ctx.lineTo(58, 92); ctx.lineTo(52, 104); ctx.lineTo(0, 82);
  ctx.lineTo(-52, 104); ctx.lineTo(-58, 92); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(9, 96); ctx.lineTo(-9, 96); ctx.closePath(); ctx.fill();
  // Cockpit glass catching the sunset.
  const cg = ctx.createLinearGradient(-16, -58, 16, -20);
  cg.addColorStop(0, '#ffe9b0'); cg.addColorStop(0.5, '#7fd4e8'); cg.addColorStop(1, '#2e5e7a');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.ellipse(0, -38, 16, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  // Struts and upper wing.
  ctx.strokeStyle = 'rgba(94,58,28,0.9)'; ctx.lineWidth = 4;
  for (const sx of [-118, -52, 52, 118]) {
    ctx.beginPath(); ctx.moveTo(sx, 22); ctx.lineTo(sx * 0.94, -34); ctx.stroke();
  }
  wing(-46, 392, [s.plane.paint[0], s.plane.paint[1]]);
  // Wingtip lights.
  ctx.fillStyle = '#ff5a4e'; ctx.beginPath(); ctx.arc(-194, -42, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5aff8a'; ctx.beginPath(); ctx.arc(194, -42, 5.5, 0, Math.PI * 2); ctx.fill();
  // Propeller blur disc ahead of the nose.
  const prop = ctx.createRadialGradient(0, -84, 4, 0, -84, 62);
  prop.addColorStop(0, 'rgba(255,240,210,0.10)'); prop.addColorStop(0.8, 'rgba(255,240,210,0.20)');
  prop.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = prop;
  ctx.beginPath(); ctx.ellipse(0, -84, 64, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.65)'; ctx.lineWidth = 5;
  const pa = s.t * 46;
  ctx.beginPath();
  ctx.moveTo(Math.cos(pa) * -58, -84 + Math.sin(pa) * 13);
  ctx.lineTo(Math.cos(pa) * 58, -84 - Math.sin(pa) * 13); ctx.stroke();
  ctx.restore();
}

function speedLines(ctx, s) {
  if (s.speed < 138) return;
  ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? 1 : -1;
    const lx = W / 2 + side * (430 + rnd(i * 3) * 190);
    const ly = ((rnd(i * 7) * H + s.dist * 900) % H);
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + side * 44, ly + 20); ctx.stroke();
  }
}

export function drawScene(ctx, s) {
  sky(ctx, s);
  mountains(ctx, s);
  ground(ctx, s);
  palms(ctx, s);
  ringAndTarget(ctx, s);
  rival(ctx, s);
  spray(ctx, s);
  plane(ctx, s);
  speedLines(ctx, s);
  // Season mist rolling over the paddies in the foreground.
  const mist = SEASONS[s.season].mist;
  for (let i = 0; i < 5; i++) {
    const my = H - 60 - i * 34;
    const mx = ((i * 397 + s.dist * 260) % (W + 700)) - 350;
    const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 340);
    mg.addColorStop(0, `rgba(255,226,200,${0.16 * mist})`);
    mg.addColorStop(1, 'rgba(255,226,200,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.ellipse(mx, my, 340, 42, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Rain veil streaks when the weather turns.
  if (s.weather && s.weather.id === 'rain') {
    ctx.strokeStyle = `rgba(200,228,255,${0.4 * s.weather.strength})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const rx = (rnd(i * 31) * W + s.t * 420) % W;
      const ry = (rnd(i * 47) * H + s.t * 900) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 26); ctx.stroke();
    }
  }
  // Warm vignette for the epic grade.
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(24,8,32,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
