import { el } from "./dom.js";

export function createProgressBar(label) {
  const labelNode = el("span", { text: label });
  const valueNode = el("span", { className: "progress__value" });
  const bar = el("div", { className: "progress__bar" });
  const track = el(
    "div",
    { className: "progress__track", attrs: { role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" } },
    [bar],
  );
  const element = el("div", { className: "progress" }, [el("div", { className: "progress__head" }, [labelNode, valueNode]), track]);

  return {
    element,
    setLabel(text) {
      labelNode.textContent = text;
      track.setAttribute("aria-label", text);
    },
    set(percent, valueText) {
      element.style.setProperty("--progress", `${percent}%`);
      track.setAttribute("aria-valuenow", String(percent));
      track.setAttribute("aria-valuetext", valueText);
      valueNode.textContent = valueText;
    },
  };
}
