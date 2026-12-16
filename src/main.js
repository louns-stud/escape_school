import "./styles/load-platform-styles.js";
import { startGame } from "./app.js";
import { gameState } from "./game/state.js";

const game = startGame(document.getElementById("app"));

// On a hot reload, release the WebGL context and listeners, and let the next game start from loading.
import.meta.hot?.dispose(() => {
  game.dispose();
  gameState.reset();
});
import.meta.hot?.accept();
