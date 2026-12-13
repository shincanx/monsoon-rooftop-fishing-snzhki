// main.js — Monsoon Rooftop: fish a flooded city street from your rooftop.
// One job: input, the cast/wait/hook/fight loop, and screenshot presets.
// Modes: aim -> cast -> wait (read the bobber) -> fight (read the fish)
//        -> landed -> aim …  Shop (B) and day-end journal overlay the street.

import { VIEW, SPOTS, PHASES } from './config.js';
import { SPECIES, speciesById, pickSpecies } from './species.js';
import { BAITS, rodById, lineById } from './gear.js';
import { newDay, phase, phaseIndex, waterY, recordCatch } from './state.js';
import { newFight, stepFight } from './fight.js';
import { drawWorld } from './render.js';
import { drawTopBar, drawLedger, drawTension, drawPrompt, drawLandedCard, drawShop, drawDayEnd } from './hud.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 20261214);

const g = {
  day: newDay(seed), mode: 'aim', t: 0, spotIdx: 0, aimX: SPOTS[0].x,
  charge: 0, charging: false, bobber: null, waitFish: null, waitState: 'idle',
  waitT: 0, nibblesLeft: 0, fight: null, landed: null, shopOpen: false, shopRows: [],
  message: '', messageT: 0, ripples: [], particles: [], ambient: [],
  keys: {}, frozen: Boolean(shot),
};
window.__monsoon = g; // handy for play-testing in the console

function say(msg, secs = 2.6) { g.message = msg; g.messageT = secs; }
function burst(x, y, n, color, spread = 130) {
  for (let i = 0; i < n; i++) g.particles.push({
    x, y, vx: (g.day.rand() - 0.5) * spread, vy: -40 - g.day.rand() * 130,
    r: 2 + g.day.rand() * 3.4, age: 0, life: 0.55 + g.day.rand() * 0.5, color,
  });
}

function seedAmbient() {
  g.ambient = [];
  for (let i = 0; i < 9; i++) {
    const species = SPECIES[Math.floor(g.day.rand() * 8)];
    g.ambient.push({ species, x: 380 + g.day.rand() * 820, y: 500 + g.day.rand() * 150, size: 17 + g.day.rand() * 16, dir: g.day.rand() < 0.5 ? -1 : 1, speed: 14 + g.day.rand() * 26 });
  }
}
seedAmbient();

function spot() { return SPOTS[g.spotIdx]; }
function gearStats() {
  const rod = rodById(g.day.rod); const line = lineById(g.day.line);
  return { reel: rod.reel, luck: rod.luck, tensionCap: line.tensionCap, snagResist: line.snagResist };
}

function cast() {
  const sweet = g.charge > 0.78 && g.charge < 0.96;
  const error = sweet ? (g.day.rand() - 0.5) * 22 : (g.day.rand() - 0.5) * (60 + Math.abs(g.charge - 0.87) * 260);
  const landX = Math.max(352, Math.min(1226, g.aimX + error));
  g.bobber = { x: 338, y: 244, tx: landX, ty: waterY(g.day) + 6, t: 0, dip: 0 };
  g.mode = 'cast'; g.charge = 0; g.charging = false;
  if (sweet) say('Sweet cast — right on the spot.', 1.6);
}

function startWait() {
  const s = spot(); const ph = phaseIndex(g.day);
  const species = pickSpecies(s.id, ph, g.day.bait, gearStats().luck, g.day.rand);
  const shallow = ph < s.minPhase;
  g.waitFish = { species, x: g.bobber.x + (g.day.rand() < 0.5 ? -190 : 190), y: waterY(g.day) + 62, dir: 1 };
  g.waitState = 'approach';
  g.waitT = shallow ? 7 + g.day.rand() * 6 : 2.2 + g.day.rand() * 3.4;
  g.nibblesLeft = 1 + Math.floor(g.day.rand() * 3);
  g.mode = 'wait';
  if (shallow) say(`${s.name} is too shallow in the ${phase(g.day).name} — bites will be slow.`, 3);
}

function hookAttempt() {
  if (g.mode !== 'wait') return;
  if (g.waitState === 'bite') {
    const species = g.waitFish.species;
    const kg = species.kg[0] + g.day.rand() * (species.kg[1] - species.kg[0]);
    g.fight = newFight(species, kg, spot(), gearStats());
    g.fight.fishX = g.bobber.x; g.fight.fishY = waterY(g.day) + 30;
    g.mode = 'fight'; g.waitState = 'idle'; g.bobber = null;
    sfx.hookSet(); sfx.splash(kg > 2);
    burst(g.fight.fishX, waterY(g.day), 16, '#eef7f2');
    say(`Hooked: ${species.name}! Reel on the rest, release on the surge.`, 3);
  } else {
    sfx.plip();
    say('Too soon — that was only a nibble. It spooked.', 2.2);
    g.waitState = 'approach'; g.waitT = 2.6 + g.day.rand() * 2.6; g.nibblesLeft = 1 + Math.floor(g.day.rand() * 2);
    if (g.waitFish) g.waitFish.x += g.waitFish.dir * -160;
  }
}

