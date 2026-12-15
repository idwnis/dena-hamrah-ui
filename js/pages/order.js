/** #order-<id>: timeline, goods, delivery, instalments, invoice. */
import { Breadcrumb, Details, InfoBox, MessagePage, WhatsappButton } from "../components/common.js";
import { StatusLabel } from "../components/order-row.js";
import { ProductImage } from "../components/product-image.js";
import { variantLabel } from "../lib/catalog.js";
import { formatDate, formatDateTime } from "../lib/dates.js";
import { formatNumber, monthlyPayment, persianDigits } from "../lib/format.js";
import { $, escapeHtml, html, smallIcon } from "../lib/html.js";
import { navigate, refresh } from "../router.js";
import { addToCart } from "../store/cart.js";
import {
  advanceOrder,
  canAdvance,
  canCancel,
  cancelOrder,
  canReturn,
  canView,
  DELIVERED,
  findOrder,
  isRefundedToWallet,
  isWholesale,
  orderCode,
  orderLines,
  orderStatus,
  orderSteps,
  requestReturn,
} from "../store/orders.js";
import { closeSheet, openConfirm, openSheet } from "../ui/sheet.js";
import { toast } from "../ui/toast.js";

const toman = (amount) => `${formatNumber(amount)} تومان`;
const Code = (order) => html`<span class="ltr">${persianDigits(orderCode(order))}</span>`;

const Timeline = (order) =>
  html`
    <ol class="timeline">
      ${orderSteps(order).map((name, i) => {
        const isDone = i < order.step || order.step === DELIVERED;
        const date = order.stepDates[i];
        return html`<li class="${isDone ? "is-done" : i === order.step && "is-active"}"><b>${name}</b><small>${
          date && formatDateTime(date)
        }</small></li>`;
      })}
    </ol>
  `;

function cancelledText(order) {
  const end = isRefundedToWallet(order)
    ? ` ${toman(order.total)} به کیف پول برگشت.`
    : order.instalmentMonths > 0 && " قرارداد اعتباری هم باطل شد.";
  return html`این سفارش در ${formatDateTime(order.cancelledAt)} لغو شد.${end}`;
}

const NextStepNote = (order) =>
  html`
    <div class="prototype-note no-print">
      برای دیدن مراحل بعدی در نمونه اولیه:
      <button type="button" class="link" data-action="advance-order" data-id="${order.id}">رفتن به مرحله بعد</button>
    </div>
  `;

/* ---------- goods ---------- */

function paymentLabel({ paymentMethod, instalmentMonths, walletAmount, total }) {
  if (paymentMethod === "invoice") return "پس از تأیید پیش‌فاکتور";
  if (paymentMethod === "instalments") return `اقساطی، ${formatNumber(instalmentMonths)} ماه`;
  if (!walletAmount) return "درگاه بانکی";
  if (walletAmount === total) return "کیف پول";
  return `کیف پول ${formatNumber(walletAmount)} و درگاه ${formatNumber(total - walletAmount)}`;
}

const OrderLine = ({ product, variant, quantity, unitPrice }) =>
  html`
    <div class="order-line">
      <a href="#p-${product.id}" class="order-images" aria-label="${product.shortName}">${ProductImage(product)}</a>
      <div>
        <a href="#p-${product.id}"><b>${product.shortName}</b></a>
        <small>${[variantLabel(product, variant), product.warranty].filter(Boolean).join("، ")}</small>
      </div>
      <span>${formatNumber(quantity)} عدد</span>
      <b>${formatNumber(unitPrice * quantity)} <small>تومان</small></b>
    </div>
  `;

const Goods = (order) =>
  html`
    <div class="panel">
      <h3>کالاها</h3>
      ${orderLines(order).map(OrderLine)}
      ${Details([
        ["جمع کالاها", toman(order.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0))],
        ["ارسال", !isWholesale(order) && (order.shippingCost ? toman(order.shippingCost) : "رایگان")],
        ["جمع کل", toman(order.total)],
        ["روش پرداخت", paymentLabel(order)],
      ])}
    </div>
  `;

/* ---------- delivery and instalments ---------- */

const Delivery = (order) => {
  const isPickup = order.shipping === "pickup";
  return html`
    <div class="panel">
      <h3>${isPickup ? "تحویل حضوری" : "ارسال"}</h3>
      ${Details([
        ["روش", order.shippingLabel],
        ["تحویل‌گیرنده", escapeHtml(order.recipient)],
        ["موبایل", html`<span class="ltr plain">${persianDigits(order.mobile)}</span>`],
        [
          "نشانی",
          isPickup
            ? "فروشگاه دنا همراه، شیراز، خیابان فرهنگ‌شهر، ساختمان طبیعت"
            : [order.city, order.address].filter(Boolean).map(escapeHtml).join("، "),
        ],
      ])}
    </div>
  `;
};

/** Equal payments; the last one takes the rounding difference. */
function instalmentPlan({ total, instalmentMonths: months, createdAt }) {
  const amount = monthlyPayment(total, months);
  return Array.from({ length: months }, (_, i) => {
    const dueDate = new Date(createdAt);
    dueDate.setMonth(dueDate.getMonth() + i + 1);
    return { number: i + 1, dueDate, amount: i < months - 1 ? amount : total - amount * (months - 1) };
  });
}

