import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PROP_KINDS,
  UniverseFormatError,
  validateUniverse,
  validateUniverseForCourse,
} from "../../src/game/universe-schema.js";

const UNIVERSE = JSON.parse(readFileSync("public/data/universes/archaeology.json", "utf8"));
const COURSE = JSON.parse(readFileSync("public/data/courses/egypte-antique.json", "utf8"));

function universe(mutate) {
  const copy = structuredClone(UNIVERSE);
  mutate(copy);
  return copy;
}

function problemsOf(run) {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(UniverseFormatError);
    return error.problems;
  }
  return [];
}

describe("validateUniverse", () => {
  it("accepts the shipped universe", () => {
    expect(validateUniverse(UNIVERSE)).toBe(UNIVERSE);
  });

  it("knows the five object kinds", () => {
    expect(PROP_KINDS).toEqual(["stele", "basin", "scribe-table", "cartouche-wall", "sealed-door"]);
  });

  it("rejects non-objects and a wrong schema version", () => {
    expect(problemsOf(() => validateUniverse(null))).toEqual(["root: must be an object"]);
    expect(problemsOf(() => validateUniverse(universe((u) => (u.schemaVersion = 9))))[0]).toMatch(/schemaVersion/);
  });

  it("requires a valid hall", () => {
    expect(problemsOf(() => validateUniverse(universe((u) => (u.hall.halfWidth = 0))))[0]).toMatch(/hall\.halfWidth/);
  });

  it("keeps the start and every object inside the hall", () => {
    expect(problemsOf(() => validateUniverse(universe((u) => (u.start.x = 50)))).join()).toMatch(/start: outside the hall/);
    expect(problemsOf(() => validateUniverse(universe((u) => (u.props[0].z = -40)))).join()).toMatch(/props\[0\]: outside the hall/);
    expect(problemsOf(() => validateUniverse(universe((u) => (u.decor.columns[0].x = 99)))).join()).toMatch(/decor\.columns\[0\]/);
  });

  it("rejects unknown kinds, duplicate ids and bad radii", () => {
    const problems = problemsOf(() =>
      validateUniverse(
        universe((u) => {
          u.props[0].kind = "throne";
          u.props[1].id = u.props[2].id;
          u.props[3].radius = -1;
        }),
      ),
    ).join("\n");
    expect(problems).toMatch(/unknown kind "throne"/);
    expect(problems).toMatch(/duplicate id/);
    expect(problems).toMatch(/radius/);
  });

  it("validates the optional model", () => {
    expect(validateUniverse(universe((u) => (u.props[0].model = { url: "/m.glb", height: 1.8 })))).toBeTruthy();
    expect(problemsOf(() => validateUniverse(universe((u) => (u.props[0].model = { url: "" }))))[0]).toMatch(/model/);
  });
});

describe("validateUniverseForCourse", () => {
  it("accepts the shipped universe with the shipped course", () => {
    expect(validateUniverseForCourse(UNIVERSE, COURSE)).toBe(UNIVERSE);
  });

  it("rejects an object pointing to an unknown puzzle", () => {
    const bad = universe((u) => (u.props[0].puzzleId = "ghost"));
    expect(problemsOf(() => validateUniverseForCourse(bad, COURSE)).join()).toMatch(/unknown puzzle "ghost"/);
  });

  it("requires exactly one object per puzzle", () => {
    const missing = universe((u) => u.props.pop());
    expect(problemsOf(() => validateUniverseForCourse(missing, COURSE)).join()).toMatch(/found 0/);
    const doubled = universe((u) => (u.props[1].puzzleId = u.props[0].puzzleId));
    expect(problemsOf(() => validateUniverseForCourse(doubled, COURSE)).join()).toMatch(/found 2/);
  });
});
