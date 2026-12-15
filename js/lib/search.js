/** Product search: Persian and Latin spelling, model numbers, one typo per word. */
import { allProducts, isPhone } from "./catalog.js";
import { brandNames } from "../data/brands.js";
import { categories } from "../data/categories.js";
import { normalize } from "./text.js";

/** Persian spelling → the word used in latinName. Longer spellings first. */
const ALIASES = [
  ["آیفون", "iphone"],
  ["اپل", "apple"],
  ["سامسونگ", "samsung"],
  ["گلکسی", "galaxy"],
  ["شیائومی", "xiaomi"],
  ["شیامی", "xiaomi"],
  ["ردمی", "redmi"],
  ["نوت", "note"],
  ["پوکو", "poco"],
  ["موتورولا", "motorola"],
  ["موتو", "moto"],
  ["نوکیا", "nokia"],
  ["پرو", "pro"],
  ["مکس", "max"],
  ["اولترا", "ultra"],
  ["گیگ", "gb"],
  ["ایرپادز", "airpods"],
  ["ایرپاد", "airpods"],
  ["آیپد", "ipad"],
  ["واچ", "watch"],
  ["بادز", "buds"],
  ["پلی استیشن", "playstation"],
  ["پلی‌استیشن", "playstation"],
  ["جی بی ال", "jbl"],
].map(([persian, latin]) => [normalize(persian), latin]);

/** Words that do not tell two models apart. */
const COMMON_WORDS = new Set(["5g", "4g", "dual", "sim", "zaa"]);

const index = allProducts.map((product) => {
  const text = normalize([
    product.name,
    product.latinName,
    brandNames[product.brand],
    isPhone(product) ? "" : categories[product.category].name,
    ...product.variants.map((v) => `${v.storage}gb`),
  ].join(" "));
  return {
    product,
    text,
    words: text.split(" "),
    joined: text.replaceAll(" ", ""),
    modelWords: normalize(product.latinName).split(" ").slice(1).filter((w) => !COMMON_WORDS.has(w)),
  };
});

/** Splits a query into words, with Persian names turned into Latin ones. */
export const queryWords = (query) => {
  let text = ` ${normalize(query)}`
    .replace(/ اس ?(?=\d)/g, " s")
    .replace(/ (?:ای|ا) ?(?=\d)/g, " a");
  for (const [persian, latin] of ALIASES) text = text.replaceAll(persian, ` ${latin} `);
  return text.split(" ").filter(Boolean);
};

/** True when one letter was added, dropped or changed. */
const isOneTypoAway = (a, b) => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length >= b.length) i++;
    if (b.length >= a.length) j++;
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
};

/** Best matches first. Every word of the query has to match. */
export const searchProducts = (query) => {
  const words = queryWords(query);
  if (!words.length) return [];
  const hasModelNumber = /\d/.test(words.join(""));

  const results = [];
  for (const { product, text, words: productWords, joined, modelWords } of index) {
    let score = 0;
    const matchesAll = words.every((word) => {
      const isLong = word.length > 3;
      if (text.includes(word) || (isLong && joined.includes(word))) score += 2;
      else if (isLong && productWords.some((w) => isOneTypoAway(word, w))) score += 1;
      else return false;
      return true;
    });
    if (!matchesAll) continue;
    /* with a model number, the closest name wins: "Note 17 Pro" before "Note 17 Pro Max" */
    const extraWords = hasModelNumber ? modelWords.filter((m) => !words.some((w) => w.includes(m))).length : 0;
    results.push({ product, score, extraWords });
  }
  return results.sort((a, b) => b.score - a.score || a.extraWords - b.extraWords).map((r) => r.product);
};
