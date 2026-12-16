import { ALLOWED_TRANSITIONS, PHASES } from "./phases.js";
import { createRunActions } from "./run-actions.js";

export { PHASES };

const INITIAL = { phase: PHASES.LOADING, errorKey: null, course: null, universe: null, progress: null, activePuzzleId: null };

function snapshot(fields) {
  return Object.freeze({ ...INITIAL, ...fields });
}

// The single state module: phase, course (immutable content) and progress (replaced, never mutated).
// Factory kept separate from the shared instance so the state machine can be exercised in isolation.
export function createGameState() {
  let current = snapshot({});
  const listeners = new Set();

  function commit(changes) {
    const previous = current;
    current = snapshot({ ...previous, ...changes });
    for (const listener of [...listeners]) listener(current, previous);
    return true;
  }

  function setPhase(phase) {
    if (phase === current.phase) return false;
    if (!ALLOWED_TRANSITIONS[current.phase]?.includes(phase)) {
      throw new Error(`Invalid phase transition: ${current.phase} -> ${phase}`);
    }
    const keepPuzzle = phase === PHASES.PUZZLE;
    return commit({ phase, errorKey: null, activePuzzleId: keepPuzzle ? current.activePuzzleId : null });
  }

  // The UI maps errorKey to a French message in src/content, so no player-facing text lives here.
  function fail(errorKey) {
    if (current.phase === PHASES.ERROR) return false;
    return commit({ phase: PHASES.ERROR, errorKey, activePuzzleId: null });
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  // Used when the whole game is torn down (hot reload) so that the next one starts from loading.
  // Subscribers belong to the game being disposed and have already unsubscribed.
  function reset() {
    current = snapshot({});
  }

  const runActions = createRunActions({ getState: () => current, commit, setPhase });
  return { getState: () => current, setPhase, fail, subscribe, reset, ...runActions };
}

export const gameState = createGameState();
