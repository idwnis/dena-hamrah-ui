/** Frame of the account pages: side menu, and the log-in page for visitors. */
import { Breadcrumb, PrototypeNote } from "../../components/common.js";
import { MobileLoginForm, mountResendTimer } from "../../components/mobile-login-form.js";
import { TrackForm } from "../../components/track-form.js";
import { formatNumber, persianDigits } from "../../lib/format.js";
import { escapeHtml, html, icon, smallIcon } from "../../lib/html.js";
import { refresh } from "../../router.js";
import { currentMobile, currentUser } from "../../store/account.js";
import { resetCheckout } from "../../store/checkout.js";
import { wishlistCount } from "../../store/lists.js";
import { logInWithSampleAccount } from "../../store/sample-account.js";
import { toast } from "../../ui/toast.js";

const MENU = [
  ["account", "سفارش‌ها", "box"],
  ["wallet", "کیف پول", "tag"],
  ["profile", "مشخصات و نشانی", "user"],
  ["alerts", "اطلاع‌رسانی و پرسش‌ها", "bell"],
  ["wish", "علاقه‌مندی‌ها", "heart"],
  ["compare", "مقایسه", "compare"],
  ["hamkar", "پنل همکار", "users"],
];

const LoginPage = () =>
  html`
    <div class="container narrow">
      <div class="message-page login-page">
        <h1>ورود یا ثبت‌نام</h1>
        <p class="muted centered">با شماره موبایل وارد شوید. رمز عبور لازم نیست.</p>
        ${MobileLoginForm()}
        <button type="button" class="btn outline full" data-action="log-in-sample">ورود با حساب نمونه (همراه چند سفارش)</button>
        <hr class="separator">
        ${TrackForm()}
        <hr class="separator">
        <a class="btn outline full" href="#wish">${smallIcon("heart")} علاقه‌مندی‌ها${wishlistCount() > 0 &&
          ` (${formatNumber(wishlistCount())})`}</a>
        ${PrototypeNote("نمونه اولیه: پیامکی ارسال نمی‌شود و اطلاعات فقط در همین مرورگر می‌ماند.")}
      </div>
    </div>
  `;

const Layout = (path, body) =>
  html`
    <div class="container">
      ${Breadcrumb(["حساب من"])}
      <div class="account-layout">
        <aside class="account-nav">
          <div class="account-user">
            <span class="avatar">${icon("user")}</span>
            <span>
              <b>${escapeHtml(currentUser().name) || "کاربر دنا همراه"}</b>
              <small class="ltr">${persianDigits(currentMobile())}</small>
            </span>
          </div>
          ${MENU.map(([key, title, iconName]) =>
            html`<a href="#${key}" class="${key === path && "is-active"}">${smallIcon(iconName)} ${title}</a>`
          )}
        </aside>
        <div class="account-body">${body}</div>
      </div>
    </div>
  `;

/**
 * Makes a page that needs a logged-in user.
 * @param {string} path   its hash, also the highlighted menu item
 * @param {(user: import("../../types.js").User) => string} Body
 * @returns {import("../../types.js").Page}
 */
export const createAccountPage = (path, Body) => ({
  render: () => currentUser() ? Layout(path, Body(currentUser())) : LoginPage(),
  mount: mountResendTimer,
});

export const actions = {
  "log-in-sample": () => {
    logInWithSampleAccount();
    resetCheckout();
    refresh();
    toast("با حساب نمونه وارد شدید");
  },
};