function endFight() {
  const f = g.fight; const wy = waterY(g.day);
  if (f.done === 'landed') {
    const isNew = !g.day.journal[f.species.id];
    const entry = recordCatch(g.day, f.species, f.kg);
    g.landed = { species: f.species, kg: f.kg, coins: entry.coins, isNew };
    g.mode = 'landed'; sfx.splash(true); sfx.coin();
    burst(300, 330, 22, '#ffd95e'); burst(f.fishX, wy, 20, '#eef7f2');
    say('', 0);
  } else if (f.done === 'stolen') {
    g.day.stolen++; g.mode = 'aim'; sfx.splash(true);
    say('The flood gar took it clean off your line! Slack (S) next time.', 3.4);
  } else if (f.done === 'snapped') {
    g.day.escaped++; g.mode = 'aim'; sfx.snap();
    say('Line snapped — you reeled through a surge. Braided line forgives more.', 3.4);
  } else {
    g.day.escaped++; g.mode = 'aim';
    say('It shook the hook in the slack. Keep gentle tension on a surge.', 3.2);
  }
  g.fight = null; g.bobber = null;
}

function update(dt) {
  g.t += dt;
  const day = g.day;
  if (!g.shopOpen && g.mode !== 'dayend') {
    day.elapsed += dt; day.timeLeft -= dt;
    if (day.timeLeft <= 0) { g.mode = 'dayend'; say('', 0); }
  }
  if (g.messageT > 0) { g.messageT -= dt; if (g.messageT <= 0) g.message = ''; }
  sfx.setRain(phase(day).rain);

  // rain rings + particles + ambient fish
  if (g.day.rand() < phase(day).rain * 0.85) g.ripples.push({ x: 330 + g.day.rand() * 930, dy: 8 + g.day.rand() * 120, age: 0, life: 0.9 });
  for (const r of g.ripples) r.age += dt;
  g.ripples = g.ripples.filter((r) => r.age < r.life);
  for (const p of g.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
  g.particles = g.particles.filter((p) => p.age < p.life);
  for (const a of g.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x < 360) a.dir = 1; if (a.x > 1230) a.dir = -1;
    a.y += Math.sin(g.t * 1.3 + a.x * 0.02) * 7 * dt;
  }
  if (g.shopOpen || g.mode === 'dayend') return;

  if (g.mode === 'aim') {
    if (g.keys.ArrowLeft || g.keys.KeyA) g.aimX -= 340 * dt;
    if (g.keys.ArrowRight || g.keys.KeyD) g.aimX += 340 * dt;
    g.aimX = Math.max(360, Math.min(1226, g.aimX));
    let nearest = 0; let best = 1e9;
    SPOTS.forEach((s, i) => { const d = Math.abs(s.x - g.aimX); if (d < best) { best = d; nearest = i; } });
    g.spotIdx = nearest;
    if (g.charging) g.charge = Math.min(1, g.charge + dt * 0.85);
  } else if (g.mode === 'cast' && g.bobber) {
    g.bobber.t += dt * 1.7;
    const t = Math.min(1, g.bobber.t);
    g.bobber.x = 338 + (g.bobber.tx - 338) * t;
    g.bobber.y = 244 + (g.bobber.ty - 244) * t - Math.sin(t * Math.PI) * 120;
    if (t >= 1) { g.bobber.y = waterY(day) + 6; sfx.plip(); burst(g.bobber.x, g.bobber.y, 7, '#eef7f2', 70); startWait(); }
  } else if (g.mode === 'wait' && g.bobber) {
    const wy = waterY(day);
    g.bobber.y = wy + 6 + Math.sin(g.t * 2.6) * 2.4;
    g.bobber.x += Math.sin(g.t * 0.7) * 3.2 * dt * 8; // current drift
    if (g.waitFish) {
      const dx = g.bobber.x - g.waitFish.x;
      g.waitFish.dir = dx >= 0 ? 1 : -1;
      g.waitFish.x += Math.sign(dx) * Math.min(Math.abs(dx), 52 * dt);
      g.waitFish.y = wy + 58 + Math.sin(g.t * 2 + 1) * 7;
    }
    g.bobber.dip = Math.max(0, (g.bobber.dip || 0) - dt * 26);
    g.waitT -= dt;
    if (g.waitT <= 0) {
      if (g.waitState === 'approach') {
        if (g.nibblesLeft > 0) { g.waitState = 'nibble'; g.waitT = 0.85 + g.day.rand() * 0.8; g.bobber.dip = 5; sfx.plip(); g.nibblesLeft--; }
        else { g.waitState = 'bite'; g.waitT = 0.78; g.bobber.dip = 17; sfx.biteAlarm(); burst(g.bobber.x, wy, 12, '#ffffff', 90); }
      } else if (g.waitState === 'nibble') { g.waitState = 'approach'; g.waitT = 0.7 + g.day.rand() * 1.3; }
      else if (g.waitState === 'bite') {
        say('Missed it — the deep dip was the moment.', 2.4);
        g.waitState = 'approach'; g.waitT = 2.4 + g.day.rand() * 2; g.nibblesLeft = 1;
        if (g.waitFish) g.waitFish.x -= g.waitFish.dir * 170;
      }
    }
  } else if (g.mode === 'fight' && g.fight) {
    const f = g.fight;
    const input = {
      reel: Boolean(g.keys.Space || g.keys.mouse),
      steer: (g.keys.KeyD || g.keys.ArrowRight ? 1 : 0) - (g.keys.KeyA || g.keys.ArrowLeft ? 1 : 0),
      slack: Boolean(g.keys.KeyS || g.keys.ArrowDown),
    };
    const events = stepFight(f, input, dt, g.day.rand);
    const wy = waterY(day);
    // fish rides higher as it tires / nears the net; dives when slacked
    const targetY = wy + 26 + f.distance * 0.55 + (f.diveT > 0 ? 56 : 0) + Math.sin(g.t * 7) * 5;
    f.fishY += (targetY - f.fishY) * Math.min(1, dt * 5);
    for (const e of events) {
      if (e === 'warn') sfx.lineSing(f.tension);
      if (e === 'surge') sfx.splash(f.kg > 2);
      if (e === 'gar') say('A flood gar is shadowing your fish — slack (S) to dive it under cover!', 3);
      if (e === 'gar-missed') say('The gar overshot! Beautiful slack work.', 2.4);
      if (e === 'snag') say('Line sawing on street furniture — steer away!', 2.2);
    }
    if (f.done) endFight();
  }
}

