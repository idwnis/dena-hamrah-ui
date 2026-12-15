/** Shop facts and business rules. Change them here only. */

export const shop = {
  phone: "+987136329235",
  phoneLabel: "۰۷۱-۳۶۳۲۹۲۳۵",
  whatsapp: "989965399377",
  address: "شیراز، خیابان فرهنگ‌شهر (بلوار شهید رجایی)، جنب کوچه ۳۶، ساختمان طبیعت، بلوک A، طبقه اول، واحد ۱۴",
};

/** Largest quantity of one variant in the cart. */
export const MAX_QUANTITY = 5;

/** Orders before this hour are sent the same day in Shiraz. */
export const SAME_DAY_CUTOFF_HOUR = 16;

/** Sample limit of one bank transaction; larger amounts are paid in parts. */
export const BANK_TRANSACTION_LIMIT = 400_000_000;

export const INSTALMENT_MONTHS = [6, 12, 18, 24];
export const INSTALMENT_MIN_PRICE = 20_000_000;

/** Sample partner price: 3% under the retail price. */
export const PARTNER_PRICE_FACTOR = 0.97;

export const MAX_COMPARED = 3;
export const RESEND_CODE_SECONDS = 60;

export const HOME_CITY = "شیراز";
export const OTHER_CITY = "سایر شهرها";
export const cities = [HOME_CITY, "مرودشت", "کازرون", "فسا", "جهرم", OTHER_CITY];

export const shippingMethods = {
  courier: { label: "پیک شیراز", cost: 0 },
  pickup: { label: "تحویل حضوری از فروشگاه", cost: 0 },
  post: { label: "پست پیشتاز (سایر شهرها)", cost: 90_000 },
};
