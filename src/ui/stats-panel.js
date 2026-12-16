import { getSummary } from "../game/progress.js";
import { START_HP } from "../game/rules.js";
import { PHASES } from "../game/state.js";
import { STATS } from "../content/fr.js";
import { el } from "./dom.js";
import { createProgressBar } from "./progress-bar.js";

export function createStatsPanel(root, state) {
  const hp = createProgressBar(STATS.hp);
  const xp = createProgressBar("");
  hp.setLabel(STATS.hp);
  const panel = el("div", { className: "stats" }, [hp.element, xp.element]);
  root.append(panel);

  function render({ phase, course, progress }) {
    panel.hidden = phase !== PHASES.PLAYING || !progress;
    if (panel.hidden) return;
    const summary = getSummary(course, progress);
    hp.set(Math.round((summary.hp * 100) / START_HP), STATS.hpValue(summary.hp, START_HP));
    xp.setLabel(STATS.level(summary.level.number, summary.level.name));
    xp.set(summary.level.percent, STATS.xp(summary.xp, summary.level.xpNext));
  }

  render(state.getState());
  const unsubscribe = state.subscribe(render);

  return {
    dispose() {
      unsubscribe();
      panel.remove();
    },
  };
}
