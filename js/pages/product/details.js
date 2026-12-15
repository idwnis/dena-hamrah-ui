/** Introduction text, key facts and the table of specifications. */
import { brandNames } from "../../data/brands.js";
import { categories, isInTier, priceTiers } from "../../data/categories.js";
import { ProductImage } from "../../components/product-image.js";
import { fromWord, getProduct, isPhone, lowestPrice } from "../../lib/catalog.js";
import { formatMillions, formatNumber, persianDigits } from "../../lib/format.js";
import { html } from "../../lib/html.js";

const gigabytes = (n) => n && `${persianDigits(n)} گیگابایت`;
const KEY_SPEC_COUNT = 6;

/* ---------- key facts ---------- */

const keySpecs = (product, variant) =>
  isPhone(product)
    ? [
      { label: "حافظه داخلی", value: variant.storage && `${persianDigits(variant.storage)} گیگ` },
      { label: "رم", value: variant.ram && `${persianDigits(variant.ram)} گیگ` },
      { label: "شبکه", value: product.network },
      { label: "سیم‌کارت", value: product.sim && "دو سیم" },
      { label: "نسخه", value: product.region },
      { label: "گارانتی", value: product.warranty && "۱۸ ماه" },
    ].filter((s) => s.value)
    : product.specs.slice(0, KEY_SPEC_COUNT);

export const KeySpecs = (product, variant) =>
  html`
    <div class="key-specs">
      ${keySpecs(product, variant).map((s) => html`<div><small>${s.label}</small><b>${s.value}</b></div>`)}
    </div>
  `;

/* ---------- introduction ---------- */

function usageText(ram) {
  if (ram >= 12) return "برای بازی و کار هم‌زمان با چند برنامه";
  if (ram >= 8) return "برای استفاده روزانه و چند برنامه هم‌زمان";
  return "برای تماس، شبکه‌های اجتماعی و کارهای روزمره";
}

function phoneDescription(phone) {
  const price = lowestPrice(phone.variants);
  const sentences = [];
  if (price) {
    const tier = priceTiers.find((_, i) => isInTier(price, i));
    sentences.push(
      `${phone.shortName} در رده ${tier.name} قرار دارد و قیمت آن ${fromWord(phone)}${formatNumber(price)} تومان است.`,
    );
  } else sentences.push(`${phone.shortName} با قیمت روز عرضه می‌شود.`);

  if (phone.isFeaturePhone) {
    sentences.push("یک گوشی ساده با دکمه فیزیکی برای تماس و پیام است و برای خط دوم یا کاربری بدون اینترنت مناسب است.");
  } else {
    const storages = [...new Set(phone.variants.map((v) => v.storage).filter(Boolean))];
    const ram = Math.max(...phone.variants.map((v) => v.ram ?? 0));
    sentences.push(
      `با ${storages.map(persianDigits).join(" و ")} گیگابایت حافظه و تا ${persianDigits(ram)} گیگابایت رم ${
        usageText(ram)
      } مناسب است.`,
    );
    if (phone.network) {
      sentences.push(phone.network === "5G" ? "از شبکه 5G پشتیبانی می‌کند." : `با شبکه ${phone.network} کار می‌کند.`);
    }
  }
  if (phone.colors.length > 1) sentences.push(`در رنگ‌های ${phone.colors.map((c) => c.name).join("، ")} موجود است.`);
  if (phone.boxContents) sentences.push(`${phone.boxContents}.`);
  return sentences.join(" ");
}

export const describe = (product) => isPhone(product) ? phoneDescription(product) : product.description;

/* ---------- accessories ---------- */

const ACCESSORIES = {
  apple: ["x1332", "x1430", "x1360", "x1136"],
  samsung: ["x1421", "x1330", "x1362", "x1376"],
  other: ["x1421", "x1330", "x1347", "x1085"],
};

const AccessoryLink = (product) => {
  const price = lowestPrice(product.variants);
  return html`
    <a href="#p-${product.id}">
      <span class="accessory-image">${ProductImage(product)}</span>
      <span>${product.shortName}<small>${price ? `${formatMillions(price)} تومان` : "قیمت با تماس"}</small></span>
    </a>
  `;
};

export const Accessories = (phone) =>
  html`
    <h2 class="accessories-title">همراه این گوشی</h2>
    <div class="accessories">${(ACCESSORIES[phone.brand] ?? ACCESSORIES.other).map((id) =>
      AccessoryLink(getProduct(id))
    )}</div>
  `;

/* ---------- specifications ---------- */

const phoneSpecs = (phone, variant) => [
  ["مشخصات کلی", [["تعداد سیم‌کارت", phone.sim], ["شبکه", phone.network]]],
  ["حافظه", [["حافظه داخلی", gigabytes(variant.storage)], ["حافظه رم", gigabytes(variant.ram)]]],
  ["اصالت و خدمات", [
    ["نسخه / منطقه", phone.region],
    ["وضعیت رجیستری", phone.registry],
    ["گارانتی", phone.warranty],
    ["محتویات جعبه", phone.boxContents],
  ]],
];
const otherSpecs = (product) => [
  ["مشخصات کلی", [["دسته", categories[product.category].name]]],
  ["مشخصات فنی", product.specs.map((s) => [s.label, s.value])],
  ["اصالت و خدمات", [["گارانتی", product.warranty]]],
];

export function SpecTable(product, variant) {
  const groups = isPhone(product) ? phoneSpecs(product, variant) : otherSpecs(product);
  const brand = brandNames[product.brand];
  groups[0][1].unshift(["برند", brand], ["مدل", html`<span class="ltr">${product.latinName}</span>`]);
  return html`
    <div class="scroll-x">
      <table class="spec-table">
        ${groups.map(([title, rows]) => {
          const filled = rows.filter(([, value]) => value);
          return filled.length > 0 && html`
            <tr class="group-row">
              <td colspan="2">${title}</td>
            </tr>
            ${filled.map(([label, value]) =>
              html`
                <tr>
                  <td>${label}</td>
                  <td>${value}</td>
                </tr>
              `
            )}
          `;
        })}
      </table>
    </div>
  `;
}
