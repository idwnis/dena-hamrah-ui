/** Phone list with filters. The filters are read from, and written to, the address bar. */
import { filterBrands } from "../data/brands.js";
import { isInTier, priceTiers } from "../data/categories.js";
import { isBrand, phones } from "../lib/catalog.js";
import { nextDelivery } from "../lib/dates.js";
import { formatNumber, persianDigits } from "../lib/format.js";
import { $, $$, html, smallIcon } from "../lib/html.js";
import {
  activeFilterCount,
  filterOptions,
  filterPhones,
  filtersToQuery,
  matchingVariants,
  parseFilters,
  sortOptions,
} from "../lib/phone-filters.js";
import { Breadcrumb, EmptyState } from "../components/common.js";
import { ProductCard } from "../components/product-card.js";
import { currentQuery, replaceQuery } from "../router.js";
import { openSheet } from "../ui/sheet.js";

/** @type {import("../lib/phone-filters.js").PhoneFilters} */
let filters = parseFilters(new URLSearchParams());

const countPhones = (test) => formatNumber(phones.filter(test).length);
const sameDayLabel = () => `ارسال ${nextDelivery().word}`;

/* ---------- filter panel: beside the list, or in a bottom sheet on phones ---------- */
const Switch = (key, label) =>
  html`
    <label class="switch-row">
      <span>${label}</span>
      <input class="sr-only" type="checkbox" data-change="toggle-filter" data-key="${key}" ${filters[key] && "checked"}>
      <span class="switch"></span>
    </label>
  `;

const FilterGroup = (title, content, isOpen) =>
  html`
    <details class="filter-group" ${isOpen && "open"}>
      <summary>${title} ${smallIcon("down")}</summary>
      <div class="filter-options">${content}</div>
    </details>
  `;

const Checkboxes = (key, label, test) =>
  filterOptions[key].map((value) =>
    html`
      <label>
        <input type="checkbox" data-change="toggle-filter-value" data-key="${key}" value="${value}" ${filters[key]
          .includes(value) && "checked"}>${label(value)}<small>${countPhones((p) => test(p, value))}</small>
      </label>
    `
  );

const PriceOptions = () =>
  html`
    ${priceTiers.map((tier, i) =>
      (tier.name || filters.tier === i) && html`
        <label>
          <input type="radio" name="price-tier" data-change="choose-tier" value="${i}" ${filters.tier === i &&
            "checked"}>${tier.range}
          <small>${countPhones((p) => p.variants.some((v) => isInTier(v.price, i)))}</small>
        </label>
      `
    )}
    ${filters.tier !== null &&
      html`<button type="button" class="link" data-action="remove-filter" data-key="tier">حذف محدوده</button>`}
  `;

const gigabytes = (value) => `${persianDigits(value)} گیگابایت`;
const hasVariantWith = (key) => (phone, value) => phone.variants.some((v) => String(v[key]) === value);

const FilterFields = () =>
  html`
    ${Switch("sameDay", html`${smallIcon("bolt")} ${sameDayLabel()} در شیراز`)}
    ${Switch("priced", "فقط کالاهای قیمت‌دار")}
    ${FilterGroup("برند", Checkboxes("brand", (b) => filterBrands[b], isBrand), true)}
    ${FilterGroup("محدوده قیمت", PriceOptions(), true)}
    ${FilterGroup("حافظه داخلی", Checkboxes("storage", gigabytes, hasVariantWith("storage")), true)}
    ${FilterGroup("حافظه رم", Checkboxes("ram", gigabytes, hasVariantWith("ram")))}
    ${FilterGroup("شبکه", Checkboxes("network", (n) => n, (p, n) => p.network === n))}
    ${FilterGroup(
      "وضعیت رجیستری",
      html`
        <label><input type="checkbox" checked disabled>رجیستر شده<small>${formatNumber(phones.length)}</small></label>
        <p class="muted fine-print">همه گوشی‌های دنا همراه رجیستر شده هستند.</p>
      `,
    )}
  `;

const FilterPanel = () =>
  html`
    <div class="filter-head">
      ${smallIcon("filter")} فیلترها <button type="button" class="link" data-action="clear-filters">حذف همه</button>
    </div>
    ${FilterFields()}
  `;

/* ---------- results ---------- */
const AppliedFilters = () => {
  const chips = [
    ...filters.brand.map((v) => ["brand", v, filterBrands[v]]),
    filters.tier !== null && ["tier", "", priceTiers[filters.tier].range],
    ...filters.storage.map((v) => ["storage", v, `${persianDigits(v)} گیگ`]),
    ...filters.ram.map((v) => ["ram", v, `رم ${persianDigits(v)}`]),
    ...filters.network.map((v) => ["network", v, v]),
    filters.sameDay && ["sameDay", "", sameDayLabel()],
    filters.priced && ["priced", "", "قیمت‌دار"],
  ].filter(Boolean);
  return chips.length > 0 && html`
    <div class="applied-filters">
      ${chips.map(([key, value, label]) =>
        html`
          <button type="button" data-action="remove-filter" data-key="${key}"
            data-value="${value}">${label} ${smallIcon("x")}</button>
        `
      )}
      <button type="button" class="clear-all" data-action="clear-filters">حذف همه</button>
    </div>
  `;
};

