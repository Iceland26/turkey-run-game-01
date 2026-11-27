// world.js — the chase itself, with no drawing in it: the turkey's leap and duck, the farmer's
// closing gap, the ovens, flying carving knives, corn and hay the farm throws at the runner,
// the feather bursts and screen shake a hit leaves behind, and the two ways a run can end —
// caught by the farmer, or through the Freedom Gate at 1000 metres with the dinner escaped.

import {
  CORN_SCORE, DUCK_HEIGHT, FARMER_DRIFT, FARMER_HIT_CLOSE, FARMER_MIN_GAP, FARMER_SAFE_GAP,
  FARMER_START_GAP, FARMER_TIRE, GOAL_METERS, GRAVITY, GROUND_Y, JUMP_VELOCITY, KIND_CORN,
  KIND_HAY, KIND_KNIFE, KIND_OVEN, MAX_SPEED, METER_SCORE, PIXELS_PER_METER, START_LIVES,
  START_SPEED, TURKEY_HEIGHT, TURKEY_WIDTH, TURKEY_X, VIEW_WIDTH,
} from './config.js';
import { createRng } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export const EVENT_NONE = 0;
export const EVENT_JUMP = 1;
export const EVENT_CORN = 2;
export const EVENT_HIT = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_ALARM = 32;

