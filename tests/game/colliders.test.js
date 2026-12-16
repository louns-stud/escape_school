import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildColliders, hallBounds, PLAYER_RADIUS } from "../../src/game/colliders.js";

const UNIVERSE = JSON.parse(readFileSync("public/data/universes/archaeology.json", "utf8"));

describe("hallBounds", () => {
  it("keeps the player's width inside the walls", () => {
    expect(hallBounds({ halfWidth: 11, halfDepth: 9 })).toEqual({
      minX: -11 + PLAYER_RADIUS,
      maxX: 11 - PLAYER_RADIUS,
      minZ: -9 + PLAYER_RADIUS,
      maxZ: 9 - PLAYER_RADIUS,
    });
  });
});

describe("buildColliders", () => {
  const colliders = buildColliders(UNIVERSE);

  it("covers objects, columns, braziers and palms", () => {
    expect(colliders).toHaveLength(5 + 10 + 4 + 4);
  });

  it("uses each object's own radius", () => {
    expect(colliders[0]).toEqual({ x: -7, z: 2, radius: 0.7 });
  });

  it("never blocks the starting position", () => {
    const { start } = UNIVERSE;
    for (const c of colliders) expect(Math.hypot(start.x - c.x, start.z - c.z)).toBeGreaterThan(c.radius + PLAYER_RADIUS);
  });
});
