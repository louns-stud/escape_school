import { createProgressBar } from "../ui/progress-bar.js";
import { el } from "./dom.js";

export function button(label, variant, extra = {}) {
  return el("button", { className: `btn btn--${variant}`, text: label, attrs: { type: "button", ...extra } });
}

export function progress(label, value) {
  const bar = createProgressBar(label);
  bar.setLabel(label);
  bar.set(value, `${value} %`);
  return bar.element;
}

export function badge(label, variant) {
  return el("span", { className: `badge badge--${variant}`, text: label });
}

export function card(item) {
  const modifiers = { interactive: "card--interactive", active: "card--active", raised: "card--raised" };
  const attrs = item.state === "interactive" ? { tabindex: "0" } : {};
  return el("article", { className: `card ${modifiers[item.state] ?? ""}`.trim(), attrs }, [
    el("h3", { className: "card__title", text: item.title }),
    el("p", { className: "card__text", text: item.text }),
  ]);
}
