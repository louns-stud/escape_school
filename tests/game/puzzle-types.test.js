import { describe, expect, it } from "vitest";
import { getPuzzleType, normalizeText, PUZZLE_TYPES } from "../../src/game/puzzle-types.js";

const CHOICE = {
  type: "choice",
  choices: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
    { id: "c", label: "C" },
  ],
  answer: "a",
};
const ORDER = {
  type: "order",
  steps: [
    { id: "s1", label: "1" },
    { id: "s2", label: "2" },
    { id: "s3", label: "3" },
  ],
  answer: ["s1", "s2", "s3"],
};
const TEXT = { type: "text", answer: { accepted: ["Pharaon", "le pharaon"] } };

describe("normalizeText", () => {
  it("ignores case, accents, curly quotes and extra spaces", () => {
    expect(normalizeText("  L’ÉGYPTE   Antique ")).toBe("l'egypte antique");
  });
});

describe("registry", () => {
  it("knows the three types", () => {
    expect(Object.keys(PUZZLE_TYPES)).toEqual(["choice", "order", "text"]);
  });

  it("rejects an unknown type", () => {
    expect(() => getPuzzleType("riddle")).toThrow(/Unknown puzzle type/);
  });
});

describe("choice", () => {
  const type = PUZZLE_TYPES.choice;

  it("accepts a valid puzzle", () => {
    expect(type.validate(CHOICE)).toEqual([]);
  });

  it("flags a missing answer id, duplicate ids and too few choices", () => {
    expect(type.validate({ ...CHOICE, answer: "z" })).toHaveLength(1);
    expect(type.validate({ ...CHOICE, choices: [CHOICE.choices[0], CHOICE.choices[0]] })).toHaveLength(1);
    expect(type.validate({ ...CHOICE, choices: [CHOICE.choices[0]] })).toHaveLength(1);
  });

  it("checks the selected id", () => {
    expect(type.check(CHOICE, "a").correct).toBe(true);
    expect(type.check(CHOICE, "b").correct).toBe(false);
    expect(type.check(CHOICE, undefined).correct).toBe(false);
  });

  it("presents the same choices, reproducibly", () => {
    const first = type.present(CHOICE, "k").choices;
    expect(first.map((c) => c.id).sort()).toEqual(["a", "b", "c"]);
    expect(type.present(CHOICE, "k").choices).toEqual(first);
  });
});

describe("order", () => {
  const type = PUZZLE_TYPES.order;

  it("accepts a valid puzzle and rejects a bad answer", () => {
    expect(type.validate(ORDER)).toEqual([]);
    expect(type.validate({ ...ORDER, answer: ["s1", "s2"] })).toHaveLength(1);
    expect(type.validate({ ...ORDER, answer: ["s1", "s2", "x"] })).toHaveLength(1);
  });

  it("is correct only for the exact order and counts well placed steps", () => {
    expect(type.check(ORDER, ["s1", "s2", "s3"])).toEqual({ correct: true, placed: 3, total: 3 });
    expect(type.check(ORDER, ["s1", "s3", "s2"])).toEqual({ correct: false, placed: 1, total: 3 });
    expect(type.check(ORDER, "nope")).toEqual({ correct: false, placed: 0, total: 3 });
  });

  it("never starts solved", () => {
    for (let i = 0; i < 100; i += 1) {
      expect(type.present(ORDER, `k${i}`).steps.map((s) => s.id)).not.toEqual(ORDER.answer);
    }
  });
});

describe("text", () => {
  const type = PUZZLE_TYPES.text;

  it("validates the accepted answers", () => {
    expect(type.validate(TEXT)).toEqual([]);
    expect(type.validate({ type: "text", answer: { accepted: [] } })).toHaveLength(1);
    expect(type.validate({ type: "text", answer: "x" })).toHaveLength(1);
  });

  it("compares without case or accents and rejects empty input", () => {
    expect(type.check(TEXT, "  PHARAON ").correct).toBe(true);
    expect(type.check(TEXT, "Le Pharaon").correct).toBe(true);
    expect(type.check(TEXT, "roi").correct).toBe(false);
    expect(type.check(TEXT, "   ").correct).toBe(false);
    expect(type.check(TEXT, 12).correct).toBe(false);
  });
});
