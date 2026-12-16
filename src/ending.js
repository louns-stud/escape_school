import { getSummary } from "./game/progress.js";
import { PHASES } from "./game/state.js";

// The end of a run: once the last puzzle is solved and the player is back in the game, the door opens;
// when it has finished opening, the victory screen shows. A pause in between only delays the victory.
export function createEnding({ state, ui, getWorld }) {
  let doorStarted = false;
  let victoryPending = false;

  function startVictory() {
    victoryPending = false;
    state.startVictory();
  }

  return {
    onState(current, previous) {
      const world = getWorld();
      if (!world) return;
      if (previous.progress && !current.progress) {
        // A new run begins from the start menu: entrance, closed door.
        doorStarted = false;
        victoryPending = false;
        world.reset();
        return;
      }
      if (current.phase !== PHASES.PLAYING || !current.progress) return;
      if (victoryPending) {
        startVictory();
      } else if (!doorStarted && getSummary(current.course, current.progress).completed) {
        doorStarted = true;
        world.openDoor();
        ui.showNotice("door-opening");
      }
    },
    onDoorOpened() {
      if (state.getState().phase === PHASES.PLAYING) startVictory();
      else victoryPending = true;
    },
  };
}
