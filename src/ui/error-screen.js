import { PHASES } from "../game/state.js";
import { ERRORS } from "../content/fr.js";
import { el } from "./dom.js";

export function createErrorScreen(root, state) {
  const message = el("p");
  const reload = el("button", { className: "btn btn--primary", text: ERRORS.reload, attrs: { type: "button" } });
  reload.addEventListener("click", () => window.location.reload());

  const card = el("div", { className: "card overlay__card" }, [
    el("h1", { text: ERRORS.title }),
    message,
    reload,
  ]);
  const screen = el("div", { className: "overlay", attrs: { role: "alert", hidden: "" } }, [card]);
  root.append(screen);

  function render({ phase, errorKey }) {
    const visible = phase === PHASES.ERROR;
    screen.hidden = !visible;
    if (visible) {
      message.textContent = ERRORS.messages[errorKey] ?? ERRORS.fallback;
      reload.focus();
    }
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
