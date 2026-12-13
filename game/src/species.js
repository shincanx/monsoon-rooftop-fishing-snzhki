// species.js — the twelve fish of the flooded street.
// One job: what lives where, when it feeds, how it fights, what it is worth.
// `shape` drives the drawing in render.js so every fish reads as itself:
// deep tilapia, whiskered catfish, long gar, ribbon eel, fan-finned gourami.

export const SPECIES = [
  { id: 'tilapia', name: 'Street Tilapia', shape: 'deep', color: '#7fae9b', belly: '#d9e6cf', fin: '#4d7a68',
    spots: ['market', 'tram'], phases: [0, 1, 2, 3], bait: ['rice', 'paste'], kg: [0.3, 1.1], coins: 9, fight: 0.35, rarity: 0.30 },
  { id: 'barb', name: 'Roof-Runoff Barb', shape: 'sleek', color: '#c9b458', belly: '#f2e7bd', fin: '#9a8434',
    spots: ['market'], phases: [0, 3], bait: ['rice'], kg: [0.1, 0.4], coins: 6, fight: 0.25, rarity: 0.26 },
  { id: 'prawn', name: 'Puddle Prawn', shape: 'prawn', color: '#e08a6d', belly: '#f6cdb4', fin: '#b95f43',
    spots: ['market', 'depot'], phases: [0, 1], bait: ['paste'], kg: [0.05, 0.2], coins: 14, fight: 0.15, rarity: 0.18 },
  { id: 'catfish', name: 'Drain Catfish', shape: 'catfish', color: '#5d6e7e', belly: '#c3ccd2', fin: '#3e4c59',
    spots: ['tram', 'temple'], phases: [1, 2, 3], bait: ['paste', 'shrimp'], kg: [1.2, 4.5], coins: 26, fight: 0.7, rarity: 0.20 },
  { id: 'snakehead', name: 'Tramline Snakehead', shape: 'snake', color: '#5f7a4e', belly: '#d6dcb4', fin: '#3f5634',
    spots: ['tram'], phases: [0, 1, 2], bait: ['shrimp', 'lure'], kg: [0.8, 3.2], coins: 34, fight: 0.85, rarity: 0.16 },
  { id: 'gourami', name: 'Awning Gourami', shape: 'gourami', color: '#7d9fc4', belly: '#dcebf5', fin: '#e0a458',
    spots: ['depot', 'market'], phases: [1, 2], bait: ['rice', 'lure'], kg: [0.4, 1.4], coins: 30, fight: 0.5, rarity: 0.14 },
  { id: 'koi', name: 'Market Koi', shape: 'koi', color: '#e8e2d4', belly: '#ffffff', fin: '#d96f4e', patch: '#d96f4e',
    spots: ['market', 'temple'], phases: [2, 3], bait: ['rice'], kg: [0.9, 2.8], coins: 48, fight: 0.6, rarity: 0.10 },
  { id: 'bream', name: 'Bus-Stop Bream', shape: 'deep', color: '#a8b8c2', belly: '#eef3f2', fin: '#71879a',
    spots: ['tram', 'depot'], phases: [0, 1, 3], bait: ['paste', 'rice'], kg: [0.5, 1.8], coins: 18, fight: 0.45, rarity: 0.20 },
  { id: 'eel', name: 'Glass Eel', shape: 'eel', color: '#b9d6c9', belly: '#eef7ee', fin: '#7fae9b',
    spots: ['temple', 'tram'], phases: [3, 1], bait: ['shrimp'], kg: [0.2, 0.9], coins: 40, fight: 0.55, rarity: 0.09 },
  { id: 'carp', name: 'Temple Carp', shape: 'koi', color: '#b98a4e', belly: '#ecd9ae', fin: '#8a6234', patch: '#8a6234',
    spots: ['temple'], phases: [1, 2, 3], bait: ['paste', 'rice'], kg: [2.0, 6.0], coins: 55, fight: 0.8, rarity: 0.11 },
  { id: 'gar', name: 'Flood Gar', shape: 'gar', color: '#6e7f5e', belly: '#d8dcbc', fin: '#49573d',
    spots: ['depot', 'temple'], phases: [2], bait: ['lure', 'shrimp'], kg: [2.5, 7.5], coins: 85, fight: 1.0, rarity: 0.07 },
  { id: 'arowana', name: 'Monsoon Arowana', shape: 'arowana', color: '#c4503e', belly: '#f2c184', fin: '#8e3226',
    spots: ['temple'], phases: [2], bait: ['shrimp'], kg: [3.0, 8.0], coins: 160, fight: 1.15, rarity: 0.035 },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }

// Pick the fish that finds your bobber: spot + phase + bait all matter, so
// gear and timing genuinely change the cast. `luck` comes from the rod.
export function pickSpecies(spotId, phase, baitId, luck, rand) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotId) && s.phases.includes(phase));
  const table = (pool.length ? pool : SPECIES.filter((s) => s.spots.includes(spotId)))
    .map((s) => ({ s, w: s.rarity * (s.bait.includes(baitId) ? 2.6 : 0.35) * (1 + luck * (1 - s.rarity)) }));
  let total = table.reduce((a, t) => a + t.w, 0);
  let roll = rand() * total;
  for (const t of table) { roll -= t.w; if (roll <= 0) return t.s; }
  return table[table.length - 1].s;
}
