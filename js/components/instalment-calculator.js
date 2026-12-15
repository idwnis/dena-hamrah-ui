import { INSTALMENT_MIN_PRICE, INSTALMENT_MONTHS } from "../config.js";
import { getProduct, lowestPrice, phones } from "../lib/catalog.js";
import { formatMillions, formatNumber, monthlyPayment } from "../lib/format.js";
import { $, $$, html } from "../lib/html.js";

const DEFAULT_PHONE = "note17promax";
const DEFAULT_MONTHS = 12;

export const MonthButtons = (selected, action) =>
  html`
    <div class="month-buttons">
      ${INSTALMENT_MONTHS.map((months) =>
        html`<button type="button" data-action="${action}" data-months="${months}" class="${
          months === selected && "is-active"
        }">${formatNumber(months)} ماه</button>`
      )}
    </div>
  `;

const estimate = (phoneId, months) =>
  `${formatNumber(monthlyPayment(lowestPrice(getProduct(phoneId).variants), months))} تومان`;

/** Monthly estimate for one phone. `id` keeps the label unique on the page. */
export function InstalmentCalculator(id, phoneId = DEFAULT_PHONE) {
  const options = phones.filter((p) => lowestPrice(p.variants) >= INSTALMENT_MIN_PRICE);
  const selected = options.some((p) => p.id === phoneId) ? phoneId : DEFAULT_PHONE;
  return html`
    <div class="calculator">
      <label class="field-title" for="${id}-phone">کدام گوشی؟</label>
      <select id="${id}-phone" data-change="calculate-instalments">
        ${options.map((p) =>
          html`
            <option value="${p.id}" ${p.id === selected && "selected"}>${p.shortName}، ${formatMillions(
              lowestPrice(p.variants),
            )}</option>
          `
        )}
      </select>
      <div class="field-title">چند ماه؟</div>
      ${MonthButtons(DEFAULT_MONTHS, "calculate-instalments")}
      <div class="calculator-result"><span>برآورد قسط ماهانه</span><b data-result>${estimate(
        selected,
        DEFAULT_MONTHS,
      )}</b></div>
      <div class="muted fine-print">برآورد بدون کارمزد. مبلغ نهایی را سرویس اعتباری تعیین می‌کند.</div>
      <a class="btn navy full" data-phone-link href="#p-${selected}">دیدن این گوشی</a>
    </div>
  `;
}

function recalculate(element) {
  const calculator = element.closest(".calculator");
  const phoneId = $("select", calculator).value;
  const months = Number($(".month-buttons .is-active", calculator).dataset.months);
  $("[data-result]", calculator).textContent = estimate(phoneId, months);
  $("[data-phone-link]", calculator).href = `#p-${phoneId}`;
}

export const changes = { "calculate-instalments": recalculate };
export const actions = {
  "calculate-instalments": (button) => {
    $$("button", button.parentElement).forEach((b) => b.classList.toggle("is-active", b === button));
    recalculate(button);
  },
};
