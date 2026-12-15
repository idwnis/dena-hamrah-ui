import { shop } from "../config.js";
import { discountPercent, hasSeveralPrices, lowestPrice } from "../lib/catalog.js";
import { formatMillions, formatNumber, persianDigits, whatsappLink } from "../lib/format.js";
import { html, smallIcon } from "../lib/html.js";
import { canPayByInstalments, instalmentsEnabled } from "../store/settings.js";
import { ProductImage } from "./product-image.js";

/** Short facts under the name: storage, RAM, network or the first two specs. */
function factsOf(product, variants, shown) {
  const memoryOptions = new Set(variants.map((v) => `${v.storage}-${v.ram}`)).size;
  const specs = (product.specs ?? []).slice(0, 2)
    .filter((s) => s.value !== "ندارد")
    .map((s) => s.value === "دارد" ? s.label : s.value);
  return [
    shown.storage && `${persianDigits(shown.storage)} گیگ`,
    shown.ram && `رم ${persianDigits(shown.ram)}`,
    ...specs,
    !product.isFeaturePhone && product.network,
    memoryOptions > 1 && `${formatNumber(memoryOptions)} مدل حافظه`,
  ].filter(Boolean);
}

const Price = (variant, isStartingPrice) => {
  const discount = discountPercent(variant);
  return html`
    <div class="card-price">
      <div class="old-price">
        ${discount > 0 && html`<s>${formatNumber(variant.oldPrice)}</s><em>٪${formatNumber(discount)}</em>`}
      </div>
      <b>${formatNumber(variant.price)}<small>تومان</small></b>
      <span class="from-label">${isStartingPrice && "شروع قیمت"}</span>
    </div>
    ${instalmentsEnabled() && html`
      <div class="card-instalment">
        ${canPayByInstalments(variant.price) && `یا ماهانه از ${formatMillions(variant.price / 24)}، ۲۴ قسط`}
      </div>
    `}
  `;
};

const AskPriceLinks = (product) =>
  html`
    <div class="ask-price-links">
      <a class="call" href="tel:${shop.phone}">${smallIcon("phone")}تماس</a>
      <a class="whatsapp" href="${whatsappLink(`سلام، قیمت روز ${product.latinName} را می‌خواستم`)}">${smallIcon(
        "wa",
      )}واتساپ</a>
    </div>
  `;

const Assurance = (product) => {
  if (product.registry) return html`${smallIcon("check")} ${product.registry.split("، ").pop()}`;
  return product.warranty && html`${smallIcon("shield")} ${product.warranty}`;
};

/**
 * @param {import("../types.js").Product} product
 * @param {import("../types.js").Variant[]} [variants] only these are considered, e.g. after filtering
 */
export function ProductCard(product, variants = product.variants) {
  const price = lowestPrice(variants);
  const shown = variants.find((v) => v.price === price) ?? variants[0];
  const isCheapest = price === lowestPrice(product.variants);
  const link = `#p-${product.id}${isCheapest ? "" : `?variant=${shown.id}`}`;
  const discount = discountPercent(shown);
  return html`
    <div class="product-card">
      <a class="card-link" href="${link}" aria-label="${product.shortName}"></a>
      <div class="card-image">
        <div class="badges">
          ${discount > 0 && html`<span class="discount">٪${formatNumber(discount)} تخفیف</span>`}
          ${!price && html`<span class="ask-price">قیمت روز با تماس</span>`}
        </div>
        ${ProductImage(product, product.shortName)}
      </div>
      <div class="card-name">${product.shortName}</div>
      <div class="chips">${factsOf(product, variants, shown).map((fact) =>
        html`<span class="chip">${fact}</span>`
      )}</div>
      <div class="card-row">
        <span class="registry">${Assurance(product)}</span>
        <span class="color-dots">
          ${product.colors.map((c) => html`<i style="background:${c.hex}" title="${c.name}"></i>`)}
        </span>
      </div>
      ${price ? Price(shown, hasSeveralPrices(variants)) : AskPriceLinks(product)}
    </div>
  `;
}
