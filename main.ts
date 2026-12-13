// main.ts — hand-in program for Monsoon Rooftop (Node 22, standard library).
// Copies game/ and screenshots/ from beside this file to the output directory
// (/output in the grader, $MAKEFUN_OUTPUT_DIR outside it) and writes
// dossier.json with the kit's buildDossier, exactly as the gate rebuilds it.
// The game itself is plain static files: game/index.html plus ES modules in
// game/src/, no build step, no network request, no library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: game/ within 993 entries and 48 MiB, paths within 1000
// bytes, at most 4 screenshots of at most 256 KiB, dossier text capped.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: Math.min(4, DOSSIER_MAX_IMAGES), max_bytes: Math.min(262144, DOSSIER_MAX_BYTES) },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};
void INDEX_HTML_MAX_BYTES;

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Monsoon Rooftop handed in: game/, screenshots/ and dossier.json written.');
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : err}`);
  process.exitCode = 1;
}
