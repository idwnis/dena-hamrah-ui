/** "Tell me when it is available or its price changes", for a product or a whole category. */
import { categories } from "../data/categories.js";
import { getProduct } from "../lib/catalog.js";
import { $, $$, html } from "../lib/html.js";
import { parseMobile } from "../lib/text.js";
import { currentMobile } from "../store/account.js";
import { addAlert, hasAlert, removeAlert } from "../store/posts.js";
import { markInvalid } from "../ui/forms.js";
import { closeSheet, openSheet } from "../ui/sheet.js";
import { toast } from "../ui/toast.js";

/** Alerts are saved for a product id or a category key. */
export const alertTarget = (id) => {
  const product = getProduct(id);
  return product
    ? { name: product.shortName, link: `#p-${id}` }
    : { name: categories[id]?.name ?? "", link: `#c-${id}` };
};

const syncButtons = (id) =>
  $$(`[data-action=toggle-alert][data-id="${id}"]`).forEach((b) => b.classList.toggle("is-active", hasAlert(id)));

export const actions = {
  "toggle-alert": ({ dataset: { id } }) => {
    if (hasAlert(id)) {
      removeAlert(id);
      syncButtons(id);
      toast("اطلاع‌رسانی لغو شد");
      return;
    }
    openSheet({
      title: "اطلاع‌رسانی",
      body: html`
        <p>وقتی ${alertTarget(id).name} موجود شد یا قیمتش تغییر کرد، با پیامک خبرتان می‌کنیم.</p>
        <form data-form="alert" data-id="${id}">
          <div class="field">
            <label for="alert-mobile">شماره موبایل</label>
            <input id="alert-mobile" type="tel" dir="ltr" inputmode="numeric" placeholder="09xx xxx xxxx" value="${currentMobile()}">
            <span class="field-error">شماره را به شکل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید.</span>
          </div>
          <button class="btn navy full">خبرم کن</button>
        </form>
      `,
    });
  },
};

export const forms = {
  alert: ({ dataset: { id } }) => {
    const mobile = parseMobile($("#alert-mobile").value);
    if (markInvalid("#alert-mobile", !mobile)) return;
    addAlert(id, mobile);
    closeSheet();
    syncButtons(id);
    toast("ثبت شد؛ با پیامک خبرتان می‌کنیم (نمونه)");
  },
};
