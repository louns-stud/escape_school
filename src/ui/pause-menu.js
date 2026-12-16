import { PHASES } from "../game/state.js";
import { CONTROLS, MENU } from "../content/fr.js";
import { el } from "./dom.js";

function controlRow({ keys, alternative, action }) {
  const keyCaps = keys.map((key) => el("kbd", { className: "kbd", text: key }));
  const label = alternative ? el("span", { className: "controls__alt", text: alternative }) : null;
  const term = el("dt", {}, label ? [...keyCaps, label] : keyCaps);
  return [term, el("dd", { text: action })];
}

export function createPauseMenu(root, state, { onResume }) {
  let hasStarted = false;
  const title = el("h1", { attrs: { id: "pause-title" } });
  const action = el("button", { className: "btn btn--primary", attrs: { type: "button" } });
  const lockNotice = el("p", { className: "alert alert--error", text: MENU.lockDenied, attrs: { role: "alert", hidden: "" } });
  const controls = el("dl", { className: "controls" }, CONTROLS.flatMap(controlRow));
  const note = el("p", { className: "overlay__note", text: MENU.qwertyNote });

  const card = el("div", { className: "card overlay__card" }, [
    title,
    el("h2", { className: "overlay__subtitle", text: MENU.controlsTitle }),
    controls,
    note,
    lockNotice,
    action,
  ]);
  const menu = el(
    "div",
    { className: "overlay", attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "pause-title", hidden: "" } },
    [card],
  );
  root.append(menu);

  action.addEventListener("click", () => {
    lockNotice.hidden = true;
    onResume();
  });

  function render({ phase }) {
    if (phase === PHASES.PLAYING) hasStarted = true;
    const visible = phase === PHASES.PAUSED;
    menu.hidden = !visible;
    if (!visible) return;
    title.textContent = hasStarted ? MENU.pauseTitle : MENU.startTitle;
    action.textContent = hasStarted ? MENU.resume : MENU.start;
    action.focus();
  }

  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    showLockError() {
      lockNotice.hidden = false;
    },
    dispose() {
      unsubscribe();
      menu.remove();
    },
  };
}
