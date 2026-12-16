import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  createProgress,
  describeTarget,
  getPuzzleView,
  getStatus,
  getStatuses,
  getSummary,
  selectNextPuzzle,
  submitAnswer,
  useHint,
} from "../../src/game/progress.js";

const COURSE = JSON.parse(readFileSync("public/data/courses/egypte-antique.json", "utf8"));
const ANSWERS = {
  rosetta: "a",
  nile: "a",
  papyrus: ["s1", "s2", "s3", "s4"],
  cartouche: "Cartouche",
  seal: "a",
};

const start = (difficulty = "easy") => createProgress({ difficulty, seed: "test-seed" });

function solve(progress, id) {
  const { progress: next, result } = submitAnswer(COURSE, progress, id, ANSWERS[id]);
  expect(result.status).toBe("correct");
  return next;
}

describe("statuses and ordering", () => {
  it("locks puzzles whose prerequisites are unsolved", () => {
    const progress = start();
    expect(getStatus(COURSE, progress, "rosetta")).toBe("available");
    expect(getStatus(COURSE, progress, "cartouche")).toBe("locked");
    expect(getStatus(COURSE, progress, "seal")).toBe("locked");
  });

  it("selects the lowest available order and unlocks dependents", () => {
    let progress = start();
    expect(selectNextPuzzle(COURSE, progress)).toBe("rosetta");
    progress = solve(progress, "rosetta");
    expect(getStatus(COURSE, progress, "cartouche")).toBe("available");
    expect(selectNextPuzzle(COURSE, progress)).toBe("nile");
  });

  it("returns null once everything is solved", () => {
    let progress = start();
    for (const id of ["rosetta", "nile", "papyrus", "cartouche", "seal"]) progress = solve(progress, id);
    expect(selectNextPuzzle(COURSE, progress)).toBeNull();
    expect(getSummary(COURSE, progress).completed).toBe(true);
  });
});

describe("getStatuses", () => {
  it("describes a fresh run before any progress exists", () => {
    expect(getStatuses(COURSE, null)).toEqual({
      rosetta: "available",
      nile: "available",
      papyrus: "available",
      cartouche: "locked",
      seal: "locked",
    });
  });

  it("follows the progression", () => {
    const statuses = getStatuses(COURSE, solve(start(), "rosetta"));
    expect(statuses).toMatchObject({ rosetta: "solved", cartouche: "available", seal: "locked" });
  });
});

describe("submitAnswer", () => {
  it("rewards a correct first try with the flawless bonus", () => {
    const { progress, result } = submitAnswer(COURSE, start(), "rosetta", "a");
    expect(result).toMatchObject({ status: "correct", xp: { xp: 120, bonus: 10, total: 130 }, reward: { name: "Fragment de stèle" } });
    expect(progress.xp).toBe(130);
    expect(progress.solved).toEqual(["rosetta"]);
  });

  it("removes hp for a mistake and drops the bonus afterwards", () => {
    let progress = start("normal");
    ({ progress } = submitAnswer(COURSE, progress, "rosetta", "b"));
    expect(progress.hp).toBe(80);
    const next = submitAnswer(COURSE, progress, "rosetta", "a");
    expect(next.result.xp.bonus).toBe(0);
    expect(next.progress.xp).toBe(120);
  });

  it("reports well placed steps on a wrong order", () => {
    const { result } = submitAnswer(COURSE, start(), "papyrus", ["s1", "s3", "s2", "s4"]);
    expect(result).toMatchObject({ status: "incorrect", check: { placed: 2, total: 4 } });
  });

  it("accepts a text answer ignoring case and accents", () => {
    const progress = solve(start(), "rosetta");
    expect(submitAnswer(COURSE, progress, "cartouche", "  CARTOUCHE ").result.status).toBe("correct");
    expect(submitAnswer(COURSE, progress, "cartouche", "pyramide").result.status).toBe("incorrect");
  });

  it("knocks the player out at zero hp and restores camp health", () => {
    let progress = start("hard");
    const outcomes = [];
    for (let i = 0; i < 4; i += 1) {
      const attempt = submitAnswer(COURSE, progress, "rosetta", "b");
      progress = attempt.progress;
      outcomes.push([progress.hp, attempt.result.knockedOut]);
    }
    expect(outcomes).toEqual([
      [70, false],
      [40, false],
      [10, false],
      [50, true],
    ]);
  });

  it("rejects locked and already solved puzzles without changing progress", () => {
    const progress = start();
    const locked = submitAnswer(COURSE, progress, "seal", "a");
    expect(locked.progress).toBe(progress);
    expect(locked.result).toEqual({ status: "rejected", reason: "locked" });
    const solved = solve(progress, "rosetta");
    const again = submitAnswer(COURSE, solved, "rosetta", "a");
    expect(again.progress).toBe(solved);
    expect(again.result.reason).toBe("already-solved");
  });

  it("raises the level once enough XP is earned", () => {
    let progress = solve(start(), "rosetta");
    progress = solve(progress, "nile");
    expect(getSummary(COURSE, progress).level.number).toBe(2);
  });

  it("flags the answer that makes the player level up", () => {
    const first = submitAnswer(COURSE, start(), "rosetta", "a");
    expect(first.result.leveledUp).toBe(false);
    expect(submitAnswer(COURSE, first.progress, "nile", "a").result.leveledUp).toBe(true);
  });

  it("throws on an unknown puzzle", () => {
    expect(() => submitAnswer(COURSE, start(), "ghost", "a")).toThrow(/Unknown puzzle/);
  });
});

