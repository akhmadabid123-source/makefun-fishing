// Lantern Tide renderer: one canvas, four hours of light. The cover frame
// carries the whole game at once — water, a bent rod and line, a fish on the
// end of it, the catch counted in the HUD, and the catch log pricing the day.
// Every species is drawn from its own body plan so fish look like themselves.

import { SPECIES, RARITY_COLORS } from './species.js';
import { SPOTS, TIMES, GEAR, ZONE_NAMES } from './world.js';
import { tensionZone } from './fight.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const PANEL_X = 972;
const WATER_Y = 452;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function chip(ctx, x, y, text, fill = 'rgba(10,18,32,0.78)') {
  ctx.font = '700 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = fill; rr(ctx, x, y, w, 34, 17); ctx.fill();
  ctx.fillStyle = '#fff7e0'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 13, y + 18);
  return w;
}

export function drawFishShape(ctx, species, x, y, len, flip = 1, alpha = 1) {
  const h = len * (species.pattern === 'eel' ? 0.16 : species.pattern === 'pike' ? 0.2 : 0.34);
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const body = new Path2D();
  body.moveTo(-len / 2, 0);
  body.quadraticCurveTo(-len * 0.18, -h, len * 0.28, -h * 0.72);
  body.quadraticCurveTo(len / 2, -h * 0.25, len / 2, 0);
  body.quadraticCurveTo(len / 2, h * 0.25, len * 0.28, h * 0.72);
  body.quadraticCurveTo(-len * 0.18, h, -len / 2, 0);
  // tail
  ctx.fillStyle = species.body;
  ctx.beginPath();
  const tailSweep = species.pattern === 'moon' ? 1.5 : 1;
  ctx.moveTo(-len / 2, 0);
  ctx.lineTo(-len / 2 - len * 0.24, -h * 0.95 * tailSweep);
  ctx.quadraticCurveTo(-len / 2 - len * 0.1, 0, -len / 2 - len * 0.24, h * 0.95 * tailSweep);
  ctx.closePath(); ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.78);
  ctx.quadraticCurveTo(len * 0.05, -h * 1.45, len * 0.24, -h * 0.7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = species.body; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = species.belly;
  ctx.fillRect(-len / 2, h * 0.25, len, h);
  const p = species.pattern;
  if (p === 'bars') {
    ctx.fillStyle = 'rgba(40,60,40,0.45)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.17, -h, len * 0.07, h * 2);
  } else if (p === 'stripe') {
    ctx.fillStyle = 'rgba(20,40,60,0.55)';
    ctx.fillRect(-len / 2, -h * 0.14, len, h * 0.28);
  } else if (p === 'scales') {
    ctx.strokeStyle = 'rgba(60,80,40,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
      ctx.beginPath(); ctx.arc(-len * 0.35 + i * len * 0.13, -h * 0.4 + j * h * 0.4, len * 0.07, 0, Math.PI); ctx.stroke();
    }
  } else if (p === 'koi') {
    ctx.fillStyle = '#e85d26';
    [[-0.28, -0.3, 0.16], [0.02, 0.25, 0.2], [0.3, -0.35, 0.13], [-0.05, -0.55, 0.11]].forEach(([fx, fy, fr]) => {
      ctx.beginPath(); ctx.ellipse(fx * len, fy * h, fr * len, fr * len * 0.62, 0.4, 0, 7); ctx.fill();
    });
  } else if (p === 'king') {
    ctx.fillStyle = 'rgba(255,240,180,0.85)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.32 + i * len * 0.15, -h, len * 0.06, h * 2);
  } else if (p === 'lantern' || p === 'eel') {
    ctx.fillStyle = '#ffe9a3';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-len * 0.36 + i * len * 0.14, h * 0.3, len * 0.028, 0, 7); ctx.fill(); }
  } else if (p === 'moon') {
    ctx.fillStyle = 'rgba(90,110,190,0.5)';
    ctx.beginPath(); ctx.ellipse(-len * 0.05, 0, len * 0.2, h * 0.55, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (p === 'catfish') { // whiskers
    ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = Math.max(2, len * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(len * 0.46, s * h * 0.15);
      ctx.quadraticCurveTo(len * 0.72, s * h * 0.5, len * 0.86, s * h * 0.28); ctx.stroke();
    }
  }
  if (p === 'lantern') { // glowing lure on a stalk
    ctx.strokeStyle = species.body; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(len * 0.3, -h * 0.7);
    ctx.quadraticCurveTo(len * 0.55, -h * 1.7, len * 0.72, -h * 1.25); ctx.stroke();
    const glow = ctx.createRadialGradient(len * 0.72, -h * 1.2, 1, len * 0.72, -h * 1.2, len * 0.16);
    glow.addColorStop(0, 'rgba(255,233,163,0.95)'); glow.addColorStop(1, 'rgba(255,233,163,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(len * 0.72, -h * 1.2, len * 0.16, 0, 7); ctx.fill();
  }
  if (p === 'king') { // reed crown
    ctx.fillStyle = '#ffd54a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(len * (0.22 + i * 0.09), -h * 0.72);
      ctx.lineTo(len * (0.26 + i * 0.09), -h * 1.5);
      ctx.lineTo(len * (0.31 + i * 0.09), -h * 0.72);
      ctx.closePath(); ctx.fill();
    }
  }
  // eye + gill
  ctx.fillStyle = '#14202c';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.18, Math.max(2.5, len * 0.028), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,44,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(len * 0.26, 0, h * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

function drawSkyWater(ctx, g) {
  const t = TIMES[g.time];
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, t.sky[1]); sky.addColorStop(1, t.sky[0]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_X, WATER_Y);
  const water = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  water.addColorStop(0, t.water[0]); water.addColorStop(1, t.water[1]);
  ctx.fillStyle = water; ctx.fillRect(0, WATER_Y, PANEL_X, VIEW_H - WATER_Y);

  if (g.time === 3) { // stars + crescent moon
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 137.5) % PANEL_X, y = (i * 61.3) % 300;
      ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
    ctx.fillStyle = '#f7ecc8';
    ctx.beginPath(); ctx.arc(830, 120, 34, 0, 7); ctx.fill();
    ctx.fillStyle = t.sky[1];
    ctx.beginPath(); ctx.arc(848, 108, 30, 0, 7); ctx.fill();
  } else { // sun low or high by hour
    const sx = 180 + t.sun * 620, sy = 330 - Math.sin(t.sun * Math.PI) * 210;
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = glow; ctx.fillRect(sx - 140, sy - 140, 280, 280);
    ctx.fillStyle = g.time === 2 ? '#ff9a4d' : '#ffe9a3';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
  }
  // far hills + glitter path on the water
  ctx.fillStyle = g.time === 3 ? 'rgba(16,26,48,0.9)' : 'rgba(70,90,80,0.55)';
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= PANEL_X; x += 60) ctx.lineTo(x, WATER_Y - 26 - 30 * Math.abs(Math.sin(x * 0.011)));
  ctx.lineTo(PANEL_X, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = g.time === 3 ? 'rgba(247,236,200,0.35)' : 'rgba(255,233,163,0.5)';
  const gx = g.time === 3 ? 830 : 180 + t.sun * 620;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 14 + i * 10;
    const w = 14 + i * 3.2;
    ctx.fillRect(gx - w / 2 + Math.sin(i * 2.7 + g.t * 1.4) * 9, y, w, 3);
  }
  // gentle wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = WATER_Y + 26 + i * 28;
    ctx.beginPath();
    for (let x = 0; x <= PANEL_X; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 1.7 + g.t) * 3);
    ctx.stroke();
  }
  // underwater silhouettes drifting past
  for (let i = 0; i < 4; i++) {
    const sp = SPECIES[(i * 3 + g.spot) % SPECIES.length];
    const x = ((i * 260 + g.t * (14 + i * 5)) % (PANEL_X + 240)) - 120;
    drawFishShape(ctx, sp, x, WATER_Y + 80 + i * 46, 74, 1, 0.16);
  }
  if (g.spot === 0) { // reeds
    ctx.strokeStyle = '#4d7a45'; ctx.lineWidth = 4;
    for (let i = 0; i < 26; i++) {
      const x = 560 + i * 16 + Math.sin(i * 3.1) * 6;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 46);
      ctx.quadraticCurveTo(x + 6, WATER_Y - 40, x + Math.sin(g.t + i) * 7, WATER_Y - 88 - (i % 4) * 14); ctx.stroke();
      if (i % 3 === 0) { ctx.fillStyle = '#7a5a35'; ctx.fillRect(x - 3, WATER_Y - 96 - (i % 4) * 14, 7, 22); }
    }
  }
  if (g.spot === 2) { // deep rocks
    ctx.fillStyle = 'rgba(24,34,52,0.85)';
    [[640, 668, 150, 62], [820, 690, 190, 52], [470, 696, 130, 44]].forEach(([x, y, w, h]) => {
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, Math.PI, 7); ctx.fill();
    });
  }
}

