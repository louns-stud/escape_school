import { describe, expect, it } from "vitest";
import { PLAYER_RADIUS } from "../../src/game/colliders.js";
import { MOVE_SPEED, stepPosition } from "../../src/game/movement.js";

const BOUNDS = { minX: -5, maxX: 5, minZ: -7, maxZ: 7 };
const IDLE = { forward: false, backward: false, left: false, right: false };

function move(start, yaw, input, seconds = 1, colliders = []) {
  const position = { ...start };
  stepPosition(position, yaw, { ...IDLE, ...input }, seconds, BOUNDS, colliders);
  return position;
}

describe("stepPosition", () => {
  it("moves forward along -z at yaw 0", () => {
    const p = move({ x: 0, z: 0 }, 0, { forward: true });
    expect(p.x).toBeCloseTo(0);
    expect(p.z).toBeCloseTo(-MOVE_SPEED);
  });

  it("strafes right along +x at yaw 0", () => {
    expect(move({ x: 0, z: 0 }, 0, { right: true }).x).toBeCloseTo(MOVE_SPEED);
  });

  it("follows the facing direction when turned left", () => {
    const p = move({ x: 0, z: 0 }, Math.PI / 2, { forward: true });
    expect(p.x).toBeCloseTo(-MOVE_SPEED);
    expect(p.z).toBeCloseTo(0);
  });

  it("does not move faster in diagonal", () => {
    const p = move({ x: 0, z: 0 }, 0, { forward: true, right: true });
    expect(Math.hypot(p.x, p.z)).toBeCloseTo(MOVE_SPEED);
  });

  it("cancels opposite inputs", () => {
    expect(move({ x: 0, z: 0 }, 0, { forward: true, backward: true }).z).toBeCloseTo(0);
  });

  it("stays inside the bounds", () => {
    expect(move({ x: 4.9, z: 0 }, 0, { right: true }, 5).x).toBe(5);
    expect(move({ x: 0, z: -6.9 }, 0, { forward: true }, 5).z).toBe(-7);
  });
});

describe("stepPosition with obstacles", () => {
  const PILLAR = { x: 0, z: -2, radius: 0.5 };
  const reach = PILLAR.radius + PLAYER_RADIUS;

  it("stops at the edge of an obstacle", () => {
    // One frame is at most 0.1 s (renderer.js), so walk in frames like the game does.
    const p = { x: 0, z: 0 };
    for (let frame = 0; frame < 40; frame += 1) stepPosition(p, 0, { ...IDLE, forward: true }, 0.1, BOUNDS, [PILLAR]);
    expect(Math.hypot(p.x - PILLAR.x, p.z - PILLAR.z)).toBeGreaterThanOrEqual(reach - 1e-9);
    expect(p.z).toBeGreaterThan(PILLAR.z);
  });

  it("slides around an obstacle when walking into it off-centre", () => {
    const p = move({ x: 0.2, z: -1 }, 0, { forward: true }, 0.3, [PILLAR]);
    expect(Math.hypot(p.x - PILLAR.x, p.z - PILLAR.z)).toBeGreaterThanOrEqual(reach - 1e-9);
    expect(p.x).toBeGreaterThan(0.2);
  });

  it("leaves the player alone when the way is clear", () => {
    const p = move({ x: 3, z: 0 }, 0, { forward: true }, 1, [PILLAR]);
    expect(p.z).toBeCloseTo(-MOVE_SPEED);
  });

  it("never ends inside an obstacle even when starting on its centre", () => {
    const p = move({ x: PILLAR.x, z: PILLAR.z }, 0, { forward: true }, 0.01, [PILLAR]);
    expect(Math.hypot(p.x - PILLAR.x, p.z - PILLAR.z)).toBeGreaterThanOrEqual(reach - 1e-9);
  });

  it("keeps the player out of two touching obstacles and inside the bounds", () => {
    const wall = [
      { x: 0, z: -2, radius: 0.5 },
      { x: 0.9, z: -2, radius: 0.5 },
    ];
    const p = move({ x: 0.4, z: -0.5 }, 0, { forward: true }, 2, wall);
    for (const c of wall) expect(Math.hypot(p.x - c.x, p.z - c.z)).toBeGreaterThanOrEqual(c.radius + PLAYER_RADIUS - 1e-6);
    expect(p.z).toBeGreaterThanOrEqual(BOUNDS.minZ);
  });
});
