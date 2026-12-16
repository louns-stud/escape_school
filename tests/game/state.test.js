import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createGameState, PHASES } from "../../src/game/state.js";

describe("game state phases", () => {
  it("starts in loading", () => {
    expect(createGameState().getState().phase).toBe(PHASES.LOADING);
  });

  it("notifies subscribers with the new and previous state", () => {
    const state = createGameState();
    const log = [];
    state.subscribe((next, previous) => log.push([previous.phase, next.phase]));
    state.setPhase(PHASES.PAUSED);
    state.setPhase(PHASES.PLAYING);
    expect(log).toEqual([
      ["loading", "paused"],
      ["paused", "playing"],
    ]);
  });

  it("ignores a transition to the current phase", () => {
    const state = createGameState();
    state.setPhase(PHASES.PAUSED);
    expect(state.setPhase(PHASES.PAUSED)).toBe(false);
  });

  it("rejects invalid transitions", () => {
    const state = createGameState();
    expect(() => state.setPhase(PHASES.PLAYING)).toThrow(/Invalid phase transition/);
  });

  it("stops notifying after unsubscribe", () => {
    const state = createGameState();
    const calls = [];
    const unsubscribe = state.subscribe(() => calls.push(1));
    unsubscribe();
    state.setPhase(PHASES.PAUSED);
    expect(calls).toHaveLength(0);
  });

  it("fails with an error key and stays failed", () => {
    const state = createGameState();
    expect(state.fail("webgl-unavailable")).toBe(true);
    expect(state.getState()).toMatchObject({ phase: PHASES.ERROR, errorKey: "webgl-unavailable" });
    expect(state.fail("other")).toBe(false);
    expect(() => state.setPhase(PHASES.PAUSED)).toThrow();
  });

  it("returns frozen snapshots", () => {
    expect(Object.isFrozen(createGameState().getState())).toBe(true);
  });
});

describe("game state puzzles", () => {
  const COURSE = JSON.parse(readFileSync("public/data/courses/egypte-antique.json", "utf8"));

  function readyState() {
    const state = createGameState();
    state.setCourse(COURSE);
    state.setPhase(PHASES.PAUSED);
    state.startRun({ difficulty: "easy", seed: "s" });
    state.setPhase(PHASES.PLAYING);
    return state;
  }

  it("only accepts a course while loading", () => {
    const state = createGameState();
    state.setPhase(PHASES.PAUSED);
    expect(() => state.setCourse(COURSE)).toThrow();
  });

  it("stores the universe only while loading", () => {
    const state = createGameState();
    const universe = JSON.parse(readFileSync("public/data/universes/archaeology.json", "utf8"));
    state.setUniverse(universe);
    expect(state.getState().universe).toBe(universe);
    state.setPhase(PHASES.PAUSED);
    expect(() => state.setUniverse(universe)).toThrow();
  });

  it("starts a run from the pause menu once the course is loaded", () => {
    const state = createGameState();
    expect(() => state.startRun({ difficulty: "easy" })).toThrow();
    state.setCourse(COURSE);
    state.setPhase(PHASES.PAUSED);
    state.startRun({ difficulty: "hard", seed: "s" });
    expect(state.getState().progress).toMatchObject({ difficulty: "hard", hp: 100, xp: 0 });
  });

  it("opens and closes a puzzle through the puzzle phase", () => {
    const state = readyState();
    expect(state.openPuzzle("rosetta")).toBe(true);
    expect(state.getState()).toMatchObject({ phase: PHASES.PUZZLE, activePuzzleId: "rosetta" });
    state.closePanel();
    expect(state.getState()).toMatchObject({ phase: PHASES.PLAYING, activePuzzleId: null });
  });

  it("refuses to open a locked puzzle or to open one outside play", () => {
    const state = readyState();
    expect(state.openPuzzle("seal")).toBe(false);
    expect(state.getState().phase).toBe(PHASES.PLAYING);
    state.setPhase(PHASES.PAUSED);
    expect(() => state.openPuzzle("rosetta")).toThrow();
  });

  it("applies answers to the active puzzle and notifies subscribers", () => {
    const state = readyState();
    state.openPuzzle("rosetta");
    const phases = [];
    state.subscribe((next) => phases.push(next.progress.xp));
    expect(state.submitAnswer("b").status).toBe("incorrect");
    expect(state.getState().progress.hp).toBe(90);
    expect(state.submitAnswer("a").status).toBe("correct");
    expect(state.getState().progress.xp).toBe(120);
    expect(phases).toEqual([0, 120]);
  });

  it("requires an open puzzle to answer or ask for a hint", () => {
    const state = readyState();
    expect(() => state.submitAnswer("a")).toThrow(/No puzzle is open/);
    expect(() => state.useHint()).toThrow(/No puzzle is open/);
  });

  it("keeps the course and progress when failing", () => {
    const state = readyState();
    state.fail("webgl-context-lost");
    expect(state.getState()).toMatchObject({ phase: PHASES.ERROR, errorKey: "webgl-context-lost" });
    expect(state.getState().progress).not.toBeNull();
  });
});

describe("game state bag and victory", () => {
  const COURSE = JSON.parse(readFileSync("public/data/courses/egypte-antique.json", "utf8"));

  function playingState() {
    const state = createGameState();
    state.setCourse(COURSE);
    state.setPhase(PHASES.PAUSED);
    state.startRun({ difficulty: "easy", seed: "s" });
    state.setPhase(PHASES.PLAYING);
    return state;
  }

  it("opens and closes the bag", () => {
    const state = playingState();
    state.openInventory();
    expect(state.getState().phase).toBe(PHASES.INVENTORY);
    state.closePanel();
    expect(state.getState().phase).toBe(PHASES.PLAYING);
  });

  it("only opens the bag while playing", () => {
    const state = playingState();
    state.setPhase(PHASES.PAUSED);
    expect(() => state.openInventory()).toThrow();
  });

  it("goes to victory and restarts from there with a fresh start menu", () => {
    const state = playingState();
    state.startVictory();
    expect(state.getState().phase).toBe(PHASES.VICTORY);
    state.restart();
    expect(state.getState()).toMatchObject({ phase: PHASES.PAUSED, progress: null, activePuzzleId: null });
    expect(state.getState().course).toBe(COURSE);
    state.startRun({ difficulty: "hard", seed: "s2" });
    expect(state.getState().progress).toMatchObject({ difficulty: "hard", xp: 0, solved: [] });
  });

  it("refuses to restart outside the victory screen", () => {
    expect(() => playingState().restart()).toThrow(/victory/);
  });

  it("cannot leave the victory screen except by restarting", () => {
    const state = playingState();
    state.startVictory();
    expect(() => state.setPhase(PHASES.PLAYING)).toThrow(/Invalid phase transition/);
  });
});

describe("game state reset", () => {
  it("forgets the course, the run and the phase so a new game can start from loading", () => {
    const COURSE = JSON.parse(readFileSync("public/data/courses/egypte-antique.json", "utf8"));
    const state = createGameState();
    state.setCourse(COURSE);
    state.setPhase(PHASES.PAUSED);
    state.startRun({ difficulty: "easy", seed: "s" });
    state.reset();
    expect(state.getState()).toMatchObject({ phase: PHASES.LOADING, course: null, progress: null, errorKey: null });
    expect(() => state.setCourse(COURSE)).not.toThrow();
  });
});
