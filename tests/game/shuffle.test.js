import { describe, expect, it } from "vitest";
import { createSeed, shuffleSeeded, shuffleSeededAvoiding } from "../../src/game/shuffle.js";

const ITEMS = ["a", "b", "c", "d", "e", "f"];

describe("shuffleSeeded", () => {
  it("is reproducible for the same seed key", () => {
    expect(shuffleSeeded(ITEMS, "seed:1")).toEqual(shuffleSeeded(ITEMS, "seed:1"));
  });

  it("changes with the seed key", () => {
    const orders = new Set(["x", "y", "z", "w", "v"].map((key) => shuffleSeeded(ITEMS, key).join("")));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("keeps every item and does not mutate the input", () => {
    const input = [...ITEMS];
    const result = shuffleSeeded(input, "k");
    expect([...result].sort()).toEqual(ITEMS);
    expect(input).toEqual(ITEMS);
  });
});

describe("shuffleSeededAvoiding", () => {
  it("never returns the forbidden arrangement", () => {
    for (let i = 0; i < 200; i += 1) {
      expect(shuffleSeededAvoiding(ITEMS, `key-${i}`, ITEMS).join("")).not.toBe(ITEMS.join(""));
    }
  });

  it("avoids the forbidden order even for two items", () => {
    for (let i = 0; i < 50; i += 1) {
      expect(shuffleSeededAvoiding(["a", "b"], `k${i}`, ["a", "b"])).toEqual(["b", "a"]);
    }
  });

  it("supports objects through a key function", () => {
    const steps = [{ id: "s1" }, { id: "s2" }, { id: "s3" }];
    const result = shuffleSeededAvoiding(steps, "k", ["s1", "s2", "s3"], (step) => step.id);
    expect(result.map((step) => step.id)).not.toEqual(["s1", "s2", "s3"]);
  });
});

describe("createSeed", () => {
  it("returns a different hexadecimal seed each time", () => {
    const [a, b] = [createSeed(), createSeed()];
    expect(a).toMatch(/^[0-9a-f]{16}$/);
    expect(a).not.toBe(b);
  });
});
