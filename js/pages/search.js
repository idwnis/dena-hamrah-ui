/** #s-<query>: search results. */
import { formatNumber } from "../lib/format.js";
import { escapeHtml, html } from "../lib/html.js";
import { searchProducts } from "../lib/search.js";
import { Breadcrumb, CallButton, EmptyState, SectionHead, WhatsappButton } from "../components/common.js";
import { ProductCard } from "../components/product-card.js";

export function render(query) {
  const products = searchProducts(query);
  return html`
    <div class="container">
      ${Breadcrumb(["جستجو"])}
      ${SectionHead(`نتایج «${escapeHtml(query)}»`, `${formatNumber(products.length)} کالا`, "h1")}
      ${products.length ? html`<div class="product-grid">${products.map((p) => ProductCard(p))}</div>` : EmptyState(
        "نتیجه‌ای پیدا نشد",
        "املای دیگری امتحان کنید یا بپرسید:",
        html`<div class="button-row centered">${CallButton("تماس")}${
          WhatsappButton(`سلام، دنبال این کالا هستم: ${query}`)
        }</div>`,
      )}
    </div>
  `;
}
