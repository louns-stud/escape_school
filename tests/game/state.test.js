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
