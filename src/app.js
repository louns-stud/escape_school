import { PerspectiveCamera, Scene } from "three";
import { CourseLoadError, loadCourse } from "./content/course-loader.js";
import { getSummary, selectNextPuzzle } from "./game/progress.js";
import { gameState, PHASES } from "./game/state.js";
import { createControls } from "./scene/controls.js";
import { createRenderer } from "./scene/renderer.js";
import { createRoom } from "./scene/room.js";
import { isWebGLAvailable } from "./scene/webgl-check.js";
import { el } from "./ui/dom.js";
import { createGameUi } from "./ui/game-ui.js";

const FIELD_OF_VIEW = 70;
const EYE_HEIGHT = 1.7;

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

// Builds the 3D side and returns the parts to release, in creation order.
function buildScene(root, ui) {
  const container = el("div", { className: "game-canvas" });
  root.prepend(container);
  const parts = [{ dispose: () => container.remove() }];

  const scene = new Scene();
  const room = createRoom();
  scene.add(room.object);
  parts.push(room);

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, EYE_HEIGHT, 0);

  let controls = null;
  const renderer = createRenderer({
    container,
    scene,
    camera,
    onFrame: (delta) => controls?.update(delta),
    onContextLost: () => gameState.fail("webgl-context-lost"),
  });
  controls = createControls({
    camera,
    element: renderer.domElement,
    bounds: room.bounds,
    onLockChange: syncPhaseWithLock,
    onLockError: ui.showLockError,
    onInteract: () => openNextPuzzle(ui),
  });
  // Pointer lock would trap the mouse; a puzzle window needs it free.
  const stopWatching = gameState.subscribe((state) => {
    if (state.phase === PHASES.PUZZLE) controls.releaseLock();
  });
  parts.push(renderer, controls, { dispose: stopWatching });

  return { parts, requestLock: controls.requestLock };
}

// Loads the course while the loading screen is up; the game only opens its menu once it is valid.
async function loadCourseIntoState(signal) {
  try {
    const course = await loadCourse(undefined, { signal });
    if (gameState.getState().phase !== PHASES.LOADING) return;
    gameState.setCourse(course);
    gameState.setPhase(PHASES.PAUSED);
  } catch (error) {
    // A cancelled load (dispose, hot reload) is not a failure.
    if (signal.aborted) return;
    if (error instanceof CourseLoadError) {
      gameState.fail(error.errorKey);
      return;
    }
    gameState.fail("unexpected-error");
    throw error;
  }
}

export function startGame(root) {
  const loading = new AbortController();
  let requestLock = null;
  const ui = createGameUi(root, gameState, {
    onResume({ difficulty }) {
      if (!gameState.getState().progress) gameState.startRun({ difficulty });
      requestLock();
    },
    onClosePuzzle: () => requestLock(),
  });
  let sceneParts = [];

  // Reverse order of creation, without mutating the list.
  function disposeScene() {
    for (const part of sceneParts.toReversed()) part.dispose();
    sceneParts = [];
  }

  function dispose() {
    loading.abort();
    disposeScene();
    ui.dispose();
  }

  if (!isWebGLAvailable()) {
    gameState.fail("webgl-unavailable");
    return { dispose };
  }

  try {
    const built = buildScene(root, ui);
    sceneParts = built.parts;
    requestLock = built.requestLock;
  } catch (error) {
    // Keep the UI alive so the player sees why the game did not start.
    gameState.fail("scene-init-failed");
    disposeScene();
    throw error;
  }

  loadCourseIntoState(loading.signal);
  return { dispose };
}
