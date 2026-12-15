/** Wholesale accounts and the bulk order being filled in. */
import { PARTNER_PRICE_FACTOR } from "../config.js";
import { getVariant } from "../lib/catalog.js";
import { addOrder, createOrderId, isWholesale, ordersOf } from "./orders.js";
import { save, state } from "./state.js";

export const currentPartner = () => state.partner;
export const partnerPrice = (price) => Math.round(price * PARTNER_PRICE_FACTOR / 1e5) * 1e5;
export const partnerOrders = () => state.partner ? ordersOf(state.partner.mobile).filter(isWholesale) : [];

export function requestPartnership({ name, shop, city, mobile }) {
  state.partner = { name, shop, city, mobile, isApproved: false };
  save();
}
/** Prototype only: the shop's staff would do this. */
export function approvePartner() {
  state.partner.isApproved = true;
  save();
}
export function leavePartnership() {
  state.partner = null;
  bulkQuantities.clear();
  save();
}

/** variant id → quantity; not saved between visits */
const bulkQuantities = new Map();
export const bulkQuantity = (variantId) => bulkQuantities.get(variantId) ?? 0;
export const setBulkQuantity = (variantId, quantity) =>
  quantity ? bulkQuantities.set(variantId, quantity) : bulkQuantities.delete(variantId);

const bulkLines = () =>
  [...bulkQuantities].map(([variantId, quantity]) => ({
    variantId,
    quantity,
    unitPrice: partnerPrice(getVariant(variantId).variant.price),
  }));
export const bulkSummary = () =>
  bulkLines().reduce(
    (sum, l) => ({ count: sum.count + l.quantity, total: sum.total + l.quantity * l.unitPrice }),
    { count: 0, total: 0 },
  );

/** @returns {import("../types.js").Order} */
export function placeBulkOrder() {
  const { name, shop, city, mobile } = state.partner;
  const now = Date.now();
  const order = {
    id: createOrderId(),
    type: "wholesale",
    createdAt: now,
    mobile,
    recipient: `${name}، ${shop}`,
    city,
    address: "",
    postalCode: "",
    shipping: "freight",
    shippingLabel: "هماهنگی با کارشناس همکاران",
    shippingCost: 0,
    lines: bulkLines(),
    total: bulkSummary().total,
    paymentMethod: "invoice",
    walletAmount: 0,
    instalmentMonths: 0,
    step: 0,
    stepDates: [now],
  };
  addOrder(order);
  state.trackedOrderIds.push(order.id);
  bulkQuantities.clear();
  save();
  return order;
}