describe("useHint", () => {
  it("is free and repeatable on easy", () => {
    const first = useHint(COURSE, start("easy"), "rosetta");
    expect(first.result).toMatchObject({ status: "revealed", alreadyRevealed: false });
    const second = useHint(COURSE, first.progress, "rosetta");
    expect(second.result.alreadyRevealed).toBe(true);
    expect(second.progress).toBe(first.progress);
  });

  it("is allowed once per puzzle on normal", () => {
    const { progress, result } = useHint(COURSE, start("normal"), "rosetta");
    expect(result.status).toBe("revealed");
    expect(useHint(COURSE, progress, "nile").result.status).toBe("revealed");
  });

  it("is refused on hard", () => {
    expect(useHint(COURSE, start("hard"), "rosetta").result).toEqual({ status: "rejected", reason: "not-allowed" });
  });

  it("does not cost health or the flawless bonus", () => {
    const { progress } = useHint(COURSE, start("easy"), "rosetta");
    expect(progress.hp).toBe(100);
    expect(submitAnswer(COURSE, progress, "rosetta", "a").result.xp.bonus).toBe(10);
  });

  it("is rejected on a locked puzzle", () => {
    expect(useHint(COURSE, start(), "seal").result.reason).toBe("unavailable");
  });
});

describe("getPuzzleView", () => {
  it("never exposes the solution, explanation or reward before solving", () => {
    const text = JSON.stringify(getPuzzleView(COURSE, start(), "rosetta"));
    for (const secret of ['"answer"', "explanation", "Champollion a comparé", "Fragment de stèle"]) {
      expect(text).not.toContain(secret);
    }
    expect(JSON.stringify(getPuzzleView(COURSE, start(), "papyrus"))).not.toContain("answer");
    expect(JSON.stringify(getPuzzleView(COURSE, start(), "cartouche"))).not.toContain("accepted");
  });

  it("reveals the hint only after it is used", () => {
    const progress = start();
    expect(getPuzzleView(COURSE, progress, "rosetta")).toMatchObject({ hint: null, hintAvailable: true });
    const after = getPuzzleView(COURSE, useHint(COURSE, progress, "rosetta").progress, "rosetta");
    expect(after).toMatchObject({ hint: expect.stringContaining("linguiste"), hintAvailable: false });
  });

  it("offers no hint on hard", () => {
    expect(getPuzzleView(COURSE, start("hard"), "rosetta").hintAvailable).toBe(false);
  });

  it("exposes explanation and reward once solved", () => {
    const view = getPuzzleView(COURSE, solve(start(), "rosetta"), "rosetta");
    expect(view).toMatchObject({ status: "solved", reward: { name: "Fragment de stèle" } });
    expect(view.explanation).toContain("Champollion");
  });

  it("shuffles choices and steps reproducibly from the seed", () => {
    const a = getPuzzleView(COURSE, start(), "rosetta").choices.map((c) => c.id);
    const b = getPuzzleView(COURSE, start(), "rosetta").choices.map((c) => c.id);
    expect(a).toEqual(b);
    const steps = getPuzzleView(COURSE, start(), "papyrus").steps.map((s) => s.id);
    expect(steps).not.toEqual(["s1", "s2", "s3", "s4"]);
  });
});

describe("getSummary and immutability", () => {
  it("lists skills, inventory and completion", () => {
    const summary = getSummary(COURSE, solve(start(), "rosetta"));
    expect(summary.skills.find((s) => s.id === "dechiffrement").value).toBe(45);
    expect(summary.skills.find((s) => s.id === "culture").value).toBe(35);
    expect(summary.inventory.map((item) => item.name)).toEqual(["Fragment de stèle"]);
    expect(summary).toMatchObject({ solvedCount: 1, totalCount: 5, completed: false });
  });

  it("never mutates the previous snapshot", () => {
    const before = start();
    const { progress: after } = submitAnswer(COURSE, before, "rosetta", "b");
    expect(before.hp).toBe(100);
    expect(after).not.toBe(before);
    expect(Object.isFrozen(after)).toBe(true);
    expect(() => after.solved.push("x")).toThrow();
  });
});

describe("describeTarget", () => {
  it("names the object and lists what blocks a locked puzzle", () => {
    expect(describeTarget(COURSE, start(), "seal")).toEqual({
      puzzleId: "seal",
      location: "Porte scellée",
      title: "Le Sceau du Pharaon",
      status: "locked",
      missing: ["La Stèle de Rosette", "L'Énigme du Nil", "Le Défi du Papyrus"],
    });
  });

  it("reports an open puzzle with nothing missing, even before a run exists", () => {
    expect(describeTarget(COURSE, null, "rosetta")).toMatchObject({ status: "available", missing: [] });
  });

  it("shrinks the missing list as puzzles are solved and reports solved ones", () => {
    const progress = solve(start(), "rosetta");
    expect(describeTarget(COURSE, progress, "seal").missing).toEqual(["L'Énigme du Nil", "Le Défi du Papyrus"]);
    expect(describeTarget(COURSE, progress, "rosetta").status).toBe("solved");
  });
});
