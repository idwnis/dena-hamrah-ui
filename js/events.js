/**
 * One listener per event type for the whole page. HTML says what to run by name:
 *
 *   <button data-action="add-to-cart">      actions["add-to-cart"](element, event)
 *   <input  data-change="set-shipping">     changes["set-shipping"](element, event)
 *   <input  data-input="filter-list">       inputs["filter-list"](element, event)
 *   <form   data-form="address">            forms["address"](form, event)
 *
 * In React these names become onClick / onChange / onSubmit handlers of the same component.
 */

const handlers = { actions: {}, changes: {}, inputs: {}, forms: {} };

/** Adds the handlers of a component or page. Names have to be unique. */
export function register(module) {
  for (const kind of Object.keys(handlers)) {
    for (const [name, run] of Object.entries(module[kind] ?? {})) {
      if (handlers[kind][name]) throw new Error(`Two handlers are named "${name}" in ${kind}`);
      handlers[kind][name] = run;
    }
  }
}

const run = (kind, name, element, event) => {
  const handler = handlers[kind][name];
  if (!handler) throw new Error(`No handler named "${name}" in ${kind}`);
  handler(element, event);
};

export function startEvents() {
  document.addEventListener("click", (event) => {
    const element = event.target.closest("[data-action]");
    if (element) run("actions", element.dataset.action, element, event);
  });
  document.addEventListener("change", (event) => {
    const name = event.target.dataset.change;
    if (name) run("changes", name, event.target, event);
  });
  document.addEventListener("input", (event) => {
    event.target.closest(".field.is-invalid")?.classList.remove("is-invalid");
    const name = event.target.dataset.input;
    if (name) run("inputs", name, event.target, event);
  });
  document.addEventListener("submit", (event) => {
    event.preventDefault();
    run("forms", event.target.dataset.form, event.target, event);
  });
}
