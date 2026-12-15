/** Persian numbers, money and links. No dependency on the page. */
import { shop } from "../config.js";

/** 1234 → ۱٬۲۳۴ */
export const formatNumber = (n) => Number(n).toLocaleString("fa-IR");

/** Digits only, without grouping: for codes, phone numbers and storage sizes. */
export const persianDigits = (text) => String(text).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

/** 152500000 → ۱۵۲٫۵ میلیون */
export const formatMillions = (n) =>
  (Math.round(n / 1e5) / 10).toLocaleString("fa-IR", { maximumFractionDigits: 1 }) + " میلیون";

/** Estimated monthly payment without fees, rounded to 10,000 toman. */
export const monthlyPayment = (price, months) => Math.round(price / months / 1e4) * 1e4;

export const whatsappLink = (text) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`;
