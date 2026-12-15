/** Phone brands, in menu order. */
export const phoneBrands = {
  apple: "اپل",
  samsung: "سامسونگ",
  xiaomi: "شیائومی",
  motorola: "موتورولا",
  nokia: "نوکیا",
};

/** Brands in the phone filter: also the ones sold under another brand (product.subBrand). */
export const filterBrands = { ...phoneBrands, poco: "پوکو" };

/** Every brand in the shop. */
export const brandNames = {
  ...filterBrands,
  tch: "تی سی اچ",
  cmf: "ناتینگ",
  jbl: "JBL",
  hk: "هارمن کاردن",
  sony: "سونی",
  hadron: "هادرون",
};
