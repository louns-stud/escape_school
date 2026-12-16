import { DirectionalLight, HemisphereLight, OrthographicCamera, Scene } from "three";
import { createDisposer } from "./procedural/disposer.js";
import { PALETTE } from "./procedural/palette.js";
import { createFlight } from "./robot-flight.js";
import { buildRobot } from "./robot-model.js";

function lightCompanion(scene, track) {
  const sky = track(new HemisphereLight(PALETTE.ROBOT_LIGHT, PALETTE.SANDSTONE, 1.65));
  const key = track(new DirectionalLight(PALETTE.SAND, 2.2));
  key.position.set(-3, 5, 4);
  const rim = track(new DirectionalLight(PALETTE.ROBOT_LIGHT, 2.7));
  rim.position.set(3, 2, -3);
  scene.add(sky, key, rim);
}

// An independent foreground projection keeps the robot small at the edge of wide and narrow views.
export function createCompanion(motionPreference) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 20);
  camera.position.z = 8;
  const disposer = createDisposer();
  const robot = buildRobot(disposer.track);
  scene.add(robot.object);
  lightCompanion(scene, disposer.track);
  const flight = createFlight();
  let time = 0;
  let scale = 1;
  let anchor = 0;

  function resize(aspect) {
    camera.left = -5 * aspect;
    camera.right = 5 * aspect;
    camera.updateProjectionMatrix();
    scale = Math.min(0.9, aspect * 0.82);
    anchor = camera.right - 2.05 * scale;
    robot.object.scale.setScalar(scale);
  }

  function update(view, delta) {
    const reduced = motionPreference.matches;
    flight.update(view, delta, reduced);
    time = reduced ? 0 : time + delta;
    const sway = Math.sin(time * 1.45);
    const lift = Math.sin(time * 2.65);
    const x = anchor + scale * (flight.lateral + 0.08 * sway);
    const y = -2.18 + scale * (flight.vertical + 0.13 * lift);
    robot.object.position.set(x, y, 0);
    robot.object.rotation.set(-0.15 + flight.forward * 0.32, -0.37 + sway * 0.1, 0.06 + flight.lateral * 0.36);
    robot.animate(time, flight.forward);
  }

  return { scene, camera, update, resize, reset: flight.reset, dispose: disposer.dispose };
}
