/** #hamkar: wholesale account, price list and bulk order. */
import { HOME_CITY } from "../config.js";
import { Details, FeatureList, SectionHead } from "../components/common.js";
import { OrderRow } from "../components/order-row.js";
import { colorOf, memoryLabel, phones } from "../lib/catalog.js";
import { formatNumber } from "../lib/format.js";
import { $, $$, escapeHtml, html, smallIcon } from "../lib/html.js";
import { queryWords } from "../lib/search.js";
import { normalize, parseAmount, parseMobile } from "../lib/text.js";
import { navigate, refresh } from "../router.js";
import { currentMobile, currentUser } from "../store/account.js";
import {
  approvePartner,
  bulkQuantity,
  bulkSummary,
  currentPartner,
  leavePartnership,
  partnerOrders,
  partnerPrice,
  placeBulkOrder,
  requestPartnership,
  setBulkQuantity,
} from "../store/partner.js";
import { markInvalid, valueOf } from "../ui/forms.js";
import { toast } from "../ui/toast.js";

const MAX_BULK_QUANTITY = 100;
const FEATURES = [
  ["doc", "لیست قیمت روزانه", "همه مدل‌ها در یک صفحه، به‌روز با نرخ امروز"],
  ["bolt", "خرید سریع", "تعداد را کنار هر مدل بزنید و یکجا سفارش دهید"],
  ["shield", "فاکتور رسمی", "خرید مستقیم از واردکننده با تضمین رجیستری"],
  ["truck", "ارسال به سراسر کشور", "تیپاکس و باربری، یا تحویل از انبار شیراز"],
];

/* ---------- account ---------- */

const RequestForm = () =>
  html`
    <form class="calculator" data-form="partner-request">
      <b class="box-title">درخواست حساب همکار</b>
      <div
        class="field"><label for="partner-name">نام و نام خانوادگی</label><input id="partner-name" required value="${escapeHtml(
          currentUser()?.name,
        )}"></div>
      <div class="field"><label for="partner-shop">نام فروشگاه</label><input id="partner-shop" required></div>
      <div class="two-columns">
        <div class="field"><label for="partner-city">شهر</label><input id="partner-city" required value="${HOME_CITY}"></div>
        <div class="field">
          <label for="partner-mobile">موبایل</label>
          <input id="partner-mobile" type="tel" dir="ltr" inputmode="numeric" required value="${currentMobile()}">
          <span class="field-error">شماره را به شکل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید.</span>
        </div>
      </div>
      <button class="btn primary full">ارسال درخواست</button>
      <p class="muted fine-print">نمونه اولیه: اطلاعات فقط در همین مرورگر می‌ماند.</p>
    </form>
  `;

const PartnerBox = ({ name, shop, city, isApproved }) =>
  html`
    <div class="calculator">
      <b class="box-title">${escapeHtml(shop)}</b>
      ${Details([
        ["نام", escapeHtml(name)],
        ["شهر", escapeHtml(city)],
        [
          "وضعیت",
          html`<span class="status ${isApproved ? "is-done" : "is-running"}">${
            isApproved ? "حساب فعال" : "در انتظار تأیید"
          }</span>`,
        ],
      ])}
      ${isApproved
        ? html`<a class="btn navy full" href="#hamkar" data-action="open-section" data-section="price-list">لیست قیمت امروز</a>`
        : html`
          <p class="muted">کارشناس همکاران درخواست را بررسی می‌کند و پیامک می‌زند.</p>
          <button type="button" class="btn primary full" data-action="approve-partner">تأیید حساب (فقط در نمونه)</button>
        `}
      <button type="button" class="link" data-action="leave-partnership">${isApproved
        ? "خروج از پنل همکار"
        : "انصراف از درخواست"}</button>
    </div>
  `;

/* ---------- price list ---------- */

function PriceRow(phone, variant, isApproved) {
  const color = phone.colors.length > 1 && colorOf(phone, variant).name;
  const quantity = bulkQuantity(variant.id);
  const searchText = normalize([phone.name, phone.latinName, color].filter(Boolean).join(" "));
  const hiddenPrice = html`<span class="blur" aria-hidden="true">۰۰۰٬۰۰۰٬۰۰۰</span>`;
  return html`
    <tr data-text="${searchText}">
      <td>${phone.shortName}${color && html`<br><small class="muted">${color}</small>`}</td>
      <td>${memoryLabel(variant) || "—"}</td>
      <td>${phone.region || "—"}</td>
      <td>${variant.price ? formatNumber(variant.price) : "تماس"}</td>
      <td>${!variant.price
        ? "تماس"
        : isApproved
        ? html`<b>${formatNumber(partnerPrice(variant.price))}</b>`
        : hiddenPrice}</td>
      <td>
        <input class="bulk-quantity" aria-label="تعداد ${phone.shortName}" inputmode="numeric" placeholder="۰"
          data-input="set-bulk-quantity" data-variant="${variant.id}" value="${quantity > 0 &&
            formatNumber(quantity)}" ${!(isApproved && variant.price) && "disabled"}>
      </td>
    </tr>
  `;
}

