import { BOT } from "../content/robot-fr.js";
import { MENU, PUZZLE } from "../content/fr.js";
import { el } from "./dom.js";

function button(label, variant, attrs = {}) {
  return el("button", { className: `btn btn--${variant}`, text: label, attrs: { type: "button", ...attrs } });
}

// Static structure of the puzzle window; puzzle-window.js fills it in and keeps it up to date.
export function createPuzzleLayout() {
  const parts = {
    title: el("h1", { attrs: { id: "puzzle-title", tabindex: "-1" } }),
    chips: el("div", { className: "puzzle__chips" }),
    meta: el("p", { className: "puzzle__meta" }),
    objective: el("p", { className: "overlay__note" }),
    prompt: el("p", { className: "puzzle__prompt" }),
    body: el("div", { className: "puzzle__body" }),
    hintBox: el("p", { className: "puzzle__hint", attrs: { hidden: "" } }),
    feedbackBox: el("div", { attrs: { role: "status" } }),
    resultBox: el("div", { className: "puzzle__result", attrs: { hidden: "" } }),
    lockNotice: el("p", { className: "alert alert--error", text: MENU.lockDenied, attrs: { role: "alert", hidden: "" } }),
    submit: button(PUZZLE.submit, "primary", { type: "submit" }),
    hintButton: button(PUZZLE.hint, "secondary"),
    robot: button(BOT.open(), "secondary"),
    closeButton: button(PUZZLE.close, "ghost"),
  };
  const actions = el("div", { className: "puzzle__actions" }, [parts.submit, parts.hintButton]);
  parts.form = el("form", { className: "puzzle__form", attrs: { novalidate: "" } }, [parts.body, actions]);

  const card = el("div", { className: "card overlay__card puzzle" }, [
    parts.chips,
    parts.meta,
    parts.title,
    parts.objective,
    parts.prompt,
    parts.form,
    parts.hintBox,
    parts.feedbackBox,
    parts.resultBox,
    parts.lockNotice,
    parts.robot,
    parts.closeButton,
  ]);
  parts.overlay = el(
    "div",
    { className: "overlay overlay--scroll", attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "puzzle-title", hidden: "" } },
    [card],
  );
  return parts;
}
