/** #pay: stands in for the bank's gateway or the credit provider's site. Asks for no card data. */
import { Details, MessagePage, PrototypeNote } from "../components/common.js";
import { formatNumber, monthlyPayment, persianDigits } from "../lib/format.js";
import { html } from "../lib/html.js";
import { navigate, refresh } from "../router.js";
import { orderCode } from "../store/orders.js";
import { cancelPayment, confirmPart, currentPayment, failPart, paymentTotal } from "../store/payment.js";
import { toast } from "../ui/toast.js";
import { render as NotFound } from "./not-found.js";

const texts = {
  gateway: {
    iconName: "card",
    title: "درگاه پرداخت آزمایشی",
    stands: "درگاه بانک",
    failed: "پرداخت ناموفق بود و مبلغی کم نشد. دوباره تلاش کنید.",
    confirm: "پرداخت موفق (آزمایشی)",
    fail: "پرداخت ناموفق",
  },
  instalments: {
    iconName: "split",
    title: "سرویس اعتباری آزمایشی",
    stands: "سایت سرویس اعتباری",
    failed: "درخواست اعتبار رد شد. می‌توانید دوباره تلاش کنید یا روش دیگری انتخاب کنید.",
    confirm: "تأیید اعتبار (آزمایشی)",
    fail: "رد اعتبار",
  },
};

const toman = (amount) => `${formatNumber(amount)} تومان`;

function amountRows({ parts, paidParts, order }) {
  if (order?.instalmentMonths) {
    const { total, instalmentMonths: months } = order;
    return [
      ["مبلغ کل", toman(total)],
      ["اقساط", `${formatNumber(months)} قسط، ماهانه ${toman(monthlyPayment(total, months))}`],
    ];
  }
  return [
    ["مرحله", parts.length > 1 && `${formatNumber(paidParts + 1)} از ${formatNumber(parts.length)}`],
    ["مبلغ این پرداخت", toman(parts[paidParts])],
  ];
}

export function render() {
  const payment = currentPayment();
  if (!payment) return NotFound();
  const { order, failed } = payment;
  const text = texts[order?.instalmentMonths ? "instalments" : "gateway"];
  return MessagePage({
    className: "gateway",
    iconName: text.iconName,
    tone: "is-waiting",
    title: text.title,
    content: html`
      ${PrototypeNote(
        `این صفحه جای ${text.stands} را در نمونه اولیه گرفته است. شماره کارت نمی‌خواهیم و پولی جابه‌جا نمی‌شود.`,
      )}
      ${Details([
        ["پذیرنده", "دنا همراه"],
        ["بابت", order ? html`سفارش <span class="ltr">${persianDigits(orderCode(order))}</span>` : "شارژ کیف پول"],
        ...amountRows(payment),
      ])}
      ${failed && html`<div class="alert" role="alert">${text.failed}</div>`}
      <button type="button" class="btn green full" data-action="confirm-payment">${text.confirm}</button>
      <div class="two-columns gateway-buttons">
        <button type="button" class="btn outline" data-action="fail-payment">${text.fail}</button>
        <a class="btn outline" href="${order ? "#checkout" : "#wallet"}">انصراف و بازگشت</a>
      </div>
    `,
  });
}

/** Leaving the gateway in any way cancels the payment. Called by js/main.js on every navigation. */
export function leaveGateway() {
  if (!currentPayment()) return;
  const refund = cancelPayment();
  toast(refund ? `پرداخت لغو شد و ${toman(refund)} به کیف پول برگشت` : "پرداخت لغو شد");
}

export const actions = {
  "confirm-payment": () => {
    const finished = confirmPart();
    if (!finished) {
      refresh();
      toast(`مرحله ${formatNumber(currentPayment().paidParts)} پرداخت شد`);
    } else if (finished.kind === "order") navigate("#ok");
    else {
      navigate("#wallet");
      toast(`کیف پول ${toman(paymentTotal(finished))} شارژ شد`);
    }
  },
  "fail-payment": () => {
    failPart();
    refresh();
  },
};