const OBSTACLE_WIDTH = { oven: 74, knife: 86, corn: 34, hay: 64 };
const OBSTACLE_HEIGHT = { oven: 84, knife: 22, corn: 40, hay: 44 };
const SPAWN_MIN_GAP = 300; // px between one hazard and the next, shrinking as the run heats up
const HIT_INVINCIBLE_SECONDS = 1.1; // grace after a trip so one oven cannot take two lives

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  /** Deal a fresh chase: turkey at the farm gate, farmer one head start behind, barn behind. */
  reset() {
    this.rng = createRng(this.seed);
    this.screen = SCREEN_TITLE;
    this.time = 0;
    this.distancePx = 0;
    this.score = 0;
    this.lives = START_LIVES;
    this.turkey = {
      y: GROUND_Y - TURKEY_HEIGHT,
      vy: 0,
      grounded: true,
      ducking: false,
      runPhase: 0,
      tilt: 0,
    };
    this.farmer = { gap: FARMER_START_GAP, runPhase: 0, lunging: 0, alarmed: false };
    this.obstacles = [];
    this.particles = [];
    this.spawnInPx = 520; // first hazard arrives a little way into the run
    this.shake = 0;
    this.flash = 0;
    this.invincible = 0;
    this.alarmCooldown = 0;
    this.nearMissTire = 0;
    this.finishedAt = 0;
  }

  get distanceM() {
    return Math.floor(this.distancePx / PIXELS_PER_METER);
  }

  get speed() {
    const heat = Math.min(1, this.distanceM / GOAL_METERS);
    return START_SPEED + (MAX_SPEED - START_SPEED) * heat;
  }

  get turkeyHeight() {
    return this.turkey.ducking && this.turkey.grounded ? DUCK_HEIGHT : TURKEY_HEIGHT;
  }

  /** Leave the title screen and start running. */
  startRun() {
    if (this.screen === SCREEN_TITLE) this.screen = SCREEN_PLAY;
  }

  /** Deal the run again from an end screen. */
  restart() {
    this.reset();
    this.screen = SCREEN_PLAY;
  }

  spawnObstacle() {
    const heat = Math.min(1, this.distanceM / GOAL_METERS);
    const roll = this.rng.next();
    let kind = KIND_OVEN;
    if (roll < 0.3 + heat * 0.12) kind = KIND_KNIFE;
    else if (roll < 0.52) kind = KIND_CORN;
    else if (roll < 0.62) kind = KIND_HAY;
    const obstacle = {
      kind,
      x: VIEW_WIDTH + 90,
      width: OBSTACLE_WIDTH[kind],
      height: OBSTACLE_HEIGHT[kind],
      y: GROUND_Y - OBSTACLE_HEIGHT[kind],
      spin: this.rng.range(0, Math.PI * 2),
      passed: false,
      taken: false,
    };
    if (kind === KIND_KNIFE) obstacle.y = GROUND_Y - TURKEY_HEIGHT - 6; // flies at standing head height
    if (kind === KIND_CORN && this.rng.chance(0.45)) {
      // A corn arc rewards a leap: three cobs strung along a jump's path.
      for (let i = 0; i < 3; i += 1) {
        this.obstacles.push({
          kind: KIND_CORN,
          x: VIEW_WIDTH + 90 + i * 74,
          width: OBSTACLE_WIDTH.corn,
          height: OBSTACLE_HEIGHT.corn,
          y: GROUND_Y - 120 - Math.sin((i / 2) * Math.PI) * 90,
          spin: 0,
          passed: false,
          taken: false,
        });
      }
      this.spawnInPx = this.rng.range(430, 620);
      return;
    }
    this.obstacles.push(obstacle);
    const tightness = 1 - heat * 0.35;
    this.spawnInPx = this.rng.range(SPAWN_MIN_GAP * tightness, 560 * tightness + 120);
  }

  burstFeathers(x, y, count) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x, y,
        vx: this.rng.range(-190, 60),
        vy: this.rng.range(-260, -30),
        life: this.rng.range(0.4, 0.95),
        age: 0,
        size: this.rng.range(4, 10),
        spin: this.rng.range(0, Math.PI * 2),
        hue: this.rng.pick(['#f5ead6', '#e2703a', '#c1442e', '#e8b23a']),
      });
    }
  }

  turkeyBox() {
    const height = this.turkeyHeight;
    const bottom = this.turkey.y + TURKEY_HEIGHT; // the feet: on the ground line when grounded
    return { x: TURKEY_X + 8, y: bottom - height, width: TURKEY_WIDTH - 16, height };
  }

  step(dt, controls) {
    let events = EVENT_NONE;
    this.time += dt;
    if (this.invincible > 0) this.invincible -= dt;
    if (this.alarmCooldown > 0) this.alarmCooldown -= dt;
    if (this.nearMissTire > 0) this.nearMissTire -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.4);
    this.updateParticles(dt);
    if (this.screen !== SCREEN_PLAY) {
      this.turkey.runPhase += dt * (this.screen === SCREEN_TITLE ? 4 : 0);
      this.farmer.runPhase += dt * 4;
      return events;
    }

    const speed = this.speed;
    this.distancePx += speed * dt;
    this.score += METER_SCORE * (speed * dt) / PIXELS_PER_METER;
    this.turkey.runPhase += dt * (this.turkey.grounded ? 15 : 4);
    this.farmer.runPhase += dt * 13;

    // Ducking only counts on the ground; in the air the turkey is a comet, not a crouch.
    this.turkey.ducking = Boolean(controls.duck) && this.turkey.grounded;
    if (controls.jump && this.turkey.grounded) {
      this.turkey.vy = JUMP_VELOCITY;
      this.turkey.grounded = false;
      this.turkey.ducking = false;
      events |= EVENT_JUMP;
      this.burstFeathers(TURKEY_X + 20, GROUND_Y - 6, 3);
    }
    if (!this.turkey.grounded) {
      this.turkey.vy += GRAVITY * dt;
      this.turkey.y += this.turkey.vy * dt;
      this.turkey.tilt = Math.max(-0.28, Math.min(0.5, this.turkey.vy / 2200));
      if (this.turkey.y >= GROUND_Y - TURKEY_HEIGHT) {
        this.turkey.y = GROUND_Y - TURKEY_HEIGHT;
        this.turkey.vy = 0;
        this.turkey.grounded = true;
        this.turkey.tilt = 0;
        this.burstFeathers(TURKEY_X + 40, GROUND_Y - 4, 4);
      }
    }

    // The farmer gains slowly, loses ground right after a near miss, and lunges on a hit.
    this.farmer.gap -= FARMER_DRIFT * dt * (0.6 + Math.min(1, this.distanceM / GOAL_METERS));
    if (this.nearMissTire > 0) this.farmer.gap += FARMER_TIRE * dt;
    if (this.farmer.lunging > 0) this.farmer.lunging -= dt;
    this.farmer.gap = Math.min(FARMER_SAFE_GAP + 90, this.farmer.gap);
    const dangerNow = this.farmer.gap < 150;
    if (dangerNow && !this.farmer.alarmed && this.alarmCooldown <= 0) {
      events |= EVENT_ALARM;
      this.alarmCooldown = 2.6;
    }
    this.farmer.alarmed = dangerNow;

    // Deal hazards and slide the world past.
    this.spawnInPx -= speed * dt;
    if (this.spawnInPx <= 0 && this.distanceM < GOAL_METERS - 60) this.spawnObstacle();
    const box = this.turkeyBox();
    for (const obstacle of this.obstacles) {
      obstacle.x -= speed * dt;
      if (obstacle.kind === KIND_KNIFE) obstacle.spin += dt * 2.2;
      if (obstacle.taken) continue;
      const overlaps = obstacle.x < box.x + box.width && obstacle.x + obstacle.width > box.x
        && obstacle.y < box.y + box.height && obstacle.y + obstacle.height > box.y;
      if (obstacle.kind === KIND_CORN) {
        if (overlaps) {
          obstacle.taken = true;
          this.score += CORN_SCORE;
          events |= EVENT_CORN;
          this.burstFeathers(obstacle.x + 17, obstacle.y + 20, 5);
        }
        continue;
      }
      if (overlaps && this.invincible <= 0) {
        obstacle.taken = true;
        this.lives -= 1;
        this.farmer.gap = Math.max(FARMER_MIN_GAP + 8, this.farmer.gap - FARMER_HIT_CLOSE);
        this.farmer.lunging = 0.45;
        this.invincible = HIT_INVINCIBLE_SECONDS;
        this.shake = 11;
        this.flash = 0.55;
        events |= EVENT_HIT;
        this.burstFeathers(TURKEY_X + TURKEY_WIDTH / 2, this.turkey.y + 30, 14);
      } else if (!obstacle.passed && obstacle.x + obstacle.width < box.x) {
        obstacle.passed = true;
        if (obstacle.kind === KIND_OVEN || obstacle.kind === KIND_KNIFE) {
          this.nearMissTire = 0.9; // a clean dodge makes the farmer stumble
          this.score += 5;
        }
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.width > -140 && !o.taken);

    if (this.lives <= 0 || this.farmer.gap <= FARMER_MIN_GAP) {
      this.screen = SCREEN_CAUGHT;
      this.finishedAt = this.time;
      events |= EVENT_CAUGHT;
      this.burstFeathers(TURKEY_X + 40, this.turkey.y + 20, 20);
    } else if (this.distanceM >= GOAL_METERS) {
      this.screen = SCREEN_ESCAPED;
      this.finishedAt = this.time;
      this.score += 500;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 620 * dt;
      p.spin += dt * 6;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
  }
}
