import { PLAYER_RADIUS } from "./colliders.js";

export const MOVE_SPEED = 3;

// Two passes so that being pushed out of one obstacle into a neighbour is corrected.
const PUSH_PASSES = 2;

function clampToBounds(position, bounds) {
  position.x = Math.min(Math.max(position.x, bounds.minX), bounds.maxX);
  position.z = Math.min(Math.max(position.z, bounds.minZ), bounds.maxZ);
}

// Moves the player out of any circle it overlaps, along the line from the circle's centre.
// That makes walking into an obstacle slide around it instead of stopping dead.
function pushOutOfColliders(position, colliders) {
  for (let pass = 0; pass < PUSH_PASSES; pass += 1) {
    for (const collider of colliders) {
      const dx = position.x - collider.x;
      const dz = position.z - collider.z;
      const minimum = collider.radius + PLAYER_RADIUS;
      const distance = Math.hypot(dx, dz);
      if (distance >= minimum) continue;
      // Exactly on the centre has no direction: pick one so the player always gets out.
      const scale = distance === 0 ? 0 : minimum / distance;
      position.x = collider.x + (distance === 0 ? minimum : dx * scale);
      position.z = collider.z + (distance === 0 ? 0 : dz * scale);
    }
  }
}

// Moves `position` (anything with x and z) on the ground plane. `input` holds forward/backward/left/right booleans.
// yaw 0 faces -z; positive yaw turns left. Mutates in place so the render loop allocates nothing.
export function stepPosition(position, yaw, input, deltaSeconds, bounds, colliders = []) {
  const forward = Number(input.forward) - Number(input.backward);
  const strafe = Number(input.right) - Number(input.left);
  if (forward === 0 && strafe === 0) return;

  // Normalize so diagonal movement is not faster.
  const distance = (MOVE_SPEED * deltaSeconds) / Math.hypot(forward, strafe);
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  position.x += (-sin * forward + cos * strafe) * distance;
  position.z += (-cos * forward - sin * strafe) * distance;

  pushOutOfColliders(position, colliders);
  clampToBounds(position, bounds);
}
