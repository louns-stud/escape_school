export const PHASES = Object.freeze({
  LOADING: "loading",
  PLAYING: "playing",
  PAUSED: "paused",
  ERROR: "error",
});

const ALLOWED_TRANSITIONS = Object.freeze({
  [PHASES.LOADING]: [PHASES.PLAYING, PHASES.ERROR],
  [PHASES.PLAYING]: [PHASES.PAUSED, PHASES.ERROR],
  [PHASES.PAUSED]: [PHASES.PLAYING, PHASES.ERROR],
  [PHASES.ERROR]: [],
});

function snapshot(phase, errorKey) {
  return Object.freeze({ phase, errorKey });
}

// Factory kept separate from the shared instance so the state machine can be exercised in isolation.
export function createGameState() {
  let current = snapshot(PHASES.LOADING, null);
  const listeners = new Set();

  function commit(next) {
    const previous = current;
    current = next;
    for (const listener of [...listeners]) listener(current, previous);
    return true;
  }

  function setPhase(phase) {
    if (phase === current.phase) return false;
    if (!ALLOWED_TRANSITIONS[current.phase]?.includes(phase)) {
      throw new Error(`Invalid phase transition: ${current.phase} -> ${phase}`);
    }
    return commit(snapshot(phase, null));
  }

  // The UI maps errorKey to a French message in src/content, so no player-facing text lives here.
  function fail(errorKey) {
    if (current.phase === PHASES.ERROR) return false;
    return commit(snapshot(PHASES.ERROR, errorKey));
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState: () => current, setPhase, fail, subscribe };
}

export const gameState = createGameState();
