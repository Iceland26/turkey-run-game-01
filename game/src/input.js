// input.js — keyboard and mouse for the chase. Space / ArrowUp / W leaps, ArrowDown / S ducks,
// Enter starts and restarts, R restarts from an end screen, and a click or tap does whatever
// the current screen asks (start, jump, restart). Held keys are level state; jumps are edges,
// counted once per press so holding Space never bunny-hops on its own.

export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.duckHeld = false;
    this.confirmQueued = false;
    this.restartQueued = false;
    this.muted = false;
    this.muteQueued = false;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) {
        if (event.code === 'ArrowDown' || event.code === 'KeyS') this.duckHeld = true;
        return;
      }
      switch (event.code) {
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          this.jumpQueued = true;
          this.confirmQueued = true;
          event.preventDefault();
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.duckHeld = true;
          event.preventDefault();
          break;
        case 'Enter':
          this.confirmQueued = true;
          break;
        case 'KeyR':
          this.restartQueued = true;
          break;
        case 'KeyM':
          this.muteQueued = true;
          break;
        default:
          break;
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'ArrowDown' || event.code === 'KeyS') this.duckHeld = false;
    });
    const press = (event) => {
      event.preventDefault();
      this.jumpQueued = true;
      this.confirmQueued = true;
      this.restartQueued = true;
    };
    canvas.addEventListener('pointerdown', press);
  }

  /** Read and clear the one-shot jump edge. */
  takeJump() {
    const was = this.jumpQueued;
    this.jumpQueued = false;
    return was;
  }

  /** Read and clear the one-shot start/confirm edge. */
  takeConfirm() {
    const was = this.confirmQueued;
    this.confirmQueued = false;
    return was;
  }

  /** Read and clear the one-shot restart edge. */
  takeRestart() {
    const was = this.restartQueued;
    this.restartQueued = false;
    return was;
  }

  /** Read and clear the mute toggle edge. */
  takeMute() {
    const was = this.muteQueued;
    this.muteQueued = false;
    return was;
  }
}
