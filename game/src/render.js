// render.js — the flooded street in flat shapes: rooftops, a drowned bus,
// awnings, rain, and fish that look like their species under green water.
// One job: draw the world. HUD panels live in hud.js.

import { VIEW, SPOTS, SNAGS, ANGLER, ROD_TIP } from './config.js';
import { phase, waterY } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }

// A fish by shape: deep, sleek, catfish (whiskers), snake, gourami (fan fin),
// koi (patches), eel (ribbon), gar (long snout), arowana (big scales), prawn.
export function drawFish(ctx, species, x, y, size, dir, opts = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const s = size; const flash = opts.flash;
  const body = flash ? '#ff9a76' : species.color;
  ctx.fillStyle = body; ctx.strokeStyle = 'rgba(20,40,40,0.35)'; ctx.lineWidth = 1.5;
  if (species.shape === 'eel') {
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const px = -s * 1.5 + (i / 20) * s * 3; const py = Math.sin(i * 0.9 + (opts.t || 0) * 6) * s * 0.16; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.lineWidth = s * 0.34; ctx.strokeStyle = body; ctx.lineCap = 'round'; ctx.stroke();
  } else if (species.shape === 'prawn') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0.4, 5.6); ctx.lineWidth = s * 0.4; ctx.strokeStyle = body; ctx.stroke();
    ctx.strokeStyle = species.fin; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.2); ctx.quadraticCurveTo(s * 1.3, -s * (0.5 + i * 0.3), s * 1.7, -s * (0.2 + i * 0.35)); ctx.stroke(); }
  } else {
    const deep = species.shape === 'deep' || species.shape === 'gourami' ? 0.62 : species.shape === 'gar' ? 0.3 : 0.44;
    // tail
    ctx.fillStyle = species.fin;
    poly(ctx, [[-s * 0.95, 0], [-s * 1.5, -s * deep * 0.95], [-s * 1.32, 0], [-s * 1.5, s * deep * 0.95]]); ctx.fill();
    // body
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * deep, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // belly
    ctx.fillStyle = species.belly; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(s * 0.08, s * deep * 0.42, s * 0.78, s * deep * 0.5, 0, 0, Math.PI); ctx.fill(); ctx.globalAlpha = 1;
    if (species.patch) { ctx.fillStyle = species.patch; ctx.beginPath(); ctx.ellipse(-s * 0.25, -s * deep * 0.4, s * 0.42, s * deep * 0.5, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.45, s * deep * 0.1, s * 0.3, s * deep * 0.42, -0.3, 0, Math.PI * 2); ctx.fill(); }
    if (species.shape === 'arowana') { ctx.strokeStyle = 'rgba(255,220,170,0.8)'; ctx.lineWidth = 2;
      for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.arc(i * s * 0.34, 0, s * 0.3, -1.1, 1.1); ctx.stroke(); } }
    if (species.shape === 'gourami') { ctx.fillStyle = species.fin; ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * deep * 0.95, s * 0.55, s * 0.3, -0.4, 0, Math.PI * 2); ctx.fill(); }
    if (species.shape === 'gar') { ctx.fillStyle = body; poly(ctx, [[s * 0.8, -s * 0.12], [s * 2.0, 0], [s * 0.8, s * 0.14]]); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { poly(ctx, [[s * (1.0 + i * 0.2), s * 0.05], [s * (1.08 + i * 0.2), s * 0.05], [s * (1.04 + i * 0.2), s * 0.2]]); ctx.fill(); } }
    if (species.shape === 'catfish') { ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 2.4;
      for (const dy of [-0.25, 0.05, 0.35]) { ctx.beginPath(); ctx.moveTo(s * 0.85, s * dy); ctx.quadraticCurveTo(s * 1.5, s * (dy + 0.25), s * 1.85, s * (dy + 0.55)); ctx.stroke(); } }
    if (species.shape === 'snake') { ctx.fillStyle = 'rgba(30,45,25,0.5)';
      for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.ellipse(i * s * 0.36, -s * 0.08, s * 0.16, s * 0.2, 0, 0, Math.PI * 2); ctx.fill(); } }
    // pectoral fin + eye
    ctx.fillStyle = species.fin; ctx.beginPath(); ctx.ellipse(s * 0.28, s * deep * 0.5, s * 0.24, s * 0.11, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16232a'; ctx.beginPath(); ctx.arc(s * 0.68, -s * deep * 0.35, Math.max(2.4, s * 0.09), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.71, -s * deep * 0.42, Math.max(1, s * 0.035), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSkyline(ctx, g, wy) {
  const p = phase(g.day);
  const grad = ctx.createLinearGradient(0, 0, 0, wy);
  grad.addColorStop(0, p.sky[0]); grad.addColorStop(1, p.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // far buildings
  const far = [[300, 120, 130], [440, 80, 110], [560, 150, 150], [720, 95, 120], [850, 140, 140], [1000, 85, 115], [1120, 130, 160]];
  ctx.fillStyle = 'rgba(90,115,120,0.55)';
  for (const [x, y, w] of far) ctx.fillRect(x, y, w, wy - y + 30);
  for (const [x, y, w] of far) {
    for (let col = 0; col < Math.floor(w / 26); col++) for (let row = 0; row < 9; row++) {
      const wyy = y + 16 + row * 30;
      if (wyy > wy - 46) continue;
      const lit = ((x * 7 + col * 31 + row * 17) % 5) < 2;
      ctx.fillStyle = lit ? 'rgba(255,236,180,0.8)' : 'rgba(40,60,66,0.45)';
      ctx.fillRect(x + 12 + col * 26, wyy, 11, 15);
    }
  }
  // temple gate silhouette behind its spot
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(862, 250, 18, wy - 250); ctx.fillRect(968, 250, 18, wy - 250);
  ctx.fillStyle = '#5d382c'; poly(ctx, [[838, 252], [924, 208], [1010, 252], [986, 252], [924, 226], [862, 252]]); ctx.fill();
  ctx.fillRect(852, 282, 144, 12);
  // market awnings (coral / mustard stripes) over the left street
  for (const [x, c1, c2] of [[386, '#d96f4e', '#f2e3c8'], [618, '#d9a441', '#f2e3c8'], [1058, '#4e8a7d', '#f2e3c8']]) {
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? c1 : c2; poly(ctx, [[x + i * 24, 330], [x + i * 24 + 24, 330], [x + i * 24 + 18, 356], [x + i * 24 - 6, 356]]); ctx.fill(); }
  }
}