function draw() {
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#22343a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  drawWorld(ctx, g);
  drawTopBar(ctx, g);
  drawLedger(ctx, g);
  drawTension(ctx, g);
  drawLandedCard(ctx, g);
  drawShop(ctx, g);
  drawDayEnd(ctx, g);
  drawPrompt(ctx, g);
  const status = document.getElementById('status');
  if (status) status.textContent = `${phase(g.day).name}. ${g.day.catches.length} fish caught, day worth ${g.day.catches.reduce((a, c) => a + c.coins, 0)} coins. Mode ${g.mode}.`;
}

// Fixed 1280x720 stage; CSS stretches it to the window, pointer maths
// converts back through the element's box.
canvas.width = VIEW.w; canvas.height = VIEW.h;

function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.w, rect.height / VIEW.h);
  return {
    x: (e.clientX - rect.left - (rect.width - VIEW.w * scale) / 2) / scale,
    y: (e.clientY - rect.top - (rect.height - VIEW.h * scale) / 2) / scale,
  };
}

canvas.addEventListener('pointermove', (e) => { if (g.mode === 'aim' && !g.shopOpen) g.aimX = Math.max(360, Math.min(1226, toGame(e).x)); });
canvas.addEventListener('pointerdown', (e) => {
  sfx.ensureAudio();
  const p = toGame(e);
  if (g.shopOpen) {
    const row = g.shopRows.find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    if (row) buyOrEquip(row.slot, row.item);
    return;
  }
  g.keys.mouse = true;
  if (g.mode === 'aim') { g.charging = true; g.charge = 0; }
  else if (g.mode === 'wait') hookAttempt();
  else if (g.mode === 'landed') { g.mode = 'aim'; g.landed = null; }
});
addEventListener('pointerup', () => {
  g.keys.mouse = false;
  if (g.mode === 'aim' && g.charging) cast();
});

function buyOrEquip(slot, item) {
  if (g.day.owned[item.id]) { g.day[slot] = item.id; sfx.coin(); return; }
  if (g.day.coins >= item.price) {
    g.day.coins -= item.price; g.day.owned[item.id] = true; g.day[slot] = item.id; sfx.coin();
    say(`${item.name} bought and equipped.`, 2);
  } else say(`Need ${item.price} coins for ${item.name}.`, 2);
}

