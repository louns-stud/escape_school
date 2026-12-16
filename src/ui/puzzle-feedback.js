import { FEEDBACK, PUZZLE } from "../content/fr.js";
import { CAMP_HP } from "../game/rules.js";
import { el } from "./dom.js";
import { createProgressBar } from "./progress-bar.js";

function alertBox(kind, icon, lines) {
  return el("div", { className: `alert alert--${kind}` }, [
    el("span", { className: "alert__icon", text: icon, attrs: { "aria-hidden": "true" } }),
    el("div", {}, lines.map((line) => el("p", { className: "alert__line", text: line }))),
  ]);
}

// Result of the last answer: success, mistake (with hp lost, partial order) or rejection.
export function buildFeedback(result) {
  if (result.status === "correct") {
    const lines = [FEEDBACK.correct(result.xp)];
    if (result.leveledUp) lines.push(FEEDBACK.levelUp);
    return alertBox("success", "★", lines);
  }
  if (result.status === "incorrect") {
    const lines = [FEEDBACK.incorrect(result.hpLost)];
    if (result.check.placed !== undefined) lines.push(FEEDBACK.placed(result.check.placed, result.check.total));
    if (result.knockedOut) lines.push(FEEDBACK.knockedOut(CAMP_HP));
    return alertBox("error", "⚠", lines);
  }
  return alertBox("error", "⚠", [FEEDBACK.rejected]);
}

export function skillBars(skills) {
  const bars = skills.map((skill) => {
    const bar = createProgressBar(skill.label);
    bar.set(skill.value, `${skill.value} / ${skill.max}`);
    return bar.element;
  });
  return el("div", { className: "stack" }, bars);
}

// Shown once a puzzle is solved: what to remember, the reward, and the course summary at the end.
export function buildResult(view, summary) {
  const nodes = [
    el("h2", { text: PUZZLE.explanationTitle }),
    el("p", { text: view.explanation }),
    el("div", { className: "puzzle__reward" }, [
      el("span", { className: "badge badge--reward", text: PUZZLE.rewardTitle }),
      el("strong", { text: view.reward.name }),
      el("span", { className: "overlay__note", text: view.reward.description }),
    ]),
  ];
  if (summary.completed) {
    nodes.push(el("h2", { text: PUZZLE.completedTitle }), el("p", { text: PUZZLE.completedText }), skillBars(summary.skills));
  }
  return nodes;
}
