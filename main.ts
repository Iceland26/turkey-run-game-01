// Gobble on the Run — hand-in program for the turkey-run-game-01 bounty (Node 22, stdlib only).
//
// The game itself is the static site under game/: plain files a desktop browser opens offline.
// This program copies game/ and screenshots/ from beside itself into the output directory and
// writes dossier.json there with buildDossier from the vendored make.fun library, byte for byte
// the dossier the gate rebuilds and compares. In the grader the output directory is /output;
// anywhere else MAKEFUN_OUTPUT_DIR names it instead:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps mirror the sealed scorer's own limits, so a hand-in this program writes is one the
// scorer can accept: at most 4 screenshots of at most 256 KiB, at most 993 entries and 48 MiB
// under game/, no game/ path over 1000 bytes, dossier source text capped at 160 KiB.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
