/** #wish: favourites, kept in this browser without logging in. */
import { Breadcrumb, MessagePage, SectionHead } from "../components/common.js";
import { ProductCard } from "../components/product-card.js";
import { getProduct } from "../lib/catalog.js";
import { formatNumber } from "../lib/format.js";
import { html, smallIcon } from "../lib/html.js";
import { refresh } from "../router.js";
import { toggleWishlist, wishlistProducts } from "../store/lists.js";
import { toast } from "../ui/toast.js";

export function render() {
  const products = wishlistProducts();
  if (!products.length) {
    return MessagePage({
      iconName: "heart",
      tone: "is-quiet",
      title: "هنوز کالایی ذخیره نکرده‌اید",
      text: "در صفحه هر کالا، روی نشان قلب بزنید تا اینجا ذخیره شود.",
      content: html`<a class="btn primary" href="#phones">مشاهده گوشی‌ها</a>`,
    });
  }
  return html`
    <div class="container">
      ${Breadcrumb(["علاقه‌مندی‌ها"])}
      ${SectionHead("علاقه‌مندی‌ها", `${formatNumber(products.length)} کالا، ذخیره‌شده در همین مرورگر`, "h1")}
      <div class="product-grid">
        ${products.map((p) =>
          html`
            <div class="wishlist-card">
              ${ProductCard(p)}
              <button type="button" class="wishlist-remove" data-action="remove-from-wishlist" data-id="${p
                .id}" aria-label="حذف ${p.shortName} از علاقه‌مندی‌ها">${smallIcon("heart")}</button>
            </div>
          `
        )}
      </div>
    </div>
  `;
}

export const actions = {
  "remove-from-wishlist": ({ dataset: { id } }) => {
    toggleWishlist(id);
    refresh();
    toast(`${getProduct(id).shortName} از علاقه‌مندی‌ها حذف شد`);
  },
};