function drawStreet(ctx, g, wy) {
  // drowned bus, right side, roof and windows above water
  ctx.fillStyle = '#c65b3f'; rr(ctx, 1006, wy - 58, 238, 92, 14); ctx.fill();
  ctx.fillStyle = '#e8ddc4'; rr(ctx, 1006, wy - 58, 238, 26, 12); ctx.fill();
  ctx.fillStyle = '#2e4a52';
  for (let i = 0; i < 5; i++) rr(ctx, 1022 + i * 44, wy - 26, 34, 30, 5), ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.font = 'bold 15px system-ui'; ctx.fillText('DEPOT  7', 1086, wy - 38);
  // tram, centre, half sunk on its tracks
  ctx.fillStyle = '#3f7d74'; rr(ctx, 612, wy - 44, 190, 76, 10); ctx.fill();
  ctx.fillStyle = '#dce8d8'; rr(ctx, 612, wy - 44, 190, 20, 9); ctx.fill();
  ctx.fillStyle = '#274b52'; for (let i = 0; i < 4; i++) rr(ctx, 626 + i * 44, wy - 18, 34, 26, 4), ctx.fill();
  // market steps descending into water
  ctx.fillStyle = '#8a7a63';
  for (let i = 0; i < 4; i++) ctx.fillRect(392 + i * 8, wy - 34 + i * 12, 150 - i * 16, 12);
  // snag furniture: signpost, awning pole, bus mirror
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 6;
  for (const snag of SNAGS) { ctx.beginPath(); ctx.moveTo(snag.x, wy + 60); ctx.lineTo(snag.x, snag.top); ctx.stroke(); }
  ctx.fillStyle = '#2e6e8e'; rr(ctx, 528, 300, 76, 34, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.fillText('BUS STOP', 536, 322);
  ctx.fillStyle = '#8a6234'; ctx.beginPath(); ctx.arc(1046, 398, 13, 0, Math.PI * 2); ctx.fill();
}

function drawWater(ctx, g, wy) {
  const grad = ctx.createLinearGradient(0, wy, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(63,130,125,0.82)'); grad.addColorStop(0.5, 'rgba(38,94,94,0.92)'); grad.addColorStop(1, 'rgba(22,62,70,0.97)');
  ctx.fillStyle = grad; ctx.fillRect(0, wy, VIEW.w, VIEW.h - wy);
  // submerged tram rails glinting
  ctx.strokeStyle = 'rgba(220,235,220,0.20)'; ctx.lineWidth = 3;
  for (const dy of [120, 150]) { ctx.beginPath(); ctx.moveTo(330, wy + dy); ctx.lineTo(1280, wy + dy - 26); ctx.stroke(); }
  // drowned crosswalk, awning reflections, floating street clutter
  ctx.fillStyle = 'rgba(240,245,235,0.13)';
  for (let i = 0; i < 6; i++) ctx.fillRect(430 + i * 46, wy + 196 - i * 3, 30, 13);
  for (const [x, c] of [[420, 'rgba(217,111,78,0.30)'], [650, 'rgba(217,164,65,0.30)'], [1090, 'rgba(78,138,125,0.32)']]) {
    ctx.fillStyle = c;
    for (let i = 0; i < 5; i++) ctx.fillRect(x + i * 26 + Math.sin(g.t * 2 + i) * 3, wy + 14 + i * 4, 15, 44 - i * 6);
  }
  ctx.fillStyle = '#d96f4e'; poly(ctx, [[880, wy + 22], [892, wy - 8], [904, wy + 22]]); ctx.fill();
  ctx.fillStyle = '#f2e3c8'; ctx.fillRect(885, wy + 6, 14, 6);
  ctx.fillStyle = '#8a6234'; ctx.save(); ctx.translate(520 + Math.sin(g.t * 0.9) * 6, wy + 30); ctx.rotate(0.16); ctx.fillRect(-22, -11, 44, 22); ctx.restore();
  // surface sheen + rain rings
  ctx.fillStyle = 'rgba(240,248,240,0.20)'; ctx.fillRect(0, wy, VIEW.w, 4);
  ctx.strokeStyle = 'rgba(235,245,240,0.5)'; ctx.lineWidth = 1.6;
  for (const r of g.ripples) {
    ctx.globalAlpha = Math.max(0, 1 - r.age / r.life);
    ctx.beginPath(); ctx.ellipse(r.x, wy + r.dy, r.age * 26, r.age * 7, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRooftopAngler(ctx, g) {
  // our building: rooftop, water tank, laundry line, potted plants
  ctx.fillStyle = '#9c6b52'; ctx.fillRect(0, 352, 302, VIEW.h - 352);
  ctx.fillStyle = '#7d5340'; ctx.fillRect(0, 352, 302, 16);
  // lit windows and balconies down the drowned facade
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    const wx = 34 + col * 92; const wyy = 392 + row * 82;
    ctx.fillStyle = (row + col) % 3 ? 'rgba(255,230,170,0.92)' : 'rgba(46,74,82,0.9)';
    rr(ctx, wx, wyy, 46, 54, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(70,45,32,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(wx, wyy, 46, 54);
    ctx.beginPath(); ctx.moveTo(wx + 23, wyy); ctx.lineTo(wx + 23, wyy + 54); ctx.stroke();
    ctx.fillStyle = '#7d5340'; ctx.fillRect(wx - 8, wyy + 58, 62, 7);
  }
  ctx.fillStyle = '#f2e3c8'; rr(ctx, 96, 356, 150, 30, 6); ctx.fill();
  ctx.fillStyle = '#8e3226'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('ROOFTOP FISHING', 171, 377); ctx.textAlign = 'left';
  ctx.fillStyle = '#6d8b96'; rr(ctx, 24, 268, 84, 84, 10); ctx.fill();
  ctx.fillStyle = '#54707c'; poly(ctx, [[18, 272], [66, 238], [114, 272]]); ctx.fill();
  ctx.strokeStyle = 'rgba(40,50,50,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(120, 292); ctx.quadraticCurveTo(200, 312, 296, 288); ctx.stroke();
  const clothes = ['#d96f4e', '#f2e3c8', '#4e8a7d', '#d9a441'];
  clothes.forEach((c, i) => { ctx.fillStyle = c; const x = 140 + i * 40; ctx.fillRect(x, 300 + Math.sin(i * 2 + g.t * 2) * 2, 26, 34); });
  ctx.fillStyle = '#b95f43'; rr(ctx, 250, 322, 34, 30, 4); ctx.fill();
  ctx.strokeStyle = '#4d7a4e'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(267, 324); ctx.quadraticCurveTo(250 + i * 9, 296, 242 + i * 13, 286); ctx.stroke(); }
  // angler in a yellow raincoat, rod bent by tension
  const bend = g.mode === 'fight' ? Math.min(46, g.fight.tension * 0.5) : g.mode === 'aim' ? g.charge * 18 : 6;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend };
  ctx.strokeStyle = '#3a2e22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ANGLER.x + 18, ANGLER.y - 52); ctx.quadraticCurveTo(280, 252 + bend * 0.4, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; poly(ctx, [[ANGLER.x - 20, ANGLER.y], [ANGLER.x - 12, ANGLER.y - 66], [ANGLER.x + 16, ANGLER.y - 66], [ANGLER.x + 24, ANGLER.y]]); ctx.fill();
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(ANGLER.x + 2, ANGLER.y - 80, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d96f4e'; poly(ctx, [[ANGLER.x - 24, ANGLER.y - 88], [ANGLER.x + 2, ANGLER.y - 112], [ANGLER.x + 30, ANGLER.y - 88]]); ctx.fill();
  ctx.strokeStyle = '#e0a92e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ANGLER.x + 10, ANGLER.y - 56); ctx.lineTo(ANGLER.x + 34, ANGLER.y - 40); ctx.stroke();
  ctx.fillStyle = '#4a4238'; ctx.fillRect(ANGLER.x - 18, ANGLER.y - 2, 16, 8); ctx.fillRect(ANGLER.x + 8, ANGLER.y - 2, 16, 8);
  // creel bucket with the day's catch tails sticking out
  ctx.fillStyle = '#4e8a7d'; poly(ctx, [[118, 352], [126, 316], [168, 316], [176, 352]]); ctx.fill();
  ctx.fillStyle = '#7fae9b';
  for (let i = 0; i < Math.min(4, g.day.catches.length); i++) poly(ctx, [[132 + i * 11, 318], [126 + i * 11, 298], [142 + i * 11, 300]]), ctx.fill();
  return tip;
}

function drawLineAndBobber(ctx, g, tip, wy) {
  const target = g.mode === 'fight' ? { x: g.fight.fishX, y: g.fight.fishY }
    : g.bobber ? { x: g.bobber.x, y: g.bobber.y } : null;
  if (!target) return;
  const taut = g.mode === 'fight';
  ctx.strokeStyle = taut && g.fight.tension > 80 ? 'rgba(255,120,90,0.95)' : 'rgba(245,248,240,0.9)';
  ctx.lineWidth = taut ? 2.6 : 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = taut ? Math.max(2, 26 - g.fight.tension * 0.24) : 42;
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (g.bobber && g.mode !== 'fight') {
    const dip = g.bobber.dip || 0;
    ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y + dip, 7, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#d64533'; ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y + dip, 7, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g.bobber.x, g.bobber.y + dip - 7); ctx.lineTo(g.bobber.x, g.bobber.y + dip - 15); ctx.stroke();
  }
}

function drawRain(ctx, g) {
  const amount = phase(g.day).rain;
  if (amount <= 0.02) return;
  ctx.strokeStyle = 'rgba(230,242,245,0.45)'; ctx.lineWidth = 1.6; ctx.beginPath();
  const n = Math.floor(150 * amount);
  for (let i = 0; i < n; i++) {
    const x = ((i * 173 + g.t * 620) % (VIEW.w + 80)) - 40;
    const y = ((i * 269 + g.t * 900) % (VIEW.h + 40)) - 20;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

export function drawWorld(ctx, g) {
  const wy = waterY(g.day);
  drawSkyline(ctx, g, wy);
  drawStreet(ctx, g, wy);
  drawWater(ctx, g, wy);
  // ambient fish, visible through the green water
  ctx.globalAlpha = 0.62;
  for (const a of g.ambient) drawFish(ctx, a.species, a.x, Math.max(wy + 40, a.y), a.size, a.dir, { t: g.t });
  ctx.globalAlpha = 1;
  // spot markers while aiming
  if (g.mode === 'aim') {
    SPOTS.forEach((spot, i) => {
      const active = i === g.spotIdx;
      ctx.strokeStyle = active ? '#ffd95e' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = active ? 3.4 : 2; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.ellipse(spot.x, wy + 8, spot.half, 15, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = 'bold 15px system-ui';
      const label = `${i + 1} ${spot.name}`;
      const lw = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(18,38,44,0.85)';
      ctx.beginPath(); ctx.roundRect(spot.x - lw / 2, wy + 26, lw, 26, 8); ctx.fill();
      ctx.fillStyle = active ? '#ffd95e' : 'rgba(255,255,255,0.92)';
      ctx.textAlign = 'center';
      ctx.fillText(label, spot.x, wy + 44); ctx.textAlign = 'left';
    });
    // aim marker
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(g.aimX, wy + 6, 13 + Math.sin(g.t * 5) * 2.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d64533'; ctx.beginPath(); ctx.arc(g.aimX, wy + 6, 4, 0, Math.PI * 2); ctx.fill();
  }
  // the fish on the line, plus the gar that wants it
  if (g.mode === 'fight') {
    const f = g.fight;
    if (f.gar) {
      ctx.fillStyle = 'rgba(30,50,45,0.55)';
      ctx.beginPath(); ctx.ellipse(f.gar.x, wy + 52, 78, 17, 0, 0, Math.PI * 2); ctx.fill();
      drawFish(ctx, { shape: 'gar', color: '#55663f', belly: '#c9cfa8', fin: '#3c4a2e' }, f.gar.x, wy + 46, 52, Math.sign(f.fishX - f.gar.x) || 1, { t: g.t });
      ctx.fillStyle = '#ffdf6b'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('GAR!  press S — slack & dive!', f.gar.x, wy + 6); ctx.textAlign = 'left';
    }
    const size = 30 + Math.min(38, f.kg * 7);
    drawFish(ctx, f.species, f.fishX, f.fishY, size, f.dir, { t: g.t, flash: f.mood === 'warn' });
    // splash where it thrashes at the surface
    ctx.strokeStyle = 'rgba(245,250,245,0.85)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI;
      ctx.beginPath(); ctx.moveTo(f.fishX + Math.cos(a) * size * 0.7, wy + 4);
      ctx.lineTo(f.fishX + Math.cos(a) * size * 1.15, wy - 12 - Math.sin(a + g.t * 9) * 12); ctx.stroke();
    }
  }
  if (g.mode === 'wait' && g.waitFish) {
    drawFish(ctx, g.waitFish.species, g.waitFish.x, g.waitFish.y, 26, g.waitFish.dir, { t: g.t });
  }
  const tip = drawRooftopAngler(ctx, g);
  drawLineAndBobber(ctx, g, tip, wy);
  // market boat shop, bobbing at the right edge
  const bob = Math.sin(g.t * 1.7) * 3;
  ctx.fillStyle = '#7d5340'; poly(ctx, [[1150, wy + 16 + bob], [1272, wy + 16 + bob], [1252, wy + 42 + bob], [1168, wy + 42 + bob]]); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#d96f4e' : '#f2e3c8'; poly(ctx, [[1158 + i * 22, wy - 34 + bob], [1180 + i * 22, wy - 34 + bob], [1174 + i * 22, wy - 14 + bob], [1152 + i * 22, wy - 14 + bob]]); ctx.fill(); }
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1210, wy + 14 + bob); ctx.lineTo(1210, wy - 34 + bob); ctx.stroke();
  ctx.fillStyle = '#fff8e8'; rr(ctx, 1162, wy - 66 + bob, 96, 26, 6); ctx.fill();
  ctx.fillStyle = '#8e3226'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('SHOP  [B]', 1210, wy - 48 + bob); ctx.textAlign = 'left';
  drawRain(ctx, g);
  // particles (splashes, coin sparkles)
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
