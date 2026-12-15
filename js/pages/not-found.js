import { html } from "../lib/html.js";
import { MessagePage } from "../components/common.js";

export const render = () =>
  MessagePage({
    title: "صفحه پیدا نشد",
    text: "شاید نشانی تغییر کرده باشد.",
    content: html`<a class="btn primary" href="#home">صفحه اصلی</a>`,
  });
