/** Orders: steps, status, tracking, cancelling and returning. */
import { getVariant } from "../lib/catalog.js";
import { addTransaction } from "./account.js";
import { save, state } from "./state.js";

const STEPS = {
  courier: ["ثبت و پرداخت", "آماده‌سازی", "تحویل به پیک", "تحویل شد"],
  pickup: ["ثبت و پرداخت", "آماده‌سازی", "آماده تحویل در فروشگاه", "تحویل شد"],
  post: ["ثبت و پرداخت", "آماده‌سازی", "تحویل به پست", "تحویل شد"],
  freight: ["ثبت درخواست", "تأیید پیش‌فاکتور", "ارسال از انبار", "تحویل شد"],
};
export const DELIVERED = 3;

/** @param {import("../types.js").Order} order */
export const orderSteps = (order) => STEPS[order.shipping];
export const orderCode = (order) => `DH-${order.id}`;
export const orderLines = (order) => order.lines.map((line) => ({ ...line, ...getVariant(line.variantId) }));
export const isWholesale = (order) => order.type === "wholesale";

/** @returns {{label: string, tone: "is-running"|"is-done"|"is-stopped"}} */
export function orderStatus(order) {
  if (order.cancelledAt) return { label: "لغو شده", tone: "is-stopped" };
  if (order.returnRequest) return { label: "درخواست بازگشت", tone: "is-stopped" };
  return { label: orderSteps(order)[order.step], tone: order.step === DELIVERED ? "is-done" : "is-running" };
}

export const canCancel = (order) => !order.cancelledAt && order.step < 2;
export const canAdvance = (order) => !order.cancelledAt && order.step < DELIVERED;
export const canReturn = (order) =>
  !isWholesale(order) && !order.cancelledAt && !order.returnRequest && order.step === DELIVERED;
/** Money goes back to the wallet, except for instalments and unpaid wholesale orders. */
export const isRefundedToWallet = (order) => !isWholesale(order) && !order.instalmentMonths;

export const findOrder = (id) => state.orders.find((o) => o.id === id);
export const ordersOf = (mobile) => state.orders.filter((o) => o.mobile === mobile);
export const lastOrder = () => findOrder(state.lastOrderId);
/** Owners see their orders; others only after tracking with code + mobile. */
export const canView = (order) => order.mobile === state.currentMobile || state.trackedOrderIds.includes(order.id);

export function trackOrder(id, mobile) {
  const order = state.orders.find((o) => o.id === id && o.mobile === mobile);
  if (order && !state.trackedOrderIds.includes(id)) state.trackedOrderIds.push(id);
  save();
  return order;
}

export function createOrderId() {
  let id;
  do id = String(Math.floor(100_000 + Math.random() * 900_000)); while (findOrder(id));
  return id;
}

export function addOrder(order) {
  state.orders.unshift(order);
  state.lastOrderId = order.id;
  save();
}

/** Prototype only: the shop's staff would do this. */
export function advanceOrder(order) {
  order.step++;
  order.stepDates[order.step] = Date.now();
  save();
}

export function cancelOrder(order) {
  if (order.cancelledAt) return;
  order.cancelledAt = Date.now();
  if (isRefundedToWallet(order)) addTransaction(order.mobile, order.total, `بازگشت وجه سفارش ${orderCode(order)}`);
  save();
}

export function requestReturn(order, reason) {
  order.returnRequest = { createdAt: Date.now(), reason };
  save();
}

/** True when this user has received the product: their review gets the "buyer" label. */
export const hasReceived = (mobile, productId) =>
  ordersOf(mobile).some((o) =>
    !o.cancelledAt && o.step === DELIVERED && orderLines(o).some((l) => l.product.id === productId)
  );
