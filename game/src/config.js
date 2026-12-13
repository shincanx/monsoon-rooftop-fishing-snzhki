// config.js — the flooded street: day phases, water level, fishing spots, snags.
// One job: where and when you can fish, and what the water is doing.

export const VIEW = { w: 1280, h: 720 };

// The monsoon day in four acts. Water rises to the flood peak, then drains.
// Each phase changes rain, light, water level and which fish are feeding.
export const PHASES = [
  { id: 'drizzle', name: 'Morning Drizzle', sky: ['#9db8bd', '#cfd8cf'], rain: 0.35, waterY: 452, note: 'Shallows wake up. Market steps fish first.' },
  { id: 'downpour', name: 'Midday Downpour', sky: ['#7e9aa3', '#b9c6bd'], rain: 1.0, waterY: 418, note: 'Rain rings hide your bobber — watch the dip, not the splash.' },
  { id: 'flood', name: 'Flood Peak', sky: ['#6d8b96', '#a9bcae'], rain: 0.8, waterY: 384, note: 'The street is a river. Big fish ride the current in.' },
  { id: 'clearing', name: 'Evening Clearing', sky: ['#a8b8a6', '#e3d9b8'], rain: 0.12, waterY: 438, note: 'Water drains, fish crowd the tram tracks. Last casts.' },
];

// Four spots along the flooded street. Depth and snag risk differ, and each
// spot has its own species table (see species.js `spots`). A spot only fishes
// well when the water covers it: `minPhase` is the first phase deep enough.
export const SPOTS = [
  { id: 'market', name: 'Market Steps', x: 468, half: 86, depth: 0.35, snag: 0.10, minPhase: 0, hint: 'Shallow, safe, small fish all day.' },
  { id: 'tram', name: 'Tram Tracks', x: 700, half: 92, depth: 0.6, snag: 0.30, minPhase: 0, hint: 'Rails snag careless lines. Snakeheads patrol.' },
  { id: 'temple', name: 'Temple Gate', x: 924, half: 84, depth: 0.8, snag: 0.22, minPhase: 1, hint: 'Deep at the gate. Carp, and rarer shadows.' },
  { id: 'depot', name: 'Depot Awning', x: 1128, half: 78, depth: 0.5, snag: 0.45, minPhase: 2, hint: 'Under the awning: gar country at flood peak.' },
];

// Street furniture that eats lines. During a fight, steer the fish (A/D)
// away from these x positions or the line saws against them.
export const SNAGS = [
  { x: 566, name: 'bus-stop sign', top: 330 },
  { x: 818, name: 'awning pole', top: 356 },
  { x: 1046, name: 'bus mirror', top: 402 },
];

export const DAY_SECONDS = 300; // one full monsoon day of fishing
export const ANGLER = { x: 196, y: 348 }; // rooftop edge, left of frame
export const ROD_TIP = { x: 338, y: 238 };
