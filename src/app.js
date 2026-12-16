import { loadCourse } from "./content/course-loader.js";
import { DataLoadError } from "./content/data-loader.js";
import { loadUniverse } from "./content/universe-loader.js";
import { createEnding } from "./ending.js";
import { PANEL_PHASES } from "./game/phases.js";
import { describeTarget, getStatuses } from "./game/progress.js";
import { gameState, PHASES } from "./game/state.js";
import { UniverseFormatError, validateUniverseForCourse } from "./game/universe-schema.js";
import { buildWorld } from "./scene/build-world.js";
import { isWebGLAvailable } from "./scene/webgl-check.js";
import { createGameUi } from "./ui/game-ui.js";
import { promptFor, refusalFor } from "./ui/interaction-text.js";

// Losing pointer lock (Escape, alt-tab) pauses the game; gaining it resumes play.
// An open window (puzzle, bag) already runs without the lock: closing it asks for the lock again.
function syncPhaseWithLock(locked) {
  const { phase } = gameState.getState();
  if (locked && phase === PHASES.PAUSED) gameState.setPhase(PHASES.PLAYING);
  else if (locked && PANEL_PHASES.includes(phase)) gameState.closePanel();
  else if (!locked && phase === PHASES.PLAYING) gameState.setPhase(PHASES.PAUSED);
}

function syncProps(world, { course, progress }) {
  if (world && course) world.props.setStatuses(getStatuses(course, progress));
}

// What the player is looking at: shows the prompt, and handles E on it.
function createInteraction(ui) {
  let target = null;

  function describe() {
    const { course, progress } = gameState.getState();
    return target && course ? describeTarget(course, progress, target.puzzleId) : null;
  }

  function refreshPrompt() {
    const description = describe();
    ui.showPrompt(description ? promptFor(description) : null);
  }

  return {
    getTarget: () => target?.puzzleId,
    refreshPrompt,
    setTarget(next) {
      target = next;
      refreshPrompt();
    },
    interact() {
      const description = describe();
      if (!description) return;
      const refusal = refusalFor(description);
      if (refusal) ui.showMessage(refusal);
      else gameState.openPuzzle(description.puzzleId);
    },
  };
}

function checkUniverseMatchesCourse(universe, course) {
  try {
    validateUniverseForCourse(universe, course);
  } catch (error) {
    if (error instanceof UniverseFormatError) throw new DataLoadError("universe-invalid", error.message, { cause: error });
    throw error;
  }
}

async function buildOrFail(options) {
  try {
    return await buildWorld(options);
  } catch (error) {
    gameState.fail("scene-init-failed");
    throw error;
  }
}

// Loads the course and its universe, then builds the 3D world, all behind the loading screen.
// The menu only opens once everything is ready.
async function boot({ root, ui, signal, interaction, ending, onWorld }) {
  try {
    const [course, universe] = await Promise.all([loadCourse(undefined, { signal }), loadUniverse(undefined, { signal })]);
    checkUniverseMatchesCourse(universe, course);
    if (gameState.getState().phase !== PHASES.LOADING) return;
    gameState.setCourse(course);
    gameState.setUniverse(universe);
    const world = await buildOrFail({
      root,
      universe,
      signal,
      callbacks: {
        onContextLost: () => gameState.fail("webgl-context-lost"),
        onLockChange: syncPhaseWithLock,
        onLockError: ui.showLockError,
        onTargetChange: interaction.setTarget,
        onInteract: interaction.interact,
        onInventory: () => gameState.getState().progress && gameState.openInventory(),
        onDoorOpened: ending.onDoorOpened,
      },
    });
    if (signal.aborted) {
      world.dispose();
      return;
    }
    onWorld(world);
    ui.addMinimap(universe, world.controls.getPose);
    syncProps(world, gameState.getState());
    if (world.props.warnings.length > 0) ui.showWarning("model-fallback");
    gameState.setPhase(PHASES.PAUSED);
  } catch (error) {
    // A cancelled load (dispose, hot reload) is not a failure.
    if (signal.aborted) return;
    if (error instanceof DataLoadError) {
      gameState.fail(error.errorKey);
      return;
    }
    // No-op when the scene build already reported its own, more precise error.
    gameState.fail("unexpected-error");
    throw error;
  }
}

export function startGame(root) {
  const loading = new AbortController();
  let world = null;
  let ui = null;
  const interaction = createInteraction({
    showPrompt: (text) => ui.showPrompt(text),
    showMessage: (text) => ui.showMessage(text),
  });
  const ending = createEnding({
    state: gameState,
    ui: { showNotice: (key) => ui.showNotice(key) },
    getWorld: () => world,
  });
  ui = createGameUi(root, gameState, {
    robotOptions: { getPose: () => world.controls.getPose(), releaseLock: () => world.controls.releaseLock(), getTarget: interaction.getTarget },
    onResume({ difficulty }) {
      if (!gameState.getState().progress) gameState.startRun({ difficulty });
      world.controls.requestLock();
    },
    onClosePanel: () => world.controls.requestLock(),
    onReplay: () => gameState.restart(),
  });

  // Windows and the victory screen need the mouse free; objects and the ending follow the progression.
  const stopWatching = gameState.subscribe((state, previous) => {
    if (PANEL_PHASES.includes(state.phase) || state.phase === PHASES.VICTORY) world?.controls.releaseLock();
    if (state.progress !== previous.progress || state.course !== previous.course) {
      syncProps(world, state);
      interaction.refreshPrompt();
    }
    ending.onState(state, previous);
  });

  function dispose() {
    loading.abort();
    stopWatching();
    world?.dispose();
    ui.dispose();
  }

  if (!isWebGLAvailable()) {
    gameState.fail("webgl-unavailable");
    return { dispose };
  }

  boot({ root, ui, signal: loading.signal, interaction, ending, onWorld: (built) => (world = built) });
  return { dispose };
}
