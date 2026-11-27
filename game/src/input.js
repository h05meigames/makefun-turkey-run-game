// Keyboard + mouse input. Jump on Space / ArrowUp / W / click, slide on
// ArrowDown / S, pause on P, confirm on Enter, mute on M. Actions are
// edge-triggered bits the main loop drains once a frame.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  let actions = 0;
  let slideHeld = false;
  let jumpHeld = false;

  function keyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        // Jump in play; also confirm on a menu, so Space starts and restarts.
        actions |= ACTION_JUMP | ACTION_CONFIRM;
        jumpHeld = true;
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        actions |= ACTION_SLIDE;
        slideHeld = true;
        event.preventDefault();
        break;
      case 'Enter':
        actions |= ACTION_CONFIRM;
        break;
      case 'KeyP':
        actions |= ACTION_PAUSE;
        break;
      case 'KeyM':
        actions |= ACTION_MUTE;
        break;
      default:
        break;
    }
  }
  function keyUp(event) {
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        jumpHeld = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        slideHeld = false;
        break;
      default:
        break;
    }
  }
  function pointerDown(event) {
    // A click jumps (and starts the game from a menu, like Space).
    actions |= ACTION_JUMP | ACTION_CONFIRM;
    event.preventDefault();
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    isSliding() {
      return slideHeld;
    },
    isJumpHeld() {
      return jumpHeld;
    },
  };
}
