/** #c-<category>: every category except phones. Filters are kept in the address bar. */
import { brandNames } from "../data/brands.js";
import { categories } from "../data/categories.js";
import { lowestPrice, productsOfCategory } from "../lib/catalog.js";
import { formatNumber } from "../lib/format.js";
import { html, smallIcon } from "../lib/html.js";
import { Breadcrumb, EmptyState, SectionHead, WhatsappButton } from "../components/common.js";
import { ProductCard } from "../components/product-card.js";
import { currentQuery, refresh, replaceQuery } from "../router.js";
import { render as NotFound } from "./not-found.js";

const SORT_LABELS = { relevant: "مرتبط‌ترین", newest: "جدیدترین", cheap: "ارزان‌ترین", expensive: "گران‌ترین" };

const price = (product) => lowestPrice(product.variants);
const sorters = {
  newest: (a, b) => b.shopId - a.shopId,
  cheap: (a, b) => (price(a) ?? Infinity) - (price(b) ?? Infinity),
  expensive: (a, b) => (price(b) ?? 0) - (price(a) ?? 0),
};

const readFilters = () => {
  const query = currentQuery();
  return { brand: query.get("brand") ?? "", sort: query.get("sort") ?? "relevant", priced: query.has("priced") };
};
function update(changes) {
  const next = { ...readFilters(), ...changes };
  const query = {};
  if (next.brand) query.brand = next.brand;
  if (next.sort !== "relevant") query.sort = next.sort;
  if (next.priced) query.priced = 1;
  replaceQuery(query);
  refresh();
}

const EmptyCategory = (key) =>
  EmptyState(
    "فعلاً کالایی در این دسته موجود نیست",
    "شماره‌تان را بگذارید تا با موجود شدن خبرتان کنیم، یا موجودی را بپرسید.",
    html`
      <div class="button-row centered">
        <button type="button" class="btn navy" data-action="toggle-alert" data-id="${key}">${smallIcon(
          "bell",
        )} موجود شد خبرم کن</button>
        ${WhatsappButton(`سلام، درباره ${categories[key].name} سؤال دارم`)}
      </div>
    `,
  );

export function render(key) {
  if (!Object.hasOwn(categories, key) || key === "phone") return NotFound();
  const { name } = categories[key];
  const products = productsOfCategory(key);
  const { brand, sort, priced } = readFilters();
  const brands = [...new Set(products.map((p) => p.brand))];
  const list = products.filter((p) => (!brand || p.brand === brand) && (!priced || price(p)));
  if (sorters[sort]) list.sort(sorters[sort]);

  const subtitle = products.length > 0 && `${formatNumber(products.length)} کالا، برخی قیمت‌ها و کالاها نمونه هستند`;
  return html`
    <div class="container">
      ${Breadcrumb([name])}
      ${SectionHead(name, subtitle, "h1")}
      ${!products.length ? EmptyCategory(key) : html`
        <div class="brand-chips text-only">
          ${["", ...brands].map((b) =>
            html`
              <button type="button" data-action="category-brand" data-brand="${b}" class="${b === brand &&
                "is-active"}">${brandNames[b] ?? "همه برندها"}</button>
            `
          )}
        </div>
        <div class="toolbar">
          <span class="toolbar-label">${smallIcon("sort")} مرتب‌سازی:</span>
          ${Object.entries(SORT_LABELS).map(([s, label]) =>
            html`
              <button type="button" class="sort-button ${sort === s && "is-active"}" data-action="category-sort"
                data-sort="${s}">${label}</button>
            `
          )}
          <button type="button" class="sort-button ${priced &&
            "is-active"}" data-action="category-priced" aria-pressed="${String(priced)}">فقط قیمت‌دار</button>
          <span class="spacer"></span>
          <span class="result-count">${formatNumber(list.length)} کالا</span>
        </div>
        ${list.length ? html`<div class="product-grid">${list.map((p) => ProductCard(p))}</div>` : EmptyState(
          "کالایی با این فیلتر پیدا نشد",
          "قیمت کالاهای این برند را با تماس اعلام می‌کنیم.",
          html`<button type="button" class="btn outline small" data-action="category-priced">نمایش همه</button>`,
        )}
      `}
    </div>
  `;
}

export const actions = {
  "category-brand": ({ dataset }) => update({ brand: dataset.brand }),
  "category-sort": ({ dataset }) => update({ sort: dataset.sort }),
  "category-priced": () => update({ priced: !readFilters().priced }),
};
