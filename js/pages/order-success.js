/** #ok: after a successful payment. */
import { MessagePage, PrototypeNote } from "../components/common.js";
import { persianDigits } from "../lib/format.js";
import { html } from "../lib/html.js";
import { canView, lastOrder, orderCode } from "../store/orders.js";

export function render() {
  const order = lastOrder();
  if (!order || !canView(order)) {
    return MessagePage({
      title: "سفارشی برای نمایش نیست",
      text: "برای دیدن وضعیت سفارش، کد سفارش و شماره موبایل را در بخش رهگیری وارد کنید.",
      content: html`
        <div class="button-row centered">
          <a class="btn navy" href="#account">رهگیری سفارش</a>
          <a class="btn outline" href="#home">بازگشت به فروشگاه</a>
        </div>
      `,
    });
  }
  return MessagePage({
    iconName: "check",
    title: "سفارش شما ثبت شد",
    text: "کد سفارش",
    content: html`
      <div class="order-code">${persianDigits(orderCode(order))}</div>
      <p>${order.shippingLabel}. وضعیت سفارش با پیامک به <span class="ltr">${persianDigits(
        order.mobile,
      )}</span> اطلاع داده می‌شود.</p>
      <div class="button-row centered">
        <a class="btn navy" href="#order-${order.id}">جزئیات و رهگیری سفارش</a>
        <a class="btn outline" href="#home">بازگشت به فروشگاه</a>
      </div>
      ${PrototypeNote("این صفحه نمونه اولیه است. سفارش فقط در همین مرورگر ذخیره شده است.")}
    `,
  });
}
