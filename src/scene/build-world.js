import { PerspectiveCamera, Scene } from "three";
import { buildColliders, hallBounds } from "../game/colliders.js";
import { createDoorAnimation } from "../game/door-animation.js";
import { el } from "../ui/dom.js";
import { createControls } from "./controls.js";
import { createRenderer } from "./renderer.js";
import { createCompanion } from "./robot-companion.js";
import { createHall } from "./temple/hall.js";
import { createProps } from "./temple/props/create-props.js";
import { createFrameHandler } from "./world-frame.js";

const FIELD_OF_VIEW = 70;
const EYE_HEIGHT = 1.7;
const DOOR_OPENING_SECONDS = 2.5;

function createCamera() {
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.y = EYE_HEIGHT;
  return camera;
}

function createScene(hall, props) {
  const scene = new Scene();
  scene.add(hall.object, props.object);
  scene.background = hall.background;
  scene.fog = hall.fog;
  return scene;
}

// The renderer loop and the player's controls, wired to the per-frame handler.
function startLoopAndControls({ container, hall, props, companion, universe, callbacks }) {
  const door = createDoorAnimation(DOOR_OPENING_SECONDS);
  let controls = null;
  const frame = createFrameHandler({ getControls: () => controls, hall, props, door, universe, callbacks });
  const renderer = createRenderer({
    container,
    scene: createScene(hall, props),
    camera: createCamera(),
    companion,
    onFrame: frame.onFrame,
    onContextLost: callbacks.onContextLost,
  });
  controls = createControls({
    camera: renderer.camera,
    element: renderer.domElement,
    bounds: hallBounds(universe.hall),
    colliders: buildColliders(universe),
    onLockChange: callbacks.onLockChange,
    onLockError: callbacks.onLockError,
    onInteract: () => callbacks.onInteract(frame.getTarget()),
    onInventory: callbacks.onInventory,
  });
  return { renderer, controls, door };
}

// Builds the whole 3D side for a universe. Everything created is released by the returned dispose(),
// and also if the build itself fails halfway.
export async function buildWorld({ root, universe, callbacks, signal }) {
  const container = el("div", { className: "game-canvas" });
  root.prepend(container);
  const parts = [{ dispose: () => container.remove() }];
  const dispose = () => {
    for (const part of parts.toReversed()) part.dispose();
    parts.length = 0;
  };

  try {
    const hall = createHall(universe);
    parts.push(hall);
    const props = await createProps({ universe, materials: hall.materials, signal });
    parts.push(props);
    const companion = createCompanion(window.matchMedia("(prefers-reduced-motion: reduce)"));
    parts.push(companion);
    const { renderer, controls, door } = startLoopAndControls({ container, hall, props, companion, universe, callbacks });
    parts.push(renderer, controls);
    const resetPose = () => controls.setPose(universe.start.x, universe.start.z, universe.start.yaw);
    resetPose();

    return {
      controls,
      props,
      dispose,
      openDoor: door.start,
      // Back to the start of a run: player at the entrance, door closed.
      reset() {
        door.reset();
        companion.reset();
        props.setDoorOpen(0);
        resetPose();
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
