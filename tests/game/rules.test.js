import { describe, expect, it } from "vitest";
import {
  applyMistake,
  CAMP_HP,
  canUseHint,
  DIFFICULTIES,
  getDifficulty,
  isLocked,
  levelFor,
  skillValues,
  SKILL_MAX,
  xpForSuccess,
} from "../../src/game/rules.js";

const LEVEL_NAMES = ["Novice", "Fouilleur", "Archéologue", "Explorateur", "Maître"];

describe("difficulties", () => {
  it("exposes easy, normal and hard", () => {
    expect(Object.keys(DIFFICULTIES)).toEqual(["easy", "normal", "hard"]);
  });

  it("rejects an unknown difficulty", () => {
    expect(() => getDifficulty("nightmare")).toThrow(/Unknown difficulty/);
  });
});

describe("applyMistake", () => {
  it.each([
    ["easy", 100, 90],
    ["normal", 100, 80],
    ["hard", 100, 70],
  ])("%s removes the penalty from %i hp", (difficulty, hp, expected) => {
    expect(applyMistake(hp, difficulty)).toEqual({ hp: expected, lost: 100 - expected, knockedOut: false });
  });

  it("knocks out at zero and sends the player back to camp", () => {
    expect(applyMistake(30, "hard")).toEqual({ hp: CAMP_HP, lost: 30, knockedOut: true });
  });

  it("knocks out when the penalty exceeds the remaining hp", () => {
    expect(applyMistake(10, "hard")).toEqual({ hp: CAMP_HP, lost: 10, knockedOut: true });
  });
});

describe("xpForSuccess", () => {
  it("adds a bonus without mistakes", () => {
    expect(xpForSuccess(120, 0)).toEqual({ xp: 120, bonus: 10, total: 130 });
  });

  it("gives no bonus after a mistake", () => {
    expect(xpForSuccess(120, 2)).toEqual({ xp: 120, bonus: 0, total: 120 });
  });
});

describe("levelFor", () => {
  it("starts at level 1", () => {
    expect(levelFor(0, LEVEL_NAMES)).toEqual({ number: 1, name: "Novice", xpMin: 0, xpNext: 200, percent: 0 });
  });

  it("computes progress inside a level", () => {
    expect(levelFor(325, LEVEL_NAMES)).toMatchObject({ number: 2, name: "Fouilleur", percent: 50 });
  });

  it("changes level exactly on the threshold", () => {
    expect(levelFor(199, LEVEL_NAMES).number).toBe(1);
    expect(levelFor(200, LEVEL_NAMES).number).toBe(2);
  });

  it("caps at the last level", () => {
    expect(levelFor(5000, LEVEL_NAMES)).toMatchObject({ number: 5, xpNext: null, percent: 100 });
  });
});

describe("isLocked", () => {
  it("is open without prerequisites", () => {
    expect(isLocked([], [])).toBe(false);
  });

  it("stays locked until every prerequisite is solved", () => {
    expect(isLocked(["a", "b"], ["a"])).toBe(true);
    expect(isLocked(["a", "b"], ["b", "a", "c"])).toBe(false);
  });
});

describe("canUseHint", () => {
  it("is unlimited on easy", () => {
    expect(canUseHint("easy", 50)).toBe(true);
  });

  it("allows one hint on normal", () => {
    expect(canUseHint("normal", 0)).toBe(true);
    expect(canUseHint("normal", 1)).toBe(false);
  });

  it("allows none on hard", () => {
    expect(canUseHint("hard", 0)).toBe(false);
  });
});

describe("skillValues", () => {
  const defs = { culture: { label: "Culture", base: 25 }, logic: { label: "Logique", base: 15 } };

  it("starts from the base value", () => {
    expect(skillValues(defs, [])).toEqual([
      { id: "culture", label: "Culture", value: 25, max: SKILL_MAX },
      { id: "logic", label: "Logique", value: 15, max: SKILL_MAX },
    ]);
  });

  it("adds gains and caps at the maximum", () => {
    const result = skillValues(defs, [{ culture: 10 }, { culture: 80, logic: 5 }]);
    expect(result[0].value).toBe(SKILL_MAX);
    expect(result[1].value).toBe(20);
  });
});
