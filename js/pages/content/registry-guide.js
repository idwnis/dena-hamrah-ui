/** #regguide: checking that a phone is registered, with an IMEI checker. */
import { Article } from "../../components/article.js";
import { WhatsappButton } from "../../components/common.js";
import { formatNumber } from "../../lib/format.js";
import { $, html } from "../../lib/html.js";
import { isValidImei, onlyDigits } from "../../lib/text.js";

const IMEI_LENGTH = 15;

const ImeiForm = () =>
  html`
    <form class="panel" data-form="check-imei">
      <h3>شناسه را درست نوشته‌اید؟</h3>
      <p class="muted step-hint">این ابزار فقط درستی شماره را می‌سنجد. وضعیت رجیستری را باید از همتا بپرسید.</p>
      <div class="field">
        <label for="imei">شناسه IMEI</label>
        <input id="imei" dir="ltr" inputmode="numeric" placeholder="15 digits">
      </div>
      <button class="btn navy">بررسی شماره</button>
      <p class="imei-result" id="imei-result" role="status"></p>
    </form>
  `;

export const render = () =>
  Article({
    title: "راهنمای رجیستری گوشی",
    lead: "پیش از پرداخت یا هنگام تحویل، در سه دقیقه مطمئن شوید گوشی رجیستر شده است.",
    body: html`
      <ol>
        <li>کد <span class="code ltr">*#06#</span> را بگیرید تا شناسه ۱۵ رقمی IMEI نمایش داده شود.</li>
        <li>شناسه روی صفحه را با شناسه روی جعبه و فاکتور مقایسه کنید.</li>
        <li>کد <span class="code ltr">*7777#</span> را بگیرید یا به سامانه همتا بروید و شناسه را وارد کنید.</li>
        <li>وضعیت باید «رجیستر شده» باشد و مدل با گوشی شما یکی باشد.</li>
      </ol>
      ${ImeiForm()}
      <h2>گوشی دو سیم‌کارت</h2>
      <p>گوشی‌های دو سیم‌کارت دو شناسه دارند. هر دو را بررسی کنید.</p>
      <h2>اگر رجیستر نبود</h2>
      <p>با ما تماس بگیرید. گوشی کامل پس گرفته می‌شود.</p>
      <div class="button-row">
        <a class="btn navy" href="https://hamta.ntsw.ir" target="_blank" rel="noopener">ورود به سامانه همتا</a>
        ${WhatsappButton("سلام، درباره رجیستری گوشی سؤال دارم", "پرسش در واتساپ")}
      </div>
    `,
  });

function imeiMessage(digits) {
  if (digits.length !== IMEI_LENGTH) {
    return `شناسه باید ${formatNumber(IMEI_LENGTH)} رقم باشد؛ ${formatNumber(digits.length)} رقم وارد کرده‌اید.`;
  }
  return isValidImei(digits)
    ? "شماره درست است. حالا آن را در سامانه همتا استعلام کنید."
    : "این شماره معتبر نیست. دوباره از روی صفحه گوشی بنویسید.";
}

export const forms = {
  "check-imei": () => {
    const digits = onlyDigits($("#imei").value);
    const result = $("#imei-result");
    result.textContent = imeiMessage(digits);
    result.classList.toggle("is-valid", isValidImei(digits));
  },
};
