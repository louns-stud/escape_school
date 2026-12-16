import { findTarget } from "../game/interaction.js";

// Everything that happens once per frame in the world. Nothing here allocates.
export function createFrameHandler({ getControls, hall, props, door, universe, callbacks }) {
  let elapsed = 0;
  let target = null;

  function aim() {
    const next = findTarget(getControls().getPose(), universe.props);
    if (next === target) return;
    target = next;
    callbacks.onTargetChange(target);
  }

  function animateDoor(delta) {
    if (door.update(delta)) props.setDoorOpen(door.t);
    if (door.takeFinished()) callbacks.onDoorOpened();
  }

  return {
    getTarget: () => target,
    onFrame(delta) {
      elapsed += delta;
      const controls = getControls();
      if (!controls) return;
      controls.update(delta);
      aim();
      hall.update(elapsed);
      props.update(elapsed);
      animateDoor(delta);
    },
  };
}
