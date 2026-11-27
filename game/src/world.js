// The game's rules and state, with no drawing and no browser in it: the
// turkey, the farmer closing in from behind, the obstacles and pickups, the
// stages from farmyard to forest, the score and the two ways a run ends —
// caught, or escaped. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react (sound, announcements)
// without the world knowing about screens. Nothing here allocates after
// createWorld returns.
import {
  ESCAPE_DISTANCE_M,
  FARMER,
  GROUND_Y,
  INVULN_SEC,
  LIVES,
  METERS_PER_PX,
  OB_BALE,
  OB_FENCE,
  OB_KNIFE,
  OB_OVEN,
  OB_PUMPKIN,
  OBSTACLE,
  PLAYER,
  POOL_SIZE,
  SCORE,
  SPEED,
  stageFor,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_PIE = 4;
export const EVENT_FEATHER = 8;
export const EVENT_CAUGHT = 16;
export const EVENT_ESCAPED = 32;
export const EVENT_JUMP = 64;

export const KIND_OBSTACLE = 0;
export const KIND_CORN = 1;
export const KIND_PIE = 2;
export const KIND_FEATHER = 3;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const state = {
    score: 0,
    distanceM: 0,
    lives: LIVES,
    speed: SPEED.start,
    stage: 0,
    escaped: false,
    caught: false,
    over: false,
    turkey: { x: PLAYER.x, y: GROUND_Y - PLAYER.height, vy: 0, onGround: true, sliding: false, slideT: 0, runPhase: 0 },
    farmerGap: FARMER.startGap,
    invulnT: 0,
    time: 0,
    scrollX: 0,
    spawnX: 0,
    nextSpawnIn: 420,
    // Pooled entities: {kind, sub, x, y, width, height, taken, swing, swingSpeed}
    pool: [],
    leaves: [],
  };
  for (let i = 0; i < POOL_SIZE; i += 1) {
    state.pool.push({ kind: -1, sub: 0, x: 0, y: 0, width: 0, height: 0, taken: false, swing: 0, swingSpeed: 0, active: false });
  }
  for (let i = 0; i < 26; i += 1) {
    state.leaves.push({ x: random.range(0, 1280), y: random.range(0, 720), s: random.range(4, 9), v: random.range(18, 46), ph: random.range(0, 6.28) });
  }

  function spawnObstacle(kind, x) {
    const def = OBSTACLE[kind];
    for (const e of state.pool) {
      if (e.active) continue;
      e.active = true;
      e.kind = KIND_OBSTACLE;
      e.sub = kind;
      e.width = def.width;
      e.height = def.height;
      e.x = x;
      // Knives hang from a beam above the ground; the rest stand on it.
      e.y = kind === OB_KNIFE ? GROUND_Y - def.height : GROUND_Y - def.height;
      e.taken = false;
      e.swing = kind === OB_KNIFE ? random.range(-0.5, 0.5) : 0;
      e.swingSpeed = kind === OB_KNIFE ? random.range(1.6, 2.6) : 0;
      return;
    }
  }

  function spawnPickup(kind, x, y) {
    for (const e of state.pool) {
      if (e.active) continue;
      e.active = true;
      e.kind = kind;
      e.sub = 0;
      e.width = 34;
      e.height = 34;
      e.x = x;
      e.y = y;
      e.taken = false;
      e.swing = 0;
      e.swingSpeed = 0;
      return;
    }
  }

  function spawnPattern(x) {
    const stage = state.stage;
    const roll = random.next();
    if (stage === 0) {
      if (roll < 0.34) spawnObstacle(OB_BALE, x);
      else if (roll < 0.58) spawnObstacle(OB_FENCE, x);
      else if (roll < 0.76) {
        spawnObstacle(OB_PUMPKIN, x);
        spawnObstacle(OB_PUMPKIN, x + 90);
      } else if (roll < 0.9) {
        spawnObstacle(OB_BALE, x);
        spawnObstacle(OB_BALE, x + 150);
      } else spawnObstacle(OB_OVEN, x);
    } else if (stage === 1) {
      if (roll < 0.26) spawnObstacle(OB_OVEN, x);
      else if (roll < 0.48) spawnObstacle(OB_KNIFE, x);
      else if (roll < 0.68) {
        spawnObstacle(OB_FENCE, x);
        spawnObstacle(OB_BALE, x + 170);
      } else if (roll < 0.86) {
        spawnObstacle(OB_KNIFE, x);
        spawnObstacle(OB_OVEN, x + 260);
      } else spawnObstacle(OB_BALE, x);
    } else {
      if (roll < 0.3) {
        spawnObstacle(OB_KNIFE, x);
        spawnObstacle(OB_FENCE, x + 200);
      } else if (roll < 0.55) spawnObstacle(OB_OVEN, x);
      else if (roll < 0.78) {
        spawnObstacle(OB_BALE, x);
        spawnObstacle(OB_KNIFE, x + 230);
      } else {
        spawnObstacle(OB_PUMPKIN, x);
        spawnObstacle(OB_PUMPKIN, x + 80);
        spawnObstacle(OB_PUMPKIN, x + 160);
      }
    }
    // Corn trails: on the ground, or arched over a jump.
    const cornRoll = random.next();
    if (cornRoll < 0.55) {
      const y = random.next() < 0.5 ? GROUND_Y - 40 : GROUND_Y - 190;
      for (let i = 0; i < 3; i += 1) spawnPickup(KIND_CORN, x + 200 + i * 46, y);
    } else if (cornRoll < 0.68) {
      spawnPickup(KIND_PIE, x + 220, GROUND_Y - 190);
    } else if (cornRoll < 0.76) {
      spawnPickup(KIND_FEATHER, x + 220, GROUND_Y - 230);
    }
  }

  function reset() {
    state.score = 0;
    state.distanceM = 0;
    state.lives = LIVES;
    state.speed = SPEED.start;
    state.stage = 0;
    state.escaped = false;
    state.caught = false;
    state.over = false;
    state.turkey.x = PLAYER.x;
    state.turkey.y = GROUND_Y - PLAYER.height;
    state.turkey.vy = 0;
    state.turkey.onGround = true;
    state.turkey.sliding = false;
    state.turkey.slideT = 0;
    state.turkey.runPhase = 0;
    state.farmerGap = FARMER.startGap;
    state.invulnT = 0;
    state.time = 0;
    state.scrollX = 0;
    state.nextSpawnIn = 420;
    for (const e of state.pool) e.active = false;
  }

  function turkeyBox() {
    const t = state.turkey;
    const h = t.sliding ? PLAYER.slideHeight : PLAYER.standHeight;
    // Forgiving box: shave the edges so near misses feel fair.
    return { x: t.x + 8, y: t.y + (PLAYER.standHeight - h) + 4, width: PLAYER.width - 16, height: h - 6 };
  }

  function step(dt, jump, slideHeld, attract) {
    let events = 0;
    if (state.over) return events;
    state.time += dt;
    const t = state.turkey;

    // Speed grows with distance; the farmer recovers ground while the run is clean.
    state.speed = Math.min(SPEED.max, SPEED.start + state.distanceM * SPEED.rampPerMeter);
    state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.recoverPerSec * dt);
    if (state.invulnT > 0) state.invulnT -= dt;

    // Jump / slide.
    if (jump && t.onGround && !t.sliding) {
      t.vy = PLAYER.jumpVelocity;
      t.onGround = false;
      events |= EVENT_JUMP;
    }
    if (slideHeld && t.onGround) {
      t.sliding = true;
      t.slideT = 0.45;
    }
    if (t.slideT > 0) {
      t.slideT -= dt;
      if (t.slideT <= 0) t.sliding = false;
    }
    if (!t.onGround) {
      t.vy += PLAYER.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y - PLAYER.height) {
        t.y = GROUND_Y - PLAYER.height;
        t.vy = 0;
        t.onGround = true;
      }
    }
    t.runPhase += dt * (state.speed / 28);

    // The world scrolls; distance and score follow it.
    const dx = state.speed * dt;
    state.scrollX += dx;
    state.distanceM += dx * METERS_PER_PX;
    state.score += dx * METERS_PER_PX * 1;
    state.stage = stageFor(state.distanceM);

    // Spawning.
    state.nextSpawnIn -= dx;
    if (state.nextSpawnIn <= 0) {
      spawnPattern(1280 + 80);
      const gap = Math.max(300, 560 - state.distanceM * 0.12);
      state.nextSpawnIn = random.range(gap, gap + 260);
    }

    // Entities move left, swing, and resolve.
    const box = turkeyBox();
    for (const e of state.pool) {
      if (!e.active) continue;
      e.x -= dx;
      if (e.kind === KIND_OBSTACLE && e.sub === OB_KNIFE) e.swing += e.swingSpeed * dt;
      if (e.x + e.width < -80) {
        e.active = false;
        continue;
      }
      if (e.kind === KIND_OBSTACLE) {
        // A swinging knife's blade sweeps low: its danger box follows the swing.
        let eb = e;
        if (e.sub === OB_KNIFE) {
          const swingX = Math.sin(e.swing) * 46;
          eb = { x: e.x + swingX - 14, y: GROUND_Y - 120, width: 58, height: 120 };
        }
        if (state.invulnT <= 0 && overlaps(box, eb)) {
          state.lives -= 1;
          state.farmerGap -= FARMER.hitGapLoss;
          state.invulnT = INVULN_SEC;
          state.speed = Math.max(SPEED.start, state.speed - 60);
          e.active = false;
          events |= EVENT_HIT;
          if (state.lives <= 0 || state.farmerGap <= 0) {
            state.caught = true;
            state.over = true;
            events |= EVENT_CAUGHT;
            return events;
          }
        }
      } else if (!e.taken && overlaps(box, e)) {
        e.taken = true;
        e.active = false;
        if (e.kind === KIND_CORN) {
          state.score += SCORE.corn;
          events |= EVENT_CORN;
        } else if (e.kind === KIND_PIE) {
          state.score += SCORE.pie;
          events |= EVENT_PIE;
        } else if (e.kind === KIND_FEATHER) {
          state.score += SCORE.feather;
          state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + 60);
          events |= EVENT_FEATHER;
        }
      }
    }

    // The farmer catches the turkey if the gap ever closes.
    if (state.farmerGap <= 0) {
      state.caught = true;
      state.over = true;
      events |= EVENT_CAUGHT;
      return events;
    }

    // Escape: reach the forest edge.
    if (state.distanceM >= ESCAPE_DISTANCE_M) {
      state.escaped = true;
      state.over = true;
      state.score += SCORE.escapeBonus;
      events |= EVENT_ESCAPED;
      return events;
    }

    // Drifting leaves, for the renderer.
    for (const leaf of state.leaves) {
      leaf.x -= (state.speed * 0.12 + leaf.v) * dt;
      leaf.y += Math.sin(state.time + leaf.ph) * 12 * dt + 8 * dt;
      if (leaf.x < -12) {
        leaf.x = 1292;
        leaf.y = random.range(0, 400);
      }
      if (leaf.y > 730) leaf.y = -10;
    }
    return events;
  }

  function stageShotScene(name) {
    // Deterministic scenes for screenshots: fixed poses, no luck involved.
    reset();
    if (name === 'start') return;
    if (name === 'play') {
      state.distanceM = 342;
      state.score = 412;
      state.scrollX = 342 / METERS_PER_PX;
      state.stage = 0;
      state.turkey.runPhase = 2.4;
      state.farmerGap = 210;
      spawnObstacle(OB_BALE, 640);
      spawnObstacle(OB_FENCE, 980);
      spawnPickup(KIND_CORN, 560, GROUND_Y - 190);
      spawnPickup(KIND_CORN, 606, GROUND_Y - 190);
      spawnPickup(KIND_CORN, 652, GROUND_Y - 190);
      spawnPickup(KIND_PIE, 1120, GROUND_Y - 40);
      return;
    }
    if (name === 'chase') {
      // Farmer right on the turkey's tail, mid-jump over an oven.
      state.distanceM = 812;
      state.score = 1210;
      state.scrollX = 812 / METERS_PER_PX;
      state.stage = 1;
      state.lives = 1;
      state.farmerGap = 55;
      state.turkey.vy = -320;
      state.turkey.onGround = false;
      state.turkey.y = GROUND_Y - PLAYER.height - 130;
      state.turkey.runPhase = 5.1;
      spawnObstacle(OB_OVEN, PLAYER.x + 150);
      spawnObstacle(OB_KNIFE, 820);
      spawnPickup(KIND_CORN, 700, GROUND_Y - 190);
      spawnPickup(KIND_CORN, 746, GROUND_Y - 190);
      return;
    }
    if (name === 'end') {
      state.distanceM = ESCAPE_DISTANCE_M;
      state.score = 2840;
      state.escaped = true;
      state.over = true;
    }
  }

  return { state, reset, step, stageShotScene };
}
