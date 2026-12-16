import { describe, expect, it } from "vitest";
import course from "../../public/data/courses/egypte-antique.json";
import universe from "../../public/data/universes/archaeology.json";
import { createRobot } from "../../src/game/robot.js";
import { createProgress, submitAnswer, useHint } from "../../src/game/progress.js";
import { BOT } from "../../src/content/robot-fr.js";

function session(difficulty = "normal") {
  const robot = createRobot();
  const state = { course, universe, progress: createProgress({ difficulty, seed: 1 }), activePuzzleId: "rosetta" };
  function reveal() {
    const outcome = useHint(course, state.progress, state.activePuzzleId);
    state.progress = outcome.progress;
    return outcome.result;
  }
  return { state, ask: (text, yaw = 0) => robot.reply(text, state, { ...universe.start, yaw }, reveal) };
}

describe("robot", () => {
  it("uses the current heading and prerequisites", () => {
    const { ask } = session();
    expect(ask("Où est le bassin ?")).toContain("devant toi à droite");
    expect(ask("Où est le bassin ?", Math.PI)).toContain("derrière toi à gauche");
    expect(ask("Où est la porte ?")).toContain("La Stèle de Rosette");
  });

  it("keeps the subject when rephrasing and handles unknown questions", () => {
    const { ask } = session();
    expect(ask("explique le papyrus")).toContain("sève");
    expect(ask("Plus simple")).toContain("rubans");
    expect(ask("météo demain")).toBe(BOT.unknown);
  });

  it("only reveals the official hint through the game action", () => {
    const { ask, state } = session();
    expect(ask("solution")).toBe(course.puzzles[0].objective);
    expect(ask("encore")).toContain("affiche");
    expect(state.progress.hintsRevealed).toEqual([]);
    expect(ask("indice")).toBe(course.puzzles[0].hint);
    expect(state.progress.hintsRevealed).toEqual(["rosetta"]);
    expect(session("hard").ask("indice")).toBe(BOT.disabled);
  });

  it("reflects a new reward and chooses the next open puzzle", () => {
    const { state, ask } = session();
    expect(ask("Mon sac")).toContain("vide");
    state.progress = submitAnswer(course, state.progress, "rosetta", course.puzzles[0].answer).progress;
    expect(ask("Mon sac")).toContain("Fragment de stèle");
    expect(ask("Explique")).toContain("Champollion");
    expect(ask("Objectif")).toContain("Bassin sacré");
  });
});
