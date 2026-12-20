// Terrace Duster — HUD, grand overhaul edition: lit instruments, tank,
// wind and living weather, the active village contract, lantern count,
// pilot level and a live rival standings strip. Title screen carries the
// 8-plane hangar and 6 modes; results carry the full 96-terrace map.
import { FIELDS, SEASONS, MODES, ZONES } from './data.js';
import { PLANES, UPGRADES } from './hangar.js';
import { rivalScores, contractProgress } from './contracts.js';
import { W, H } from './render.js';
import { fieldsDone, medalCount } from './world.js';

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
  panel(ctx, 18, H - 152, 316, 134);
  gauge(ctx, 78, H - 96, 44, s.y, 'ALTITUDE', `${alt} m`, '#7fd4e8');
  gauge(ctx, 182, H - 96, 44, (s.speed - 70) / 120, 'SPEED', `${Math.round(s.speed)} kt`, '#ffd65a');
  gauge(ctx, 282, H - 96, 38, ((s.heading % 360) / 360), 'HEADING', `${String(Math.round((s.heading + 360) % 360)).padStart(3, '0')}°`, '#ff9a7a');

  // Field, season, coverage, tank, wind and weather, top-right.
  panel(ctx, W - 352, 18, 334, 142);
  const f = FIELDS[s.field];
  text(ctx, `${f.name}  ·  ${SEASONS[s.season].name}`, W - 334, 40, 16);
  text(ctx, `Terrace ${s.field + 1}/96 · ${f.crop} · Coverage ${Math.round(s.coverage[s.field])}% / ${f.target}%`,
    W - 334, 64, 13.5, 'rgba(255,240,215,0.9)', 'left', 600);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(W - 334, 78, 298, 12, 6); ctx.fill();
  ctx.fillStyle = s.coverage[s.field] >= f.target ? '#5aff8a' : '#ffd65a';
  ctx.beginPath(); ctx.roundRect(W - 334, 78, 298 * Math.min(1, s.coverage[s.field] / 100), 12, 6); ctx.fill();
  const tankFrac = s.tankMax ? s.tank / s.tankMax : 0;
  text(ctx, `Tank ${Math.round(tankFrac * 100)}%`, W - 334, 108, 14.5, tankFrac < 0.22 ? '#ff8a7a' : 'rgba(255,240,215,0.9)', 'left', 700);
  text(ctx, `Wind ${s.wind.name} ${s.wind.kt} kt`, W - 36, 108, 14, 'rgba(255,240,215,0.9)', 'right', 600);
  text(ctx, `Weather: ${s.weather.name}`, W - 334, 134, 14, '#ffe9a8', 'left', 700);
  text(ctx, `${s.plane.name} · Lv ${s.level}`, W - 36, 134, 14, 'rgba(255,240,215,0.9)', 'right', 600);

  // Score, progress, lanterns and the active contract, top-left.
  panel(ctx, 18, 18, 330, 118);
  text(ctx, `SCORE ${Math.round(s.score).toLocaleString('en-US')}`, 36, 42, 21, '#ffe9b0', 'left', 800);
  text(ctx, `Fields ${fieldsDone(s)}/96   Rings ${s.ringsHit}   Combo x${s.combo}`, 36, 70, 14.5, 'rgba(255,240,215,0.92)', 'left', 600);
  text(ctx, `Lanterns ${s.lanterns}   Gold ${medalCount(s, 92)}   Contracts ${s.contractsDone}/24`, 36, 94, 14.5, '#ffe9a8', 'left', 600);
  const c = s.contract;
  text(ctx, `Contract: ${c.name} — ${contractProgress(c, s)}/${c.at}`, 36, 118, 13.5, 'rgba(184,255,208,0.95)', 'left', 700);

  // Live rival standings, bottom-right: you against the valley's best.
  const standings = rivalScores(s.t, 0);
  const rank = 1 + standings.filter(r => r.score > s.score).length;
  panel(ctx, W - 300, H - 132, 282, 114);
  text(ctx, `VALLEY STANDINGS · you are #${rank} of 13`, W - 282, H - 112, 13.5, '#ffe9b0', 'left', 800);
  standings.slice(0, 3).forEach((r, i) => {
    ctx.fillStyle = r.paint;
    ctx.beginPath(); ctx.arc(W - 272, H - 84 + i * 26, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${i + 1}. ${r.name}`, W - 258, H - 84 + i * 26, 14, '#fff3da', 'left', 600);
    text(ctx, r.score.toLocaleString('en-US'), W - 36, H - 84 + i * 26, 14, 'rgba(255,240,215,0.9)', 'right', 700);
  });

  if (s.message) {
    panel(ctx, W / 2 - 270, 18, 540, 42, 21);
    text(ctx, s.message, W / 2, 40, 16.5, '#fff3da', 'center', 700);
  }
  if (s.spraying) { panel(ctx, W / 2 - 86, H - 56, 172, 40, 20); text(ctx, 'SPRAYING', W / 2, H - 35, 19, '#b8ffd0', 'center', 800); }
}

export function drawTitle(ctx, s) {
  panel(ctx, 40, 30, 640, 414, 20);
  text(ctx, 'TERRACE DUSTER', 72, 84, 52, '#ffd94e', 'left', 900);
  text(ctx, 'Spray 96 rice terraces from a yellow biplane', 72, 126, 21, '#fff3da', 'left', 700);
  text(ctx, '12 zones · 24 crosswinds · 12 seasons · 6 modes', 72, 154, 16.5, 'rgba(255,230,190,0.92)', 'left', 600);
  text(ctx, '24 village contracts · 12 rival dusters · 8 hangar planes', 72, 178, 16.5, 'rgba(255,230,190,0.92)', 'left', 600);
  // Six modes in a 3 x 2 grid, keys 1-6.
  MODES.forEach((m, i) => {
    const x = 72 + (i % 3) * 196, y = 206 + Math.floor(i / 3) * 62;
    ctx.fillStyle = i === 0 ? 'rgba(255,201,62,0.92)' : 'rgba(255,255,255,0.13)';
    ctx.beginPath(); ctx.roundRect(x, y, 186, 54, 10); ctx.fill();
    text(ctx, `${i + 1}  ${m.name}`, x + 12, y + 17, 14.5, i === 0 ? '#3a2408' : '#fff3da', 'left', 800);
    text(ctx, m.blurb.split('. ')[0], x + 12, y + 38, 11, i === 0 ? '#5e420e' : 'rgba(255,240,215,0.85)', 'left', 600);
  });
  // Hangar strip: eight planes, Q / E to pick, stats under the name.
  const sel = s.planeIndex % PLANES.length;
  text(ctx, `HANGAR — Q/E to pick your biplane`, 72, 352, 13.5, '#ffe9a8', 'left', 800);
  PLANES.forEach((p, i) => {
    const x = 72 + i * 72;
    ctx.fillStyle = i === sel ? 'rgba(255,201,62,0.95)' : 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(x, 366, 64, 44, 9); ctx.fill();
    ctx.fillStyle = p.paint[1];
    ctx.beginPath(); ctx.roundRect(x + 8, 376, 48, 9, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 14, 390, 36, 8, 4); ctx.fill();
    ctx.fillStyle = p.trim;
    ctx.beginPath(); ctx.arc(x + 32, 387, 6, 0, Math.PI * 2); ctx.fill();
  });
  const p = PLANES[sel];
  text(ctx, `${p.name} · tank ${p.tank} · spray x${p.width.toFixed(2)} · agility x${p.agility.toFixed(2)} · speed x${p.speed.toFixed(2)}`,
    72, 430 - 6, 14, '#fff3da', 'left', 700);
  panel(ctx, 40, H - 92, 680, 66, 14);
  text(ctx, 'Arrows / WASD fly · hold SPACE to spray · SHIFT boost · R next season', 64, H - 68, 16.5, '#fff3da', 'left', 700);
  text(ctx, 'Fly low through the gold rings. Aim upwind — the plume drifts.', 64, H - 40, 15, 'rgba(255,230,190,0.9)', 'left', 600);
}

export function drawResults(ctx, s) {
  panel(ctx, W / 2 - 430, 40, 860, 600, 22);
  text(ctx, 'SUNSET RUN COMPLETE', W / 2, 84, 36, '#ffd94e', 'center', 900);
  const done = fieldsDone(s);
  text(ctx, `${done} of 96 terraces coated   ·   ${s.ringsHit} rings   ·   ${s.lanterns} lanterns   ·   best combo x${s.bestCombo}`,
    W / 2, 122, 18, '#fff3da', 'center', 700);
  text(ctx, `Score ${Math.round(s.score).toLocaleString('en-US')}   ·   Gold ${medalCount(s, 92)}   Silver ${medalCount(s, 82)}   Bronze ${medalCount(s, 70)}   ·   Contracts ${s.contractsDone}/24`,
    W / 2, 150, 17, '#ffe9b0', 'center', 800);
  // The full 96-terrace map: twelve zones across, eight fields deep.
  for (let i = 0; i < 96; i++) {
    const cx = W / 2 - 396 + (i % 12) * 67, cy = 182 + Math.floor(i / 12) * 40;
    const c = s.coverage[i], t = FIELDS[i].target;
    ctx.fillStyle = c >= 92 ? '#ffd94e' : c >= t ? '#5aff8a' : c > 25 ? '#7fd4a8' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(cx, cy, 59, 32, 7); ctx.fill();
    text(ctx, `${Math.round(c)}%`, cx + 29.5, cy + 17, 13, '#241a10', 'center', 800);
  }
  ZONES.forEach((z, i) => {
    text(ctx, z.name.split(' ')[0], W / 2 - 396 + i * 67 + 29.5, 182 + 8 * 40 + 14, 10.5, 'rgba(255,230,190,0.8)', 'center', 600);
  });
  const standings = rivalScores(s.t, 0);
  const rank = 1 + standings.filter(r => r.score > s.score).length;
  text(ctx, `Valley standings: you finished #${rank} of 13 dusters · next upgrade: ${UPGRADES[s.unlocked % UPGRADES.length].name}`,
    W / 2, 556, 16, '#ffe9a8', 'center', 700);
  text(ctx, 'Gold 92%+ · Green target met · Press R to fly the next season', W / 2, 588, 15.5, 'rgba(255,230,190,0.92)', 'center', 600);
}
