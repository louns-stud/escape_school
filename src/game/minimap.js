// Maps hall coordinates to a north-up map: -z (where yaw 0 looks) is the top.
export function createMinimapProjector(hall, width, height) {
  const scaleX = width / (hall.halfWidth * 2);
  const scaleY = height / (hall.halfDepth * 2);
  return Object.freeze({
    scaleX,
    scaleY,
    toX: (x) => (x + hall.halfWidth) * scaleX,
    toY: (z) => (z + hall.halfDepth) * scaleY,
    // Tip of the view arrow, `length` pixels away from the player.
    arrowX: (x, yaw, length) => (x + hall.halfWidth) * scaleX - Math.sin(yaw) * length,
    arrowY: (z, yaw, length) => (z + hall.halfDepth) * scaleY - Math.cos(yaw) * length,
  });
}
