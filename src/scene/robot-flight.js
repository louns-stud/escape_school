import { MathUtils } from "three";

// Motion relative to the viewer. Keep the lag bounded even for a fast mouse turn or a teleport.
export function createFlight() {
  let previousX = 0;
  let previousZ = 0;
  let yaw = 0;
  let pitch = 0;
  let lateral = 0;
  let vertical = 0;
  let forward = 0;
  let initialized = false;

  function reset() {
    initialized = false;
    lateral = vertical = forward = 0;
  }

  function update(camera, delta, reducedMotion) {
    const { x, z } = camera.position;
    const dx = x - previousX;
    const dz = z - previousZ;
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const decay = Math.exp(-6 * delta);
    if (initialized && !reducedMotion) {
      lateral = MathUtils.clamp(lateral * decay + camera.rotation.y - yaw - (dx * cos - dz * sin), -0.36, 0.36);
      vertical = MathUtils.clamp(vertical * decay + pitch - camera.rotation.x, -0.26, 0.26);
      forward = MathUtils.clamp(forward * decay - dx * sin - dz * cos, -0.4, 0.4);
    } else {
      reset();
    }
    initialized = true;
    previousX = x;
    previousZ = z;
    yaw = camera.rotation.y;
    pitch = camera.rotation.x;
  }

  return {
    reset,
    update,
    get lateral() { return lateral; },
    get vertical() { return vertical; },
    get forward() { return forward; },
  };
}
