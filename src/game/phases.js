export const PHASES = Object.freeze({
  LOADING: "loading",
  PLAYING: "playing",
  PAUSED: "paused",
  PUZZLE: "puzzle",
  INVENTORY: "inventory",
  VICTORY: "victory",
  ERROR: "error",
});

export const ALLOWED_TRANSITIONS = Object.freeze({
  [PHASES.LOADING]: [PHASES.PAUSED, PHASES.ERROR],
  [PHASES.PLAYING]: [PHASES.PAUSED, PHASES.PUZZLE, PHASES.INVENTORY, PHASES.VICTORY, PHASES.ERROR],
  [PHASES.PAUSED]: [PHASES.PLAYING, PHASES.ERROR],
  [PHASES.PUZZLE]: [PHASES.PLAYING, PHASES.ERROR],
  [PHASES.INVENTORY]: [PHASES.PLAYING, PHASES.ERROR],
  [PHASES.VICTORY]: [PHASES.PAUSED, PHASES.ERROR],
  [PHASES.ERROR]: [],
});

// Phases where the mouse must be free (windows over the game) instead of captured by the pointer lock.
export const PANEL_PHASES = Object.freeze([PHASES.PUZZLE, PHASES.INVENTORY]);
