/** Small helpers for building and finding HTML. React replaces this whole file. */

const toHtml = (value) => {
  if (Array.isArray(value)) return value.map(toHtml).join("");
  return value === null || value === undefined || value === false ? "" : String(value);
};

/**
 * Template tag: joins arrays and skips null, undefined and false, so `${list.map(...)}`
 * and `${condition && html`...`}` work as they do in JSX.
 * It does NOT escape. Wrap everything a user typed in `escapeHtml()`.
 */
export const html = (strings, ...values) => strings.reduce((out, part, i) => out + toHtml(values[i - 1]) + part);

export const escapeHtml = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** An icon from the SVG sprite in index.html (`<symbol id="i-…">`). */
export const icon = (name) => `<svg class="icon"><use href="#i-${name}"/></svg>`;
export const smallIcon = (name) => `<svg class="icon small"><use href="#i-${name}"/></svg>`;

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