addEventListener('keydown', (e) => {
  sfx.ensureAudio();
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) { g.keys[e.code] = true; return; }
  g.keys[e.code] = true;
  if (e.code === 'KeyM') say(sfx.toggleMute() ? 'Sound off.' : 'Sound on.', 1.4);
  if (e.code === 'KeyB' || (e.code === 'Escape' && g.shopOpen)) { g.shopOpen = !g.shopOpen; return; }
  if (g.shopOpen) return;
  if (e.code === 'KeyQ') {
    const owned = BAITS.filter((b) => g.day.owned[b.id]);
    const i = owned.findIndex((b) => b.id === g.day.bait);
    g.day.bait = owned[(i + 1) % owned.length].id;
    say(`Bait: ${owned[(i + 1) % owned.length].name}`, 1.6);
  }
  if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code) && g.mode === 'aim') {
    g.spotIdx = Number(e.code.slice(-1)) - 1; g.aimX = SPOTS[g.spotIdx].x;
    say(`${spot().name} — ${spot().hint}`, 2.6);
  }
  if (e.code === 'Space') {
    if (g.mode === 'aim' && !g.charging) { g.charging = true; g.charge = 0; }
    else if (g.mode === 'wait') hookAttempt();
    else if (g.mode === 'landed') { g.mode = 'aim'; g.landed = null; }
  }
  if (e.code === 'KeyR' && g.mode === 'dayend') {
    g.day = newDay(seed + Math.floor(Math.random() * 99999));
    g.mode = 'aim'; g.fight = null; g.bobber = null; seedAmbient();
  }
});
addEventListener('keyup', (e) => {
  g.keys[e.code] = false;
  if (e.code === 'Space' && g.mode === 'aim' && g.charging) cast();
});

// ---- screenshot presets: real game states, frozen for the camera ----
// cover: mid-fight at flood peak, fish on a taut line, gar closing in,
//        ledger pricing the day. spots: aiming across the four spots.
// shop: market-boat gear board. ledger: day-end journal + grade.
function presetDay(elapsed, catches) {
  g.day.elapsed = elapsed; g.day.timeLeft = 300 - elapsed;
  for (const [id, kg] of catches) recordCatch(g.day, speciesById(id), kg);
  g.day.coins += 90;
}
if (shot === 'cover') {
  presetDay(205, [['tilapia', 0.8], ['snakehead', 2.4], ['koi', 1.9], ['catfish', 3.1], ['gourami', 1.0], ['carp', 4.2]]);
  g.day.bait = 'shrimp'; g.day.owned.shrimp = true; g.day.rod = 'carbon'; g.day.owned.carbon = true;
  const species = speciesById('arowana');
  g.fight = newFight(species, 5.6, SPOTS[2], { reel: 1.35, tensionCap: 100, snagResist: 0 });
  Object.assign(g.fight, { fishX: 782, fishY: waterY(g.day) + 34, tension: 74, distance: 38, mood: 'warn', dir: -1 });
  g.fight.gar = { x: 520, t: 1.2 };
  g.mode = 'fight'; g.t = 12.4;
  burst(782, waterY(g.day), 14, '#eef7f2');
  say('It flashes red — surge coming. Let go… then reel.', 99);
} else if (shot === 'spots') {
  presetDay(96, [['tilapia', 0.7], ['barb', 0.3], ['bream', 1.2]]);
  g.mode = 'aim'; g.spotIdx = 1; g.aimX = SPOTS[1].x; g.charge = 0.86; g.t = 7.2;
  say('Tram Tracks — rails snag careless lines. Snakeheads patrol.', 99);
} else if (shot === 'shop') {
  presetDay(160, [['tilapia', 0.9], ['catfish', 2.8], ['koi', 2.1], ['snakehead', 1.7]]);
  g.day.coins += 160; g.mode = 'aim'; g.shopOpen = true; g.t = 9.6;
} else if (shot === 'ledger') {
  presetDay(300, [['tilapia', 0.8], ['barb', 0.3], ['prawn', 0.15], ['catfish', 3.4], ['snakehead', 2.6], ['gourami', 1.1], ['koi', 2.2], ['bream', 1.4], ['eel', 0.6], ['carp', 4.8]]);
  g.day.stolen = 1; g.day.escaped = 2; g.mode = 'dayend'; g.t = 15.1;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!g.frozen) update(dt);
  else { g.t += dt * 0.12; for (const p of g.particles) { p.age += dt * 0.3; p.x += p.vx * dt * 0.3; p.y += p.vy * dt * 0.3; } }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