const BulkBar = () => {
  const { count, total } = bulkSummary();
  return html`
    <span>${count
      ? html`${formatNumber(count)} دستگاه، <b>${formatNumber(total)}</b> تومان`
      : "تعداد را کنار هر مدل وارد کنید."}</span>
    <button type="button" class="btn primary" data-action="place-bulk-order" ${!count &&
      "disabled"}>ثبت سفارش عمده</button>
  `;
};

const PriceList = (isApproved) =>
  html`
    <div class="section-head price-list-head" id="price-list">
      <div>
        <h2>لیست قیمت همکار</h2>
        <p>${isApproved
          ? "قیمت همکار در این نمونه ۳٪ کمتر از تک‌فروشی فرض شده است."
          : "ستون همکار پس از تأیید حساب نمایش داده می‌شود."}</p>
      </div>
      <span class="spacer"></span>
      <div
        class="field"><input type="search" placeholder="جستجو در لیست" aria-label="جستجو در لیست قیمت" data-input="filter-price-list"></div>
    </div>
    <div class="table-scroll large">
      <table>
        <thead>
          <tr>
            <th>مدل</th>
            <th>حافظه</th>
            <th>نسخه</th>
            <th>قیمت تکی (تومان)</th>
            <th>قیمت همکار</th>
            <th>تعداد</th>
          </tr>
        </thead>
        <tbody id="price-rows">${phones.map((p) => p.variants.map((v) => PriceRow(p, v, isApproved)))}</tbody>
      </table>
    </div>
    ${isApproved && html`<div class="bulk-bar" id="bulk-bar">${BulkBar()}</div>`}
  `;

/* ---------- page ---------- */

export function render() {
  const partner = currentPartner();
  const isApproved = Boolean(partner?.isApproved);
  const orders = partnerOrders();
  return html`
    <div class="container">
      <div class="page-hero is-navy">
        <div>
          <span class="hero-label">${smallIcon("users")} ویژه فروشندگان و مغازه‌داران</span>
          <h1>پنل همکاران دنا همراه</h1>
          <p>قیمت عمده روزانه از واردکننده رسمی، خرید سریع از لیست و فاکتور رسمی. پس از تأیید حساب، قیمت‌های همکار برایتان باز می‌شود.</p>
        </div>
        ${partner ? PartnerBox(partner) : RequestForm()}
      </div>
      ${!isApproved && html`<section class="section">${FeatureList(FEATURES)}</section>`}
      ${orders.length > 0 &&
        html`<section class="section">${SectionHead("سفارش‌های عمده من")}${orders.map(OrderRow)}</section>`}
      ${PriceList(isApproved)}
    </div>
  `;
}

/* ---------- handlers ---------- */

export const actions = {
  "approve-partner": () => {
    approvePartner();
    refresh();
    toast("حساب همکار فعال شد");
  },
  "leave-partnership": () => {
    leavePartnership();
    refresh();
  },
  "place-bulk-order": () => {
    navigate(`#order-${placeBulkOrder().id}`);
    toast("سفارش عمده ثبت شد");
  },
};

export const inputs = {
  "set-bulk-quantity": (input) => {
    const quantity = Math.min(MAX_BULK_QUANTITY, parseAmount(input.value));
    input.value = quantity ? formatNumber(quantity) : "";
    setBulkQuantity(input.dataset.variant, quantity);
    $("#bulk-bar").innerHTML = BulkBar();
  },
  "filter-price-list": ({ value }) => {
    const words = queryWords(value);
    $$("#price-rows tr").forEach((row) => (row.hidden = !words.every((word) => row.dataset.text.includes(word))));
  },
};

export const forms = {
  "partner-request": () => {
    const mobile = parseMobile($("#partner-mobile").value);
    if (markInvalid("#partner-mobile", !mobile)) return;
    requestPartnership({
      name: valueOf("#partner-name"),
      shop: valueOf("#partner-shop"),
      city: valueOf("#partner-city"),
      mobile,
    });
    refresh();
    toast("درخواست شما ثبت شد");
  },
};
