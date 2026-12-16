import { describe, expect, it } from "vitest";
import { createDoorAnimation } from "../../src/game/door-animation.js";

describe("createDoorAnimation", () => {
  it("stays closed until started", () => {
    const door = createDoorAnimation(2);
    expect(door.update(1)).toBe(false);
    expect(door.t).toBe(0);
  });

  it("opens over its duration and reports the end once", () => {
    const door = createDoorAnimation(2);
    door.start();
    expect(door.update(0.5)).toBe(true);
    expect(door.t).toBeCloseTo(0.25);
    expect(door.takeFinished()).toBe(false);
    door.update(5);
    expect(door.t).toBe(1);
    expect(door.active).toBe(false);
    expect(door.takeFinished()).toBe(true);
    expect(door.takeFinished()).toBe(false);
    expect(door.update(1)).toBe(false);
  });

  it("does not restart once fully open, until it is reset", () => {
    const door = createDoorAnimation(1);
    door.start();
    door.update(2);
    door.start();
    expect(door.active).toBe(false);
    door.reset();
    expect(door.t).toBe(0);
    door.start();
    expect(door.active).toBe(true);
  });
});
