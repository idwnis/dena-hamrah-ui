/** #profile: name and address, log-out, erase the prototype's data. */
import { CityFields, readCity } from "../../components/city-fields.js";
import { persianDigits } from "../../lib/format.js";
import { $, escapeHtml, html } from "../../lib/html.js";
import { onlyDigits } from "../../lib/text.js";
import { navigate, refresh } from "../../router.js";
import { currentMobile, eraseEverything, logOut, updateProfile } from "../../store/account.js";
import { resetCheckout } from "../../store/checkout.js";
import { markInvalid, valueOf } from "../../ui/forms.js";
import { openConfirm } from "../../ui/sheet.js";
import { toast } from "../../ui/toast.js";
import { createAccountPage } from "./account-page.js";

const Profile = (user) =>
  html`
    <h1>مشخصات و نشانی</h1>
    <form data-form="profile" class="panel">
      <div class="two-columns">
        <div class="field">
          <label for="profile-name">نام و نام خانوادگی</label>
          <input id="profile-name" required value="${escapeHtml(user.name)}" autocomplete="name">
        </div>
        <div class="field">
          <label for="profile-mobile">شماره موبایل</label>
          <input id="profile-mobile" value="${persianDigits(currentMobile())}" dir="ltr" disabled>
        </div>
        ${CityFields(user)}
      </div>
      <div class="field">
        <label for="profile-address">نشانی</label>
        <textarea id="profile-address" rows="2" placeholder="خیابان، کوچه، پلاک، واحد">${escapeHtml(
          user.address,
        )}</textarea>
      </div>
      <div class="field short">
        <label for="profile-postal-code">کد پستی (اختیاری)</label>
        <input id="profile-postal-code" inputmode="numeric" dir="ltr" value="${escapeHtml(user.postalCode)}">
        <span class="field-error">کد پستی ۱۰ رقم است.</span>
      </div>
      <button class="btn navy">ذخیره</button>
    </form>
    <div class="button-row">
      <button type="button" class="btn outline" data-action="log-out">خروج از حساب</button>
      <button type="button" class="btn outline danger" data-action="ask-erase">پاک کردن همه اطلاعات نمونه</button>
    </div>
  `;

export const { render, mount } = createAccountPage("profile", Profile);

export const actions = {
  "log-out": () => {
    logOut();
    resetCheckout();
    navigate("#account");
    toast("از حساب خارج شدید");
  },
  "ask-erase": () =>
    openConfirm({
      title: "پاک کردن اطلاعات نمونه",
      text: "حساب، سفارش‌ها، سبد، کیف پول، نظرها و علاقه‌مندی‌های این مرورگر پاک می‌شود و برنمی‌گردد.",
      confirmLabel: "پاک شود",
      cancelLabel: "انصراف",
      confirm: "erase-everything",
    }),
  "erase-everything": () => {
    eraseEverything();
    location.hash = "#home";
    location.reload();
  },
};

export const forms = {
  profile: () => {
    const place = readCity();
    if (!place) return;
    const postalCode = onlyDigits($("#profile-postal-code").value);
    if (markInvalid("#profile-postal-code", postalCode !== "" && postalCode.length !== 10)) return;
    updateProfile({ name: valueOf("#profile-name"), address: valueOf("#profile-address"), postalCode, ...place });
    resetCheckout();
    refresh();
    toast("مشخصات ذخیره شد");
  },
};