function drawPierAngler(ctx, g) {
  // pier planks from the left
  ctx.fillStyle = '#6e4f30'; ctx.fillRect(0, WATER_Y + 58, 330, 16);
  ctx.fillStyle = '#85633c';
  for (let x = 6; x < 330; x += 42) ctx.fillRect(x, WATER_Y + 58, 34, 16);
  ctx.fillStyle = '#54391f';
  [40, 170, 300].forEach((x) => ctx.fillRect(x, WATER_Y + 74, 16, 96));
  // lantern posts (lit from dusk)
  [66, 306].forEach((x) => {
    ctx.fillStyle = '#3d2c18'; ctx.fillRect(x, WATER_Y - 66, 8, 126);
    const lit = g.time >= 2;
    if (lit) {
      const glow = ctx.createRadialGradient(x + 4, WATER_Y - 82, 2, x + 4, WATER_Y - 82, 74);
      glow.addColorStop(0, 'rgba(255,196,86,0.85)'); glow.addColorStop(1, 'rgba(255,196,86,0)');
      ctx.fillStyle = glow; ctx.fillRect(x - 72, WATER_Y - 158, 152, 152);
    }
    ctx.fillStyle = lit ? '#ffca6a' : '#c9b896';
    rr(ctx, x - 9, WATER_Y - 98, 26, 34, 6); ctx.fill();
    ctx.strokeStyle = '#3d2c18'; ctx.lineWidth = 3; rr(ctx, x - 9, WATER_Y - 98, 26, 34, 6); ctx.stroke();
  });
  // angler: hat, coat, boots, seated on a crate
  const ax = 232, ay = WATER_Y + 58;
  ctx.fillStyle = '#7a5a35'; ctx.fillRect(ax - 30, ay - 34, 56, 34); // crate
  ctx.strokeStyle = '#2e3a4a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 30); ctx.lineTo(ax + 34, ay - 8); ctx.lineTo(ax + 40, ay + 26); ctx.stroke(); // legs
  ctx.strokeStyle = '#c65b39'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 34); ctx.lineTo(ax + 8, ay - 96); ctx.stroke(); // coat
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(ax + 12, ay - 116, 17, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#e3c46a';
  ctx.beginPath(); ctx.ellipse(ax + 12, ay - 128, 30, 8, 0, 0, 7); ctx.fill(); // hat brim
  ctx.fillRect(ax - 4, ay - 146, 32, 20);
  // rod, bent by tension
  const tension = g.fight ? g.fight.tension / g.fight.lineCap : 0.08;
  const handX = ax + 30, handY = ay - 88;
  const tipX = handX + 196 - tension * 66, tipY = handY - 128 + tension * 74;
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(handX - 26, handY + 22);
  ctx.quadraticCurveTo(handX + 110, handY - 96, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#c65b39'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 92); ctx.lineTo(handX, handY); ctx.stroke(); // arm
  return { tipX, tipY };
}

function drawLineAndFish(ctx, g, tip) {
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.4;
  if (g.phase === 'fight' && g.fight) {
    const f = g.fight;
    const fx = 400 + f.distance * 6.1;
    const jumping = f.jumpT > 0.15 || g.shot === 'cover';
    const fy = jumping ? WATER_Y - 66 - Math.sin(Math.min(1, f.jumpT)) * 26 : WATER_Y + 26;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + fx) / 2, Math.min(tip.tipY, fy) + 46, fx + 44, fy - 6); ctx.stroke();
    // splash crown + ripple rings where the fish breaks the surface
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(fx, WATER_Y + 12, 52 + i * 30, 11 + i * 6, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 58, WATER_Y + 8 - Math.sin(a) * 44, 4, 0, 7); ctx.fill();
    }
    drawFishShape(ctx, f.catchRoll.species, fx, fy, 168, -1);
    return;
  }
  if (g.phase === 'waiting' || g.phase === 'bite' || g.phase === 'casting') {
    const b = g.bobber;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + b.x) / 2, Math.min(tip.tipY, b.y) + 30, b.x, b.y); ctx.stroke();
    if (g.phase !== 'casting') {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5;
      const rip = g.phase === 'bite' ? 46 : g.nibble ? 30 : 20;
      ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 10, rip, rip * 0.22, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 10, rip * 1.7, rip * 0.36, 0, 0, 7); ctx.stroke();
    }
    // red-and-white bobber
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath(); ctx.arc(b.x, b.y, 13, Math.PI, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 13, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#22303e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.x, b.y, 13, 0, 7); ctx.stroke();
    if (g.phase === 'bite') {
      ctx.font = '900 64px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd54a'; ctx.strokeStyle = '#7a2c12'; ctx.lineWidth = 8;
      ctx.strokeText('!', b.x, b.y - 58); ctx.fillText('!', b.x, b.y - 58);
      ctx.textAlign = 'left';
    }
  }
}

