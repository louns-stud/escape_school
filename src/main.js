import "./styles/load-platform-styles.js";
import { startGame } from "./app.js";

const game = startGame(document.getElementById("app"));

// Release the WebGL context and listeners when Vite hot-reloads this module.
import.meta.hot?.dispose(() => game.dispose());
