import { categories } from "../data/categories.js";
import { isPhone } from "../lib/catalog.js";
import { html } from "../lib/html.js";

/** A photo for phones; the category icon for goods that have no photo yet. */
export const ProductImage = (product, alt = "") =>
  isPhone(product) || product.hasPhoto
    ? html`<img src="img/p/${product.id}.webp" alt="${alt}" loading="lazy" width="720" height="720">`
    : html`<span class="product-icon" role="img" aria-label="${alt}">${categories[product.category].icon}</span>`;
