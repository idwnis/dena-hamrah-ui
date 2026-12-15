/** #cart */
import { BANK_TRANSACTION_LIMIT, shop } from "../config.js";
import { Breadcrumb, InfoBox, MessagePage, PhoneNumber } from "../components/common.js";
import { ProductImage } from "../components/product-image.js";
import { ProductRail } from "../components/product-rail.js";
import { colorOf, memoryLabel, phones } from "../lib/catalog.js";
import { nextDelivery } from "../lib/dates.js";
import { formatNumber, whatsappLink } from "../lib/format.js";
import { html, icon, smallIcon } from "../lib/html.js";
import { cartCount, cartDiscount, cartLines, cartTotal, isCartEmpty } from "../store/cart.js";
import { QuantityControl } from "./product/buy-box.js";

const SUGGESTION_COUNT = 8;

/** Also shown by the checkout page when there is nothing to buy. */
export const EmptyCart = () =>
  html`
    ${MessagePage({
      iconName: "cart",
      tone: "is-quiet",
      title: "سبد خرید شما خالی است",
      text: "گوشی دلخواهتان را پیدا کنید. سفارش تا ساعت ۱۶، همان روز در شیراز تحویل می‌شود.",
      content: html`<a class="btn primary" href="#phones">مشاهده گوشی‌ها</a>`,
    })}
    ${ProductRail({ id: "rail-suggestions", title: "پیشنهاد برای شما", products: phones.slice(0, SUGGESTION_COUNT) })}
  `;

const CartLine = ({ variantId, quantity, product, variant }) => {
  const color = colorOf(product, variant);
  const link = `#p-${product.id}?variant=${variantId}`;
  return html`
    <div class="cart-line">
      <a class="line-image" href="${link}">${ProductImage(product)}</a>
      <div>
        <a class="line-name" href="${link}">${product.shortName}</a>
        <div class="line-meta">
          ${color && html`<span><i class="color-dot" style="background:${color.hex}"></i> ${color.name}</span>`}
          ${variant.storage && html`<span>${memoryLabel(variant)}</span>`}
          ${product.registry && html`<span>${smallIcon("shield")} ${product.registry}</span>`}
          ${product.warranty && html`<span>${product.warranty}</span>`}
        </div>
        <div class="line-meta line-delivery">${smallIcon("bolt")} ارسال ${nextDelivery().word} در شیراز</div>
      </div>
      <div class="line-side">
        ${QuantityControl(variantId, quantity)}
        <div class="line-price">
          ${variant.oldPrice && html`<s class="muted">${formatNumber(variant.oldPrice * quantity)}</s><br>`}
          <b>${formatNumber(variant.price * quantity)}</b> <small>تومان</small>
        </div>
      </div>
    </div>
  `;
};

function Summary() {
  const total = cartTotal();
  const discount = cartDiscount();
  const { word, date } = nextDelivery();
  return html`
    <aside class="order-summary">
      <div class="summary-row"><span>قیمت کالاها (${formatNumber(cartCount())})</span><span>${formatNumber(
        total + discount,
      )} تومان</span></div>
      ${discount > 0 &&
        html`<div class="summary-row discount-row"><span>تخفیف</span><span>${
          formatNumber(discount)
        }− تومان</span></div>`}
      <div class="summary-row"><span>هزینه ارسال</span><span class="muted">در مرحله بعد</span></div>
      <div class="summary-row total"><span>جمع سبد</span><span>${formatNumber(total)} تومان</span></div>
      <div class="hint">${smallIcon("bolt")} ارسال ${word} (${date}) در شیراز و تحویل حضوری رایگان است.</div>
      ${total > BANK_TRANSACTION_LIMIT &&
        InfoBox("info", "سقف یک تراکنش درگاه بانکی محدود است. مبلغ سفارش شما خودکار در چند مرحله پرداخت می‌شود.")}
      <a class="btn primary full" href="#checkout">ادامه و ثبت سفارش</a>
      <div class="hint centered">بدون نیاز به ثبت‌نام؛ فقط با شماره موبایل</div>
    </aside>
  `;
}

export function render() {
  if (isCartEmpty()) return EmptyCart();
  return html`
    <div class="container">
      ${Breadcrumb(["سبد خرید"])}
      <div class="cart-layout">
        <div>
          <h1 class="cart-title">سبد خرید <span class="muted">${formatNumber(cartCount())} کالا</span></h1>
          ${cartLines().map(CartLine)}
          <div class="help-line">
            ${icon("phone")}
            <span>
              قبل از پرداخت سؤالی دارید؟
              <a class="link" href="tel:${shop.phone}">${PhoneNumber()}</a> یا
              <a class="link" href="${whatsappLink("سلام، درباره سبد خریدم سؤال دارم")}">واتساپ</a>
            </span>
          </div>
        </div>
        ${Summary()}
      </div>
    </div>
  `;
}
