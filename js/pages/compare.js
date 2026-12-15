/** #compare: up to three phones side by side. #compare?diff=1 shows only the rows that differ. */
import { MAX_COMPARED } from "../config.js";
import { Breadcrumb, EmptyState, SectionHead } from "../components/common.js";
import { ProductImage } from "../components/product-image.js";
import { fromWord, lowestPrice, phones } from "../lib/catalog.js";
import { formatNumber, persianDigits } from "../lib/format.js";
import { html, smallIcon } from "../lib/html.js";
import { currentPath, currentQuery, refresh, replaceQuery } from "../router.js";
import { comparedProducts, isCompared, toggleCompared } from "../store/lists.js";
import { toast } from "../ui/toast.js";

const priceText = (phone) => {
  const price = lowestPrice(phone.variants);
  return price ? `${fromWord(phone)}${formatNumber(price)} تومان` : "قیمت روز با تماس";
};
const memoryText = (phone) =>
  [
    ...new Set(
      phone.variants.filter((v) => v.storage).map((v) => `${persianDigits(v.storage)} گیگ، رم ${persianDigits(v.ram)}`),
    ),
  ]
    .join("<br>");

const ROWS = [
  ["قیمت", priceText],
  ["حافظه و رم", memoryText],
  ["شبکه", (phone) => phone.network],
  ["سیم‌کارت", (phone) => phone.sim],
  ["رنگ", (phone) => phone.colors.map((c) => c.name).join("، ")],
  ["نسخه / منطقه", (phone) => phone.region],
  ["وضعیت رجیستری", (phone) => phone.registry],
  ["گارانتی", (phone) => phone.warranty],
  ["محتویات جعبه", (phone) => phone.boxContents],
];

const onlyDifferences = () => currentQuery().has("diff");

const AddPhone = (count) =>
  count < MAX_COMPARED
    ? html`
      <div class="field">
        <label for="add-compared">افزودن گوشی (${formatNumber(count)} از ${formatNumber(MAX_COMPARED)})</label>
        <select id="add-compared" data-change="add-compared">
          <option value="">انتخاب کنید…</option>
          ${phones.filter((p) => !isCompared(p.id)).map((p) => html`<option value="${p.id}">${p.shortName}</option>`)}
        </select>
      </div>
    `
    : html`<p class="muted">برای افزودن گوشی دیگر، یکی را حذف کنید.</p>`;

const DifferencesSwitch = () =>
  html`
    <label class="switch-row">
      <span>فقط تفاوت‌ها</span>
      <input class="sr-only" type="checkbox" data-change="only-differences" ${onlyDifferences() && "checked"}>
      <span class="switch"></span>
    </label>
  `;

const PhoneHead = (phone) =>
  html`
    <th>
      <button type="button" class="compare-remove" data-action="toggle-compared" data-id="${phone.id}"
        aria-label="حذف ${phone.shortName} از مقایسه">${smallIcon("x")}</button>
      <a href="#p-${phone.id}">${ProductImage(phone)}<b>${phone.shortName}</b></a>
    </th>
  `;

function CompareTable(list) {
  const rows = ROWS
    .map(([title, read]) => ({ title, values: list.map((phone) => read(phone) || "—") }))
    .filter((row) => !onlyDifferences() || new Set(row.values).size > 1);
  return html`
    <div class="table-scroll compare-table">
      <table style="--phones:${list.length}">
        <thead>
          <tr><th></th>${list.map(PhoneHead)}</tr>
        </thead>
        <tbody>
          ${rows.map((row) =>
            html`<tr><th>${row.title}</th>${row.values.map((value) => html`<td>${value}</td>`)}</tr>`
          )}
          <tr><th></th>${list.map((p) => html`<td><a class="btn primary small" href="#p-${p.id}">مشاهده</a></td>`)}</tr>
        </tbody>
      </table>
    </div>
  `;
}

export function render() {
  const list = comparedProducts();
  return html`
    <div class="container">
      ${Breadcrumb(["مقایسه گوشی‌ها"])}
      ${SectionHead("مقایسه گوشی‌ها", "تا سه گوشی را کنار هم ببینید.", "h1")}
      <div class="compare-bar">${AddPhone(list.length)}${list.length > 1 && DifferencesSwitch()}</div>
      ${list.length
        ? CompareTable(list)
        : EmptyState("هنوز گوشی‌ای انتخاب نشده", "از فهرست بالا انتخاب کنید یا در صفحه هر گوشی روی نشان مقایسه بزنید.")}
    </div>
  `;
}

export const actions = {
  /* also the compare button on the product page */
  "toggle-compared": (button) => {
    const { id } = button.dataset;
    const link = html`<a href="#compare">مشاهده مقایسه</a>`;
    if (!toggleCompared(id)) {
      toast(`حداکثر سه گوشی، ${link}`);
      return;
    }
    if (currentPath() === "compare") {
      refresh();
      return;
    }
    button.classList.toggle("is-active", isCompared(id));
    toast(isCompared(id) ? `به مقایسه اضافه شد، ${link}` : "از مقایسه حذف شد");
  },
};

export const changes = {
  "add-compared": ({ value }) => {
    if (value) toggleCompared(value);
    refresh();
  },
  "only-differences": ({ checked }) => {
    replaceQuery(checked ? { diff: 1 } : {});
    refresh();
  },
};
