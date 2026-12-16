import { el } from "../ui/dom.js";

export { el };

export function section(id, title, intro, body) {
  const heading = el("h2", { text: title, attrs: { id: `${id}-title` } });
  const lead = el("p", { className: "showcase__intro", text: intro });
  return el("section", { className: "showcase__section", attrs: { "aria-labelledby": `${id}-title` } }, [
    heading,
    lead,
    body,
  ]);
}
