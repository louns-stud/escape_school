import { PHASES } from "./phases.js";
import { createProgress, getStatus, submitAnswer, useHint } from "./progress.js";
import { createSeed } from "./shuffle.js";

// Actions that change the course and the player's progress. They only act through the store
// that owns the state (see state.js), so there is still a single place where state changes.
export function createRunActions({ getState, commit, setPhase }) {
  function setCourse(course) {
    if (getState().phase !== PHASES.LOADING) throw new Error("The course can only be set while loading");
    return commit({ course });
  }

  function setUniverse(universe) {
    if (getState().phase !== PHASES.LOADING) throw new Error("The universe can only be set while loading");
    return commit({ universe });
  }

  function startRun({ difficulty, seed = createSeed() }) {
    const { course, phase } = getState();
    if (!course || phase !== PHASES.PAUSED) throw new Error("A run starts from the pause menu once the course is loaded");
    return commit({ progress: createProgress({ difficulty, seed }) });
  }

  function openPuzzle(puzzleId) {
    const { phase, progress, course } = getState();
    if (phase !== PHASES.PLAYING || !progress) throw new Error("A puzzle can only be opened while playing");
    if (getStatus(course, progress, puzzleId) !== "available") return false;
    return commit({ phase: PHASES.PUZZLE, activePuzzleId: puzzleId });
  }

  function runOnActivePuzzle(action, ...args) {
    const { phase, course, progress, activePuzzleId } = getState();
    if (phase !== PHASES.PUZZLE) throw new Error("No puzzle is open");
    const outcome = action(course, progress, activePuzzleId, ...args);
    if (outcome.progress !== progress) commit({ progress: outcome.progress });
    return outcome.result;
  }

  return {
    setCourse,
    setUniverse,
    startRun,
    openPuzzle,
    closePuzzle: () => setPhase(PHASES.PLAYING),
    submitAnswer: (answer) => runOnActivePuzzle(submitAnswer, answer),
    useHint: () => runOnActivePuzzle(useHint),
  };
}
