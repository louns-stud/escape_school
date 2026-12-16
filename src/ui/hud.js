import { PHASES } from "../game/state.js";
import { HUD } from "../content/fr.js";
import { el } from "./dom.js";

export function createHud(root, state) {
  const crosshair = el("div", { className: "hud__crosshair", attrs: { role: "img", "aria-label": HUD.crosshair } });
  const hint = el("p", { className: "hud__hint", text: HUD.hint });
  const hud = el("div", { className: "hud" }, [crosshair, hint]);
  root.append(hud);

  function render({ phase }) {
    hud.hidden = phase !== PHASES.PLAYING;
  }

  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    dispose() {
      unsubscribe();
      hud.remove();
    },
  };
}
