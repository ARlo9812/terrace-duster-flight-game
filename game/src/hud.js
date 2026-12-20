// Terrace Duster — HUD: lit instruments, tank, wind, field progress map.
import { FIELDS, SEASONS, MODES } from './data.js';
import { W, H } from './render.js';
import { fieldsDone } from './world.js';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = 'rgba(18,12,34,0.66)';
  ctx.strokeStyle = 'rgba(255,205,120,0.45)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function text(ctx, str, x, y, size, col = '#fff3da', align = 'left', weight = 700) {
  ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText(str, x, y);
}
function gauge(ctx, cx, cy, r, frac, label, value, col) {
  ctx.fillStyle = 'rgba(10,8,26,0.82)';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  const a0 = Math.PI * 0.78, a1 = Math.PI * 2.22;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, r - 9, a0, a1); ctx.stroke();
  ctx.strokeStyle = col;
  ctx.beginPath(); ctx.arc(cx, cy, r - 9, a0, a0 + (a1 - a0) * Math.max(0, Math.min(1, frac))); ctx.stroke();
  const na = a0 + (a1 - a0) * Math.max(0, Math.min(1, frac));
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r - 16), cy + Math.sin(na) * (r - 16)); ctx.stroke();
  ctx.fillStyle = '#ffd65a'; ctx.beginPath(); ctx.arc(cx, cy, 4.4, 0, Math.PI * 2); ctx.fill();
  text(ctx, value, cx, cy + r * 0.42, 17, '#fff3da', 'center', 800);
  text(ctx, label, cx, cy + r + 13, 11.5, 'rgba(255,230,190,0.85)', 'center', 700);
}

export function drawHud(ctx, s) {
  const alt = Math.round(38 + s.y * 420);
  // Instrument cluster, bottom-left, clear of the plane.
  panel(ctx, 18, H - 152, 316, 134);
  gauge(ctx, 78, H - 96, 44, s.y, 'ALTITUDE', `${alt} m`, '#7fd4e8');
  gauge(ctx, 182, H - 96, 44, (s.speed - 70) / 110, 'SPEED', `${Math.round(s.speed)} kt`, '#ffd65a');
  gauge(ctx, 282, H - 96, 38, ((s.heading % 360) / 360), 'HEADING', `${String(Math.round((s.heading + 360) % 360)).padStart(3, '0')}°`, '#ff9a7a');

  // Tank + field + wind, top-right.
  panel(ctx, W - 330, 18, 312, 118);
  const f = FIELDS[s.field];
  text(ctx, `${f.name}  ·  ${SEASONS[s.season].name}`, W - 312, 42, 16.5);
  text(ctx, `Coverage ${Math.round(s.coverage[s.field])}%  /  target ${f.target}%`, W - 312, 68, 14.5, 'rgba(255,240,215,0.9)', 'left', 600);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(W - 312, 82, 276, 12, 6); ctx.fill();
  ctx.fillStyle = s.coverage[s.field] >= f.target ? '#5aff8a' : '#ffd65a';
  ctx.beginPath(); ctx.roundRect(W - 312, 82, 276 * Math.min(1, s.coverage[s.field] / 100), 12, 6); ctx.fill();
  text(ctx, `Tank ${Math.round(s.tank)}%`, W - 312, 116, 14.5, s.tank < 22 ? '#ff8a7a' : 'rgba(255,240,215,0.9)', 'left', 700);
  text(ctx, `Wind ${s.wind.name} ${s.wind.kt} kt`, W - 36, 116, 14.5, 'rgba(255,240,215,0.9)', 'right', 600);

  // Score + progress, top-left.
  panel(ctx, 18, 18, 268, 84);
  text(ctx, `SCORE ${Math.round(s.score).toLocaleString('en-US')}`, 36, 44, 21, '#ffe9b0', 'left', 800);
  text(ctx, `Fields ${fieldsDone(s)}/36   Rings ${s.ringsHit}   Combo x${s.combo}`, 36, 76, 14.5, 'rgba(255,240,215,0.92)', 'left', 600);

  if (s.message) {
    panel(ctx, W / 2 - 250, 18, 500, 42, 21);
    text(ctx, s.message, W / 2, 40, 17, '#fff3da', 'center', 700);
  }
  if (s.spraying) { panel(ctx, W / 2 - 86, H - 56, 172, 40, 20); text(ctx, 'SPRAYING', W / 2, H - 35, 19, '#b8ffd0', 'center', 800); }
}

export function drawTitle(ctx, s) {
  panel(ctx, 44, 40, 560, 300, 20);
  text(ctx, 'TERRACE DUSTER', 76, 96, 54, '#ffd94e', 'left', 900);
  text(ctx, 'Spray 36 rice terraces from a yellow biplane', 76, 142, 21, '#fff3da', 'left', 700);
  text(ctx, '6 zones · 12 crosswinds · 8 seasons · 3 modes', 76, 174, 17, 'rgba(255,230,190,0.92)', 'left', 600);
  MODES.forEach((m, i) => {
    const y = 214 + i * 40;
    ctx.fillStyle = i === 0 ? 'rgba(255,201,62,0.92)' : 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.roundRect(76, y - 16, 496, 34, 10); ctx.fill();
    text(ctx, `${i + 1}  ${m.name} — ${m.blurb}`, 92, y + 1, 14.5, i === 0 ? '#3a2408' : '#fff3da', 'left', 700);
  });
  panel(ctx, 44, H - 92, 640, 66, 14);
  text(ctx, 'Arrows / WASD fly · hold SPACE to spray · SHIFT boost', 68, H - 68, 17, '#fff3da', 'left', 700);
  text(ctx, 'Fly low through the gold rings. Aim upwind — the plume drifts.', 68, H - 40, 15, 'rgba(255,230,190,0.9)', 'left', 600);
  void s;
}

export function drawResults(ctx, s) {
  panel(ctx, W / 2 - 340, 66, 680, 470, 22);
  text(ctx, 'SUNSET RUN COMPLETE', W / 2, 118, 38, '#ffd94e', 'center', 900);
  const done = fieldsDone(s);
  text(ctx, `${done} of 36 terraces coated   ·   ${s.ringsHit} rings   ·   best combo x${s.bestCombo}`, W / 2, 162, 19, '#fff3da', 'center', 700);
  text(ctx, `Score ${Math.round(s.score).toLocaleString('en-US')}`, W / 2, 198, 26, '#ffe9b0', 'center', 800);
  // 36-field progress map, six zones across.
  for (let i = 0; i < 36; i++) {
    const cx = W / 2 - 270 + (i % 6) * 92, cy = 244 + Math.floor(i / 6) * 42;
    const c = s.coverage[i], t = FIELDS[i].target;
    ctx.fillStyle = c >= 92 ? '#ffd94e' : c >= t ? '#5aff8a' : c > 25 ? '#7fd4a8' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(cx, cy, 80, 32, 8); ctx.fill();
    text(ctx, `${Math.round(c)}%`, cx + 40, cy + 17, 14, '#241a10', 'center', 800);
  }
  text(ctx, 'Gold 92%+ · Green target met · Press R to fly again', W / 2, 512, 16, 'rgba(255,230,190,0.92)', 'center', 600);
}
