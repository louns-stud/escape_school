import { ALLOWED_TRANSITIONS, PHASES } from "./phases.js";
import { createProgress, getStatus, submitAnswer, useHint } from "./progress.js";
import { createSeed } from "./shuffle.js";

// Actions that change the course and the player's progress. They only act through the store
// that owns the state (see state.js), so there is still a single place where state changes.

function createContentActions({ getState, commit }) {
  function setOnceLoading(field, value) {
    if (getState().phase !== PHASES.LOADING) throw new Error(`The ${field} can only be set while loading`);
    return commit({ [field]: value });
  }

  return {
    setCourse: (course) => setOnceLoading("course", course),
    setUniverse: (universe) => setOnceLoading("universe", universe),
    startRun({ difficulty, seed = createSeed() }) {
      const { course, phase } = getState();
      if (!course || phase !== PHASES.PAUSED) throw new Error("A run starts from the pause menu once the course is loaded");
      return commit({ progress: createProgress({ difficulty, seed }) });
    },
    // Back to the start menu with no run, so the player can pick a difficulty again.
    restart() {
      const { phase } = getState();
      if (phase !== PHASES.VICTORY || !ALLOWED_TRANSITIONS[phase].includes(PHASES.PAUSED)) {
        throw new Error("A run can only be restarted from the victory screen");
      }
      return commit({ phase: PHASES.PAUSED, progress: null, activePuzzleId: null });
    },
  };
}

function createPuzzleActions({ getState, commit }) {
  function runOnActivePuzzle(action, ...args) {
    const { phase, course, progress, activePuzzleId } = getState();
    if (phase !== PHASES.PUZZLE) throw new Error("No puzzle is open");
    const outcome = action(course, progress, activePuzzleId, ...args);
    if (outcome.progress !== progress) commit({ progress: outcome.progress });
    return outcome.result;
  }

  return {
    openPuzzle(puzzleId) {
      const { phase, progress, course } = getState();
      if (phase !== PHASES.PLAYING || !progress) throw new Error("A puzzle can only be opened while playing");
      if (getStatus(course, progress, puzzleId) !== "available") return false;
      return commit({ phase: PHASES.PUZZLE, activePuzzleId: puzzleId });
    },
    submitAnswer: (answer) => runOnActivePuzzle(submitAnswer, answer),
    useHint: () => runOnActivePuzzle(useHint),
  };
}

function createPanelActions({ getState, setPhase }) {
  return {
    openInventory() {
      const { phase, progress } = getState();
      if (phase !== PHASES.PLAYING || !progress) throw new Error("The bag can only be opened while playing");
      return setPhase(PHASES.INVENTORY);
    },
    // Closes whichever window (puzzle or bag) is open and returns to the game.
    closePanel: () => setPhase(PHASES.PLAYING),
    startVictory() {
      if (!getState().progress) throw new Error("There is no run to win");
      return setPhase(PHASES.VICTORY);
    },
  };
}

export function createRunActions(store) {
  return { ...createContentActions(store), ...createPuzzleActions(store), ...createPanelActions(store) };
}
