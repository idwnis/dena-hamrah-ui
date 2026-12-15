/** One dialog for the whole page: a centred modal, a bottom sheet or the full-screen search. */
import { $, html, icon } from "../lib/html.js";

/**
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.body       HTML
 * @param {string} [options.footer]   HTML
 * @param {string} [options.className] "modal" (default), "bottom-sheet …"
 */
export const openSheet = ({ title, body, footer, className = "modal" }) =>
  openRawSheet(
    className,
    html`
      <div class="sheet-head">
        ${title}
        <button type="button" data-action="close-sheet" aria-label="بستن">${icon("x")}</button>
      </div>
      <div class="sheet-body">${body}</div>
      ${footer && html`<div class="sheet-foot">${footer}</div>`}
    `,
  );

export function openRawSheet(className, content) {
  const sheet = $("#sheet");
  sheet.className = `sheet is-active ${className}`;
  sheet.innerHTML = content;
  $("#overlay").classList.add("is-active");
  document.body.style.overflow = "hidden";
  $("input, textarea, button", sheet)?.focus();
}

export function closeSheet() {
  $("#sheet").className = "sheet";
  $("#sheet").innerHTML = "";
  $("#overlay").classList.remove("is-active");
  document.body.style.overflow = "";
}

/** "Are you sure?" dialog. `confirm` is the name of the action to run. */
export const openConfirm = ({ title, text, confirmLabel, cancelLabel, confirm, data = "" }) =>
  openSheet({
    title,
    body: html`
      <p class="confirm-text">${text}</p>
      <div class="button-row">
        <button type="button" class="btn navy" data-action="${confirm}" data-id="${data}">${confirmLabel}</button>
        <button type="button" class="btn outline" data-action="close-sheet">${cancelLabel}</button>
      </div>
    `,
  });

export const actions = { "close-sheet": closeSheet };
