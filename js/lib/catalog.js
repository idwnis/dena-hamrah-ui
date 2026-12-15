/** Reading products, variants and prices. In Next.js this becomes the API layer. */
import { phones } from "../data/phones.js";
import { otherProducts } from "../data/other-products.js";
import { formatNumber, persianDigits } from "./format.js";

export { otherProducts, phones };
export const allProducts = [...phones, ...otherProducts];

const productsById = new Map(allProducts.map((p) => [p.id, p]));
const variantsById = new Map(
  allProducts.flatMap((product) => product.variants.map((v) => [v.id, { product, variant: v }])),
);

export const getProduct = (id) => productsById.get(id);
/** @returns {{product: import("../types.js").Product, variant: import("../types.js").Variant}|undefined} */
export const getVariant = (variantId) => variantsById.get(variantId);

export const isPhone = (product) => product.category === "phone";
export const isBrand = (product, brand) => product.brand === brand || product.subBrand === brand;
export const productsOfCategory = (category) => allProducts.filter((p) => p.category === category);

/** Lowest price, or null when every variant is "ask for price". */
export const lowestPrice = (variants) => {
  const prices = variants.map((v) => v.price).filter(Boolean);
  return prices.length ? Math.min(...prices) : null;
};
export const hasSeveralPrices = (variants) => new Set(variants.map((v) => v.price)).size > 1;
/** "از " when the price is only a starting price. */
export const fromWord = (product) => hasSeveralPrices(product.variants) ? "از " : "";

export const discountPercent = (variant) =>
  variant.oldPrice ? Math.round((1 - variant.price / variant.oldPrice) * 100) : 0;

/** ۲۵۶ گیگابایت، رم ۱۲ */
export const memoryLabel = (variant) =>
  variant.storage ? `${persianDigits(variant.storage)} گیگابایت، رم ${persianDigits(variant.ram)}` : "";

export const colorOf = (product, variant) => product.colors[variant.colorIndex];

/** Colour and memory: what tells two variants of a product apart. */
export const variantLabel = (product, variant) =>
  [colorOf(product, variant)?.name, memoryLabel(variant)].filter(Boolean).join("، ");

export const countLabel = (list, word) => `${formatNumber(list.length)} ${word}`;