function drawHud(ctx, g) {
  ctx.textBaseline = 'middle';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(10,18,32,0.72)'; rr(ctx, 16, 12, 262, 50, 14); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillText('LANTERN TIDE', 32, 39);
  let x = 290;
  x += chip(ctx, x, 20, `Coins ${g.coins}`) + 10;
  x += chip(ctx, x, 20, `Caught ${g.caught}`) + 10;
  x += chip(ctx, x, 20, `Day's worth ${g.dayWorth}c`) + 10;
  const windTxt = g.wind === 0 ? 'Wind calm' : `Wind ${g.wind > 0 ? '→' : '←'}${Math.abs(g.wind)}`;
  chip(ctx, x, 20, `${TIMES[g.time].name} ${TIMES[g.time].clock} · ${windTxt}`);
  // spot + hour tabs
  ctx.font = '700 17px system-ui, sans-serif';
  SPOTS.forEach((s, i) => {
    const tx = 16 + i * 212;
    ctx.fillStyle = i === g.spot ? '#ffca6a' : 'rgba(10,18,32,0.66)';
    rr(ctx, tx, 74, 200, 36, 10); ctx.fill();
    ctx.fillStyle = i === g.spot ? '#3a2a10' : '#eaf2f8';
    ctx.fillText(`${i + 1} ${s.name}`, tx + 14, 93);
  });
  TIMES.forEach((t, i) => {
    const tx = 668 + i * 74;
    ctx.fillStyle = i === g.time ? '#ffca6a' : 'rgba(10,18,32,0.66)';
    rr(ctx, tx, 74, 66, 36, 10); ctx.fill();
    ctx.fillStyle = i === g.time ? '#3a2a10' : '#eaf2f8';
    ctx.fillText(t.name, tx + 9, 93);
  });
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,224,0.92)';
  ctx.fillText(SPOTS[g.spot].tag, 18, 132);
  if (g.luck > 1) chip(ctx, 700, 122, `Release luck x${g.luck.toFixed(1)} rare`, 'rgba(46,90,50,0.85)');
}

