/** Finds an order by its code and mobile number, without logging in. */
import { $, html } from "../lib/html.js";
import { onlyDigits, parseMobile } from "../lib/text.js";
import { navigate } from "../router.js";
import { trackOrder } from "../store/orders.js";
import { markInvalid } from "../ui/forms.js";

export const TrackForm = () =>
  html`
    <h3 class="track-title">رهگیری سفارش بدون ورود</h3>
    <form data-form="track-order">
      <div class="two-columns">
        <div class="field">
          <label for="track-code">کد سفارش</label>
          <input id="track-code" dir="ltr" placeholder="DH-123456" required>
          <span class="field-error">سفارشی با این کد و شماره پیدا نشد.</span>
        </div>
        <div class="field">
          <label for="track-mobile">شماره موبایل</label>
          <input id="track-mobile" type="tel" inputmode="numeric" dir="ltr" placeholder="09xx xxx xxxx" required>
        </div>
      </div>
      <button class="btn outline full">رهگیری</button>
    </form>
  `;

export const forms = {
  "track-order": () => {
    const order = trackOrder(onlyDigits($("#track-code").value), parseMobile($("#track-mobile").value));
    if (!markInvalid("#track-code", !order)) navigate(`#order-${order.id}`);
  },
};
