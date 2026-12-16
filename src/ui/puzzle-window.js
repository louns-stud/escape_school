import { BOT } from "../content/robot-fr.js";
import { getPuzzleView, getSummary } from "../game/progress.js";
import { PHASES } from "../game/state.js";
import { PUZZLE, STATS } from "../content/fr.js";
import { el } from "./dom.js";
import { buildFeedback, buildResult } from "./puzzle-feedback.js";
import { createPuzzleForm } from "./puzzle-forms.js";
import { createPuzzleLayout } from "./puzzle-layout.js";

function updateChips(layout, summary) {
  const level = STATS.level(summary.level.number, summary.level.name);
  layout.chips.replaceChildren(
    el("span", { className: "badge badge--status", text: PUZZLE.hp(summary.hp) }),
    el("span", { className: "badge badge--status", text: PUZZLE.xp(summary.xp) }),
    el("span", { className: "badge badge--neutral", text: level }),
  );
}

function updateHint(layout, view) {
  layout.hintButton.disabled = !view.hintAvailable;
  layout.hintButton.textContent = view.hintAvailable || view.hint ? PUZZLE.hint : PUZZLE.hintUnavailable;
  layout.hintButton.hidden = Boolean(view.hint);
  layout.hintBox.hidden = !view.hint;
  layout.hintBox.textContent = view.hint ? `${PUZZLE.hintTitle} : ${view.hint}` : "";
}

// Brings everything that can change after an answer or a hint up to date.
function updateDynamic(layout, { view, summary, form, lastResult }) {
  const solved = view.status === "solved";
  updateChips(layout, summary);
  updateHint(layout, view);
  layout.form.hidden = solved;
  layout.submit.disabled = !form.isReady();
  layout.resultBox.hidden = !solved;
  layout.resultBox.replaceChildren(...(solved ? buildResult(view, summary) : []));
  layout.feedbackBox.replaceChildren(...(lastResult ? [buildFeedback(lastResult)] : []));
}

function fillStatic(layout, view) {
  layout.lockNotice.hidden = true;
  layout.title.textContent = view.title;
  layout.meta.textContent = `${view.location} · ${PUZZLE.typeLabels[view.type]}`;
  layout.objective.textContent = view.objective;
  layout.prompt.textContent = view.prompt;
}

function bindActions(layout, { state, onClose, refresh, getForm, setResult }) {
  layout.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = getForm();
    if (!form.isReady()) return;
    const result = state.submitAnswer(form.getAnswer());
    setResult(result);
    refresh();
    if (result.status === "correct") layout.closeButton.focus();
  });
  layout.hintButton.addEventListener("click", () => {
    state.useHint();
    refresh();
  });
  layout.closeButton.addEventListener("click", () => {
    layout.lockNotice.hidden = true;
    onClose();
  });
}

export function createPuzzleWindow(root, state, { onClose, onRobot }) {
  const layout = createPuzzleLayout();
  layout.robot.onclick = onRobot;
  root.append(layout.overlay);
  let shown = null; // { puzzleId, form } for the puzzle currently on screen
  let lastResult = null;

  function openFresh(view) {
    lastResult = null;
    fillStatic(layout, view);
    const form = createPuzzleForm(view, refresh);
    shown = { puzzleId: view.id, form };
    layout.body.replaceChildren(form.element);
    layout.title.focus();
  }

  function refresh() {
    const { phase, course, progress, activePuzzleId } = state.getState();
    layout.overlay.hidden = phase !== PHASES.PUZZLE;
    if (layout.overlay.hidden) {
      shown = null;
      return;
    }
    const view = getPuzzleView(course, progress, activePuzzleId);
    if (shown?.puzzleId !== view.id) openFresh(view);
    updateDynamic(layout, { view, summary: getSummary(course, progress), form: shown.form, lastResult });
  }

  bindActions(layout, {
    state,
    onClose,
    refresh,
    getForm: () => shown.form,
    setResult(result) {
      lastResult = result;
    },
  });

  refresh();
  const unsubscribe = state.subscribe(refresh);

  return {
    setRobotName(name) {
      layout.robot.textContent = BOT.open(name);
    },
    showLockError() {
      layout.lockNotice.hidden = false;
    },
    dispose() {
      unsubscribe();
      layout.overlay.remove();
    },
  };
}
