import { $ } from "../lib/html.js";

let timer;

/** Short message at the bottom of the page. `message` is HTML: escape user text. */
export function toast(message) {
  const box = $("#toast");
  box.innerHTML = message;
  box.classList.add("is-active");
  clearTimeout(timer);
  timer = setTimeout(() => box.classList.remove("is-active"), 3200);
}
