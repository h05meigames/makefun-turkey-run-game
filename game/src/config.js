// Turkey Run: Escape Thanksgiving — tuning and constants, one place so the
// world, the renderer and the shots all agree on the numbers.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-run-best-score';

// The run: reach the forest edge to escape.
export const ESCAPE_DISTANCE_M = 1500;
export const METERS_PER_PX = 0.02;

// The turkey.
export const PLAYER = {
  x: 300,
  width: 64,
  height: 58,
  standHeight: 58,
  slideHeight: 30,
  jumpVelocity: -980,
  gravity: 2600,
};

// The farmer chasing from behind: gap in px between farmer and turkey.
export const FARMER = {
  startGap: 300,
  maxGap: 320,
  hitGapLoss: 95,
  recoverPerSec: 14,
  width: 66,
  height: 96,
};

// Speed in px/s, rising with distance.
export const SPEED = { start: 330, max: 640, rampPerMeter: 0.22 };

// Lives and scoring.
export const LIVES = 3;
export const SCORE = { corn: 50, pie: 100, feather: 150, escapeBonus: 500 };
export const INVULN_SEC = 1.3;

// Obstacle kinds.
export const OB_BALE = 0; // hay bale — jump it
export const OB_FENCE = 1; // fence — jump it
export const OB_OVEN = 2; // hot oven — jump it, tall
export const OB_KNIFE = 3; // swinging carving knife — slide under it
export const OB_PUMPKIN = 4; // pumpkin pile — jump it

export const OBSTACLE = {
  [OB_BALE]: { width: 76, height: 62 },
  [OB_FENCE]: { width: 44, height: 92 },
  [OB_OVEN]: { width: 118, height: 128 },
  [OB_KNIFE]: { width: 30, height: 190 },
  [OB_PUMPKIN]: { width: 64, height: 44 },
};

export const POOL_SIZE = 24;

// Stages by distance (metres): farmyard, kitchen yard, forest edge.
export function stageFor(distanceM) {
  if (distanceM < 500) return 0;
  if (distanceM < 1000) return 1;
  return 2;
}
export const STAGE_NAMES = ['The Farmyard', 'The Kitchen Yard', 'The Forest Edge'];
