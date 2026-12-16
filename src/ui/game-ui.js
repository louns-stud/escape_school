import { createErrorScreen } from "./error-screen.js";
import { createHud } from "./hud.js";
import { createLoadingScreen } from "./loading-screen.js";
import { createPauseMenu } from "./pause-menu.js";

export function createGameUi(root, state, { onResume }) {
  const pauseMenu = createPauseMenu(root, state, { onResume });
  const parts = [createLoadingScreen(root, state), createHud(root, state), pauseMenu, createErrorScreen(root, state)];

  return {
    showLockError: pauseMenu.showLockError,
    dispose() {
      for (const part of parts) part.dispose();
    },
  };
}
