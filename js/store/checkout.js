/** The four checkout steps: 1 mobile, 2 address, 3 shipping, 4 payment. Not saved between visits. */
import { HOME_CITY, shippingMethods } from "../config.js";
import { isSameDayDelivery } from "../lib/dates.js";
import { cityName, currentMobile, currentUser } from "./account.js";
import { cartLines, cartTotal } from "./cart.js";
import { createOrderId } from "./orders.js";
import { canPayByInstalments } from "./settings.js";

const emptyCheckout = () => ({
  step: 1,
  /** mobile the code was sent to, before log-in */ mobile: "",
  codeSentAt: 0,
  isChangingMobile: false,
  name: "",
  city: HOME_CITY,
  otherCity: "",
  address: "",
  postalCode: "",
  shipping: "courier",
  paymentMethod: "gateway",
  instalmentMonths: 12,
});

export const checkout = emptyCheckout();
export const resetCheckout = () => Object.assign(checkout, emptyCheckout());

/** Copies the saved profile, so a returning customer only confirms the address. */
export function fillFromProfile() {
  const { name, city, otherCity, address, postalCode } = currentUser();
  Object.assign(checkout, { name, city, otherCity, address, postalCode });
  checkout.shipping = city === HOME_CITY ? "courier" : "post";
}

/** Which step can be shown now, given the log-in state. */
export function syncCheckoutStep() {
  if (!currentUser()) checkout.step = 1;
  else if (checkout.step === 1 && !checkout.isChangingMobile) {
    checkout.mobile = currentMobile();
    checkout.step = 2;
    fillFromProfile();
  }
  if (checkout.city !== HOME_CITY) checkout.shipping = "post";
}

export const availableShipping = () => checkout.city === HOME_CITY ? ["courier", "pickup", "post"] : ["post"];
export const shippingLabel = (method) => {
  const when = method === "courier" ? ` (ارسال ${isSameDayDelivery() ? "همان روز" : "فردا"})` : "";
  return shippingMethods[method].label + when;
};
export const shippingCost = () => shippingMethods[checkout.shipping].cost;
export const checkoutTotal = () => cartTotal() + shippingCost();

/** Falls back to the gateway when the chosen method is no longer possible. */
export function syncPaymentMethod() {
  const { paymentMethod } = checkout;
  const isPossible = paymentMethod === "gateway" ||
    (paymentMethod === "wallet" && currentUser().wallet > 0) ||
    (paymentMethod === "instalments" && canPayByInstalments(checkoutTotal()));
  if (!isPossible) checkout.paymentMethod = "gateway";
}

/** Wallet share of the current choice. */
export const walletShare = () =>
  checkout.paymentMethod === "wallet" ? Math.min(currentUser().wallet, checkoutTotal()) : 0;

/** @returns {import("../types.js").Order} the order, not saved until it is paid */
export const buildOrder = () => ({
  id: createOrderId(),
  type: "retail",
  createdAt: Date.now(),
  mobile: currentMobile(),
  recipient: checkout.name,
  city: cityName(checkout),
  address: checkout.address,
  postalCode: checkout.postalCode,
  shipping: checkout.shipping,
  shippingLabel: shippingLabel(checkout.shipping),
  shippingCost: shippingCost(),
  lines: cartLines().map(({ variantId, quantity, variant }) => ({ variantId, quantity, unitPrice: variant.price })),
  total: checkoutTotal(),
  paymentMethod: checkout.paymentMethod,
  walletAmount: walletShare(),
  instalmentMonths: checkout.paymentMethod === "instalments" ? checkout.instalmentMonths : 0,
  step: 0,
  stepDates: [],
});
