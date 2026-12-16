export const INTERACT_RANGE = 2.2;
export const INTERACT_HALF_ANGLE = (20 * Math.PI) / 180;

// Planar aiming: yaw 0 faces -z. A prop is targeted when it lies ahead, its surface is within
// `range`, and the view line passes through it (the cone widens with the prop's own radius).
// Returns the nearest such prop, or null. Allocation-free: it runs every frame.
export function findTarget(pose, props, range = INTERACT_RANGE, halfAngle = INTERACT_HALF_ANGLE) {
  const forwardX = -Math.sin(pose.yaw);
  const forwardZ = -Math.cos(pose.yaw);
  const tolerance = Math.tan(halfAngle);
  let best = null;
  let bestAlong = Infinity;
  for (const prop of props) {
    const dx = prop.x - pose.x;
    const dz = prop.z - pose.z;
    const along = dx * forwardX + dz * forwardZ;
    if (along <= 0 || along - prop.radius > range) continue;
    const lateral = Math.abs(dx * forwardZ - dz * forwardX);
    if (lateral > prop.radius + along * tolerance) continue;
    if (along < bestAlong) {
      best = prop;
      bestAlong = along;
    }
  }
  return best;
}
