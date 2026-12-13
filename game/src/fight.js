// fight.js — reading the fish: nibble or bite, surge or rest, gar or snag.
// One job: the catch needs reading rather than mashing. Hold to reel while the
// fish rests, let go when it surges (it flashes and the line sings first),
// steer with A/D away from street furniture, and slack the line (S) to dive
// your fish under an awning when a flood gar comes to steal it.

import { SNAGS } from './config.js';

export function newFight(species, kg, spot, gear) {
  return {
    species, kg, spot,
    distance: 78 + species.fight * 14, // 0 = at the rooftop net
    tension: 34, strain: 0, slackT: 0,
    fishX: spot.x, fishY: 0, dir: 1,
    mood: 'rest', moodT: 1.4 + Math.random() * 1.2, // rest -> warn -> surge
    gar: null, garCooldown: 6, diveT: 0,
    reelRate: gear.reel, tensionCap: gear.tensionCap, snagResist: gear.snagResist,
    snagged: false, done: null, // 'landed' | 'snapped' | 'stolen' | 'escaped'
  };
}

// Advance the fight. input: { reel, steer (-1..1), slack }.
// Returns events for sound/message: 'warn', 'surge', 'gar', 'dive', 'snag'.
export function stepFight(f, input, dt, rand) {
  const events = [];
  if (f.done) return events;
  const power = f.species.fight * (0.65 + f.kg / Math.max(0.4, f.species.kg[1]));

  // Mood cycle: rest (reel now), warn (flash + line song), surge (let go!).
  f.moodT -= dt;
  if (f.moodT <= 0) {
    if (f.mood === 'rest') { f.mood = 'warn'; f.moodT = 0.55; events.push('warn'); }
    else if (f.mood === 'warn') { f.mood = 'surge'; f.moodT = 0.8 + power * 0.35; f.dir = rand() < 0.5 ? -1 : 1; events.push('surge'); }
    else { f.mood = 'rest'; f.moodT = Math.max(0.9, 2.3 - power); }
  }

  // Steering moves the fish along the street; surging fish run their own way.
  f.fishX += input.steer * 150 * dt;
  if (f.mood === 'surge') f.fishX += f.dir * (70 + power * 90) * dt;
  f.fishX = Math.max(360, Math.min(1210, f.fishX));

  // Tension: reeling loads the line, surging loads it much more, resting eases it.
  let load = -34;
  if (input.reel) load += 27 + power * 11;
  if (f.mood === 'surge') load += input.reel ? 66 + power * 42 : 10;
  if (input.slack || f.diveT > 0) load -= 90;
  f.tension = Math.max(0, Math.min(f.tensionCap + 30, f.tension + load * dt));

  // Distance: only reeling against a resting (or slack-diving) fish gains line.
  if (input.reel && f.mood !== 'surge') f.distance -= (11 + f.reelRate * 9.5) * dt;
  if (f.mood === 'surge' && !input.reel) f.distance += (4 + power * 5) * dt;
  if (input.slack) f.distance += 3.5 * dt;
  f.distance = Math.max(0, Math.min(110, f.distance));

  // Snags: a loaded line near street furniture saws and strains.
  f.snagged = false;
  for (const snag of SNAGS) {
    if (Math.abs(f.fishX - snag.x) < 26 && f.tension > 45) {
      f.snagged = true;
      f.strain += dt * (1 - f.snagResist) * (f.tension / 60);
      if (f.strain > 0.35 && f.strain - dt <= 0.35) events.push('snag');
    }
  }
  if (!f.snagged) f.strain = Math.max(0, f.strain - dt * 0.7);

  // The gar: at flood peak a predator shadows a big hooked fish. Slack (S)
  // dives your fish under cover and the gar overshoots; keep reeling and it
  // takes the fish off your line.
  f.garCooldown -= dt;
  f.diveT = Math.max(0, f.diveT - dt);
  if (!f.gar && f.kg > 1.6 && f.garCooldown <= 0 && rand() < dt * 0.16) {
    f.gar = { x: f.fishX + (rand() < 0.5 ? -340 : 340), t: 0 };
    events.push('gar');
  }
  if (f.gar) {
    f.gar.t += dt;
    const speed = 88;
    f.gar.x += Math.sign(f.fishX - f.gar.x) * speed * dt;
    if (input.slack && f.diveT <= 0) { f.diveT = 1.1; events.push('dive'); }
    if (Math.abs(f.gar.x - f.fishX) < 34) {
      if (f.diveT > 0) { f.gar = null; f.garCooldown = 9; events.push('gar-missed'); }
      else f.done = 'stolen';
    }
    if (f.gar && f.gar.t > 7) { f.gar = null; f.garCooldown = 8; }
  }

  // Endings.
  if (f.tension >= f.tensionCap) { f.strain += dt * 2.2; if (f.strain > 0.55) f.done = 'snapped'; }
  if (f.tension < 4 && f.mood === 'surge') { f.slackT += dt; if (f.slackT > 1.6) f.done = 'escaped'; }
  else f.slackT = Math.max(0, f.slackT - dt);
  if (f.distance <= 0) f.done = 'landed';
  return events;
}
