/**
 * Filters and sorting of the phone list. They live in the address bar:
 * #phones?brand=samsung,poco&tier=2&storage=256&sort=cheap
 */
import { filterBrands } from "../data/brands.js";
import { isInTier, priceTiers } from "../data/categories.js";
import { discountPercent, isBrand, lowestPrice, phones } from "./catalog.js";

export const sortOptions = {
  relevant: "مرتبط‌ترین",
  newest: "جدیدترین",
  cheap: "ارزان‌ترین",
  expensive: "گران‌ترین",
  discount: "بیشترین تخفیف",
};

const uniqueSorted = (list) => [...new Set(list.filter(Boolean))].sort((a, b) => a - b);
const allVariants = phones.flatMap((p) => p.variants);
/** Every option of the filters that take several values. */
export const filterOptions = {
  brand: Object.keys(filterBrands),
  storage: uniqueSorted(allVariants.map((v) => v.storage)).map(String),
  ram: uniqueSorted(allVariants.map((v) => v.ram)).map(String),
  network: ["5G", "4G", "2G"],
};
const LIST_KEYS = Object.keys(filterOptions);

/**
 * @typedef {Object} PhoneFilters
 * @property {string[]} brand
 * @property {string[]} storage
 * @property {string[]} ram
 * @property {string[]} network
 * @property {number|null} tier    index in priceTiers
 * @property {boolean} sameDay     can be sent today in Shiraz
 * @property {boolean} priced      has a price (not "ask")
 * @property {string} sort         key of sortOptions
 */

/** @param {URLSearchParams} query @returns {PhoneFilters} */
export function parseFilters(query) {
  const list = (key) => (query.get(key) ?? "").split(",").filter((value) => filterOptions[key].includes(value));
  const tier = query.get("tier");
  return {
    ...Object.fromEntries(LIST_KEYS.map((key) => [key, list(key)])),
    tier: tier !== null && priceTiers[tier] ? Number(tier) : null,
    sameDay: query.has("sameDay"),
    priced: query.has("priced"),
    sort: Object.hasOwn(sortOptions, query.get("sort")) ? query.get("sort") : "relevant",
  };
}

/** The opposite of parseFilters, without the defaults. */
export function filtersToQuery(filters) {
  const query = {};
  for (const key of LIST_KEYS) if (filters[key].length) query[key] = filters[key].join(",");
  if (filters.tier !== null) query.tier = filters.tier;
  if (filters.sameDay) query.sameDay = 1;
  if (filters.priced) query.priced = 1;
  if (filters.sort !== "relevant") query.sort = filters.sort;
  return query;
}

export const activeFilterCount = (f) =>
  LIST_KEYS.reduce((n, key) => n + f[key].length, 0) + (f.tier !== null) + f.sameDay + f.priced;

const accepts = (selected, value) => !selected.length || selected.includes(String(value));

export const matchingVariants = (phone, f) =>
  phone.variants.filter((v) =>
    (f.tier === null || isInTier(v.price, f.tier)) && accepts(f.storage, v.storage) && accepts(f.ram, v.ram)
  );

const matches = (phone, f) =>
  (!f.brand.length || f.brand.some((brand) => isBrand(phone, brand))) &&
  accepts(f.network, phone.network) &&
  (!(f.sameDay || f.priced) || lowestPrice(phone.variants) !== null) &&
  matchingVariants(phone, f).length > 0;

/** Sort functions get the lowest price of the variants that match the filters. */
const priceSorters = {
  cheap: (price) => (a, b) => (price(a) ?? Infinity) - (price(b) ?? Infinity),
  expensive: (price) => (a, b) => (price(b) ?? 0) - (price(a) ?? 0),
};

export function filterPhones(f) {
  const list = phones.filter((p) => matches(p, f));
  const price = (phone) => lowestPrice(matchingVariants(phone, f));
  const discount = (phone) => Math.max(...matchingVariants(phone, f).map(discountPercent));
  if (f.sort === "newest") list.sort((a, b) => b.shopId - a.shopId);
  if (f.sort === "discount") list.sort((a, b) => discount(b) - discount(a));
  if (priceSorters[f.sort]) list.sort(priceSorters[f.sort](price));
  return list;
}
