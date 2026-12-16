import { createRobotPanel } from "./robot.js";
import { MENU } from "../content/fr.js";
import { createErrorScreen } from "./error-screen.js";
import { createHud } from "./hud.js";
import { createInventoryPanel } from "./inventory-panel.js";
import { createLoadingScreen } from "./loading-screen.js";
import { createMinimap } from "./minimap.js";
import { createPauseMenu } from "./pause-menu.js";
import { createPuzzleWindow } from "./puzzle-window.js";
import { createStatsPanel } from "./stats-panel.js";
import { createVictoryScreen } from "./victory-screen.js";

// Window and screen callbacks: onResume (menu), onClosePanel (puzzle and bag), onReplay (victory).
export function createGameUi(root, state, { onResume, onClosePanel, onReplay, robotOptions }) {
  const robot = createRobotPanel(root, state, {
    ...robotOptions,
    onRename: name => puzzleWindow.setRobotName(name),
  });
  const hud = createHud(root, state);
  const pauseMenu = createPauseMenu(root, state, { onResume });
  const puzzleWindow = createPuzzleWindow(root, state, { onRobot: robot.open, onClose: onClosePanel });
  const parts = [
    createLoadingScreen(root, state),
    robot,
    hud,
    createStatsPanel(root, state),
    pauseMenu,
    puzzleWindow,
    createInventoryPanel(root, state, { onClose: onClosePanel }),
    createVictoryScreen(root, state, { onReplay }),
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
    // The minimap needs the world, which only exists after loading.
    addMinimap(universe, getPose) {
      parts.push(createMinimap(root, state, { universe, getPose }));
    },
    dispose() {
      for (const part of parts) part.dispose();
    },
  };
}
