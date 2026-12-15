/** Cleaning and checking what people type. No dependency on the page. */

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Lower case, Latin digits, Persian letters, no diacritics or half-spaces. */
export const normalize = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => ARABIC_DIGITS.indexOf(d))
    .replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d))
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[آأإ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ً-ٟ‌]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const onlyDigits = (text) => normalize(text).replace(/\D/g, "");

export const parseAmount = (text) => Number(onlyDigits(text)) || 0;

/** "۰۹۱۲…", "+98912…" or "0098912…" → "0912…"; null when it is not a mobile number. */
export const parseMobile = (text) => {
  const digits = onlyDigits(text).replace(/^(0098|98)(?=9\d{9}$)/, "0");
  return /^09\d{9}$/.test(digits) ? digits : null;
};

/** Luhn check used by IMEI numbers. */
export const isValidImei = (digits) =>
  digits.length === 15 &&
  [...digits].reverse().reduce((sum, char, i) => {
          const doubled = Number(char) * (i % 2 ? 2 : 1);
          return sum + (doubled > 9 ? doubled - 9 : doubled);
        }, 0) % 10 === 0;
