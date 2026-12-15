/** Categories and phone price tiers, with their line icons. */

const lineIcon = (shapes) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="accent" cx="40" cy="24" r="12"/>${shapes}</svg>`;

/** In menu order. Phones have their own page (#phones); the others open #c-<key>. */
export const categories = {
  phone: {
    name: "گوشی موبایل",
    icon: lineIcon(`<rect x="21" y="7" width="22" height="50" rx="5"/><path d="M29 12.5h6M29 51.5h6"/>`),
  },
  watch: {
    name: "ساعت هوشمند",
    icon: lineIcon(
      `<rect x="19" y="18" width="26" height="28" rx="8"/><path d="M24 18l1.5-9h13l1.5 9M24 46l1.5 9h13l1.5-9M32 26v6l4 3M45 29v6"/>`,
    ),
  },
  buds: {
    name: "هدفون و ایرباد",
    icon: lineIcon(
      `<path d="M17 28.3A7 7 0 1 1 23 28.3V48a3 3 0 0 1-6 0Z"/><path d="M41 28.3A7 7 0 1 1 47 28.3V48a3 3 0 0 1-6 0Z"/>`,
    ),
  },
  tablet: {
    name: "تبلت",
    icon: lineIcon(`<rect x="13" y="8" width="38" height="48" rx="5"/><path d="M28 50.5h8"/>`),
  },
  speaker: {
    name: "اسپیکر",
    icon: lineIcon(
      `<rect x="18" y="7" width="28" height="50" rx="8"/><circle cx="32" cy="38" r="9"/><circle cx="32" cy="38" r="2"/><circle cx="32" cy="18.5" r="3"/>`,
    ),
  },
  console: {
    name: "کنسول بازی",
    icon: lineIcon(
      `<path d="M21 21h22c6 0 10 4 11 10l2.2 11c1 6-5.5 9-9.4 4.8L42 41H22l-4.8 5.8C13.3 51 6.8 48 7.8 42L10 31c1-6 5-10 11-10z"/><path d="M20 28v8M16 32h8"/><circle cx="42" cy="29.5" r="1.6"/><circle cx="46.5" cy="34" r="1.6"/>`,
    ),
  },
  acc: {
    name: "لوازم جانبی",
    icon: lineIcon(
      `<rect x="9" y="26" width="20" height="22" rx="4"/><path d="M15 26v-6M23 26v-6M19 48v3c0 4 3 6 7 6h8c5 0 9-3 9-8V24"/><rect x="39" y="10" width="8" height="14" rx="2"/>`,
    ),
  },
};

export const categoryLink = (key) => key === "phone" ? "#phones" : `#c-${key}`;

/** Phone price tiers. `min` is included, `max` is not. Also the options of the price filter. */
export const priceTiers = [
  {
    name: "اقتصادی",
    range: "تا ۵۰ میلیون",
    min: 0,
    max: 50_000_000,
    icon: lineIcon(
      `<path d="M12 15a3 3 0 0 1 3-3h17l20 20a4 4 0 0 1 0 5.6L37.600 52a4 4 0 0 1-5.600 0L12 32z"/><circle cx="23" cy="23" r="3.500"/>`,
    ),
  },
  {
    name: "میان‌رده",
    range: "۵۰ تا ۱۰۰ میلیون",
    min: 50_000_000,
    max: 100_000_000,
    icon: lineIcon(
      `<rect x="19" y="7" width="26" height="50" rx="5"/><path d="M26 42v-6M32 42V30M38 42V23M29 51.500h6"/>`,
    ),
  },
  {
    name: "قاتل پرچمدار",
    range: "۱۰۰ تا ۲۰۰ میلیون",
    min: 100_000_000,
    max: 200_000_000,
    icon: lineIcon(
      `<rect x="19" y="7" width="26" height="50" rx="5"/><path d="M34 17l-8 15h6l-2 12 8-15h-6zM29 51.500h6"/>`,
    ),
  },
  {
    name: "پرچمدار",
    range: "بالای ۲۰۰ میلیون",
    min: 200_000_000,
    max: Infinity,
    icon: lineIcon(`<path d="M10 22l11 9 11-18 11 18 11-9-5 25H15zM16 54h32"/><circle cx="32" cy="38" r="2.500"/>`),
  },
  /* only reached from the "under 70 million" row on the home page */
  { range: "زیر ۷۰ میلیون", min: 0, max: 70_000_000 },
];
export const UNDER_70_TIER = 4;

export const isInTier = (price, tierIndex) =>
  price !== null && price >= priceTiers[tierIndex].min && price < priceTiers[tierIndex].max;
