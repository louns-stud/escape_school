import { PHASES } from "../game/state.js";
import { LOADING } from "../content/fr.js";
import { el } from "./dom.js";

export function createLoadingScreen(root, state) {
  const card = el("div", { className: "card overlay__card" }, [el("p", { text: LOADING.text })]);
  const screen = el("div", { className: "overlay", attrs: { role: "status" } }, [card]);
  root.append(screen);

  function render({ phase }) {
    screen.hidden = phase !== PHASES.LOADING;
  }

  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    dispose() {
      unsubscribe();
      screen.remove();
    },
  };
}
