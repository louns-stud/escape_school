import { PHASES } from "../game/state.js";
import { CONTROLS, DIFFICULTY, MENU } from "../content/fr.js";
import { el } from "./dom.js";

function controlRow({ keys, alternative, action }) {
  const keyCaps = keys.map((key) => el("kbd", { className: "kbd", text: key }));
  const label = alternative ? el("span", { className: "controls__alt", text: alternative }) : null;
  const term = el("dt", {}, label ? [...keyCaps, label] : keyCaps);
  return [term, el("dd", { text: action })];
}

function difficultyOption([id, option]) {
  const input = el("input", { attrs: { type: "radio", name: "difficulty", value: id } });
  input.checked = id === "easy";
  const text = el("span", {}, [el("strong", { text: option.label }), el("small", { text: option.rule })]);
  return el("label", { className: "choice" }, [input, text]);
}

function createDifficultyPicker() {
  const element = el("fieldset", { className: "choice-group" }, [
    el("legend", { className: "overlay__subtitle", text: DIFFICULTY.title }),
    ...Object.entries(DIFFICULTY.options).map(difficultyOption),
  ]);
  return { element, value: () => element.querySelector("input:checked").value };
}

function buildCard() {
  const title = el("h1", { attrs: { id: "pause-title" } });
  const action = el("button", { className: "btn btn--primary", attrs: { type: "button" } });
  const lockNotice = el("p", { className: "alert alert--error", text: MENU.lockDenied, attrs: { role: "alert", hidden: "" } });
  const warning = el("p", { className: "overlay__note", attrs: { hidden: "" } });
  const difficulty = createDifficultyPicker();
  const card = el("div", { className: "card overlay__card" }, [
    title,
    el("h2", { className: "overlay__subtitle", text: MENU.controlsTitle }),
    el("dl", { className: "controls" }, CONTROLS.flatMap(controlRow)),
    el("p", { className: "overlay__note", text: MENU.qwertyNote }),
    difficulty.element,
    warning,
    lockNotice,
    action,
  ]);
  const attrs = { role: "dialog", "aria-modal": "true", "aria-labelledby": "pause-title", hidden: "" };
  const menu = el("div", { className: "overlay", attrs }, [card]);
  return { menu, title, action, lockNotice, warning, difficulty };
}

export function createPauseMenu(root, state, { onResume }) {
  let hasStarted = false;
  const { menu, title, action, lockNotice, warning, difficulty } = buildCard();
  root.append(menu);

  action.addEventListener("click", () => {
    lockNotice.hidden = true;
    onResume({ difficulty: difficulty.value() });
  });

  function render({ phase, progress }) {
    if (phase === PHASES.PLAYING) hasStarted = true;
    // The difficulty is fixed once the run has started.
    difficulty.element.hidden = Boolean(progress);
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
    showWarning(text) {
      warning.textContent = text;
      warning.hidden = false;
    },
    dispose() {
      unsubscribe();
      menu.remove();
    },
  };
}
