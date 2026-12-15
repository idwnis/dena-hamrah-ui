import { formatDate } from "../lib/dates.js";
import { formatNumber, persianDigits } from "../lib/format.js";
import { html, smallIcon } from "../lib/html.js";
import { orderCode, orderLines, orderStatus } from "../store/orders.js";
import { ProductImage } from "./product-image.js";

export const StatusLabel = ({ label, tone }) => html`<span class="status ${tone}">${label}</span>`;

/** One order in a list; links to the order page. */
export const OrderRow = (order) =>
  html`
    <a class="order-row" href="#order-${order.id}">
      <span class="order-images">${orderLines(order).slice(0, 3).map((l) => ProductImage(l.product))}</span>
      <span class="order-text">
        <b class="ltr">${persianDigits(orderCode(order))}</b>
        <small>${formatDate(order.createdAt)}، ${formatNumber(
          order.lines.reduce((n, l) => n + l.quantity, 0),
        )} کالا</small>
      </span>
      ${StatusLabel(orderStatus(order))}
      <b class="order-price">${formatNumber(order.total)} <small>تومان</small></b>
      ${smallIcon("chev")}
    </a>
  `;
