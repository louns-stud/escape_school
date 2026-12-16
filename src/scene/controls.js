import { stepPosition } from "../game/movement.js";

const LOOK_SENSITIVITY = 0.0022;
const MAX_PITCH = Math.PI / 2 - 0.05;

// Physical key codes: KeyW/KeyA/KeyS/KeyD sit where Z/Q/S/D are on an AZERTY keyboard.
const KEY_ACTIONS = Object.freeze({
  KeyW: "forward",
  ArrowUp: "forward",
  KeyS: "backward",
  ArrowDown: "backward",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
});

export function createControls({ camera, element, bounds, onLockChange, onLockError }) {
  camera.rotation.order = "YXZ";
  let yaw = 0;
  let pitch = 0;
  let locked = false;
  const input = { forward: false, backward: false, left: false, right: false };

  function releaseKeys() {
    for (const action of Object.keys(input)) input[action] = false;
  }

  function handleMouseMove(event) {
    if (!locked) return;
    yaw -= event.movementX * LOOK_SENSITIVITY;
    pitch = Math.min(Math.max(pitch - event.movementY * LOOK_SENSITIVITY, -MAX_PITCH), MAX_PITCH);
    camera.rotation.set(pitch, yaw, 0);
  }

  function handleKey(event, pressed) {
    const action = KEY_ACTIONS[event.code];
    if (!action || !locked) return;
    input[action] = pressed;
    // Arrow keys would otherwise scroll the page.
    event.preventDefault();
  }

  const handleKeyDown = (event) => handleKey(event, true);
  const handleKeyUp = (event) => handleKey(event, false);

  function handleLockChange() {
    locked = document.pointerLockElement === element;
    if (!locked) releaseKeys();
    onLockChange(locked);
  }

  document.addEventListener("mousemove", handleMouseMove);
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  document.addEventListener("pointerlockchange", handleLockChange);
  document.addEventListener("pointerlockerror", onLockError);
  window.addEventListener("blur", releaseKeys);

  function requestLock() {
    // Recent browsers return a promise that rejects when the request is refused.
    const request = element.requestPointerLock();
    request?.catch(onLockError);
  }

  function update(deltaSeconds) {
    if (locked) stepPosition(camera.position, yaw, input, deltaSeconds, bounds);
  }

  function dispose() {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("keydown", handleKeyDown);
    document.removeEventListener("keyup", handleKeyUp);
    document.removeEventListener("pointerlockchange", handleLockChange);
    document.removeEventListener("pointerlockerror", onLockError);
    window.removeEventListener("blur", releaseKeys);
    if (document.pointerLockElement === element) document.exitPointerLock();
  }

  return { requestLock, update, dispose };
}
