import { WebGLRenderer } from "three";

const MAX_PIXEL_RATIO = 2;
// A long frame (tab in background) must not teleport the player.
const MAX_DELTA_SECONDS = 0.1;

export function createRenderer({ container, scene, camera, companion, onFrame, onContextLost }) {
  const renderer = new WebGLRenderer({ antialias: true });
  container.append(renderer.domElement);

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    companion.resize(camera.aspect);
  }

  function handleContextLost(event) {
    event.preventDefault();
    onContextLost();
  }

  resize();
  window.addEventListener("resize", resize);
  renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

  let lastTime = performance.now();
  renderer.setAnimationLoop((time) => {
    const delta = Math.min((time - lastTime) / 1000, MAX_DELTA_SECONDS);
    lastTime = time;
    onFrame(delta);
    renderer.render(scene, camera);
    // Keep the companion in the foreground even when the player is right up against a wall.
    companion.update(camera, delta);
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(companion.scene, companion.camera);
    renderer.autoClear = true;
  });

  function dispose() {
    renderer.setAnimationLoop(null);
    window.removeEventListener("resize", resize);
    renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }

  return { domElement: renderer.domElement, camera, dispose };
}
