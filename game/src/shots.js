// Screenshot staging: ?shot=start|play|chase|end (with &seed=N) freezes one
// scene instead of running the loop, paints it twice and sets
// window.__shotReady so a screenshot script knows the frame is ready.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  world.stageShotScene(name);
  const state = world.state;
  if (name === 'start') return { screen: SCREEN_TITLE, best: 1240 };
  if (name === 'end') return { screen: SCREEN_OVER, best: 2840 };
  if (name === 'chase') return { screen: SCREEN_PLAY, best: 1210 };
  return { screen: SCREEN_PLAY, best: 412 };
}
