/** Log-in with a mobile number and a 5-digit code. Used in checkout and on the account page. */
import { RESEND_CODE_SECONDS } from "../config.js";
import { formatNumber, persianDigits } from "../lib/format.js";
import { $, $$, html } from "../lib/html.js";
import { normalize, parseMobile } from "../lib/text.js";
import { refresh } from "../router.js";
import { logIn } from "../store/account.js";
import { checkout, fillFromProfile } from "../store/checkout.js";
import { markInvalid } from "../ui/forms.js";
import { toast } from "../ui/toast.js";

const CODE_LENGTH = 5;

const CodeFields = () =>
  html`
    <div id="code-step">
      <div class="field">
        <label>کد ۵ رقمی ارسال‌شده به <span class="ltr">${persianDigits(checkout.mobile)}</span></label>
        <div class="code-inputs">
          ${Array.from({ length: CODE_LENGTH }, (_, i) =>
            html`
              <input inputmode="numeric" maxlength="1" aria-label="رقم ${formatNumber(i + 1)}" data-input="type-code">
            `)}
        </div>
        <span class="muted fine-print">در نمونه اولیه، هر کد ۵ رقمی پذیرفته می‌شود.</span>
        <button type="button" class="link resend-code" id="resend-code" data-action="resend-code"></button>
      </div>
    </div>
  `;

export const MobileLoginForm = () =>
  html`
    <form data-form="mobile-login">
      <div class="field">
        <label for="login-mobile">شماره موبایل</label>
        <input id="login-mobile" type="tel" inputmode="numeric" dir="ltr" placeholder="09xx xxx xxxx" value="${checkout
          .mobile}" autocomplete="tel" data-input="edit-login-mobile">
        <span class="field-error">شماره را به شکل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید.</span>
      </div>
      ${checkout.mobile && CodeFields()}
      <button class="btn navy" id="login-submit">${checkout.mobile ? "تأیید و ادامه" : "ارسال کد تأیید"}</button>
    </form>
  `;

/** Counts down to "send the code again". @returns {() => void} clean-up */
export function mountResendTimer() {
  const button = $("#resend-code");
  if (!button) return () => {};
  const tick = () => {
    const seconds = Math.ceil(RESEND_CODE_SECONDS - (Date.now() - checkout.codeSentAt) / 1000);
    button.disabled = seconds > 0;
    button.textContent = seconds > 0 ? `ارسال مجدد کد تا ${formatNumber(seconds)} ثانیه دیگر` : "ارسال مجدد کد";
    if (seconds <= 0) clearInterval(timer);
  };
  const timer = setInterval(tick, 1000);
  tick();
  return () => clearInterval(timer);
}

const codeInputs = () => $$(".code-inputs input");

export const inputs = {
  /* the code belongs to the number it was sent to */
  "edit-login-mobile": (input) => {
    if (!checkout.mobile) return;
    const isSameNumber = parseMobile(input.value) === checkout.mobile;
    $("#code-step").hidden = !isSameNumber;
    $("#login-submit").textContent = isSameNumber ? "تأیید و ادامه" : "ارسال کد تأیید";
  },
  "type-code": (input) => {
    input.value = normalize(input.value).replace(/\D/g, "").slice(-1);
    if (input.value) input.nextElementSibling?.focus();
  },
};

/** Backspace in an empty box goes to the previous one. */
export function startCodeInputs() {
  document.addEventListener("keydown", ({ key, target }) => {
    if (key === "Backspace" && target.dataset?.input === "type-code" && !target.value) {
      target.previousElementSibling?.focus();
    }
  });
}

function sendCode(mobile) {
  checkout.mobile = mobile;
  checkout.codeSentAt = Date.now();
  refresh();
  codeInputs()[0].focus();
}

export const actions = {
  "resend-code": () => {
    sendCode(checkout.mobile);
    toast("کد تأیید دوباره ارسال شد (نمونه)");
  },
};

export const forms = {
  "mobile-login": () => {
    const mobile = parseMobile($("#login-mobile").value);
    if (mobile !== checkout.mobile) {
      if (markInvalid("#login-mobile", !mobile)) return;
      sendCode(mobile);
      toast("کد تأیید ارسال شد (نمونه)");
      return;
    }
    if (codeInputs().some((input) => !input.value)) {
      toast("کد ۵ رقمی را کامل وارد کنید");
      return;
    }
    logIn(mobile);
    Object.assign(checkout, { isChangingMobile: false, step: 2 });
    fillFromProfile();
    refresh();
    toast("وارد شدید");
  },
};
