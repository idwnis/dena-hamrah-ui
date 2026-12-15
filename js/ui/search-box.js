/** Search box in the header, and the full-screen search on phones. */
import { phoneBrands } from "../data/brands.js";
import { categories, categoryLink } from "../data/categories.js";
import { isPhone, lowestPrice, phones } from "../lib/catalog.js";
import { $, escapeHtml, html, icon, smallIcon } from "../lib/html.js";
import { formatMillions, formatNumber, persianDigits, whatsappLink } from "../lib/format.js";
import { searchProducts } from "../lib/search.js";
import { navigate } from "../router.js";
import { shop } from "../config.js";
import { ProductImage } from "../components/product-image.js";
import { closeSheet, openRawSheet } from "./sheet.js";

const POPULAR_SEARCHES = ["آیفون ۱۷", "گلکسی A57", "ردمی نوت ۱۷", "S26 Ultra", "موتورولا"];
const MAX_SUGGESTIONS = 6;
const unique = (list) => [...new Set(list)];

const ProductSuggestion = (product) => {
  const storage = product.variants[0].storage &&
    `، از ${persianDigits(Math.min(...product.variants.map((v) => v.storage)))} گیگ`;
  const price = lowestPrice(product.variants);
  return html`
    <a class="search-result" href="#p-${product.id}">
      ${ProductImage(product)}
      <span class="result-title">${product.shortName}<br><small class="muted">${product.registry ||
        categories[product.category].name}${storage}</small></span>
      <span class="result-price">${price ? formatMillions(price) : "تماس"}</span>
    </a>
  `;
};

const GroupLink = (href, title) =>
  html`<a class="search-result" href="${href}"><span class="result-title">${title}</span>${smallIcon("chev")}</a>`;

function SearchPanel(query) {
  if (!query.trim()) {
    return html`
      <h6>جستجوهای پرطرفدار</h6>
      <div class="search-tags">
        ${POPULAR_SEARCHES.map((text) => html`<button type="button" data-action="fill-search">${text}</button>`)}
      </div>
    `;
  }
  const results = searchProducts(query);
  if (!results.length) {
    return html`
      <div class="search-empty">
        <b>نتیجه‌ای برای «${escapeHtml(query)}» پیدا نشد.</b><br>
        <span class="muted">املای دیگری امتحان کنید یا بپرسید:</span>
        <div class="button-row tight">
          <a class="btn navy small" href="tel:${shop.phone}">${smallIcon("phone")} تماس</a>
          <a class="btn green small" href="${whatsappLink(`سلام، دنبال این کالا هستم: ${query}`)}">${smallIcon(
            "wa",
          )} واتساپ</a>
        </div>
      </div>
    `;
  }
  const brands = unique(results.filter(isPhone).map((p) => p.brand));
  const groups = unique(results.filter((p) => !isPhone(p)).map((p) => p.category));
  const phoneCount = (brand) => formatNumber(phones.filter((p) => p.brand === brand).length);
  return html`
    <h6>دسته‌ها</h6>
    ${groups.map((key) => GroupLink(categoryLink(key), categories[key].name))}
    ${brands.map((brand) =>
      GroupLink(
        `#phones?brand=${brand}`,
        html`گوشی ${phoneBrands[brand]} <span class="muted">(${phoneCount(brand)} مدل)</span>`,
      )
    )}
    <h6>کالاها</h6>
    ${results.slice(0, MAX_SUGGESTIONS).map(ProductSuggestion)}
    ${results.length > MAX_SUGGESTIONS && html`
      <a class="search-result see-all" href="#s-${encodeURIComponent(query.trim())}">
        مشاهده هر ${formatNumber(results.length)} نتیجه ${smallIcon("chev")}
      </a>
    `}
  `;
}

const headerInput = () => $("#search-input");
/** The panel belonging to an input: in the header, or in the full-screen search. */
const panelOf = (input) => input === headerInput() ? $("#search-panel") : $("#mobile-search-panel");

const showPanel = (input) => {
  panelOf(input).innerHTML = SearchPanel(input.value);
  if (input === headerInput()) $("#search-box").classList.add("is-open");
};

export const closeSearch = () => $("#search-box").classList.remove("is-open");

/** Enter: straight to the product when there is one match, otherwise to the results page. */
function submitSearch(input) {
  const query = input.value.trim();
  if (!query) return;
  input.blur();
  closeSearch();
  closeSheet();
  const results = searchProducts(query);
  navigate(results.length === 1 ? `#p-${results[0].id}` : `#s-${encodeURIComponent(query)}`);
}

export function startSearchBox() {
  headerInput().addEventListener("focus", () => showPanel(headerInput()));
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("#search-box")) closeSearch();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.dataset.input === "search") submitSearch(event.target);
  });
}

export const inputs = { search: showPanel };

export const actions = {
  "open-search": () =>
    openRawSheet(
      "mobile-search",
      html`
        <div class="sheet-head">
          <div class="search-box is-open">
            <label class="search-input">
              ${icon("search")}
              <input type="search" data-input="search" autocomplete="off" aria-label="جستجو" placeholder="جستجوی گوشی، برند یا مدل…">
            </label>
          </div>
          <button type="button" data-action="close-sheet" aria-label="بستن">${icon("x")}</button>
        </div>
        <div class="sheet-body">
          <div class="search-panel" id="mobile-search-panel">${SearchPanel("")}</div>
        </div>
      `,
    ),
  "fill-search": (button) => {
    const input = $("#sheet [data-input=search]") ?? headerInput();
    input.value = button.textContent;
    showPanel(input);
    input.focus();
  },
};
