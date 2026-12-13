// gear.js — the market-boat shop: bait, rods and line.
// One job: what gear does to the cast, the bite and the fight.

export const BAITS = [
  { id: 'rice', name: 'Rice Ball', price: 0, blurb: 'Tilapia, barb and koi cannot resist.' },
  { id: 'paste', name: 'Fermented Paste', price: 18, blurb: 'Catfish and carp follow the smell.' },
  { id: 'shrimp', name: 'Chili Shrimp', price: 34, blurb: 'Predators — and one red legend — bite.' },
  { id: 'lure', name: 'Silver Spoon Lure', price: 46, blurb: 'Flash for snakehead, gourami, gar.' },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Pole', price: 0, reel: 1.0, luck: 0, blurb: 'Honest stick. Slow reel.' },
  { id: 'carbon', name: 'Carbon Rod', price: 70, reel: 1.35, luck: 0.25, blurb: 'Faster reel, rarer fish notice you.' },
  { id: 'crane', name: 'Rooftop Crane Rod', price: 150, reel: 1.7, luck: 0.6, blurb: 'Winch for flood-peak monsters.' },
];

export const LINES = [
  { id: 'nylon', name: 'Nylon Line', price: 0, tensionCap: 100, snagResist: 0, blurb: 'Snaps if you bully a surge.' },
  { id: 'braided', name: 'Braided Line', price: 55, tensionCap: 128, snagResist: 0.55, blurb: 'Saws through awning poles, forgives surges.' },
];

export function baitById(id) { return BAITS.find((b) => b.id === id); }
export function rodById(id) { return RODS.find((r) => r.id === id); }
export function lineById(id) { return LINES.find((l) => l.id === id); }
