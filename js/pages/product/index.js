/** #p-<id>: one product. The chosen variant is in the address: #p-a57?variant=a57-2 */
import { MAX_QUANTITY } from "../../config.js";
import { brandNames } from "../../data/brands.js";
import { categories, categoryLink } from "../../data/categories.js";
import { Breadcrumb, InfoBox } from "../../components/common.js";
import { InstalmentCalculator } from "../../components/instalment-calculator.js";
import { ProductImage } from "../../components/product-image.js";
import { ProductRail } from "../../components/product-rail.js";
import { discountPercent, getProduct, getVariant, isPhone, productsOfCategory } from "../../lib/catalog.js";
import { formatNumber, persianDigits } from "../../lib/format.js";
import { $, $$, escapeHtml, html, smallIcon } from "../../lib/html.js";
import { refresh, replaceQuery } from "../../router.js";
import { addToCart, setQuantity } from "../../store/cart.js";
import { isCompared, isInWishlist, toggleWishlist } from "../../store/lists.js";
import { addQuestion, addReview, hasAlert } from "../../store/posts.js";
import { openSheet } from "../../ui/sheet.js";
import { toast } from "../../ui/toast.js";
import { render as NotFound } from "../not-found.js";
import { BuyBox, MobileBuyBar, StickyProduct } from "./buy-box.js";
import { Accessories, describe, KeySpecs, SpecTable } from "./details.js";
import { keepDrafts, pickedRating, pickRating, Questions, ratingText, Reviews } from "./feedback.js";
import { ProductOptions } from "./options.js";
import { selectedVariant } from "./selection.js";

const RELATED_COUNT = 10;
const SECTIONS = { intro: "معرفی", specs: "مشخصات", reviews: "نظرات", questions: "پرسش و پاسخ" };

/** Product on screen; set by render(). */
let product;

/** Same brand first, then the rest of the category. */
const relatedProducts = () => {
  const others = productsOfCategory(product.category).filter((p) => p.id !== product.id);
  const isSameBrand = (p) => p.brand === product.brand;
  return [...others.filter(isSameBrand), ...others.filter((p) => !isSameBrand(p))].slice(0, RELATED_COUNT);
};

const SectionLink = (id, title, className = "") =>
  html`<a href="#p-${product.id}" class="${className}" data-action="open-section" data-section="${id}">${title}</a>`;

const GalleryButton = (action, iconName, label, isActive) =>
  html`
    <button type="button" data-action="${action}" data-id="${product.id}" class="${isActive && "is-active"}"
      aria-label="${label}">${smallIcon(iconName)}</button>
  `;

function Gallery(variant) {
  const discount = discountPercent(variant);
  const photoColor = product.photoColorIndex ?? 0;
  return html`
    <div class="gallery">
      <div class="gallery-main">
        <div class="badges">${discount > 0 &&
          html`<span class="discount">٪${formatNumber(discount)} تخفیف</span>`}</div>
        <div class="gallery-actions">
          ${GalleryButton("toggle-wishlist", "heart", "علاقه‌مندی", isInWishlist(product.id))}
          ${GalleryButton("share-product", "share", "اشتراک‌گذاری")}
          ${GalleryButton("toggle-alert", "bell", "اطلاع از تغییر قیمت", hasAlert(product.id))}
          ${isPhone(product) && GalleryButton("toggle-compared", "compare", "مقایسه", isCompared(product.id))}
        </div>
        ${ProductImage(product, product.name)}
      </div>
      ${product.colors.length > 1 && variant.colorIndex !== photoColor &&
        html`<div class="gallery-note">تصویر مربوط به رنگ ${product.colors[photoColor].name} است.</div>`}
    </div>
  `;
}

const guaranteeText = () =>
  [
    product.boxContents && `${product.boxContents}.`,
    "دنا همراه واردکننده رسمی است.",
    product.registry?.includes("رجیستر") &&
    "شناسه گوشی را بعد از خرید در سامانه همتا استعلام کنید. اگر رجیستر نبود، کامل پس گرفته می‌شود.",
    product.isSample && "قیمت این کالا در نمونه اولیه فرضی است.",
  ].filter(Boolean).join(" ");

const Info = (variant) =>
  html`
    <div class="product-info">
      <h1>${product.name}${variant.storage &&
        ` ظرفیت ${persianDigits(variant.storage)} گیگابایت و رم ${persianDigits(variant.ram)} گیگابایت`}</h1>
      <div class="name-latin">${product.latinName}${variant.storage &&
        ` / ${variant.storage}GB, ${variant.ram}GB RAM`}</div>
      <div class="rating-row">
        <span>${smallIcon("star")} ${ratingText(product)}</span>
        ${SectionLink("reviews", "نظرتان را بنویسید")}
        ${SectionLink("questions", "پرسش و پاسخ")}
      </div>
      ${KeySpecs(product, variant)}
      ${ProductOptions(product, variant)}
      ${InfoBox("info", guaranteeText())}
    </div>
  `;

const Section = (id, title, content) => html`<div class="product-section" id="${id}"><h2>${title}</h2>${content}</div>`;

