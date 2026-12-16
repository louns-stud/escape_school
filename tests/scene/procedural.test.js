import { describe, expect, it } from "vitest";
import { seededRandom } from "../../src/game/shuffle.js";
import { PALETTE, cssColor, shadeCss } from "../../src/scene/procedural/palette.js";
import { createDisposer } from "../../src/scene/procedural/disposer.js";

describe("palette helpers", () => {
  it("formats a hex integer as a CSS color", () => {
    expect(cssColor(0x0c1510)).toBe("#0c1510");
    expect(cssColor(0xffffff)).toBe("#ffffff");
  });

  it("darkens and lightens, staying within 0..255", () => {
    expect(shadeCss(0x808080, 0.5)).toBe("rgb(64, 64, 64)");
    expect(shadeCss(0xf0e2b8, 2)).toBe("rgb(255, 255, 255)");
    expect(shadeCss(0x102030, 0)).toBe("rgb(0, 0, 0)");
  });

  it("never reuses the platform palette (navy, cyan, amber)", () => {
    const platform = [0x0b132b, 0x1c2541, 0x3a506b, 0x5bc0de, 0xf4d6b0, 0xd97706];
    for (const color of Object.values(PALETTE)) expect(platform).not.toContain(color);
  });
});

describe("seededRandom", () => {
  it("repeats the same sequence for the same key", () => {
    const a = seededRandom("k");
    const b = seededRandom("k");
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("differs between keys and stays in [0, 1)", () => {
    const a = seededRandom("one");
    const b = seededRandom("two");
    expect(a()).not.toBe(b());
    for (let i = 0; i < 200; i += 1) {
      const value = a();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("createDisposer", () => {
  it("disposes every tracked resource once and can be called again safely", () => {
    const calls = [];
    const disposer = createDisposer();
    const make = (name) => disposer.track({ dispose: () => calls.push(name) });
    make("geometry");
    make("material");
    disposer.dispose();
    disposer.dispose();
    expect(calls.sort()).toEqual(["geometry", "material"]);
  });

  it("returns the tracked resource for chaining", () => {
    const resource = { dispose() {} };
    expect(createDisposer().track(resource)).toBe(resource);
  });
});
