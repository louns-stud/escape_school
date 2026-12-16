import { describe, expect, it } from "vitest";
import { createMinimapProjector } from "../../src/game/minimap.js";

const map = createMinimapProjector({ halfWidth: 10, halfDepth: 5 }, 200, 100);

describe("createMinimapProjector", () => {
  it("puts the hall centre in the middle of the map", () => {
    expect([map.toX(0), map.toY(0)]).toEqual([100, 50]);
  });

  it("puts north (-z) at the top and west (-x) on the left", () => {
    expect(map.toY(-5)).toBe(0);
    expect(map.toY(5)).toBe(100);
    expect(map.toX(-10)).toBe(0);
    expect(map.toX(10)).toBe(200);
  });

  it("points the arrow up when facing north and left when facing west", () => {
    expect([map.arrowX(0, 0, 10), map.arrowY(0, 0, 10)]).toEqual([100, 40]);
    expect(map.arrowX(0, Math.PI / 2, 10)).toBeCloseTo(90);
    expect(map.arrowY(0, Math.PI / 2, 10)).toBeCloseTo(50);
  });
});
