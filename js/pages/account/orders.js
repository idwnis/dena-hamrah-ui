/** #account: my orders and order tracking. */
import { EmptyState } from "../../components/common.js";
import { OrderRow } from "../../components/order-row.js";
import { TrackForm } from "../../components/track-form.js";
import { html } from "../../lib/html.js";
import { currentMobile } from "../../store/account.js";
import { ordersOf } from "../../store/orders.js";
import { createAccountPage } from "./account-page.js";

const Orders = () => {
  const orders = ordersOf(currentMobile());
  return html`
    <h1>سفارش‌های من</h1>
    ${orders.length ? orders.map(OrderRow) : EmptyState(
      "هنوز سفارشی ندارید",
      "سفارش‌های شما و وضعیت ارسالشان اینجا دیده می‌شود.",
      html`<a class="btn primary" href="#phones">مشاهده گوشی‌ها</a>`,
    )}
    <hr class="separator">
    ${TrackForm()}
  `;
};

export const { render, mount } = createAccountPage("account", Orders);
