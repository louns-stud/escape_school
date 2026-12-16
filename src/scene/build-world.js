import { PerspectiveCamera, Scene } from "three";
import { buildColliders, hallBounds } from "../game/colliders.js";
import { findTarget } from "../game/interaction.js";
import { el } from "../ui/dom.js";
import { createControls } from "./controls.js";
import { createRenderer } from "./renderer.js";
import { createHall } from "./temple/hall.js";
import { createProps } from "./temple/props/create-props.js";

const FIELD_OF_VIEW = 70;
const EYE_HEIGHT = 1.7;

function createCamera() {
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.y = EYE_HEIGHT;
  return camera;
}

function createScene(hall) {
  const scene = new Scene();
  scene.add(hall.object);
  scene.background = hall.background;
  scene.fog = hall.fog;
  return scene;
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
    const scene = createScene(hall);
    scene.add(props.object);
    const camera = createCamera();

    let controls = null;
    let elapsed = 0;
    let target = null;
    // Aim at objects every frame; the callback only fires when the targeted object changes.
    const aim = () => {
      const next = findTarget(controls.getPose(), universe.props);
      if (next === target) return;
      target = next;
      callbacks.onTargetChange(target);
    };
    const renderer = createRenderer({
      container,
      scene,
      camera,
      onFrame(delta) {
        elapsed += delta;
        controls?.update(delta);
        if (controls) aim();
        hall.update(elapsed);
        props.update(elapsed);
      },
      onContextLost: callbacks.onContextLost,
    });
    parts.push(renderer);
    controls = createControls({
      camera,
      element: renderer.domElement,
      bounds: hallBounds(universe.hall),
      colliders: buildColliders(universe),
      onLockChange: callbacks.onLockChange,
      onLockError: callbacks.onLockError,
      onInteract: () => callbacks.onInteract(target),
    });
    parts.push(controls);
    controls.setPose(universe.start.x, universe.start.z, universe.start.yaw);

    return { controls, props, renderer, scene, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
