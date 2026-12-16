import { el, section } from "./dom.js";
import { ALERTS, BADGES, BUTTONS, CARDS, FORM, PROGRESS } from "./content.js";
import { badge, button, card, progress } from "./parts.js";

export function buttonsSection() {
  const row = el("div", { className: "row" }, [
    button(BUTTONS.primary, "primary"),
    button(BUTTONS.secondary, "secondary"),
    button(BUTTONS.ghost, "ghost"),
    button(BUTTONS.disabled, "secondary", { disabled: "" }),
  ]);
  return section("buttons", "Boutons", BUTTONS.intro, row);
}

export function cardsSection() {
  return section("cards", "Cartes", CARDS.intro, el("div", { className: "grid" }, CARDS.items.map(card)));
}

export function progressSection() {
  const stack = el("div", { className: "stack" }, PROGRESS.items.map((item) => progress(item.label, item.value)));
  return section("progress", "Progression", PROGRESS.intro, stack);
}

export function badgesSection() {
  const row = el("div", { className: "row" }, [
    badge(BADGES.reward, "reward"),
    badge(BADGES.status, "status"),
    badge(BADGES.neutral, "neutral"),
  ]);
  return section("badges", "Badges", BADGES.intro, row);
}

function field(id, label, options = {}) {
  const input = el("input", {
    className: "field__input",
    attrs: { id, type: "text", ...(options.placeholder ? { placeholder: options.placeholder } : {}), ...(options.attrs ?? {}) },
  });
  if (options.value) input.value = options.value;
  const children = [el("label", { className: "field__label", text: label, attrs: { for: id } }), input];
  if (options.error) {
    children.push(
      el("p", { className: "field__error", attrs: { id: `${id}-error` } }, [
        el("span", { text: "⚠", attrs: { "aria-hidden": "true" } }),
        el("span", { text: options.error }),
      ]),
    );
  }
  return el("div", { className: "field" }, children);
}

export function formSection() {
  const form = el("div", { className: "grid" }, [
    field("team", FORM.label, { placeholder: FORM.placeholder }),
    field("room", FORM.errorLabel, {
      value: FORM.errorValue,
      error: FORM.errorMessage,
      attrs: { "aria-invalid": "true", "aria-describedby": "room-error" },
    }),
  ]);
  return section("form", "Champs", FORM.intro, form);
}

function alert(kind, icon, text) {
  return el("div", { className: `alert alert--${kind}`, attrs: { role: kind === "error" ? "alert" : "status" } }, [
    el("span", { className: "alert__icon", text: icon, attrs: { "aria-hidden": "true" } }),
    el("span", { text }),
  ]);
}

export function alertsSection() {
  const stack = el("div", { className: "stack" }, [
    alert("info", "ℹ", ALERTS.info),
    alert("success", "★", ALERTS.success),
    alert("error", "⚠", ALERTS.error),
  ]);
  return section("alerts", "Messages", "Chaque état porte une icône en plus de la couleur.", stack);
}
