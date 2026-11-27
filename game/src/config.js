// config.js — every shared constant for Gobble on the Run in one place: the stage size, the
// ground line, the physics of the chase, the scoring, and the warm autumn palette the renderer
// paints with. Nothing here touches the DOM, so world.js and render.js can both lean on it.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 600;
export const GROUND_Y = 492; // y of the dirt the turkey runs on
export const GRAVITY = 2600; // px per second squared, pulling a jump back down
export const JUMP_VELOCITY = -1080; // px per second, the turkey's leap

export const GOAL_METERS = 1000; // reach the Freedom Gate at this distance to escape
export const PIXELS_PER_METER = 9; // world scroll speed divided by this reads as metres
export const START_SPEED = 330; // px per second the world scrolls at the farm gate
export const MAX_SPEED = 620; // px per second near the kitchen end of the run
export const START_LIVES = 3;
export const CORN_SCORE = 25; // points for every cob the turkey snatches mid-run
export const METER_SCORE = 1; // points per metre survived

export const TURKEY_X = 300; // the turkey's fixed screen x; the world moves past it
export const TURKEY_WIDTH = 96;
export const TURKEY_HEIGHT = 84;
export const DUCK_HEIGHT = 52; // turkey height while ducking under a carving knife

export const FARMER_MIN_GAP = 26; // px between farmer and turkey at which the catch lands
export const FARMER_START_GAP = 330; // px of head start when the chase begins
export const FARMER_SAFE_GAP = 430; // gap the farmer falls back to after a clean stretch
export const FARMER_HIT_CLOSE = 120; // px the farmer lunges closer when the turkey trips
export const FARMER_DRIFT = 7; // px per second the farmer gains while the turkey just runs
export const FARMER_TIRE = 16; // px per second the farmer loses right after a near miss

export const KIND_OVEN = 'oven'; // ground obstacle: jump it
export const KIND_KNIFE = 'knife'; // flying obstacle at head height: duck under it
export const KIND_CORN = 'corn'; // pickup: worth points, sometimes in a jump arc
export const KIND_HAY = 'hay'; // soft scenery bale the turkey can also hop

export const PALETTE = {
  skyTop: '#2e1a47',
  skyMid: '#8a3b2e',
  skyLow: '#e2703a',
  sun: '#ffb347',
  sunCore: '#ffd98a',
  cloud: '#f7c98b',
  hillFar: '#6d2f35',
  hillNear: '#4c2430',
  barn: '#a52a21',
  barnRoof: '#5d1f1a',
  barnDoor: '#f3e2c7',
  fence: '#7a4a21',
  fenceLight: '#96602c',
  ground: '#5a3620',
  groundDark: '#41261366',
  grass: '#c96f2e',
  hay: '#e8b23a',
  hayDark: '#c78f1d',
  turkeyBody: '#f5ead6',
  turkeyShade: '#d9c39a',
  turkeyWing: '#b4552d',
  featherA: '#c1442e',
  featherB: '#e2703a',
  featherC: '#e8b23a',
  featherD: '#7a9e43',
  wattle: '#d42a1e',
  beak: '#f2a81d',
  farmerSkin: '#e8a06a',
  farmerShirt: '#b3312a',
  farmerOveralls: '#2e4d7a',
  farmerHat: '#e8c85a',
  ovenBody: '#3a3f4a',
  ovenTrim: '#20232b',
  ovenFire: '#ff7a26',
  ovenGlow: '#ffb347',
  knifeBlade: '#dfe6ee',
  knifeEdge: '#9fb2c4',
  knifeHandle: '#6d4420',
  corn: '#ffd23e',
  cornHusk: '#7a9e43',
  ink: '#2b1608',
  paper: '#fff6e3',
  danger: '#e5322a',
  safe: '#7ac74f',
};
