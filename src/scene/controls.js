import { stepPosition } from "../game/movement.js";

const INTERACT_KEY = "KeyE";
const INVENTORY_KEY = "KeyI";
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

function createInputTracker(isLocked, { onInteract, onInventory }) {
  const input = { forward: false, backward: false, left: false, right: false };

  function release() {
    for (const action of Object.keys(input)) input[action] = false;
  }

  function handleKey(event, pressed) {
    if (pressed && !event.repeat && isLocked()) {
      if (event.code === INTERACT_KEY) onInteract();
      else if (event.code === INVENTORY_KEY) onInventory();
    }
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

// Where the player stands and looks. The pose object is reused: it is read every frame and must not allocate.
function createView(camera) {
  camera.rotation.order = "YXZ";
  let yaw = 0;
  let pitch = 0;
  const pose = { x: 0, z: 0, yaw: 0 };

  return {
    get yaw() {
      return yaw;
    },
    turn(movementX, movementY) {
      yaw -= movementX * LOOK_SENSITIVITY;
      pitch = Math.min(Math.max(pitch - movementY * LOOK_SENSITIVITY, -MAX_PITCH), MAX_PITCH);
      camera.rotation.set(pitch, yaw, 0);
    },
    getPose() {
      pose.x = camera.position.x;
      pose.z = camera.position.z;
      pose.yaw = yaw;
      return pose;
    },
    setPose(x, z, newYaw) {
      camera.position.x = x;
      camera.position.z = z;
      yaw = newYaw;
      pitch = 0;
      camera.rotation.set(0, yaw, 0);
    },
  };
}

export function createControls({ camera, element, bounds, colliders, onLockChange, onLockError, onInteract, onInventory }) {
  let locked = false;
  const view = createView(camera);
  const keys = createInputTracker(() => locked, { onInteract, onInventory });

  function handleLockChange() {
    locked = document.pointerLockElement === element;
    if (!locked) keys.release();
    onLockChange(locked);
  }

  const listeners = [
    [document, "mousemove", (event) => locked && view.turn(event.movementX, event.movementY)],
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

  function releaseLock() {
    if (document.pointerLockElement === element) document.exitPointerLock();
  }

  function dispose() {
    for (const [target, type, handler] of listeners) target.removeEventListener(type, handler);
    releaseLock();
  }

  return {
    requestLock,
    releaseLock,
    getPose: view.getPose,
    setPose: view.setPose,
    update(deltaSeconds) {
      if (locked) stepPosition(camera.position, view.yaw, keys.input, deltaSeconds, bounds, colliders);
    },
    dispose,
  };
}
