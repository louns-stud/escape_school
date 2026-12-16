import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CourseFormatError, validateCourse } from "../../src/game/course-schema.js";

const REAL_COURSE = JSON.parse(readFileSync("public/data/courses/egypte-antique.json", "utf8"));

function course(mutate) {
  const copy = structuredClone(REAL_COURSE);
  mutate(copy);
  return copy;
}

function problemsOf(data) {
  try {
    validateCourse(data);
  } catch (error) {
    expect(error).toBeInstanceOf(CourseFormatError);
    return error.problems;
  }
  return [];
}

describe("validateCourse", () => {
  it("accepts the shipped course", () => {
    expect(validateCourse(REAL_COURSE)).toBe(REAL_COURSE);
  });

  it("rejects non-objects", () => {
    expect(problemsOf(null)).toEqual(["root: must be an object"]);
    expect(problemsOf([])).toEqual(["root: must be an object"]);
  });

  it("rejects an unsupported schema version", () => {
    expect(problemsOf(course((c) => (c.schemaVersion = 2)))[0]).toMatch(/schemaVersion/);
  });

  it("requires level names matching the XP thresholds", () => {
    expect(problemsOf(course((c) => c.levelNames.pop()))[0]).toMatch(/levelNames/);
  });

  it("rejects an empty puzzle list", () => {
    expect(problemsOf(course((c) => (c.puzzles = [])))[0]).toMatch(/puzzles: must be a non-empty list/);
  });

  it("rejects an unknown puzzle type", () => {
    expect(problemsOf(course((c) => (c.puzzles[0].type = "riddle")))[0]).toMatch(/puzzles\[0\]\.type/);
  });

  it("reports type-specific problems with the puzzle path", () => {
    expect(problemsOf(course((c) => (c.puzzles[0].answer = "z")))[0]).toMatch(/^puzzles\[0\]: answer must be the id/);
  });

  it("rejects duplicate ids and orders", () => {
    const problems = problemsOf(
      course((c) => {
        c.puzzles[1].id = c.puzzles[0].id;
        c.puzzles[2].order = c.puzzles[0].order;
      }),
    );
    expect(problems.join("\n")).toMatch(/duplicate id/);
    expect(problems.join("\n")).toMatch(/duplicate order/);
  });

  it("rejects unknown, self and cyclic prerequisites", () => {
    expect(problemsOf(course((c) => c.puzzles[0].prerequisites.push("ghost"))).join()).toMatch(/unknown prerequisite "ghost"/);
    expect(problemsOf(course((c) => c.puzzles[0].prerequisites.push("rosetta"))).join()).toMatch(/cannot require itself/);
    const cyclic = course((c) => c.puzzles[0].prerequisites.push("seal"));
    expect(problemsOf(cyclic)).toContain("puzzles: prerequisites contain a cycle");
  });

  it("rejects unknown skills, bad XP and missing rewards", () => {
    const problems = problemsOf(
      course((c) => {
        c.puzzles[0].skills = { magic: 5 };
        c.puzzles[1].xp = 0;
        delete c.puzzles[2].reward;
      }),
    ).join("\n");
    expect(problems).toMatch(/skills\.magic: unknown skill/);
    expect(problems).toMatch(/puzzles\[1\]\.xp/);
    expect(problems).toMatch(/puzzles\[2\]\.reward/);
  });

  it("collects every problem instead of stopping at the first", () => {
    const problems = problemsOf(
      course((c) => {
        c.title = "";
        c.puzzles[0].xp = -1;
      }),
    );
    expect(problems.length).toBeGreaterThanOrEqual(2);
  });
});
