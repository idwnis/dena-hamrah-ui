import { $, html, smallIcon } from "../lib/html.js";
import { ProductCard } from "./product-card.js";

/** One row of products that scrolls sideways. `moreLink` adds the "all" link. */
export const ProductRail = ({ id, title, subtitle, products, moreLink }) =>
  html`
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div><h2>${title}</h2>${subtitle && html`<p>${subtitle}</p>`}</div>
          <span class="spacer"></span>
          ${moreLink && html`<a class="link" href="${moreLink}">همه ${smallIcon("chev")}</a>`}
          <div class="rail-arrows">
            <button type="button" class="arrow-button" data-action="scroll-rail" data-rail="${id}" data-direction="1" aria-label="قبلی">${smallIcon(
              "chevr",
            )}</button>
            <button type="button" class="arrow-button" data-action="scroll-rail" data-rail="${id}" data-direction="-1" aria-label="بعدی">${smallIcon(
              "chev",
            )}</button>
          </div>
        </div>
        <div class="rail" id="${id}">${products.map((p) => ProductCard(p))}</div>
      </div>
    </section>
  `;

export const actions = {
  "scroll-rail": ({ dataset }) => {
    const rail = $(`#${dataset.rail}`);
    rail.scrollBy({ left: Number(dataset.direction) * rail.clientWidth * 0.8, behavior: "smooth" });
  },
};
