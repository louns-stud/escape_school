import { MENU } from "../content/fr.js";
import { createErrorScreen } from "./error-screen.js";
import { createHud } from "./hud.js";
import { createLoadingScreen } from "./loading-screen.js";
import { createPauseMenu } from "./pause-menu.js";
import { createPuzzleWindow } from "./puzzle-window.js";
import { createStatsPanel } from "./stats-panel.js";

export function createGameUi(root, state, { onResume, onClosePuzzle }) {
  const hud = createHud(root, state);
  const pauseMenu = createPauseMenu(root, state, { onResume });
  const puzzleWindow = createPuzzleWindow(root, state, { onClose: onClosePuzzle });
  const parts = [
    createLoadingScreen(root, state),
    hud,
    createStatsPanel(root, state),
    pauseMenu,
    puzzleWindow,
    createErrorScreen(root, state),
  ];

  return {
    showLockError() {
      pauseMenu.showLockError();
      puzzleWindow.showLockError();
    },
    showNotice: (key) => hud.showNotice(key),
    showMessage: (text) => hud.showMessage(text),
    showPrompt: (text) => hud.showPrompt(text),
    showWarning: (key) => pauseMenu.showWarning(key === "model-fallback" ? MENU.modelFallback : ""),
    dispose() {
      for (const part of parts) part.dispose();
    },
  };
}