const Results = () => {
  const list = filterPhones(filters);
  return html`
    ${AppliedFilters()}
    <div class="toolbar">
      <span class="toolbar-label">${smallIcon("sort")} مرتب‌سازی:</span>
      ${Object.entries(sortOptions).map(([key, label]) =>
        html`
          <button type="button" class="sort-button ${filters.sort === key && "is-active"}" data-action="sort-phones"
            data-sort="${key}">${label}</button>
        `
      )}
      <span class="spacer"></span>
      <span class="result-count">${formatNumber(list.length)} کالا</span>
    </div>
    ${list.length
      ? html`<div class="product-grid">${list.map((p) => ProductCard(p, matchingVariants(p, filters)))}</div>`
      : EmptyState(
        "گوشی‌ای با این فیلترها پیدا نشد",
        "چند فیلتر را بردارید یا با ما تماس بگیرید تا موجودی را بپرسید.",
        html`<button type="button" class="btn outline small" data-action="clear-filters">حذف همه فیلترها</button>`,
      )}
  `;
};

const BrandChips = () =>
  html`
    <div class="brand-chips">
      ${Object.entries(filterBrands).map(([brand, name]) =>
        html`
          <button type="button" data-action="toggle-brand" data-brand="${brand}" class="${filters.brand.includes(
            brand,
          ) && "is-active"}">
            <img src="img/cut/${phones.find((p) => isBrand(p, brand)).id}.webp" alt="">${name}
          </button>
        `
      )}
    </div>
  `;

const mobileFilterLabel = () => {
  const count = activeFilterCount(filters);
  return html`${smallIcon("filter")} فیلترها${count > 0 && ` (${formatNumber(count)})`}`;
};

export function render() {
  filters = parseFilters(currentQuery());
  return html`
    <div class="container">
      ${Breadcrumb(["گوشی موبایل"])}
      <div class="section-head listing-head">
        <div>
          <h1>گوشی موبایل</h1>
          <p>${formatNumber(phones.length)} مدل، همه رجیستر شده با گارانتی، قیمت‌ها به‌روز ۲۳ آذر</p>
        </div>
      </div>
      ${BrandChips()}
      <div class="listing-layout">
        <aside class="filter-panel" id="filter-panel">${FilterPanel()}</aside>
        <div>
          <div class="mobile-filter"><button type="button" data-action="open-filters">${mobileFilterLabel()}</button></div>
          <div id="phone-results">${Results()}</div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- changing filters ---------- */

/** Redraws a filter list without losing open groups, scroll position or keyboard focus. */
function redrawFields(container, content) {
  const openGroups = $$("details", container).map((d) => d.open);
  const { scrollTop } = container;
  const { key, change } = container.contains(document.activeElement) ? document.activeElement.dataset : {};
  const focused = key && change &&
    `[data-key="${key}"]` + (document.activeElement.value !== "on" ? `[value="${document.activeElement.value}"]` : "");
  container.innerHTML = content;
  $$("details", container).forEach((d, i) => (d.open = openGroups[i]));
  container.scrollTop = scrollTop;
  if (focused) $(focused, container)?.focus({ preventScroll: true });
}

function update(changes) {
  Object.assign(filters, changes);
  replaceQuery(filtersToQuery(filters));
  $("#phone-results").innerHTML = Results();
  redrawFields($("#filter-panel"), FilterPanel());
  $$(".brand-chips button").forEach((b) => b.classList.toggle("is-active", filters.brand.includes(b.dataset.brand)));
  $(".mobile-filter button").innerHTML = mobileFilterLabel();
  const sheetBody = $(".filter-sheet .sheet-body");
  if (sheetBody) {
    redrawFields(sheetBody, FilterFields());
    $(".filter-sheet .sheet-foot .navy").textContent = showResultsLabel();
  }
}

const showResultsLabel = () => `نمایش ${formatNumber(filterPhones(filters).length)} کالا`;
const toggled = (list, value) => list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export const actions = {
  "toggle-brand": ({ dataset: { brand } }) => update({ brand: toggled(filters.brand, brand) }),
  "sort-phones": ({ dataset }) => update({ sort: dataset.sort }),
  "clear-filters": () => update({ ...parseFilters(new URLSearchParams()), sort: filters.sort }),
  "remove-filter": ({ dataset: { key, value } }) => {
    if (key === "tier") update({ tier: null });
    else if (value) update({ [key]: toggled(filters[key], value) });
    else update({ [key]: false });
  },
  "open-filters": () =>
    openSheet({
      title: "فیلترها",
      className: "bottom-sheet filter-sheet",
      body: FilterFields(),
      footer: html`
        <button type="button" class="btn navy" data-action="close-sheet">${showResultsLabel()}</button>
        <button type="button" class="btn outline" data-action="clear-filters">حذف همه</button>
      `,
    }),
};

export const changes = {
  "toggle-filter": ({ dataset: { key }, checked }) => update({ [key]: checked }),
  "toggle-filter-value": ({ dataset: { key }, value }) => update({ [key]: toggled(filters[key], value) }),
  "choose-tier": ({ value }) => update({ tier: Number(value) }),
};
