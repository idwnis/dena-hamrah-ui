/**
 * All saved data of the prototype, kept in this browser (localStorage).
 * In the real site each part belongs to the backend; see README.md for the mapping.
 *
 * Change `state` only inside js/store, then call `save()`.
 */
import { getProduct, getVariant } from "../lib/catalog.js";

const KEY = "dh-state";

const emptyState = () => ({
  /** @type {import("../types.js").CartLine[]} */ cart: [],
  /** product ids, oldest first */ wishlist: [],
  /** product ids */ compared: [],
  /** mobile number of the logged-in user */ currentMobile: null,
  /** @type {Record<string, import("../types.js").User>} */ users: {},
  /** @type {import("../types.js").Order[]} newest first */ orders: [],
  lastOrderId: null,
  /** orders opened with code + mobile, without logging in */ trackedOrderIds: [],
  /** @type {import("../types.js").Payment|null} */ payment: null,
  /** @type {import("../types.js").Post[]} */ reviews: [],
  /** @type {import("../types.js").Post[]} */ questions: [],
  /** @type {import("../types.js").Post[]} */ alerts: [],
  /** {name, shop, city, mobile, isApproved} */ partner: null,
  instalmentsEnabled: false,
});

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isOrder = (o) =>
  isObject(o) && Array.isArray(o.lines) && o.lines.length > 0 && Array.isArray(o.stepDates) &&
  o.lines.every((line) => getVariant(line?.variantId));

/** Reads the saved state and drops anything damaged or pointing at a removed product. */
function read() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    /* damaged or blocked storage: start empty */
  }
  const s = emptyState();
  for (const [key, empty] of Object.entries(s)) {
    const value = saved[key];
    if (value === undefined || value === null) continue;
    if (Array.isArray(empty) ? Array.isArray(value) : !isObject(empty) || isObject(value)) s[key] = value;
  }
  s.cart = s.cart.filter((line) => getVariant(line?.variantId)?.variant.price && line.quantity >= 1);
  s.wishlist = s.wishlist.filter(getProduct);
  s.compared = s.compared.filter(getProduct);
  s.orders = s.orders.filter(isOrder);
  for (const key of ["reviews", "questions", "alerts"]) s[key] = s[key].filter((p) => p?.productId && p.createdAt);
  if (!s.users[s.currentMobile]?.transactions) s.currentMobile = null;
  if (!isObject(s.partner)) s.partner = null;
  const payment = s.payment;
  const isValidPayment = isObject(payment) && Array.isArray(payment.parts) && s.users[payment.mobile] &&
    (payment.kind === "topUp" || isOrder(payment.order));
  if (!isValidPayment) s.payment = null;
  return s;
}

export const state = read();

const listeners = [];
/** Runs `listener` after every save, e.g. to update the counters in the header. */
export const onSave = (listener) => listeners.push(listener);

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the page still works until it is closed */
  }
  listeners.forEach((listener) => listener());
}

export const clearSavedData = () => localStorage.removeItem(KEY);
