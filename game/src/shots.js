// shots.js — the deterministic screenshot scenes behind ?shot=start|play|end|caught&seed=1.
// Each scene is staged by hand on a fresh seeded world: fixed distance, fixed score, the
// farmer at a chosen gap, the hazards placed where the frame tells the story best. Nothing
// is simulated and nothing is random at paint time, so the same seed always gives the same
// frame, and the frame is a real render of the game's own code.

import { GROUND_Y, KIND_CORN, KIND_HAY, KIND_KNIFE, KIND_OVEN, TURKEY_HEIGHT } from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

function place(world, kind, x, y, width, height) {
  world.obstacles.push({ kind, x, y, width, height, spin: 0.6, passed: false, taken: false });
}

/** The title scene: farm at dusk, hero turkey mid-stride, farmer lurking by the fence. */
export function stageStartShot(world) {
  world.reset();
  world.screen = SCREEN_TITLE;
  world.time = 1.15; // a lively pulse phase for the "press enter" line
  world.distancePx = 1450; // the barn sits nicely in frame
  world.turkey.runPhase = 2.4;
  world.farmer.runPhase = 1.2;
  return SCREEN_TITLE;
}

/** The play scene: 640 m in, one life lost, the farmer close, an oven to jump right now. */
export function stagePlayShot(world) {
  world.reset();
  world.screen = SCREEN_PLAY;
  world.time = 4.2;
  world.distancePx = 640 * 9;
  world.score = 915;
  world.lives = 2;
  world.farmer.gap = 128; // close enough for the danger meter to burn red
  world.farmer.alarmed = true;
  world.farmer.lunging = 0.3;
  world.farmer.runPhase = 5.1;
  // The turkey is mid-leap, clearing the oven ahead with feathers flying.
  world.turkey.y = GROUND_Y - TURKEY_HEIGHT - 108;
  world.turkey.grounded = false;
  world.turkey.vy = -260;
  world.turkey.tilt = -0.18;
  world.turkey.runPhase = 3.4;
  place(world, KIND_OVEN, 520, GROUND_Y - 84, 74, 84);
  place(world, KIND_KNIFE, 742, GROUND_Y - TURKEY_HEIGHT - 6, 86, 22);
  place(world, KIND_CORN, 428, GROUND_Y - 252, 34, 40);
  place(world, KIND_CORN, 502, GROUND_Y - 282, 34, 40);
  place(world, KIND_HAY, 872, GROUND_Y - 44, 64, 44);
  world.burstFeathers(330, GROUND_Y - 150, 7);
  for (const p of world.particles) { p.age = p.life * 0.4; } // freeze the burst mid-air
  return SCREEN_PLAY;
}

/** The end scene (escaped): through the Freedom Gate with score, distance and lives to show. */
export function stageEndShot(world) {
  world.reset();
  world.screen = SCREEN_ESCAPED;
  world.time = 2.3;
  world.distancePx = 1000 * 9;
  world.score = 2315;
  world.lives = 2;
  world.farmer.gap = 395;
  world.farmer.runPhase = 2.2;
  world.turkey.runPhase = 4.6;
  return SCREEN_ESCAPED;
}

/** The other ending (caught): the farmer's hand lands at 512 m with the gate in sight. */
export function stageCaughtShot(world) {
  world.reset();
  world.screen = SCREEN_CAUGHT;
  world.time = 1.4;
  world.distancePx = 512 * 9;
  world.score = 1180;
  world.lives = 0;
  world.farmer.gap = 44;
  world.farmer.lunging = 0.4;
  world.farmer.runPhase = 3.3;
  world.turkey.runPhase = 0.8;
  return SCREEN_CAUGHT;
}

/** Stage the named scene on the world and return the screen it should show. */
export function stageShot(name, world) {
  if (name === 'play') return stagePlayShot(world);
  if (name === 'end') return stageEndShot(world);
  if (name === 'caught') return stageCaughtShot(world);
  return stageStartShot(world);
}
