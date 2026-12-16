import { PerspectiveCamera, Scene } from "three";
import { gameState, PHASES } from "./game/state.js";
import { createControls } from "./scene/controls.js";
import { createRenderer } from "./scene/renderer.js";
import { createRoom } from "./scene/room.js";
import { isWebGLAvailable } from "./scene/webgl-check.js";
import { createErrorScreen } from "./ui/error-screen.js";
import { el } from "./ui/dom.js";

const FIELD_OF_VIEW = 70;
const EYE_HEIGHT = 1.7;

// Losing pointer lock (Escape, alt-tab) pauses the game; gaining it resumes play.
function syncPhaseWithLock(locked) {
  const { phase } = gameState.getState();
  if (locked && phase === PHASES.PAUSED) gameState.setPhase(PHASES.PLAYING);
  else if (!locked && phase === PHASES.PLAYING) gameState.setPhase(PHASES.PAUSED);
}

export function startGame(root) {
  const errorScreen = createErrorScreen(root, gameState);
  const disposables = [];

  // Reverse order of creation, without mutating the list.
  function disposeScene() {
    for (const item of disposables.toReversed()) item.dispose();
    disposables.length = 0;
  }

  function dispose() {
    disposeScene();
    errorScreen.dispose();
  }

  if (!isWebGLAvailable()) {
    gameState.fail("webgl-unavailable");
    return { dispose };
  }

  try {
    const container = el("div", { className: "game-canvas" });
    root.prepend(container);
    const scene = new Scene();
    const room = createRoom();
    scene.add(room.object);
    disposables.push(room);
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
      onLockError: () => gameState.setPhase(PHASES.PAUSED),
    });
    disposables.push({ dispose: () => container.remove() }, renderer, controls);
    gameState.setPhase(PHASES.PAUSED);
  } catch (error) {
    // Keep the error screen alive so the player sees why the game did not start.
    gameState.fail("scene-init-failed");
    disposeScene();
    throw error;
  }

  return { dispose };
}
