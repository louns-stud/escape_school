import { describe, expect, it } from "vitest";
import { MOVE_SPEED, stepPosition } from "../../src/game/movement.js";

const BOUNDS = { minX: -5, maxX: 5, minZ: -7, maxZ: 7 };
const IDLE = { forward: false, backward: false, left: false, right: false };

function move(start, yaw, input, seconds = 1) {
  const position = { ...start };
  stepPosition(position, yaw, { ...IDLE, ...input }, seconds, BOUNDS);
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
