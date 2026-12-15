/**
 * A simulated bank gateway. The flow matches a real one:
 * start → redirect to the gateway → success / failure / cancel → back to the shop.
 */
import { BANK_TRANSACTION_LIMIT } from "../config.js";
import { addTransaction } from "./account.js";
import { clearCart } from "./cart.js";
import { buildOrder, checkout } from "./checkout.js";
import { addOrder, orderCode } from "./orders.js";
import { save, state } from "./state.js";

const sum = (amounts) => amounts.reduce((total, a) => total + a, 0);

/** 442M with a 400M limit → [400M, 42M] */
export function splitAmount(amount) {
  const parts = [];
  for (let rest = amount; rest > 0; rest -= BANK_TRANSACTION_LIMIT) parts.push(Math.min(rest, BANK_TRANSACTION_LIMIT));
  return parts;
}

export const currentPayment = () => state.payment;

const open = (payment) => {
  state.payment = { paidParts: 0, failed: false, ...payment };
  save();
};

function completeOrder(order) {
  const now = Date.now();
  if (order.walletAmount) addTransaction(order.mobile, -order.walletAmount, `پرداخت سفارش ${orderCode(order)}`);
  addOrder({ ...order, createdAt: now, stepDates: [now] });
  clearCart();
  checkout.step = 2;
}

/** @returns {"#ok"|"#pay"} where to go next */
export function startOrderPayment() {
  const order = buildOrder();
  const rest = order.total - order.walletAmount;
  if (rest === 0) {
    completeOrder(order);
    return "#ok";
  }
  open({ kind: "order", mobile: order.mobile, order, parts: order.instalmentMonths ? [rest] : splitAmount(rest) });
  return "#pay";
}

export const startTopUp = (mobile, amount) => open({ kind: "topUp", mobile, parts: splitAmount(amount) });

/** @returns {Object|null} the finished payment, or null while parts are left */
export function confirmPart() {
  const payment = state.payment;
  payment.failed = false;
  payment.paidParts++;
  if (payment.paidParts < payment.parts.length) {
    save();
    return null;
  }
  state.payment = null;
  if (payment.kind === "order") completeOrder(payment.order);
  else addTransaction(payment.mobile, sum(payment.parts), "شارژ کیف پول");
  save();
  return payment;
}

export function failPart() {
  state.payment.failed = true;
  save();
}

/** Parts that were already paid go to the wallet. @returns {number} the refunded amount */
export function cancelPayment() {
  const { mobile, parts, paidParts } = state.payment;
  const refund = sum(parts.slice(0, paidParts));
  state.payment = null;
  if (refund) addTransaction(mobile, refund, "بازگشت پرداخت ناتمام");
  save();
  return refund;
}

export const paymentTotal = (payment) => sum(payment.parts);
