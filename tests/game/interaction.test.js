import { describe, expect, it } from "vitest";
import { findTarget } from "../../src/game/interaction.js";

const AHEAD = { id: "ahead", x: 0, z: -2.5, radius: 0.5 };

describe("findTarget", () => {
  it("targets a prop straight ahead within range", () => {
    expect(findTarget({ x: 0, z: 0, yaw: 0 }, [AHEAD])).toBe(AHEAD);
  });

  it("ignores a prop that is too far (range counts from its surface)", () => {
    expect(findTarget({ x: 0, z: 1, yaw: 0 }, [AHEAD])).toBeNull();
    expect(findTarget({ x: 0, z: 0, yaw: 0 }, [AHEAD])).toBe(AHEAD);
  });

  it("ignores a prop behind the player", () => {
    expect(findTarget({ x: 0, z: 0, yaw: Math.PI }, [AHEAD])).toBeNull();
  });

  it("ignores a prop outside the view cone", () => {
    expect(findTarget({ x: 3, z: 0, yaw: 0 }, [AHEAD])).toBeNull();
  });

  it("follows the facing direction", () => {
    const east = { id: "east", x: 2.5, z: 0, radius: 0.5 };
    expect(findTarget({ x: 0, z: 0, yaw: -Math.PI / 2 }, [east])).toBe(east);
    expect(findTarget({ x: 0, z: 0, yaw: Math.PI / 2 }, [east])).toBeNull();
  });

  it("accepts an off-centre view on a wide prop", () => {
    const wall = { id: "wall", x: 0, z: -3, radius: 1.5 };
    expect(findTarget({ x: 2, z: 0, yaw: 0 }, [wall])).toBe(wall);
    expect(findTarget({ x: 2, z: 0, yaw: 0 }, [AHEAD])).toBeNull();
  });

  it("returns the nearest of several candidates", () => {
    const near = { id: "near", x: 0, z: -1.5, radius: 0.3 };
    const far = { id: "far", x: 0, z: -2.4, radius: 0.3 };
    expect(findTarget({ x: 0, z: 0, yaw: 0 }, [far, near])).toBe(near);
  });

  it("returns null without props", () => {
    expect(findTarget({ x: 0, z: 0, yaw: 0 }, [])).toBeNull();
  });
});
