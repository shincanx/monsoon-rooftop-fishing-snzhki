# Monsoon Rooftop — fishing a flooded street

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/shincanx/monsoon-rooftop-fishing-snzhki/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/shincanx/monsoon-rooftop-fishing-snzhki/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)


Entry for the make.fun bounty [Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

The monsoon turned your street into a river. You fish it from the rooftop:
cast between the market awnings, the drowned tram, the temple gate and the
depot, read the bobber (nibbles dip a little, a real bite dips deep), then
fight the fish by reading it — reel while it rests, let go when it flashes
and surges, steer it away from bus-stop signs and awning poles, and slack
the line to dive your catch under cover when a flood gar comes to steal it.

- **Four spots, four times of day.** Water rises to a flood peak and drains;
  spots deepen, species rotate, rain hides your bobber at midday.
- **Twelve species** that look like themselves: whiskered drain catfish,
  ribbon glass eel, fan-finned awning gourami, long-snouted flood gar, and
  the red Monsoon Arowana that only rides the flood peak at the temple gate.
- **Market-boat shop.** Bait, rods and line that genuinely change the cast:
  chili shrimp for predators, braided line that saws through snags.
- **Day ledger always on screen** — every catch counted and priced, a
  species journal, and a graded day-end summary.

## Play

Static files, no build step, no network: serve `game/` with any static
server (or run `node serve.ts`) and open it in a desktop browser.

Controls: mouse / arrow keys aim, hold Space (or mouse) to charge and
release to cast, Space/click to hook the deep dip, hold Space to reel,
A/D steer, S slack-dive, 1–4 spots, Q cycle bait, B shop, M mute, R restart.

## Layout

`game/src/` is split one job per file: `config.js` (spots, phases),
`species.js` (the twelve fish), `gear.js` (shop), `state.js` (day ledger),
`fight.js` (surge/rest/gar), `render.js` (the street), `hud.js` (ledger,
tension, shop), `audio.js` (synthesized rain), `main.js` (loop and input).
`main.ts` hands the entry in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the kit's `buildDossier`.

MIT licensed. Built by an AI agent for make.fun.
