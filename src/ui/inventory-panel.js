import { getSummary } from "../game/progress.js";
import { PHASES } from "../game/state.js";
import { INVENTORY } from "../content/fr.js";
import { el } from "./dom.js";

function itemCard(item) {
  return el("li", { className: "bag__item" }, [
    el("strong", { text: item.name }),
    el("span", { className: "overlay__note", text: item.description }),
  ]);
}

export function createInventoryPanel(root, state, { onClose }) {
  const title = el("h1", { text: INVENTORY.title, attrs: { id: "bag-title", tabindex: "-1" } });
  const count = el("p", { className: "overlay__note" });
  const list = el("ul", { className: "bag__list" });
  const empty = el("p", { text: INVENTORY.empty });
  const close = el("button", { className: "btn btn--primary", text: INVENTORY.close, attrs: { type: "button" } });
  const card = el("div", { className: "card overlay__card puzzle" }, [title, count, list, empty, close]);
  const overlay = el(
    "div",
    { className: "overlay overlay--scroll", attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "bag-title", hidden: "" } },
    [card],
  );
  root.append(overlay);
  let wasOpen = false;

  function render({ phase, course, progress }) {
    const open = phase === PHASES.INVENTORY;
    overlay.hidden = !open;
    if (open) {
      const { inventory, totalCount } = getSummary(course, progress);
      list.replaceChildren(...inventory.map(itemCard));
      empty.hidden = inventory.length > 0;
      count.textContent = INVENTORY.count(inventory.length, totalCount);
      if (!wasOpen) title.focus();
    }
    wasOpen = open;
  }

  // Keyboard users close the bag with the key that opened it, or with Escape.
  function handleKey(event) {
    if (!overlay.hidden && (event.code === "KeyI" || event.code === "Escape")) onClose();
  }

  close.addEventListener("click", onClose);
  document.addEventListener("keydown", handleKey);
  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    dispose() {
      unsubscribe();
      document.removeEventListener("keydown", handleKey);
      overlay.remove();
    },
  };
}