export function render(id) {
  product = getProduct(id);
  if (!product) return NotFound();
  const variant = selectedVariant(product);
  const { name } = categories[product.category];
  const brandCrumb = isPhone(product) && [`گوشی ${brandNames[product.brand]}`, `#phones?brand=${product.brand}`];
  return html`
    <div class="container">
      ${Breadcrumb(...[[name, categoryLink(product.category)], brandCrumb, [product.shortName]].filter(Boolean))}
      <div class="product-layout">
        ${Gallery(variant)}
        ${Info(variant)}
        <div class="buy-box" id="buy-box">${BuyBox(product, variant)}</div>
      </div>
      <nav class="product-tabs" id="product-tabs" aria-label="بخش‌های صفحه">
        ${Object.entries(SECTIONS).map(([key, title], i) => SectionLink(key, title, i === 0 ? "is-active" : ""))}
      </nav>
      ${Section(
        "intro",
        `معرفی ${product.shortName}`,
        html`<p>${describe(product)}</p>${isPhone(product) && Accessories(product)}`,
      )}
      ${Section("specs", "مشخصات فنی", SpecTable(product, variant))}
      ${Section("reviews", "نظرات خریداران", Reviews(product))}
      ${Section("questions", "پرسش و پاسخ", Questions(product))}
    </div>
    ${ProductRail({
      id: "rail-related",
      title: isPhone(product) ? "گوشی‌های مشابه" : "کالاهای مشابه",
      products: relatedProducts(),
    })}
    <div class="mobile-buy-bar" id="mobile-buy-bar">${MobileBuyBar(product, variant)}</div>
  `;
}

/* ---------- after drawing ---------- */

/** Redraws only the three places that show the price and the cart. */
function syncBuyBoxes() {
  const variant = selectedVariant(product);
  $("#buy-box").innerHTML = BuyBox(product, variant);
  $("#mobile-buy-bar").innerHTML = MobileBuyBar(product, variant);
  $("#sticky-product").innerHTML = StickyProduct(product, variant);
}

/** Marks the tab of the section on screen. */
function syncTabs() {
  const TAB_BAR_BOTTOM = 220;
  const current =
    Object.keys(SECTIONS).findLast((id) => document.getElementById(id).getBoundingClientRect().top < TAB_BAR_BOTTOM) ??
      "intro";
  $$("#product-tabs a").forEach((a) => a.classList.toggle("is-active", a.dataset.section === current));
}

export function mount() {
  if (!product) return;
  const stickyBar = $("#sticky-product");
  stickyBar.innerHTML = StickyProduct(product, selectedVariant(product));
  /* 120px: height of the site header */
  const observer = new IntersectionObserver(([entry]) => {
    stickyBar.classList.toggle("is-active", !entry.isIntersecting && entry.boundingClientRect.top < 0);
  }, { rootMargin: "-120px 0px 0px 0px" });
  observer.observe($("#buy-box"));
  addEventListener("scroll", syncTabs, { passive: true });
  return () => {
    observer.disconnect();
    removeEventListener("scroll", syncTabs);
    stickyBar.classList.remove("is-active");
  };
}

/* ---------- handlers ---------- */

export const actions = {
  "choose-variant": ({ dataset }) => {
    replaceQuery({ variant: dataset.variant });
    keepDrafts(refresh);
  },
  "add-to-cart": ({ dataset }) => {
    const isAdded = addToCart(dataset.variant);
    syncBuyBoxes();
    const link = html`<a href="#cart">مشاهده سبد</a>`;
    toast(
      isAdded
        ? html`${smallIcon("check")} ${getVariant(dataset.variant).product.shortName} به سبد اضافه شد، ${link}`
        : html`حداکثر ${formatNumber(MAX_QUANTITY)} عدد از هر کالا، ${link}`,
    );
  },
  /* the same control is used on the cart page */
  "set-quantity": ({ dataset }) => {
    setQuantity(dataset.variant, Number(dataset.quantity));
    if ($("#buy-box")) syncBuyBoxes();
    else refresh();
  },
  "toggle-wishlist": (button) => {
    toggleWishlist(button.dataset.id);
    const isSaved = isInWishlist(button.dataset.id);
    button.classList.toggle("is-active", isSaved);
    toast(isSaved ? html`به علاقه‌مندی‌ها اضافه شد، <a href="#wish">مشاهده</a>` : "از علاقه‌مندی‌ها حذف شد");
  },
  "share-product": async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("پیوند کپی شد");
    } catch {
      toast(`پیوند: ${escapeHtml(location.href)}`);
    }
  },
  "open-calculator": ({ dataset }) =>
    openSheet({ title: "محاسبه اقساط", body: InstalmentCalculator("dialog-calculator", dataset.id) }),
  "pick-rating": ({ dataset }) => pickRating(Number(dataset.rating)),
};

export const forms = {
  review: (form) => {
    const text = form.elements.text.value.trim();
    const rating = pickedRating();
    if (!text) return;
    if (!rating) {
      toast("لطفاً امتیاز خود را با ستاره‌ها انتخاب کنید");
      return;
    }
    addReview(product.id, rating, text);
    form.reset();
    pickRating(0);
    keepDrafts(refresh);
    toast("نظر شما ثبت شد");
  },
  question: (form) => {
    const text = form.elements.text.value.trim();
    if (!text) return;
    addQuestion(product.id, text);
    form.reset();
    keepDrafts(refresh);
    toast("پرسش شما ثبت شد");
  },
};
