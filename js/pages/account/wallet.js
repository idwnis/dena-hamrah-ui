/** #wallet: balance, top-up and transactions. */
import { formatDateTime } from "../../lib/dates.js";
import { formatMillions, formatNumber } from "../../lib/format.js";
import { $, html } from "../../lib/html.js";
import { parseAmount } from "../../lib/text.js";
import { navigate } from "../../router.js";
import { currentMobile } from "../../store/account.js";
import { startTopUp } from "../../store/payment.js";
import { markInvalid } from "../../ui/forms.js";
import { createAccountPage } from "./account-page.js";

const QUICK_AMOUNTS = [5_000_000, 20_000_000, 50_000_000, 100_000_000];
const MIN_AMOUNT = 10_000;
const MAX_AMOUNT = 2_000_000_000;

const TopUpForm = () =>
  html`
    <form data-form="top-up" class="panel">
      <h3>شارژ کیف پول</h3>
      <div class="month-buttons wrap">
        ${QUICK_AMOUNTS.map((amount) =>
          html`<button type="button" data-action="choose-amount" data-amount="${amount}">${
            formatMillions(amount)
          }</button>`
        )}
      </div>
      <div class="field">
        <label for="amount">مبلغ (تومان)</label>
        <input id="amount" inputmode="numeric" dir="ltr" placeholder="۵٬۰۰۰٬۰۰۰">
        <span class="field-error">مبلغی بین ۱۰ هزار تا ۲ میلیارد تومان وارد کنید.</span>
      </div>
      <button class="btn primary">پرداخت و شارژ</button>
    </form>
  `;

const TransactionRow = ({ title, createdAt, amount }) =>
  html`
    <tr>
      <td>${title}<br><small class="muted">${formatDateTime(createdAt)}</small></td>
      <td class="amount-cell ${amount > 0 ? "is-in" : "is-out"}">${amount > 0 ? "واریز" : "برداشت"} ${formatNumber(
        Math.abs(amount),
      )}</td>
    </tr>
  `;

const Wallet = (user) =>
  html`
    <h1>کیف پول</h1>
    <div class="wallet-balance"><span>موجودی</span><b>${formatNumber(user.wallet)} <small>تومان</small></b></div>
    ${TopUpForm()}
    <h3>گردش حساب</h3>
    ${user.transactions.length
      ? html`
        <div class="table-scroll compact">
          <table>
            <tbody>${user.transactions.map(TransactionRow)}</tbody>
          </table>
        </div>
      `
      : html`<p class="muted">هنوز تراکنشی ندارید.</p>`}
  `;

export const { render, mount } = createAccountPage("wallet", Wallet);

export const actions = {
  "choose-amount": ({ dataset }) => {
    $("#amount").value = formatNumber(dataset.amount);
    markInvalid("#amount", false);
  },
};

export const forms = {
  "top-up": () => {
    const amount = parseAmount($("#amount").value);
    if (markInvalid("#amount", amount < MIN_AMOUNT || amount > MAX_AMOUNT)) return;
    startTopUp(currentMobile(), amount);
    navigate("#pay");
  },
};
