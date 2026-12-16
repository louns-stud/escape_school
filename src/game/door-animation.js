// Timing of the final door, independent of any 3D library. `t` goes from 0 (closed) to 1 (open).
export function createDoorAnimation(durationSeconds) {
  let t = 0;
  let running = false;
  let finished = false;

  return {
    start() {
      if (t < 1) running = true;
    },
    reset() {
      t = 0;
      running = false;
      finished = false;
    },
    // Returns true when `t` changed this frame, so the caller only touches the scene when needed.
    update(deltaSeconds) {
      if (!running) return false;
      t = Math.min(1, t + deltaSeconds / durationSeconds);
      if (t >= 1) {
        running = false;
        finished = true;
      }
      return true;
    },
    get t() {
      return t;
    },
    get active() {
      return running;
    },
    // True once, right after the door finished opening.
    takeFinished() {
      const result = finished;
      finished = false;
      return result;
    },
  };
}
