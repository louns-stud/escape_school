import { loadCourse } from "./content/course-loader.js";
import { DataLoadError } from "./content/data-loader.js";
import { loadUniverse } from "./content/universe-loader.js";
import { getStatuses, getSummary, selectNextPuzzle } from "./game/progress.js";
import { gameState, PHASES } from "./game/state.js";
import { UniverseFormatError, validateUniverseForCourse } from "./game/universe-schema.js";
import { buildWorld } from "./scene/build-world.js";
import { isWebGLAvailable } from "./scene/webgl-check.js";
import { createGameUi } from "./ui/game-ui.js";

// Losing pointer lock (Escape, alt-tab) pauses the game; gaining it resumes play.
// An open puzzle already runs without the lock: closing it asks for the lock again.
function syncPhaseWithLock(locked) {
  const { phase } = gameState.getState();
  if (locked && phase === PHASES.PAUSED) gameState.setPhase(PHASES.PLAYING);
  else if (locked && phase === PHASES.PUZZLE) gameState.closePuzzle();
  else if (!locked && phase === PHASES.PLAYING) gameState.setPhase(PHASES.PAUSED);
}

// Temporary trigger (key E): opens the next available puzzle until 3D objects can start them.
function openNextPuzzle(ui) {
  const { course, progress } = gameState.getState();
  if (!progress) return;
  const next = selectNextPuzzle(course, progress);
  if (next) gameState.openPuzzle(next);
  else ui.showNotice(getSummary(course, progress).completed ? "course-completed" : "nothing-available");
}

function syncProps(world, { course, progress }) {
  if (world && course) world.props.setStatuses(getStatuses(course, progress));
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
async function boot({ root, ui, signal, onWorld }) {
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
        onInteract: () => openNextPuzzle(ui),
      },
    });
    if (signal.aborted) {
      world.dispose();
      return;
    }
    onWorld(world);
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
  const ui = createGameUi(root, gameState, {
    onResume({ difficulty }) {
      if (!gameState.getState().progress) gameState.startRun({ difficulty });
      world.controls.requestLock();
    },
    onClosePuzzle: () => world.controls.requestLock(),
  });

  // The pointer lock would trap the mouse; a puzzle window needs it free. Objects mirror the progression.
  const stopWatching = gameState.subscribe((state, previous) => {
    if (state.phase === PHASES.PUZZLE) world?.controls.releaseLock();
    if (state.progress !== previous.progress || state.course !== previous.course) syncProps(world, state);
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

  boot({ root, ui, signal: loading.signal, onWorld: (built) => (world = built) });
  return { dispose };
}
