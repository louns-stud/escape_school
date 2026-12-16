import { stepPosition } from "../game/movement.js";

const INTERACT_KEY = "KeyE";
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

function createInputTracker(isLocked, onInteract) {
  const input = { forward: false, backward: false, left: false, right: false };

  function release() {
    for (const action of Object.keys(input)) input[action] = false;
  }

  function handleKey(event, pressed) {
    if (event.code === INTERACT_KEY && pressed && !event.repeat && isLocked()) onInteract();
    const action = KEY_ACTIONS[event.code];
    if (!action || !isLocked()) return;
    input[action] = pressed;
    // Arrow keys would otherwise scroll the page.
    event.preventDefault();
  }

  return {
    input,
    release,
    handleKeyDown: (event) => handleKey(event, true),
    handleKeyUp: (event) => handleKey(event, false),
  };
}

export function createControls({ camera, element, bounds, colliders, onLockChange, onLockError, onInteract }) {
  camera.rotation.order = "YXZ";
  let yaw = 0;
  let pitch = 0;
  let locked = false;
  const keys = createInputTracker(() => locked, onInteract);

  function handleMouseMove(event) {
    if (!locked) return;
    yaw -= event.movementX * LOOK_SENSITIVITY;
    pitch = Math.min(Math.max(pitch - event.movementY * LOOK_SENSITIVITY, -MAX_PITCH), MAX_PITCH);
    camera.rotation.set(pitch, yaw, 0);
  }

  function handleLockChange() {
    locked = document.pointerLockElement === element;
    if (!locked) keys.release();
    onLockChange(locked);
  }

  const listeners = [
    [document, "mousemove", handleMouseMove],
    [document, "keydown", keys.handleKeyDown],
    [document, "keyup", keys.handleKeyUp],
    [document, "pointerlockchange", handleLockChange],
    [document, "pointerlockerror", onLockError],
    [window, "blur", keys.release],
  ];
  for (const [target, type, handler] of listeners) target.addEventListener(type, handler);

  function requestLock() {
    // Recent browsers return a promise that rejects when the request is refused.
    const request = element.requestPointerLock();
    request?.catch(onLockError);
  }

  // Reused object: the pose is read every frame and must not allocate.
  const pose = { x: 0, z: 0, yaw: 0 };

  function getPose() {
    pose.x = camera.position.x;
    pose.z = camera.position.z;
    pose.yaw = yaw;
    return pose;
  }

  function setPose(x, z, newYaw) {
    camera.position.x = x;
    camera.position.z = z;
    yaw = newYaw;
    pitch = 0;
    camera.rotation.set(0, yaw, 0);
  }

  function releaseLock() {
    if (document.pointerLockElement === element) document.exitPointerLock();
  }

  function update(deltaSeconds) {
    if (locked) stepPosition(camera.position, yaw, keys.input, deltaSeconds, bounds, colliders);
  }

  function dispose() {
    for (const [target, type, handler] of listeners) target.removeEventListener(type, handler);
    releaseLock();
  }

  return { requestLock, releaseLock, getPose, setPose, update, dispose };
}