const Instalments = (order) =>
  html`
    <div class="panel">
      <h3>برنامه اقساط</h3>
      <p class="muted step-hint">برآورد بدون کارمزد. مبلغ نهایی را سرویس اعتباری تعیین می‌کند.</p>
      <div class="table-scroll compact instalment-table">
        <table>
          <thead>
            <tr>
              <th>قسط</th>
              <th>سررسید</th>
              <th>مبلغ (تومان)</th>
            </tr>
          </thead>
          <tbody>
            ${instalmentPlan(order).map((p) =>
              html`
                <tr>
                  <td>${formatNumber(p.number)}</td>
                  <td>${formatDate(p.dueDate)}</td>
                  <td>${formatNumber(p.amount)}</td>
                </tr>
              `
            )}
          </tbody>
        </table>
      </div>
    </div>
  `;

const OrderButton = (action, label, order) =>
  html`<button type="button" class="btn outline" data-action="${action}" data-id="${order.id}">${label}</button>`;

const Buttons = (order) =>
  html`
    <div class="button-row no-print">
      <button type="button" class="btn navy" data-action="print-order">${smallIcon("doc")} چاپ ${isWholesale(order)
        ? "پیش‌فاکتور"
        : "فاکتور"}</button>
      ${!isWholesale(order) && OrderButton("reorder", "خرید دوباره", order)}
      ${canCancel(order) && OrderButton("ask-cancel-order", "لغو سفارش", order)}
      ${canReturn(order) && OrderButton("ask-return", "درخواست بازگشت کالا", order)}
      ${WhatsappButton(`سلام، درباره سفارش ${orderCode(order)} سؤال دارم`, "پشتیبانی")}
    </div>
  `;

/* ---------- page ---------- */

export function render(id) {
  const order = findOrder(id);
  if (!order || !canView(order)) {
    return MessagePage({
      title: "این سفارش در دسترس نیست",
      text: "وارد حساب شوید یا با کد سفارش و شماره موبایل رهگیری کنید.",
      content: html`<a class="btn primary" href="#account">ورود و رهگیری</a>`,
    });
  }
  const { returnRequest } = order;
  return html`
    <div class="container medium">
      ${Breadcrumb(["حساب من", "#account"], [`سفارش ${persianDigits(orderCode(order))}`])}
      <div class="section-head">
        <div><h1>سفارش ${Code(order)}</h1><p>${formatDateTime(order.createdAt)}</p></div>
        <span class="spacer"></span>
        ${StatusLabel(orderStatus(order))}
      </div>
      ${order.cancelledAt ? InfoBox("info", cancelledText(order)) : Timeline(order)}
      ${returnRequest && InfoBox(
        "return",
        `درخواست بازگشت در ${formatDateTime(returnRequest.createdAt)} ثبت شد. علت: ${
          escapeHtml(returnRequest.reason)
        }. کارشناس ما برای هماهنگی تماس می‌گیرد.`,
      )}
      ${canAdvance(order) && NextStepNote(order)}
      ${Goods(order)}
      ${Delivery(order)}
      ${order.instalmentMonths > 0 && !order.cancelledAt && Instalments(order)}
      ${Buttons(order)}
    </div>
  `;
}

/* ---------- handlers ---------- */

const orderOf = ({ dataset }) => findOrder(dataset.id);

export const actions = {
  "print-order": () => print(),
  "advance-order": (button) => {
    advanceOrder(orderOf(button));
    refresh();
  },
  "ask-cancel-order": (button) => {
    const order = orderOf(button);
    openConfirm({
      title: "لغو سفارش",
      text: html`سفارش ${Code(order)} لغو شود؟${
        isRefundedToWallet(order) && ` ${toman(order.total)} به کیف پول برمی‌گردد.`
      }`,
      confirmLabel: "بله، لغو شود",
      cancelLabel: "نه",
      confirm: "cancel-order",
      data: order.id,
    });
  },
  "cancel-order": (button) => {
    cancelOrder(orderOf(button));
    closeSheet();
    refresh();
    toast("سفارش لغو شد");
  },
  "ask-return": ({ dataset }) =>
    openSheet({
      title: "درخواست بازگشت کالا",
      body: html`
        <form data-form="return-order" data-id="${dataset.id}">
          <div class="field">
            <label for="return-reason">ایراد کالا چیست؟</label>
            <textarea id="return-reason" rows="3" required></textarea>
          </div>
          <button class="btn navy full">ثبت درخواست</button>
        </form>
      `,
    }),
  reorder: (button) => {
    let added = 0;
    for (const { variantId, variant, quantity } of orderLines(orderOf(button))) {
      for (let i = 0; i < quantity && variant.price; i++) added += addToCart(variantId);
    }
    navigate("#cart");
    toast(added ? `${formatNumber(added)} کالا به سبد اضافه شد` : "این کالاها در سبد شما به سقف تعداد رسیده‌اند");
  },
};

export const forms = {
  "return-order": (form) => {
    const reason = $("#return-reason").value.trim();
    if (!reason) return;
    requestReturn(orderOf(form), reason);
    closeSheet();
    refresh();
    toast("درخواست بازگشت ثبت شد");
  },
};
