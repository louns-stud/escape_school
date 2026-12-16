export function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  const { className, text, attrs = {}, vars = {} } = options;
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  for (const [name, value] of Object.entries(vars)) node.style.setProperty(name, value);
  node.append(...children);
  return node;
}

export function section(id, title, intro, body) {
  const heading = el("h2", { text: title, attrs: { id: `${id}-title` } });
  const lead = el("p", { className: "showcase__intro", text: intro });
  return el("section", { className: "showcase__section", attrs: { "aria-labelledby": `${id}-title` } }, [
    heading,
    lead,
    body,
  ]);
}
