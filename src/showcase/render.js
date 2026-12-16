import { el } from "./dom.js";
import { NAV, PAGE } from "./content.js";
import { paletteSection, typographySection } from "./sections-foundation.js";
import {
  alertsSection,
  badgesSection,
  buttonsSection,
  cardsSection,
  formSection,
  progressSection,
} from "./sections-components.js";
import { universeSection } from "./sections-universe.js";

function header() {
  const links = NAV.map((item, index) => {
    const attrs = { href: item.href, ...(index === 0 ? { "aria-current": "page" } : {}) };
    return el("a", { className: "nav__link", text: item.label, attrs });
  });
  const nav = el("nav", { className: "nav", attrs: { "aria-label": "Navigation principale" } }, [
    el("a", { className: "nav__brand", text: PAGE.brand, attrs: { href: "#" } }),
    ...links,
  ]);
  return el("header", {}, [nav]);
}

function hero() {
  return el("div", { className: "showcase__hero" }, [
    el("h1", { text: PAGE.title }),
    el("p", { className: "showcase__intro", text: PAGE.lead }),
  ]);
}

export function renderShowcase(root) {
  const main = el("main", { className: "showcase", attrs: { id: "content" } }, [
    hero(),
    paletteSection(),
    typographySection(),
    buttonsSection(),
    cardsSection(),
    progressSection(),
    badgesSection(),
    formSection(),
    alertsSection(),
    universeSection(),
  ]);
  const skip = el("a", { className: "skip-link", text: PAGE.skip, attrs: { href: "#content" } });
  root.replaceChildren(skip, header(), main);
}
