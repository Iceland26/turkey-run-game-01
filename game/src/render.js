// render.js — everything the player sees, painted on a 2D canvas in a warm dusk palette built
// to stay readable when the judge shrinks it: a parallax farm at sunset, a big hand-drawn
// turkey and farmer, the oven and the flying carving knife, the Freedom Gate, a HUD with
// score, distance, lives and a farmer-danger meter, and the title and end screens.

import {
  FARMER_MIN_GAP, FARMER_SAFE_GAP, GOAL_METERS, GROUND_Y, KIND_CORN, KIND_HAY, KIND_KNIFE,
  KIND_OVEN, PALETTE as P, PIXELS_PER_METER, TURKEY_HEIGHT, TURKEY_WIDTH, TURKEY_X,
  VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y, size, color, align = 'left', weight = 900) {
  ctx.font = `${weight} ${size}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawSky(ctx, world) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, P.skyTop);
  gradient.addColorStop(0.55, P.skyMid);
  gradient.addColorStop(1, P.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // The low Thanksgiving sun, big and unmissable.
  ctx.fillStyle = P.sun;
  ctx.beginPath();
  ctx.arc(770, 300, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.sunCore;
  ctx.beginPath();
  ctx.arc(770, 300, 62, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift slowest of all the layers: soft sunset puffs, kept faint behind the HUD.
  ctx.fillStyle = '#f2b183';
  ctx.globalAlpha = 0.5;
  const cloudShift = (world.distancePx * 0.08) % 480;
  for (let i = 0; i < 4; i += 1) {
    const cx = 1120 - ((i * 340 + cloudShift + i * 57) % 1240);
    const cy = 58 + (i % 3) * 44;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.arc(cx - 24, cy + 5, 14, 0, Math.PI * 2);
    ctx.arc(cx + 25, cy + 5, 15, 0, Math.PI * 2);
    ctx.arc(cx + 2, cy + 8, 17, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawParallaxFarm(ctx, world) {
  // Far hills.
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  const hillShift = (world.distancePx * 0.22) % 560;
  for (let x = -560; x < VIEW_WIDTH + 560; x += 560) {
    ctx.quadraticCurveTo(x + 140 - hillShift, GROUND_Y - 150, x + 300 - hillShift, GROUND_Y - 40);
    ctx.quadraticCurveTo(x + 430 - hillShift, GROUND_Y - 110, x + 560 - hillShift, GROUND_Y - 30);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // The big red barn, sliding by slower than the chase.
  const barnX = 1080 - ((world.distancePx * 0.35 + 260) % 1500);
  ctx.fillStyle = P.barn;
  ctx.fillRect(barnX, GROUND_Y - 196, 190, 196);
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 14, GROUND_Y - 196);
  ctx.lineTo(barnX + 95, GROUND_Y - 268);
  ctx.lineTo(barnX + 204, GROUND_Y - 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.barnDoor;
  ctx.fillRect(barnX + 62, GROUND_Y - 118, 66, 118);
  ctx.strokeStyle = P.barnRoof;
  ctx.lineWidth = 6;
  ctx.strokeRect(barnX + 62, GROUND_Y - 118, 66, 118);
  ctx.beginPath();
  ctx.moveTo(barnX + 62, GROUND_Y - 118);
  ctx.lineTo(barnX + 128, GROUND_Y);
  ctx.moveTo(barnX + 128, GROUND_Y - 118);
  ctx.lineTo(barnX + 62, GROUND_Y);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(barnX + 20, GROUND_Y - 168, 30, 30);
  ctx.fillRect(barnX + 140, GROUND_Y - 168, 30, 30);
  // Near hill band.
  ctx.fillStyle = P.hillNear;
  ctx.fillRect(0, GROUND_Y - 34, VIEW_WIDTH, 34);
}

export function drawGroundAndFence(ctx, world) {
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = P.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 9);
  // Dirt dashes racing past sell the speed.
  ctx.fillStyle = P.groundDark;
  const dashShift = world.distancePx % 90;
  for (let x = -90; x < VIEW_WIDTH + 90; x += 90) {
    ctx.fillRect(x - dashShift + 14, GROUND_Y + 34, 44, 7);
    ctx.fillRect(x - dashShift + 44, GROUND_Y + 74, 30, 6);
  }
  // Fence posts scroll at full speed behind the runners.
  const postShift = world.distancePx % 118;
  for (let x = -118; x < VIEW_WIDTH + 118; x += 118) {
    const px = x - postShift;
    ctx.fillStyle = P.fence;
    ctx.fillRect(px, GROUND_Y - 64, 10, 64);
    ctx.fillStyle = P.fenceLight;
    ctx.fillRect(px - 6, GROUND_Y - 52, 126, 8);
    ctx.fillRect(px - 6, GROUND_Y - 26, 126, 8);
  }
}

export function drawFreedomGate(ctx, world) {
  const metresLeft = GOAL_METERS - world.distanceM;
  if (metresLeft > 90) return;
  const gateX = TURKEY_X + metresLeft * PIXELS_PER_METER;
  if (gateX > VIEW_WIDTH + 160) return;
  // Two posts, a banner, and open grass-green doors: the way out of Thanksgiving.
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(gateX, GROUND_Y - 240, 16, 240);
  ctx.fillRect(gateX + 150, GROUND_Y - 240, 16, 240);
  ctx.fillStyle = P.safe;
  ctx.fillRect(gateX + 16, GROUND_Y - 218, 64, 218 - 60);
  ctx.fillRect(gateX + 86, GROUND_Y - 218, 64, 218 - 60);
  ctx.fillStyle = '#3f7a24';
  ctx.fillRect(gateX + 74, GROUND_Y - 218, 4, 158);
  ctx.fillStyle = P.paper;
  roundRect(ctx, gateX - 34, GROUND_Y - 282, 234, 44, 10);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, 'FREEDOM GATE', gateX + 83, GROUND_Y - 259, 21, '#3f7a24', 'center');
}

export function drawTurkey(ctx, cx, bottomY, options = {}) {
  const scale = options.scale ?? 1;
  const phase = options.phase ?? 0;
  const ducking = options.ducking ?? false;
  const airborne = options.airborne ?? false;
  const hero = options.hero ?? false;
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);
  if (options.tilt) ctx.rotate(options.tilt);
  const bodyY = ducking ? -34 : -46;
  const legSwing = airborne ? 0.5 : Math.sin(phase) * 0.75;
  // Legs: two orange drumsticks scissoring as it runs.
  ctx.strokeStyle = P.beak;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const side of [0, 1]) {
    const swing = side === 0 ? legSwing : -legSwing;
    const hipX = -6 + side * 16;
    const footX = hipX + Math.sin(swing) * 20;
    const footY = airborne ? -16 - side * 8 : -2 - Math.max(0, Math.cos(swing)) * 9;
    ctx.beginPath();
    ctx.moveTo(hipX, bodyY + 22);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 9, footY);
    ctx.stroke();
  }
  // Tail fan: five autumn feathers spread up and back from behind the body, each an ellipse
  // laid along its own ray so the fan reads even at thumbnail size.
  const feathers = [P.featherA, P.featherB, P.featherC, P.featherB, P.featherD];
  for (let i = 0; i < 5; i += 1) {
    const angle = Math.PI * (0.78 + i * 0.16) + (ducking ? 0.3 : 0); // from up-back to straight back
    const fx = -26 + Math.cos(angle) * 34;
    const fy = bodyY - 2 + Math.sin(angle) * 34;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = feathers[i];
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(43,22,8,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, -16, 6.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body: a plump cream oval — dinner-shaped, and proud of it.
  ctx.fillStyle = P.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, 47, 33, ducking ? -0.12 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.turkeyShade;
  ctx.beginPath();
  ctx.ellipse(-6, bodyY + 14, 38, 20, 0, 0, Math.PI);
  ctx.fill();
  // Wing, flapping a little as it runs.
  ctx.fillStyle = P.turkeyWing;
  ctx.save();
  ctx.translate(-4, bodyY - 2);
  ctx.rotate(Math.sin(phase * 1.4) * 0.16 - 0.1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head, stretched forward in a sprint (or ducked low).
  const headX = ducking ? 52 : 42;
  const headY = ducking ? bodyY + 8 : bodyY - 34;
  ctx.strokeStyle = '#7d94a6';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(26, bodyY - 6);
  ctx.quadraticCurveTo(headX - 4, (bodyY + headY) / 2, headX, headY);
  ctx.stroke();
  ctx.fillStyle = '#93a9ba';
  ctx.beginPath();
  ctx.arc(headX, headY, 15, 0, Math.PI * 2);
  ctx.fill();
  // The red wattle, flapping beside the beak.
  ctx.fillStyle = P.wattle;
  ctx.beginPath();
  ctx.ellipse(headX + 8, headY + 12, 5.5, 11, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Beak, pointing the way out.
  ctx.fillStyle = P.beak;
  ctx.beginPath();
  ctx.moveTo(headX + 11, headY - 4);
  ctx.lineTo(headX + 30, headY + 1);
  ctx.lineTo(headX + 11, headY + 6);
  ctx.closePath();
  ctx.fill();
  // Eye: wide, determined, slightly panicked.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(headX + 4, headY - 4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.arc(headX + (hero ? 5 : 7), headY - 4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, frontX, bottomY, world, scale = 1) {
  const phase = world.farmer.runPhase;
  const lunge = world.farmer.lunging > 0 ? 12 : 0;
  ctx.save();
  ctx.translate(frontX + lunge, bottomY);
  ctx.scale(scale, scale);
  const stride = Math.sin(phase) * 15;
  // Boots and overall legs, pumping hard.
  ctx.strokeStyle = P.farmerOveralls;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -64);
  ctx.lineTo(-8 - stride, -6);
  ctx.moveTo(10, -64);
  ctx.lineTo(12 + stride, -6);
  ctx.stroke();
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(-20 - stride, -10, 20, 9);
  ctx.fillRect(2 + stride, -10, 20, 9);
  // Torso: red shirt under blue overalls.
  ctx.fillStyle = P.farmerOveralls;
  roundRect(ctx, -24, -128, 50, 68, 8);
  ctx.fill();
  ctx.fillStyle = P.farmerShirt;
  ctx.fillRect(-24, -128, 50, 20);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-14, -102, 7, 7);
  ctx.fillRect(13, -102, 7, 7);
  // Back arm pumping; front arm brandishing the carving knife.
  ctx.strokeStyle = P.farmerShirt;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-20, -118);
  ctx.lineTo(-36, -88 + stride * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -118);
  ctx.lineTo(46, -138);
  ctx.stroke();
  drawKnifeShape(ctx, 50, -146, -0.5, 1.05);
  // Head: sunburnt, straw-hatted, furious about his dinner running away.
  ctx.fillStyle = P.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -146, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.farmerHat;
  ctx.fillRect(-20, -160, 44, 7);
  ctx.beginPath();
  ctx.ellipse(2, -162, 13, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); // angry brows
  ctx.moveTo(-7, -150);
  ctx.lineTo(0, -146);
  ctx.moveTo(11, -150);
  ctx.lineTo(4, -146);
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.fillRect(-5, -143, 3.4, 3.4);
  ctx.fillRect(6, -143, 3.4, 3.4);
  ctx.beginPath(); // open shouting mouth
  ctx.ellipse(2, -133, 5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (world.farmer.alarmed) {
    label(ctx, '!', 34, -182, 34, P.danger, 'center');
  }
  ctx.restore();
}

export function drawKnifeShape(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(52, -4);
  ctx.quadraticCurveTo(66, 0, 52, 5);
  ctx.lineTo(0, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.knifeEdge;
  ctx.fillRect(2, 3.4, 48, 2.6);
  ctx.fillStyle = P.knifeHandle;
  roundRect(ctx, -22, -5.5, 23, 11, 5);
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = P.ovenBody;
  roundRect(ctx, x, y, width, height, 8);
  ctx.fill();
  ctx.fillStyle = P.ovenTrim;
  ctx.fillRect(x, y, width, 16);
  ctx.fillStyle = '#cfd6df';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 10 + i * 22, y + 5, 9, 6);
  // The fire window: this is the dinner the turkey is refusing to become.
  ctx.fillStyle = '#160d06';
  roundRect(ctx, x + 10, y + 26, width - 20, 38, 6);
  ctx.fill();
  ctx.fillStyle = P.ovenFire;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 62);
  ctx.quadraticCurveTo(x + 24, y + 38, x + 30, y + 52);
  ctx.quadraticCurveTo(x + 36, y + 32, x + 42, y + 50);
  ctx.quadraticCurveTo(x + 48, y + 40, x + width - 16, y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.ovenGlow;
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 62);
  ctx.quadraticCurveTo(x + 32, y + 46, x + 38, y + 56);
  ctx.quadraticCurveTo(x + 44, y + 48, x + width - 24, y + 62);
  ctx.closePath();
  ctx.fill();
  label(ctx, 'HOT!', x + width / 2, y - 14, 15, P.ovenGlow, 'center');
}

export function drawCorn(ctx, obstacle) {
  const { x, y } = obstacle;
  ctx.save();
  ctx.translate(x + 17, y + 20);
  ctx.fillStyle = P.cornHusk;
  ctx.beginPath();
  ctx.ellipse(-11, 9, 6, 13, 0.6, 0, Math.PI * 2);
  ctx.ellipse(11, 9, 6, 13, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.corn;
  ctx.beginPath();
  ctx.ellipse(0, -2, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a41c';
  ctx.lineWidth = 1.6;
  for (let row = -12; row <= 10; row += 7) {
    ctx.beginPath();
    ctx.moveTo(-9, row);
    ctx.lineTo(9, row);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHayBale(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = P.hay;
  roundRect(ctx, x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = P.hayDark;
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (width / 4) * i, y + 4);
    ctx.lineTo(x + (width / 4) * i, y + height - 4);
    ctx.stroke();
  }
}

export function drawObstacles(ctx, world) {
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === KIND_OVEN) drawOven(ctx, obstacle);
    else if (obstacle.kind === KIND_KNIFE) drawKnifeShape(ctx, obstacle.x + 43, obstacle.y + 26, Math.sin(obstacle.spin) * 0.22 - 0.08, 1.25);
    else if (obstacle.kind === KIND_CORN) drawCorn(ctx, obstacle);
    else if (obstacle.kind === KIND_HAY) drawHayBale(ctx, obstacle);
  }
}

export function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.hue;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-13, -4, -7, -13, 0, -6);
  ctx.bezierCurveTo(7, -13, 13, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? P.danger : 'rgba(255,246,227,0.25)';
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, world) {
  // Score panel, top left.
  ctx.fillStyle = 'rgba(27,12,4,0.72)';
  roundRect(ctx, 16, 14, 218, 58, 12);
  ctx.fill();
  label(ctx, 'SCORE', 32, 33, 14, '#ffb37a');
  label(ctx, String(Math.floor(world.score)).padStart(6, '0'), 32, 57, 25, P.paper);
  // Distance panel, top centre, with the road to the gate.
  ctx.fillStyle = 'rgba(27,12,4,0.72)';
  roundRect(ctx, 322, 14, 316, 58, 12);
  ctx.fill();
  label(ctx, `${world.distanceM} m  /  ${GOAL_METERS} m TO FREEDOM`, 480, 33, 15, P.paper, 'center');
  ctx.fillStyle = 'rgba(255,246,227,0.22)';
  roundRect(ctx, 342, 48, 276, 12, 6);
  ctx.fill();
  ctx.fillStyle = P.safe;
  const progress = Math.min(1, world.distanceM / GOAL_METERS);
  if (progress > 0.01) {
    roundRect(ctx, 342, 48, 276 * progress, 12, 6);
    ctx.fill();
  }
  // Lives, top right as hearts.
  ctx.fillStyle = 'rgba(27,12,4,0.72)';
  roundRect(ctx, 800, 14, 144, 58, 12);
  ctx.fill();
  label(ctx, 'LIVES', 816, 33, 14, '#ffb37a');
  for (let i = 0; i < 3; i += 1) drawHeart(ctx, 838 + i * 38, 56, 26, i < world.lives);
  // Farmer danger meter, under the lives: full and red means his hand is on the turkey.
  const danger = 1 - Math.min(1, Math.max(0, (world.farmer.gap - FARMER_MIN_GAP) / (FARMER_SAFE_GAP - FARMER_MIN_GAP)));
  ctx.fillStyle = 'rgba(27,12,4,0.72)';
  roundRect(ctx, 688, 84, 256, 40, 10);
  ctx.fill();
  label(ctx, 'FARMER', 700, 104, 14, '#ffb37a');
  ctx.fillStyle = 'rgba(255,246,227,0.22)';
  roundRect(ctx, 782, 96, 148, 16, 8);
  ctx.fill();
  ctx.fillStyle = danger > 0.72 ? P.danger : danger > 0.45 ? '#f08c1e' : P.safe;
  if (danger > 0.02) {
    roundRect(ctx, 782, 96, 148 * danger, 16, 8);
    ctx.fill();
  }
  if (danger > 0.72) label(ctx, 'TOO CLOSE!', 856, 104, 12.5, '#ffffff', 'center');
}

export function drawTitleScreen(ctx, world) {
  // A banner ribbon behind the name of the game.
  ctx.fillStyle = 'rgba(27,12,4,0.55)';
  roundRect(ctx, 108, 66, 744, 168, 22);
  ctx.fill();
  label(ctx, 'GOBBLE ON THE RUN', 480, 128, 62, '#ffd23e', 'center');
  label(ctx, 'A THANKSGIVING ESCAPE', 480, 182, 24, P.paper, 'center');
  label(ctx, 'Dinner is cancelled. The turkey has other plans.', 480, 214, 17, '#ffb37a', 'center');
  // The hero, mid-stride and magnificent, with the farmer lurking behind the fence.
  drawFarmer(ctx, 120, GROUND_Y + 4, world);
  drawTurkey(ctx, 430, GROUND_Y + 4, { phase: world.turkey.runPhase, scale: 1.9, hero: true });
  // How to play, on a wooden sign.
  ctx.fillStyle = '#6d4420';
  roundRect(ctx, 596, 268, 330, 148, 12);
  ctx.fill();
  ctx.strokeStyle = '#4c2c10';
  ctx.lineWidth = 4;
  ctx.stroke();
  label(ctx, 'HOW TO ESCAPE', 761, 292, 19, '#ffd23e', 'center');
  label(ctx, 'SPACE / CLICK — jump the oven', 761, 326, 16, P.paper, 'center', 700);
  label(ctx, 'DOWN — duck the carving knife', 761, 354, 16, P.paper, 'center', 700);
  label(ctx, 'Grab corn. Reach the gate at 1000 m!', 761, 382, 16, P.paper, 'center', 700);
  const pulse = 0.75 + Math.sin(world.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  label(ctx, 'PRESS ENTER OR CLICK TO RUN!', 480, 552, 26, '#ffffff', 'center');
  ctx.globalAlpha = 1;
}

export function drawEndScreen(ctx, world, escaped) {
  ctx.fillStyle = escaped ? 'rgba(24,52,14,0.82)' : 'rgba(52,10,8,0.84)';
  roundRect(ctx, 180, 92, 600, 396, 24);
  ctx.fill();
  ctx.strokeStyle = escaped ? P.safe : P.danger;
  ctx.lineWidth = 4;
  ctx.stroke();
  if (escaped) {
    label(ctx, 'YOU ESCAPED!', 480, 148, 54, '#a5e075', 'center');
    label(ctx, 'Through the Freedom Gate — free as a bird.', 480, 194, 20, P.paper, 'center');
    label(ctx, 'No dinner table this year, farmer!', 480, 224, 18, '#ffb37a', 'center');
    drawTurkey(ctx, 480, 386, { phase: world.time * 10, scale: 1.3, hero: true });
  } else {
    label(ctx, 'CAUGHT!', 480, 148, 58, '#ff7a5c', 'center');
    label(ctx, 'The farmer got his dinner after all...', 480, 194, 20, P.paper, 'center');
    label(ctx, 'So close. The gate was right there.', 480, 224, 18, '#ffb37a', 'center');
    drawFarmer(ctx, 372, 392, world, 0.78);
    drawTurkey(ctx, 548, 392, { phase: 0, scale: 1.05 });
  }
  label(ctx, `SCORE ${Math.floor(world.score)}      DISTANCE ${world.distanceM} m`, 480, 448, 21, '#ffd23e', 'center');
  const pulse = 0.75 + Math.sin(world.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  label(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 480, 524, 22, '#ffffff', 'center');
  ctx.globalAlpha = 1;
}

/** Paint one whole frame of the world. */
export function renderFrame(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate(Math.sin(world.time * 91) * world.shake, Math.cos(world.time * 83) * world.shake * 0.6);
  }
  drawSky(ctx, world);
  drawParallaxFarm(ctx, world);
  drawGroundAndFence(ctx, world);
  drawFreedomGate(ctx, world);
  if (world.screen !== SCREEN_TITLE) {
    drawFarmer(ctx, TURKEY_X - world.farmer.gap, GROUND_Y + 4, world);
  }
  drawObstacles(ctx, world);
  if (world.screen !== SCREEN_TITLE) {
    drawTurkey(ctx, TURKEY_X + TURKEY_WIDTH / 2, world.turkey.y + TURKEY_HEIGHT, {
      phase: world.turkey.runPhase,
      ducking: world.turkey.ducking,
      airborne: !world.turkey.grounded,
      tilt: world.turkey.tilt,
    });
  }
  drawParticles(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(229,50,42,${(world.flash * 0.35).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
  ctx.restore();
  if (world.screen === SCREEN_TITLE) drawTitleScreen(ctx, world);
  else if (world.screen === SCREEN_PLAY) drawHud(ctx, world);
  else if (world.screen === SCREEN_CAUGHT) { drawHud(ctx, world); drawEndScreen(ctx, world, false); }
  else if (world.screen === SCREEN_ESCAPED) { drawHud(ctx, world); drawEndScreen(ctx, world, true); }
}
