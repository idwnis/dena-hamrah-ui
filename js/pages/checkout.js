/** #checkout: mobile → address → shipping → payment, one step open at a time. */
import { BANK_TRANSACTION_LIMIT, HOME_CITY, INSTALMENT_MIN_PRICE, shippingMethods } from "../config.js";
import { CityFields, readCity } from "../components/city-fields.js";
import { InfoBox } from "../components/common.js";
import { MonthButtons } from "../components/instalment-calculator.js";
import { MobileLoginForm, mountResendTimer } from "../components/mobile-login-form.js";
import { nextDelivery, postDelivery } from "../lib/dates.js";
import { formatMillions, formatNumber, monthlyPayment, persianDigits } from "../lib/format.js";
import { escapeHtml, html, icon, smallIcon } from "../lib/html.js";
import { navigate, refresh } from "../router.js";
import { cityName, currentUser, updateProfile } from "../store/account.js";
import { cartLines, isCartEmpty } from "../store/cart.js";
import {
  availableShipping,
  checkout,
  checkoutTotal,
  shippingCost,
  shippingLabel,
  syncCheckoutStep,
  syncPaymentMethod,
  walletShare,
} from "../store/checkout.js";
import { splitAmount, startOrderPayment } from "../store/payment.js";
import { canPayByInstalments, instalmentsEnabled } from "../store/settings.js";
import { valueOf } from "../ui/forms.js";
import { EmptyCart } from "./cart.js";

const STEP_NAMES = ["موبایل", "آدرس", "ارسال", "پرداخت"];

const StepBar = () =>
  html`
    <div class="checkout-steps">
      ${STEP_NAMES.map((name, i) => {
        const state = checkout.step > i + 1 ? "is-done" : checkout.step === i + 1 ? "is-active" : "";
        return html`<div class="${state}">${name}</div>`;
      })}
    </div>
  `;

/** Open step: the form. Finished step: a short summary with an edit link. */
const Step = ({ number, title, form, summary }) =>
  html`
    <div class="panel">
      <h3>
        ${formatNumber(number)}. ${title}
        ${checkout.step > number &&
          html`<a class="link" href="#checkout" data-action="edit-step" data-step="${number}">ویرایش</a>`}
      </h3>
      ${checkout.step === number && form()}
      ${checkout.step > number && html`<div class="panel-done">${summary()}</div>`}
    </div>
  `;

/* ---------- steps ---------- */

const MobileStep = () =>
  html`
    <p class="muted step-hint">کد تأیید پیامک می‌شود. حساب کاربری با همین شماره ساخته می‌شود.</p>
    ${MobileLoginForm()}
  `;

const AddressStep = () =>
  html`
    <form data-form="address">
      <div class="two-columns">
        <div class="field">
          <label for="recipient">نام و نام خانوادگی تحویل‌گیرنده</label>
          <input id="recipient" required value="${escapeHtml(checkout.name)}" autocomplete="name">
        </div>
        ${CityFields(checkout)}
      </div>
      <div class="field">
        <label for="address">نشانی</label>
        <textarea id="address" rows="2" required placeholder="خیابان، کوچه، پلاک، واحد">${escapeHtml(
          checkout.address,
        )}</textarea>
      </div>
      <div class="field short">
        <label for="postal-code">کد پستی (اختیاری)</label>
        <input id="postal-code" inputmode="numeric" dir="ltr" value="${escapeHtml(checkout.postalCode)}">
      </div>
      <button class="btn navy">ادامه</button>
    </form>
  `;

function shippingTime(method) {
  if (method === "courier") {
    const { word, date } = nextDelivery();
    return `${word}، ${date}، بازه ۱۶ تا ۲۱`;
  }
  return method === "pickup" ? "حدود ۲ ساعت پس از ثبت، با پیامک آماده‌بودن" : `تحویل ${postDelivery()}`;
}
const costLabel = (cost) => cost ? `${formatNumber(cost)} تومان` : "رایگان";

const ShippingStep = () =>
  html`
    <div class="radio-list">
      ${availableShipping().map((method) =>
        html`
          <label>
            <input type="radio" name="shipping" value="${method}" data-change="choose-shipping" ${checkout.shipping ===
                method && "checked"}>
            <span class="radio-text"><b>${shippingLabel(method)}</b><small>${shippingTime(method)}</small></span>
            <span class="radio-price">${costLabel(shippingMethods[method].cost)}</span>
          </label>
        `
      )}
    </div>
    <button type="button" class="btn navy step-button" data-action="edit-step" data-step="4">ادامه</button>
  `;

/** @returns {{id: string, title: string, text: string, iconName: string, isDisabled: boolean}[]} */
function paymentMethods() {
  const total = checkoutTotal();
  const { wallet } = currentUser();
  const walletText = wallet
    ? `موجودی: ${formatNumber(wallet)} تومان${wallet < total ? "، باقی مبلغ از درگاه" : ""}`
    : "موجودی شما صفر است";
  const methods = [
    {
      id: "gateway",
      title: "پرداخت آنلاین با درگاه بانکی",
      text: "همه کارت‌های عضو شتاب",
      iconName: "card",
      isDisabled: false,
    },
    { id: "wallet", title: "کیف پول دنا همراه", text: walletText, iconName: "tag", isDisabled: !wallet },
  ];
  if (instalmentsEnabled()) {
    const isAllowed = canPayByInstalments(total);
    methods.push({
      id: "instalments",
      title: "خرید اقساطی",
      text: isAllowed
        ? "از طریق سرویس اعتباری طرف قرارداد"
        : `برای سفارش‌های بالای ${formatMillions(INSTALMENT_MIN_PRICE)} تومان`,
      iconName: "split",
      isDisabled: !isAllowed,
    });
  }
  return methods;
}

