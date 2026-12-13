// hud.js — day ledger, tension meter, shop board, landed card, day-end grade.
// One job: show what the day was worth, always. The ledger panel is on screen
// in every mode so the catch is counted and priced in any screenshot.

import { VIEW } from './config.js';
import { phase, dayWorth, dayGrade } from './state.js';
import { SPECIES } from './species.js';
import { BAITS, RODS, LINES, baitById, rodById, lineById } from './gear.js';
import { drawFish } from './render.js';

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(18,38,44,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,94,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function text(ctx, s, x, y, size = 15, color = '#f2ead8', bold = false, align = 'left') {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui`; ctx.textAlign = align;
  ctx.fillText(s, x, y); ctx.textAlign = 'left';
}

export function drawTopBar(ctx, g) {
  panel(ctx, 16, 14, 560, 58);
  text(ctx, 'MONSOON ROOFTOP', 32, 40, 21, '#ffd95e', true);
  text(ctx, `${phase(g.day).name}  ·  ${phase(g.day).note}`, 32, 62, 13.5, '#cfe0d8');
  const mins = Math.max(0, Math.ceil(g.day.timeLeft));
  text(ctx, `day left ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`, 560, 40, 15, '#fff', true, 'right');
}

export function drawLedger(ctx, g) {
  const day = g.day;
  panel(ctx, VIEW.w - 272, 14, 256, 248);
  const x = VIEW.w - 252;
  text(ctx, 'DAY LEDGER', x, 42, 17, '#ffd95e', true);
  text(ctx, `catches ${day.catches.length}`, x, 68, 16, '#fff', true);
  text(ctx, `worth ${dayWorth(day)}c`, x + 216, 68, 15, '#ffe9a8', true, 'right');
  text(ctx, `purse ${day.coins}c   best ${day.bestKg.toFixed(1)} kg`, x, 90, 13.5, '#cfe0d8');
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x + 216, 100); ctx.stroke();
  const recent = day.catches.slice(-5).reverse();
  if (!recent.length) text(ctx, 'no fish yet — the street is full of them', x, 124, 13, '#9fb8ae');
  recent.forEach((c, i) => {
    text(ctx, c.name, x, 124 + i * 22, 13.5, '#f2ead8');
    text(ctx, `${c.kg.toFixed(1)}kg  +${c.coins}c`, x + 216, 124 + i * 22, 13.5, '#ffe9a8', false, 'right');
  });
  const gy = 238;
  text(ctx, `${baitById(day.bait).name} · ${rodById(day.rod).name}`, x, gy, 12.5, '#9fd8c9');
  text(ctx, `${lineById(day.line).name}   journal ${Object.keys(day.journal).length}/12`, x, gy + 18, 12.5, '#9fd8c9');
}

export function drawTension(ctx, g) {
  if (g.mode !== 'fight') return;
  const f = g.fight;
  const x = 330; const y = VIEW.h - 74; const w = 620;
  panel(ctx, x - 16, y - 44, w + 32, 92);
  text(ctx, `${f.species.name}  ${f.kg.toFixed(1)} kg`, x, y - 18, 17, '#fff', true);
  const moodText = f.mood === 'surge' ? 'SURGE — LET GO!' : f.mood === 'warn' ? 'it flashes… surge coming' : 'resting — REEL (hold Space)';
  text(ctx, moodText, x + w, y - 18, 15, f.mood === 'rest' ? '#9fe8b0' : '#ff9d7a', true, 'right');
  // tension bar with the line's cap marked
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x, y - 6, w, 18, 8); ctx.fill();
  const frac = Math.min(1, f.tension / (f.tensionCap + 30));
  ctx.fillStyle = f.tension > f.tensionCap * 0.82 ? '#e04a33' : f.tension > 55 ? '#e8a33d' : '#57b87a';
  ctx.beginPath(); ctx.roundRect(x, y - 6, Math.max(10, w * frac), 18, 8); ctx.fill();
  const capX = x + w * (f.tensionCap / (f.tensionCap + 30));
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(capX, y - 10); ctx.lineTo(capX, y + 16); ctx.stroke();
  text(ctx, 'line strain', capX, y + 32, 11.5, '#cfe0d8', false, 'center');
  // distance-to-net bar
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x, y + 20, w, 10, 5); ctx.fill();
  ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.roundRect(x, y + 20, w * (1 - f.distance / 110), 10, 5); ctx.fill();
  text(ctx, f.snagged ? 'SNAGGED on street furniture — steer A/D!' : 'A/D steer · S slack-dive vs gar', x, y + 48, 13, f.snagged ? '#ff9d7a' : '#cfe0d8', f.snagged);
}

export function drawPrompt(ctx, g) {
  const lines = {
    aim: 'Mouse / ←→ aim · hold Space to charge, release to cast · 1-4 spot · B shop',
    cast: '…',
    wait: g.waitState === 'bite' ? 'BITE!  Space / click — NOW!' : 'watch the bobber: nibbles dip a little, a real bite dips deep',
    fight: '',
    landed: 'Space to cast again',
    dayend: 'R — fish another monsoon day',
  };
  const s = g.message || lines[g.mode] || '';
  if (!s || g.shopOpen) return;
  ctx.font = 'bold 17px system-ui';
  const w = ctx.measureText(s).width + 44;
  const py = g.mode === 'fight' ? VIEW.h - 172 : VIEW.h - 52;
  panel(ctx, (VIEW.w - w) / 2, py, w, 38, 0.82);
  text(ctx, s, VIEW.w / 2, py + 25, 17, g.waitState === 'bite' ? '#ffd95e' : '#f2ead8', true, 'center');
  if (g.mode === 'aim' && g.charge > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 130, VIEW.h - 92, 260, 14, 7); ctx.fill();
    ctx.fillStyle = g.charge > 0.78 && g.charge < 0.96 ? '#57b87a' : '#e8a33d';
    ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 130, VIEW.h - 92, 260 * g.charge, 14, 7); ctx.fill();
    text(ctx, 'cast power — green is sweet', VIEW.w / 2, VIEW.h - 100, 12.5, '#fff', false, 'center');
  }
}

export function drawLandedCard(ctx, g) {
  if (g.mode !== 'landed' || !g.landed) return;
  const { species, kg, coins, isNew } = g.landed;
  panel(ctx, VIEW.w / 2 - 230, 150, 460, 210, 0.94);
  text(ctx, isNew ? 'NEW JOURNAL FISH!' : 'LANDED!', VIEW.w / 2, 188, 20, '#ffd95e', true, 'center');
  drawFish(ctx, species, VIEW.w / 2, 248, 62, 1, { t: g.t });
  text(ctx, `${species.name} — ${kg.toFixed(2)} kg`, VIEW.w / 2, 322, 19, '#fff', true, 'center');
  text(ctx, `sold to the market boat for ${coins} coins`, VIEW.w / 2, 346, 15, '#ffe9a8', false, 'center');
}

export function drawShop(ctx, g) {
  if (!g.shopOpen) return;
  panel(ctx, 240, 84, 800, 536, 0.96);
  text(ctx, 'MARKET BOAT SHOP', 280, 128, 26, '#ffd95e', true);
  text(ctx, `purse ${g.day.coins} coins — click to buy/equip, B or Esc to close`, 280, 154, 15, '#cfe0d8');
  const groups = [['BAIT (Q cycles)', BAITS, 'bait'], ['ROD', RODS, 'rod'], ['LINE', LINES, 'line']];
  g.shopRows = [];
  let y = 178;
  for (const [label, items, slot] of groups) {
    text(ctx, label, 280, y, 15, '#9fd8c9', true); y += 10;
    for (const item of items) {
      const owned = g.day.owned[item.id]; const equipped = g.day[slot] === item.id;
      ctx.fillStyle = equipped ? 'rgba(255,217,94,0.22)' : 'rgba(255,255,255,0.06)';
      ctx.beginPath(); ctx.roundRect(272, y, 756, 36, 8); ctx.fill();
      text(ctx, `${equipped ? '▶ ' : ''}${item.name}`, 292, y + 24, 16, '#fff', equipped);
      text(ctx, item.blurb, 520, y + 24, 13.5, '#cfe0d8');
      text(ctx, owned ? (equipped ? 'equipped' : 'equip') : `${item.price}c`, 1008, y + 24, 15, owned ? '#9fe8b0' : '#ffe9a8', true, 'right');
      g.shopRows.push({ x: 272, y, w: 756, h: 36, slot, item });
      y += 41;
    }
    y += 12;
  }
}

export function drawDayEnd(ctx, g) {
  if (g.mode !== 'dayend') return;
  const day = g.day; const { grade, title } = dayGrade(day);
  panel(ctx, 290, 96, 700, 500, 0.96);
  text(ctx, 'THE STREET DRAINS. DAY DONE.', VIEW.w / 2, 150, 26, '#ffd95e', true, 'center');
  text(ctx, grade, VIEW.w / 2, 252, 96, '#fff', true, 'center');
  text(ctx, title, VIEW.w / 2, 292, 20, '#ffe9a8', true, 'center');
  text(ctx, `${day.catches.length} fish · day worth ${dayWorth(day)} coins · best ${day.bestKg.toFixed(1)} kg · journal ${Object.keys(day.journal).length}/12`, VIEW.w / 2, 330, 16, '#f2ead8', false, 'center');
  text(ctx, `escaped ${day.escaped} · stolen by gar ${day.stolen}`, VIEW.w / 2, 356, 14, '#cfe0d8', false, 'center');
  // journal grid: every species, caught ones in colour
  SPECIES.forEach((s, i) => {
    const cx = 400 + (i % 4) * 165; const cy = 410 + Math.floor(i / 4) * 62;
    const got = day.journal[s.id];
    drawFish(ctx, got ? s : { ...s, color: '#3d545c', belly: '#3d545c', fin: '#33474e', patch: null }, cx, cy, 34, 1, { t: g.t });
    text(ctx, got ? `${s.name} ×${got}` : '???', cx, cy + 34, 11.5, got ? '#f2ead8' : '#7d948c', false, 'center');
  });
}
