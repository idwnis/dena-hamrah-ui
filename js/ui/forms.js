/** Field errors. The message itself is in the HTML: `<span class="field-error">`. */
import { $ } from "../lib/html.js";

/** Marks or clears the field around `selector`. @returns {boolean} the value of `isInvalid` */
export function markInvalid(selector, isInvalid) {
  const input = $(selector);
  input.closest(".field").classList.toggle("is-invalid", isInvalid);
  if (isInvalid) input.focus();
  return isInvalid;
}

export const valueOf = (selector) => $(selector).value.trim();
