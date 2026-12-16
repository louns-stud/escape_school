export const MOVE_SPEED = 3;

// Moves `position` (anything with x and z) on the ground plane. `input` holds forward/backward/left/right booleans.
// yaw 0 faces -z; positive yaw turns left. Mutates in place so the render loop allocates nothing.
export function stepPosition(position, yaw, input, deltaSeconds, bounds) {
  const forward = Number(input.forward) - Number(input.backward);
  const strafe = Number(input.right) - Number(input.left);
  if (forward === 0 && strafe === 0) return;

  // Normalize so diagonal movement is not faster.
  const distance = (MOVE_SPEED * deltaSeconds) / Math.hypot(forward, strafe);
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const x = position.x + (-sin * forward + cos * strafe) * distance;
  const z = position.z + (-cos * forward - sin * strafe) * distance;

  position.x = Math.min(Math.max(x, bounds.minX), bounds.maxX);
  position.z = Math.min(Math.max(z, bounds.minZ), bounds.maxZ);
}
