/** Price, delivery and the "add to cart" button: beside the product, in the sticky bar and in the phone's bottom bar. */
import { MAX_QUANTITY, shop } from "../../config.js";
import { CallButton, PhoneNumber, WhatsappButton } from "../../components/common.js";
import { ProductImage } from "../../components/product-image.js";
import { discountPercent, variantLabel } from "../../lib/catalog.js";
import { isSameDayDelivery, nextDelivery, postDelivery } from "../../lib/dates.js";
import { formatNumber, monthlyPayment, whatsappLink } from "../../lib/format.js";
import { html, icon, smallIcon } from "../../lib/html.js";
import { quantityInCart } from "../../store/cart.js";
import { canPayByInstalments } from "../../store/settings.js";

const askPriceMessage = (product, variant) =>
  `سلام، قیمت روز ${[product.latinName, variantLabel(product, variant)].filter(Boolean).join("، ")} را می‌خواستم`;

const Seller = (product) =>
  html`
    <div class="seller">
      <svg class="seller-mark" viewBox="0 0 58 60" aria-hidden="true">
        <use href="#logo-mark" />
      </svg>
      <span><b>دنا همراه</b><br><span class="muted">واردکننده رسمی، ${product.warranty ??
        "گارانتی فروشگاه"}</span></span>
    </div>
  `;

const DeliveryLine = (iconName, title, text) =>
  html`<div class="delivery-line">${
    smallIcon(iconName)
  }<span><b>${title}</b><span class="muted">${text}</span></span></div>`;

const Delivery = () => {
  const { word, date } = nextDelivery();
  const rule = isSameDayDelivery() ? "سفارش تا ساعت ۱۶" : "سفارش‌های بعد از ۱۶ فردا ارسال می‌شوند";
  return html`
    ${DeliveryLine(
      "bolt",
      html`<span class="in-stock">موجود، ارسال ${word} در شیراز</span>`,
      `${date}، تحویل ۱۶ تا ۲۱، ${rule}`,
    )}
    ${DeliveryLine("store", "تحویل حضوری از فروشگاه شیراز", "رایگان، پس از پیامک آماده‌بودن")}
    ${DeliveryLine("truck", "سایر شهرها", `تحویل ${postDelivery()}`)}
  `;
};

const Price = (variant) => {
  const discount = discountPercent(variant);
  return html`
    <div class="buy-price">
      ${discount > 0 &&
        html`<div class="old-price"><s>${formatNumber(variant.oldPrice)}</s><em>٪${formatNumber(discount)}</em></div>`}
      <b>${formatNumber(variant.price)}<small>تومان</small></b>
    </div>
  `;
};

const InstalmentLink = (product, variant) =>
  html`
    <button type="button" class="instalment-link" data-action="open-calculator" data-id="${product.id}">
      <span>یا ماهانه از <b>${formatNumber(monthlyPayment(variant.price, 24))}</b> تومان در ۲۴ قسط</span>
      <span class="link">محاسبه ${smallIcon("chev")}</span>
    </button>
  `;

const AddButton = (variant, label = "افزودن به سبد") =>
  html`<button type="button" class="btn primary" data-action="add-to-cart" data-variant="${variant.id}">${label}</button>`;

/** "+ 2 −" control; shared with the cart page. */
export const QuantityControl = (variantId, quantity) =>
  html`
    <div class="quantity">
      <button type="button" data-action="set-quantity" data-variant="${variantId}" data-quantity="${quantity + 1}"
        aria-label="افزایش" ${quantity >= MAX_QUANTITY && "disabled"}>+</button>
      <b>${formatNumber(quantity)}</b>
      <button type="button" data-action="set-quantity" data-variant="${variantId}" data-quantity="${quantity - 1}"
        aria-label="کاهش">${quantity > 1 ? "−" : smallIcon("trash")}</button>
    </div>
  `;

const AddToCart = (variant) => {
  const quantity = quantityInCart(variant.id);
  return html`
    <div class="add-to-cart">
      ${quantity
        ? html`
          ${QuantityControl(variant.id, quantity)}
          <div class="in-cart-note">${smallIcon(
            "check",
          )} در سبد خرید شماست، <a class="link" href="#cart">مشاهده سبد</a></div>
        `
        : AddButton(variant, html`${smallIcon("cart")} افزودن به سبد خرید`)}
    </div>
  `;
};

const AskPrice = (product, variant) =>
  html`
    <div class="ask-price-box">
      <b>قیمت روز را بپرسید</b>
      <span class="muted">قیمت این مدل با نوسان ارز تغییر می‌کند. با یک تماس یا پیام، قیمت امروز و موجودی را اعلام می‌کنیم.</span>
      ${CallButton(html`تماس: ${PhoneNumber()}`, "navy full")}
      ${WhatsappButton(askPriceMessage(product, variant), "پرسیدن قیمت در واتساپ", "full")}
      <button type="button" class="btn outline full" data-action="toggle-alert" data-id="${product.id}">${smallIcon(
        "bell",
      )} موجود شد خبرم کن</button>
    </div>
  `;

export function BuyBox(product, variant) {
  if (!variant.price) return html`${Seller(product)}${AskPrice(product, variant)}`;
  return html`
    ${Seller(product)}
    ${Delivery()}
    ${Price(variant)}
    ${canPayByInstalments(variant.price) && InstalmentLink(product, variant)}
    ${AddToCart(variant)}
    <a class="help-line" href="${whatsappLink(`سلام، درباره ${product.latinName} سؤال دارم`)}">
      ${icon("wa")}
      <span><b>سؤال دارید؟</b> در واتساپ بپرسید یا تماس بگیرید: ${PhoneNumber()}</span>
    </a>
  `;
}

/** Fixed at the bottom on phones. */
export function MobileBuyBar(product, variant) {
  if (!variant.price) return html`${CallButton("تماس")}${WhatsappButton(askPriceMessage(product, variant))}`;
  const quantity = quantityInCart(variant.id);
  return html`
    ${quantity
      ? html`<a class="btn navy" href="#cart">${smallIcon("check")} مشاهده سبد (${formatNumber(quantity)})</a>`
      : AddButton(variant)}
    <div class="bar-price">
      ${variant.oldPrice && html`<s>${formatNumber(variant.oldPrice)}</s>`}
      <b>${formatNumber(variant.price)} <span class="bar-unit">تومان</span></b>
      <small>ارسال ${nextDelivery().word} در شیراز</small>
    </div>
  `;
}

/** Fixed at the top on large screens, after the buy box has scrolled away. */
export const StickyProduct = (product, variant) =>
  html`
    <div class="container">
      ${ProductImage(product)}
      <div class="sticky-title">
        <b>${product.shortName}</b>
        <small>${[variantLabel(product, variant), product.registry].filter(Boolean).join("، ")}</small>
      </div>
      ${variant.price
        ? html`
          <span class="sticky-price">${formatNumber(variant.price)} <small>تومان</small></span>
          ${AddButton(variant, quantityInCart(variant.id) ? "افزودن یک عدد دیگر" : "افزودن به سبد")}
        `
        : html`<a class="btn navy" href="tel:${shop.phone}">تماس برای قیمت</a>`}
    </div>
  `;
