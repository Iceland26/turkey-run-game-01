// main.js — boots Gobble on the Run: wires the canvas, input and sound to the world and runs
// the chase at a fixed timestep so it plays the same on every machine. With ?shot=start|play|
// end|caught&seed=1 it instead stages one deterministic screenshot scene, paints a single
// frame and stops — that is how the maker's screenshots in the hand-in were taken.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import {
  EVENT_ALARM, EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_HIT, EVENT_JUMP,
  SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE, World,
} from './world.js';
import { renderFrame } from './render.js';
import { stageShot } from './shots.js';

const STEP_SECONDS = 1 / 120; // fixed simulation step; rendering happens once per frame
const MAX_FRAME_SECONDS = 0.1; // a stalled tab never fast-forwards the chase

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const world = new World(seed);
const sounds = new SoundBank();

function playEvents(events) {
  if (events & EVENT_JUMP) sounds.playJump();
  if (events & EVENT_CORN) sounds.playCorn();
  if (events & EVENT_HIT) { sounds.playHit(); sounds.playGobble(); }
  if (events & EVENT_ALARM) sounds.playAlarm();
  if (events & EVENT_CAUGHT) sounds.playCaught();
  if (events & EVENT_ESCAPED) sounds.playFanfare();
}

if (params.has('shot')) {
  // Screenshot mode: one staged frame, no loop, no sound, no surprises.
  stageShot(params.get('shot'), world);
  renderFrame(ctx, world);
  window.__shotReady = true;
} else {
  const input = new Input(canvas);
  let lastTimestamp = performance.now();
  let accumulator = 0;

  function frame(timestamp) {
    const elapsed = Math.min(MAX_FRAME_SECONDS, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    accumulator += elapsed;

    if (input.takeMute()) {
      sounds.setMuted(!sounds.muted);
    }

    while (accumulator >= STEP_SECONDS) {
      accumulator -= STEP_SECONDS;
      if (world.screen === SCREEN_TITLE) {
        world.step(STEP_SECONDS, { jump: false, duck: false });
        if (input.takeConfirm()) {
          sounds.unlock();
          sounds.playGobble();
          world.startRun();
        }
        input.takeJump();
        input.takeRestart();
      } else if (world.screen === SCREEN_PLAY) {
        const events = world.step(STEP_SECONDS, {
          jump: input.takeJump(),
          duck: input.duckHeld,
        });
        playEvents(events);
        input.takeConfirm();
        input.takeRestart();
      } else {
        // Caught or escaped: the world idles behind the end panel until a restart.
        world.step(STEP_SECONDS, { jump: false, duck: false });
        if (input.takeRestart() || input.takeConfirm()) {
          sounds.unlock();
          world.restart();
        }
        input.takeJump();
      }
    }
    renderFrame(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