function drawPrompt(ctx, g) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (g.banner) {
    ctx.font = '900 40px system-ui, sans-serif';
    const w = ctx.measureText(g.banner).width + 52;
    ctx.fillStyle = 'rgba(122,44,18,0.92)'; rr(ctx, (PANEL_X - w) / 2, 150, w, 62, 16); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.fillText(g.banner, PANEL_X / 2, 183);
  }
  if (g.phase === 'fight' && g.fight) {
    const f = g.fight;
    const warn = f.phase === 'warn', surge = f.phase === 'surge';
    const pill = warn ? 'IT WILL SURGE — EASE OFF!' : surge ? 'SURGING — LET IT RUN!' : 'REEL NOW — HOLD SPACE';
    ctx.font = '900 27px system-ui, sans-serif';
    const w = ctx.measureText(pill).width + 46;
    ctx.fillStyle = warn || surge ? '#c0392b' : '#2e7d46';
    rr(ctx, (PANEL_X - w) / 2, 228, w, 50, 25); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(pill, PANEL_X / 2, 254);
    // tension meter with sweet / red zones
    const mx = 236, mw = 500, my = 640;
    ctx.fillStyle = 'rgba(10,18,32,0.82)'; rr(ctx, mx - 18, my - 44, mw + 36, 92, 14); ctx.fill();
    ctx.font = '800 19px system-ui, sans-serif'; ctx.fillStyle = '#fff7e0'; ctx.textAlign = 'left';
    ctx.fillText(`LINE TENSION — ${tensionZone(f.tension, f.lineCap).toUpperCase()}`, mx, my - 22);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(f.distance)} m out · stamina ${Math.round(f.stamina)}%`, mx + mw, my - 22);
    ctx.textAlign = 'center';
    const zones = [[0, 0.28, '#5db9e8'], [0.28, 0.78, '#57c46a'], [0.78, 0.95, '#f2b04d'], [0.95, 1, '#e23b2e']];
    zones.forEach(([a, b, c]) => { ctx.fillStyle = c; ctx.fillRect(mx + a * mw, my, (b - a) * mw, 22); });
    const tx = mx + Math.min(1, f.tension / f.lineCap) * mw;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(tx - 4, my - 7, 8, 36);
    ctx.strokeStyle = '#14202c'; ctx.lineWidth = 2; ctx.strokeRect(tx - 4, my - 7, 8, 36);
    ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#cfe0ee';
    ctx.fillText('hold SPACE / mouse to reel in the lull · release before the surge', PANEL_X / 2, my + 38);
  } else if (g.phase === 'idle') {
    ctx.font = '800 25px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(10,18,32,0.82)'; rr(ctx, 196, 622, 580, 66, 14); ctx.fill();
    ctx.fillStyle = '#fff7e0';
    ctx.fillText(g.charging ? 'Release to cast — farther reaches rarer fish' : 'Hold SPACE / mouse to charge your cast', PANEL_X / 2, 648);
    if (g.charging) {
      ctx.fillStyle = '#31435c'; ctx.fillRect(276, 664, 420, 14);
      const grad = ctx.createLinearGradient(276, 0, 696, 0);
      grad.addColorStop(0, '#57c46a'); grad.addColorStop(0.7, '#f2b04d'); grad.addColorStop(1, '#e23b2e');
      ctx.fillStyle = grad; ctx.fillRect(276, 664, 420 * g.power, 14);
    }
  } else if (g.phase === 'waiting' || g.phase === 'bite') {
    ctx.font = '900 30px system-ui, sans-serif';
    const msg = g.phase === 'bite' ? 'BITE! SPACE — HOOK IT NOW!' : g.nibble ? '…nibble… not yet, wait for the !' : `Waiting in ${ZONE_NAMES[g.zone]} — watch the bobber`;
    const w = ctx.measureText(msg).width + 52;
    ctx.fillStyle = g.phase === 'bite' ? '#c0392b' : 'rgba(10,18,32,0.82)';
    rr(ctx, (PANEL_X - w) / 2, 626, w, 58, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(msg, PANEL_X / 2, 656);
  }
  if (g.message && g.phase !== 'fight') {
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,247,224,0.95)';
    ctx.fillText(g.message, PANEL_X / 2, 596);
  }
  ctx.textAlign = 'left';
}

function drawCatchCard(ctx, g) {
  const c = g.catchRoll;
  if (!c) return;
  const x = 196, y = 176, w = 580, h = 392;
  ctx.fillStyle = 'rgba(12,20,36,0.94)'; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = RARITY_COLORS[c.species.rarity]; ctx.lineWidth = 5; rr(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const isNew = !g.book[c.species.id];
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillStyle = '#ffd54a';
  ctx.fillText(isNew ? 'NEW SPECIES!' : 'CAUGHT!', x + w / 2, y + 38);
  drawFishShape(ctx, c.species, x + w / 2, y + 142, 252, 1);
  ctx.font = '900 44px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(c.species.name, x + w / 2, y + 252);
  ctx.font = '800 24px system-ui, sans-serif'; ctx.fillStyle = RARITY_COLORS[c.species.rarity];
  ctx.fillText(`${c.species.rarity} · ${c.cm} cm · ${c.kg.toFixed(2)} kg · worth ${c.coins} coins${c.trophy ? ' · TROPHY' : ''}`, x + w / 2, y + 294);
  ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#cfe0ee';
  ctx.fillText(c.species.hint, x + w / 2, y + 326);
  ctx.fillStyle = '#2e7d46'; rr(ctx, x + 70, y + 344, 190, 38, 10); ctx.fill();
  ctx.fillStyle = '#31597e'; rr(ctx, x + w - 260, y + 344, 190, 38, 10); ctx.fill();
  ctx.font = '800 20px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`K  Keep +${c.coins}c`, x + 165, y + 364);
  ctx.fillText('R  Release +luck', x + w - 165, y + 364);
  ctx.textAlign = 'left';
}

function panelShell(ctx, title) {
  ctx.fillStyle = '#101a2c'; ctx.fillRect(PANEL_X, 0, VIEW_W - PANEL_X, VIEW_H);
  ctx.fillStyle = '#ffca6a'; ctx.font = '900 23px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText(title, PANEL_X + 18, 34);
  ctx.font = '700 15px system-ui, sans-serif';
  [['log', 'L Log'], ['book', 'B Book'], ['shop', 'S Shop']].forEach(([id, label], i) => {
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, PANEL_X + 18 + i * 92, 56, 84, 30, 8); ctx.fill();
    ctx.fillStyle = '#eaf2f8'; ctx.fillText(label, PANEL_X + 30 + i * 92, 72);
  });
}

function drawLogPanel(ctx, g) {
  panelShell(ctx, 'CATCH LOG — today');
  ctx.font = '600 16px system-ui, sans-serif';
  let y = 116;
  if (!g.log.length) {
    ctx.fillStyle = '#9fb4c8';
    ctx.fillText('Nothing yet. The day is', PANEL_X + 18, y);
    ctx.fillText('young and the water kind.', PANEL_X + 18, y + 24);
  }
  g.log.slice(-9).forEach((e) => {
    drawFishShape(ctx, e.species, PANEL_X + 52, y + 4, 62, 1);
    ctx.fillStyle = RARITY_COLORS[e.species.rarity]; ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`${e.species.name}${e.trophy ? ' TROPHY' : ''}`, PANEL_X + 96, y - 6);
    ctx.fillStyle = '#cfe0ee'; ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(`${e.cm} cm · ${e.coins} coins`, PANEL_X + 96, y + 16);
    y += 52;
  });
  const known = Object.keys(g.book).length;
  ctx.fillStyle = '#ffd98a'; ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText(`Day's worth: ${g.dayWorth} coins`, PANEL_X + 18, 612);
  ctx.fillStyle = '#cfe0ee'; ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`${g.caught} caught · ${known}/12 species in the book`, PANEL_X + 18, 640);
  ctx.fillText('Keep for coins, release for luck.', PANEL_X + 18, 668);
}

