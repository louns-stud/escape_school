import { el, section } from "./dom.js";
import { PALETTE, TYPOGRAPHY } from "./content.js";

function swatch(color) {
  const label = el("div", { className: "swatch__label" }, [
    el("strong", { text: color.name }),
    el("code", { text: `${color.hex} · ${color.token}` }),
    el("span", { text: color.role }),
  ]);
  const chip = el("div", { className: "swatch__chip", vars: { "--swatch": `var(${color.token})` } });
  return el("li", { className: "swatch" }, [chip, label]);
}

export function paletteSection() {
  const list = el("ul", { className: "swatch-grid" }, PALETTE.map(swatch));
  return section(
    "palette",
    "Palette officielle",
    "Six couleurs, jamais à la même intensité : navy et bleu nuit dominent, cyan pour l'interactif, ambre rare.",
    list,
  );
}

export function typographySection() {
  const body = el("div", { className: "card" }, [
    el("p", { className: "type-title", text: TYPOGRAPHY.titleSample }),
    el("p", { text: TYPOGRAPHY.bodySample }),
  ]);
  return section("typography", "Typographie", "Rajdhani pour les titres, Inter pour la lecture.", body);
}
