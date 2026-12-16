import { getSummary } from "../game/progress.js";
import { PHASES } from "../game/state.js";
import { VICTORY } from "../content/fr.js";
import { el } from "./dom.js";
import { skillBars } from "./puzzle-feedback.js";

export function createVictoryScreen(root, state, { onReplay }) {
  const level = el("p", { className: "puzzle__prompt" });
  const skills = el("div");
  const items = el("ul", { className: "bag__list" });
  const replay = el("button", { className: "btn btn--primary", text: VICTORY.replay, attrs: { type: "button" } });
  const title = el("h1", { text: VICTORY.title, attrs: { id: "victory-title", tabindex: "-1" } });
  const card = el("div", { className: "card overlay__card puzzle" }, [
    title,
    el("p", { text: VICTORY.text }),
    level,
    el("h2", { text: VICTORY.skillsTitle }),
    skills,
    el("h2", { text: VICTORY.itemsTitle }),
    items,
    replay,
  ]);
  const overlay = el(
    "div",
    { className: "overlay overlay--scroll", attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "victory-title", hidden: "" } },
    [card],
  );
  root.append(overlay);
  let wasOpen = false;

  function render({ phase, course, progress }) {
    const open = phase === PHASES.VICTORY;
    overlay.hidden = !open;
    if (open) {
      const summary = getSummary(course, progress);
      level.textContent = VICTORY.level(summary.level.number, summary.level.name, summary.xp);
      skills.replaceChildren(skillBars(summary.skills));
      items.replaceChildren(
        ...summary.inventory.map((item) => el("li", { className: "bag__item" }, [el("strong", { text: item.name })])),
      );
      if (!wasOpen) title.focus();
    }
    wasOpen = open;
  }

  replay.addEventListener("click", onReplay);
  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    dispose() {
      unsubscribe();
      overlay.remove();
    },
  };
}
