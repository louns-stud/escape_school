import { PUZZLE } from "../content/fr.js";
import { el } from "./dom.js";

// Each form returns { element, getAnswer, isReady, focus }. onChange fires when the answer changes.

function createChoiceForm(view, onChange) {
  const name = `choice-${view.id}`;
  const options = view.choices.map((choice) => {
    const input = el("input", { attrs: { type: "radio", name, value: choice.id } });
    return el("label", { className: "choice" }, [input, el("span", { text: choice.label })]);
  });
  const element = el("fieldset", { className: "choice-group" }, [
    el("legend", { className: "visually-hidden", text: PUZZLE.chooseLegend }),
    ...options,
  ]);
  element.addEventListener("change", onChange);
  const selected = () => element.querySelector("input:checked");

  return {
    element,
    getAnswer: () => selected()?.value ?? null,
    isReady: () => selected() !== null,
    focus: () => element.querySelector("input")?.focus(),
  };
}

function stepRow(step, index, count, move) {
  const button = (direction, symbol, label, disabled) => {
    const node = el("button", {
      className: "btn btn--ghost btn--icon",
      text: symbol,
      attrs: { type: "button", "aria-label": label, "data-direction": direction },
    });
    node.disabled = disabled;
    node.addEventListener("click", () => move(index, direction === "up" ? -1 : 1, direction));
    return node;
  };
  return el("li", { className: "order-item" }, [
    el("span", { className: "order-item__number", text: String(index + 1), attrs: { "aria-hidden": "true" } }),
    el("span", { className: "order-item__label", text: step.label }),
    button("up", "↑", PUZZLE.moveUp(step.label), index === 0),
    button("down", "↓", PUZZLE.moveDown(step.label), index === count - 1),
  ]);
}

function createOrderForm(view, onChange) {
  let steps = [...view.steps];
  const list = el("ol", { className: "order-list" });
  const element = el("div", {}, [el("p", { className: "overlay__note", text: PUZZLE.orderHelp }), list]);

  function render() {
    list.replaceChildren(...steps.map((step, index) => stepRow(step, index, steps.length, move)));
  }

  function move(index, delta, direction) {
    const target = index + delta;
    [steps[index], steps[target]] = [steps[target], steps[index]];
    render();
    // Keep keyboard focus on the moved step; fall back to the other arrow at the list edges.
    const row = list.children[target];
    (row.querySelector(`[data-direction="${direction}"]:not(:disabled)`) ?? row.querySelector("button:not(:disabled)")).focus();
    onChange();
  }

  render();
  return {
    element,
    getAnswer: () => steps.map((step) => step.id),
    isReady: () => true,
    focus: () => list.querySelector("button:not(:disabled)")?.focus(),
  };
}

function createTextForm(view, onChange) {
  const id = `text-${view.id}`;
  const input = el("input", {
    className: "field__input",
    attrs: { id, type: "text", autocomplete: "off", placeholder: PUZZLE.textPlaceholder },
  });
  input.addEventListener("input", onChange);
  const element = el("div", { className: "field" }, [el("label", { className: "field__label", text: PUZZLE.textLabel, attrs: { for: id } }), input]);

  return {
    element,
    getAnswer: () => input.value,
    isReady: () => input.value.trim() !== "",
    focus: () => input.focus(),
  };
}

const BUILDERS = { choice: createChoiceForm, order: createOrderForm, text: createTextForm };

export function createPuzzleForm(view, onChange) {
  return BUILDERS[view.type](view, onChange);
}