function drawBookPanel(ctx, g) {
  panelShell(ctx, 'LOGBOOK — 12 fish');
  let y = 112;
  SPECIES.forEach((s) => {
    const rec = g.book[s.id];
    if (rec) {
      drawFishShape(ctx, s, PANEL_X + 50, y + 2, 66, 1);
      ctx.fillStyle = RARITY_COLORS[s.rarity]; ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText(s.name, PANEL_X + 94, y - 7);
      ctx.fillStyle = '#cfe0ee'; ctx.font = '600 14px system-ui, sans-serif';
      ctx.fillText(`best ${rec.best} cm · x${rec.count}`, PANEL_X + 94, y + 13);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.ellipse(PANEL_X + 50, y + 2, 34, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8fa5ba'; ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText('???', PANEL_X + 94, y - 7);
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(s.hint, PANEL_X + 94, y + 13);
    }
    y += 47;
  });
  ctx.fillStyle = '#ffd98a'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`${Object.keys(g.book).length}/12 species found`, PANEL_X + 18, 692);
}

function drawShopPanel(ctx, g) {
  panelShell(ctx, 'TACKLE SHOP');
  ctx.fillStyle = '#ffd98a'; ctx.font = '800 18px system-ui, sans-serif';
  ctx.fillText(`Coins ${g.coins} · gear changes cast`, PANEL_X + 18, 106);
  const rows = [
    ['RODS — reach', GEAR.rods, 'rod'],
    ['LINES — tension cap', GEAR.lines, 'line'],
    ['LURES — rare fish', GEAR.lures, 'lure'],
  ];
  let y = 140;
  rows.forEach(([label, items, key]) => {
    ctx.fillStyle = '#9fb4c8'; ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText(label, PANEL_X + 18, y); y += 8;
    items.forEach((item, i) => {
      y += 40;
      const equipped = g.gear[key] === i;
      const owned = g.owned[key].includes(i);
      ctx.fillStyle = equipped ? 'rgba(87,196,106,0.25)' : 'rgba(255,255,255,0.07)';
      rr(ctx, PANEL_X + 14, y - 18, 280, 38, 9); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText(item.name, PANEL_X + 24, y - 4);
      ctx.fillStyle = '#cfe0ee'; ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(item.blurb, PANEL_X + 24, y + 13);
      ctx.textAlign = 'right';
      ctx.fillStyle = equipped ? '#57c46a' : owned ? '#5db9e8' : '#ffd54a';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillText(equipped ? 'EQUIPPED' : owned ? 'equip' : `${item.price}c`, PANEL_X + 284, y + 2);
      ctx.textAlign = 'left';
    });
    y += 36;
  });
  ctx.fillStyle = '#9fb4c8'; ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('Click a row to buy / equip.', PANEL_X + 18, 692);
}

export function drawGame(ctx, g) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSkyWater(ctx, g);
  const tip = drawPierAngler(ctx, g);
  drawLineAndFish(ctx, g, tip);
  drawHud(ctx, g);
  drawPrompt(ctx, g);
  if (g.phase === 'caught') drawCatchCard(ctx, g);
  if (g.panel === 'book') drawBookPanel(ctx, g);
  else if (g.panel === 'shop') drawShopPanel(ctx, g);
  else drawLogPanel(ctx, g);
  ctx.font = '600 14px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,247,224,0.85)';
  ctx.fillText('1-3 spot · Q/W/E/R hour · L log · B book · S shop · M mute', 18, 700);
}
