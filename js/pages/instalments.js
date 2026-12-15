/** #aqsat: buying by instalments. Only exists while the instalment module is on. */
import { FeatureList, SectionHead } from "../components/common.js";
import { InstalmentCalculator } from "../components/instalment-calculator.js";
import { lowestPrice, phones } from "../lib/catalog.js";
import { formatMillions, formatNumber } from "../lib/format.js";
import { html } from "../lib/html.js";
import { instalmentsEnabled } from "../store/settings.js";
import { render as NotFound } from "./not-found.js";

const TABLE_MIN_PRICE = 40_000_000;
const TABLE_MONTHS = [6, 12, 24];
const STEPS = [
  ["phone", "۱. گوشی را انتخاب کنید", "در صفحه محصول، روی «محاسبه» بزنید"],
  ["split", "۲. سرویس اعتباری", "در مرحله پرداخت، «خرید اقساطی» را انتخاب کنید"],
  ["check", "۳. تأیید اعتبار", "احراز هویت و تأیید اعتبار در سایت سرویس‌دهنده"],
  ["truck", "۴. تحویل گوشی", "ارسال همان روز در شیراز یا تحویل حضوری"],
];

const PriceRow = (phone) => {
  const price = lowestPrice(phone.variants);
  return html`
    <tr>
      <td>${phone.shortName}</td>
      <td>${formatNumber(price)}</td>
      ${TABLE_MONTHS.map((months) => html`<td>${formatMillions(price / months)}</td>`)}
    </tr>
  `;
};

export function render() {
  if (!instalmentsEnabled()) return NotFound();
  return html`
    <div class="container">
      <div class="page-hero is-yellow">
        <div>
          <h1>خرید اقساطی گوشی از دنا همراه</h1>
          <p>گوشی را امروز تحویل بگیرید و مبلغ را بین ۶ تا ۲۴ ماه بپردازید. سرویس اعتباری را در مرحله پرداخت انتخاب می‌کنید.</p>
          <div class="providers"><span>سرویس اعتباری نمونه ۱</span><span>سرویس اعتباری نمونه ۲</span><span>سرویس اعتباری نمونه ۳</span></div>
        </div>
        ${InstalmentCalculator("page-calculator")}
      </div>
      <section class="section">${SectionHead("مراحل خرید اقساطی")}${FeatureList(STEPS)}</section>
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>گوشی</th><th>قیمت نقد</th>${TABLE_MONTHS.map((m) => html`<th>${formatNumber(m)} ماه</th>`)}</tr>
          </thead>
          <tbody>${phones.filter((p) => lowestPrice(p.variants) >= TABLE_MIN_PRICE).map(PriceRow)}</tbody>
        </table>
      </div>
      <p class="muted">برآورد ماهانه بدون کارمزد است. مبلغ نهایی، پیش‌پرداخت و کارمزد را سرویس اعتباری تعیین می‌کند.</p>
    </div>
  `;
}
