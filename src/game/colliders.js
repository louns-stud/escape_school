export const PLAYER_RADIUS = 0.35;
export const COLUMN_RADIUS = 0.5;
export const BRAZIER_RADIUS = 0.45;
export const PALM_RADIUS = 0.5;

// Walking area: the hall minus the player's own width.
export function hallBounds(hall) {
  return Object.freeze({
    minX: -hall.halfWidth + PLAYER_RADIUS,
    maxX: hall.halfWidth - PLAYER_RADIUS,
    minZ: -hall.halfDepth + PLAYER_RADIUS,
    maxZ: hall.halfDepth - PLAYER_RADIUS,
  });
}

// Single source of truth for what blocks the player: the scene and the minimap read the same universe.
export function buildColliders(universe) {
  const circle = (radius) => (point) => ({ x: point.x, z: point.z, radius });
  return Object.freeze([
    ...universe.props.map((prop) => ({ x: prop.x, z: prop.z, radius: prop.radius })),
    ...universe.decor.columns.map(circle(COLUMN_RADIUS)),
    ...universe.decor.braziers.map(circle(BRAZIER_RADIUS)),
    ...universe.decor.palms.map(circle(PALM_RADIUS)),
  ]);
}
