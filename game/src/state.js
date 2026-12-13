// state.js — one monsoon day: clock, coins, catch ledger, species journal.
// One job: remember what the day was worth. The ledger panel never leaves the
// screen, so a screenshot always shows the catch counted and priced.

import { DAY_SECONDS, PHASES } from './config.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function rand() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newDay(seed) {
  return {
    seed, rand: makeRng(seed),
    timeLeft: DAY_SECONDS, elapsed: 0,
    coins: 24, catches: [], journal: {}, escaped: 0, stolen: 0,
    bait: 'rice', rod: 'bamboo', line: 'nylon',
    owned: { rice: true, bamboo: true, nylon: true },
    bestKg: 0, message: '', messageT: 0,
  };
}

export function phaseIndex(day) {
  const frac = Math.min(0.999, day.elapsed / DAY_SECONDS);
  return Math.floor(frac * PHASES.length);
}

export function phase(day) { return PHASES[phaseIndex(day)]; }

// Water level eases between phases instead of jumping.
export function waterY(day) {
  const t = (day.elapsed / DAY_SECONDS) * PHASES.length;
  const i = Math.min(PHASES.length - 1, Math.floor(t));
  const next = PHASES[Math.min(PHASES.length - 1, i + 1)];
  const blend = Math.max(0, Math.min(1, (t - i - 0.75) / 0.25));
  return PHASES[i].waterY + (next.waterY - PHASES[i].waterY) * blend;
}

export function recordCatch(day, species, kg) {
  const coins = Math.round(species.coins * (0.7 + kg / Math.max(0.2, species.kg[1])));
  const entry = { id: species.id, name: species.name, kg, coins, phase: phase(day).name };
  day.catches.push(entry);
  day.coins += coins;
  day.journal[species.id] = (day.journal[species.id] || 0) + 1;
  day.bestKg = Math.max(day.bestKg, kg);
  return entry;
}

export function dayWorth(day) {
  return day.catches.reduce((sum, c) => sum + c.coins, 0);
}

export function dayGrade(day) {
  const worth = dayWorth(day);
  const kinds = Object.keys(day.journal).length;
  const score = worth + kinds * 25;
  if (score >= 620) return { grade: 'S', title: 'Legend of the Flooded Street' };
  if (score >= 420) return { grade: 'A', title: 'Rooftop Angler Supreme' };
  if (score >= 260) return { grade: 'B', title: 'Monsoon Market Regular' };
  if (score >= 130) return { grade: 'C', title: 'Puddle Fisher' };
  return { grade: 'D', title: 'Mostly Watched the Rain' };
}
