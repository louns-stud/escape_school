import { el, section } from "./dom.js";
import { UNIVERSE } from "./content.js";
import { badge, button, progress } from "./parts.js";

export function universeSection() {
  const scene = el("div", { className: "universe-demo", attrs: { "data-universe": "archaeology" } }, [
    badge(UNIVERSE.badge, "reward"),
    el("h3", { text: UNIVERSE.title }),
    el("p", { text: UNIVERSE.text }),
    progress(UNIVERSE.progressLabel, UNIVERSE.progressValue),
    el("div", { className: "row" }, [button(UNIVERSE.primary, "primary"), button(UNIVERSE.secondary, "ghost")]),
  ]);
  return section("universe", "Plateforme et univers de jeu", UNIVERSE.intro, scene);
}
