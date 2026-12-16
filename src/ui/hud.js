import { PHASES } from "../game/state.js";
import { HUD, NOTICES } from "../content/fr.js";
import { el } from "./dom.js";

const NOTICE_DURATION_MS = 3500;

export function createHud(root, state) {
  const crosshair = el("div", { className: "hud__crosshair", attrs: { role: "img", "aria-label": HUD.crosshair } });
  const hint = el("p", { className: "hud__hint", text: HUD.hint });
  const notice = el("p", { className: "hud__notice", attrs: { role: "status", hidden: "" } });
  const hud = el("div", { className: "hud" }, [crosshair, hint, notice]);
  root.append(hud);
  let noticeTimer = null;

  function render({ phase }) {
    hud.hidden = phase !== PHASES.PLAYING;
  }

  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    showNotice(key) {
      notice.textContent = NOTICES[key] ?? "";
      notice.hidden = false;
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => {
        notice.hidden = true;
      }, NOTICE_DURATION_MS);
    },
    dispose() {
      clearTimeout(noticeTimer);
      unsubscribe();
      hud.remove();
    },
  };
}