const InstalmentChoice = (total) =>
  html`
    <div class="field-title">تعداد اقساط</div>
    ${MonthButtons(checkout.instalmentMonths, "choose-months")}
    <div class="split-row">
      <span>برآورد قسط ماهانه، بدون کارمزد</span>
      <b>${formatNumber(monthlyPayment(total, checkout.instalmentMonths))} تومان</b>
    </div>
  `;

function payLabel(total, rest) {
  if (checkout.paymentMethod === "instalments") return "ادامه در سرویس اعتباری";
  return rest ? `پرداخت ${formatNumber(rest)} تومان` : `پرداخت ${formatNumber(total)} تومان از کیف پول`;
}

function PaymentStep() {
  syncPaymentMethod();
  const total = checkoutTotal();
  const rest = total - walletShare();
  const partCount = splitAmount(rest).length;
  const isInstalment = checkout.paymentMethod === "instalments";
  return html`
    <div class="radio-list">
      ${paymentMethods().map(({ id, title, text, iconName, isDisabled }) =>
        html`
          <label class="${isDisabled && "is-disabled"}">
            <input type="radio" name="payment" value="${id}" data-change="choose-payment" ${checkout.paymentMethod ===
                id && "checked"} ${isDisabled && "disabled"}>
            ${icon(iconName)}
            <span class="radio-text"><b>${title}</b><small>${text}</small></span>
          </label>
        `
      )}
    </div>
    ${isInstalment && InstalmentChoice(total)}
    ${!isInstalment && partCount > 1 && InfoBox(
      "info",
      `مبلغ از سقف یک تراکنش بانکی (${formatMillions(BANK_TRANSACTION_LIMIT)} تومان) بیشتر است. پرداخت در ${
        formatNumber(partCount)
      } مرحله انجام می‌شود.`,
    )}
    <button type="button" class="btn primary full step-button" data-action="pay">${payLabel(total, rest)}</button>
    <p class="muted fine-print centered">نمونه اولیه: درگاه آزمایشی است و پولی جابه‌جا نمی‌شود.</p>
  `;
}

/* ---------- page ---------- */

const Summary = () =>
  html`
    <aside class="order-summary">
      <b>خلاصه سفارش</b>
      ${cartLines().map(({ product, variant, quantity }) =>
        html`
          <div class="summary-row">
            <span>${product.shortName} ${quantity > 1 && `× ${formatNumber(quantity)}`}</span>
            <span>${formatMillions(variant.price * quantity)}</span>
          </div>
        `
      )}
      <div class="summary-row"><span>هزینه ارسال</span><span>${costLabel(shippingCost())}</span></div>
      <div class="summary-row total"><span>مبلغ قابل پرداخت</span><span>${formatNumber(
        checkoutTotal(),
      )} تومان</span></div>
      <div class="hint">${smallIcon("return")} ۷ روز ضمانت بازگشت، ${smallIcon("shield")} تضمین رجیستری</div>
    </aside>
  `;

export function render() {
  if (isCartEmpty()) return EmptyCart();
  syncCheckoutStep();
  return html`
    <div class="container wide">
      <h1 class="sr-only">تکمیل سفارش</h1>
      ${StepBar()}
      <div class="cart-layout">
        <div>
          ${Step({
            number: 1,
            title: "ورود با شماره موبایل",
            form: MobileStep,
            summary: () => html`<span class="ltr">${persianDigits(checkout.mobile)}</span> ${smallIcon("check")}`,
          })}
          ${Step({
            number: 2,
            title: "آدرس تحویل",
            form: AddressStep,
            summary: () => [checkout.name, cityName(checkout), checkout.address].map(escapeHtml).join("، "),
          })}
          ${Step({
            number: 3,
            title: "روش و زمان ارسال",
            form: ShippingStep,
            summary: () => shippingLabel(checkout.shipping),
          })}
          ${Step({ number: 4, title: "پرداخت", form: PaymentStep })}
        </div>
        ${Summary()}
      </div>
    </div>
  `;
}

export const mount = mountResendTimer;

/* ---------- handlers ---------- */

const openStep = (step) => {
  checkout.step = step;
  checkout.isChangingMobile = step === 1;
  refresh();
  scrollTo(0, 0);
};

export const actions = {
  "edit-step": (element, event) => {
    event.preventDefault();
    openStep(Number(element.dataset.step));
  },
  "choose-months": ({ dataset }) => {
    checkout.instalmentMonths = Number(dataset.months);
    refresh();
  },
  pay: () => navigate(startOrderPayment()),
};

export const changes = {
  "choose-shipping": ({ value }) => {
    checkout.shipping = value;
    refresh();
  },
  "choose-payment": ({ value }) => {
    checkout.paymentMethod = value;
    refresh();
  },
};

export const forms = {
  address: () => {
    const place = readCity();
    const name = valueOf("#recipient");
    const address = valueOf("#address");
    if (!place || !name || !address) return;
    const wasHomeCity = checkout.city === HOME_CITY;
    const profile = { name, address, postalCode: valueOf("#postal-code"), ...place };
    Object.assign(checkout, profile);
    updateProfile(profile);
    if (place.city !== HOME_CITY) checkout.shipping = "post";
    else if (!wasHomeCity) checkout.shipping = "courier";
    openStep(3);
  },
};
