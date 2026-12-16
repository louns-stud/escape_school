import { el } from "./dom.js";

export function button(label, variant, extra = {}) {
  return el("button", { className: `btn btn--${variant}`, text: label, attrs: { type: "button", ...extra } });
}

export function progress(label, value) {
  const bar = el("div", { className: "progress__bar" });
  const track = el(
    "div",
    {
      className: "progress__track",
      attrs: { role: "progressbar", "aria-label": label, "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(value) },
    },
    [bar],
  );
  const head = el("div", { className: "progress__head" }, [
    el("span", { text: label }),
    el("span", { className: "progress__value", text: `${value} %` }),
  ]);
  return el("div", { className: "progress", vars: { "--progress": `${value}%` } }, [head, track]);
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
