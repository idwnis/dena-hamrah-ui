/** One-click account with orders in every state, for showing the prototype. */
import { HOME_CITY } from "../config.js";
import { sampleAccount } from "../data/samples.js";
import { getVariant } from "../lib/catalog.js";
import { currentUser, logIn } from "./account.js";
import { shippingLabel } from "./checkout.js";
import { createOrderId } from "./orders.js";
import { addAlert, addQuestion } from "./posts.js";
import { save, state } from "./state.js";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function buildSampleOrder({ daysAgo, step, variantIds, shipping = "courier", city = HOME_CITY, ...options }) {
  const createdAt = Date.now() - daysAgo * DAY;
  const lines = variantIds.map((variantId) => ({
    variantId,
    quantity: 1,
    unitPrice: getVariant(variantId).variant.price,
  }));
  const order = {
    id: createOrderId(),
    type: "retail",
    createdAt,
    mobile: sampleAccount.mobile,
    recipient: sampleAccount.name,
    city,
    address: sampleAccount.address,
    postalCode: "",
    shipping,
    shippingLabel: shippingLabel(shipping),
    shippingCost: 0,
    lines,
    total: lines.reduce((sum, l) => sum + l.unitPrice, 0),
    paymentMethod: options.instalmentMonths ? "instalments" : "gateway",
    walletAmount: 0,
    instalmentMonths: options.instalmentMonths ?? 0,
    step,
    stepDates: Array.from({ length: step + 1 }, (_, i) => createdAt + i * 0.8 * HOUR),
  };
  if (options.cancelled) order.cancelledAt = createdAt + HOUR;
  return order;
}

export function logInWithSampleAccount() {
  const { mobile, name, address, wallet, question, alertProductId, orders } = sampleAccount;
  logIn(mobile);
  const user = currentUser();
  if (user.isSample) return;
  Object.assign(user, { isSample: true, name, address, wallet });
  user.transactions = [{ createdAt: Date.now() - 3 * DAY, amount: wallet, title: "شارژ کیف پول" }];
  for (const order of orders) state.orders.unshift(buildSampleOrder(order));
  addAlert(alertProductId, mobile);
  addQuestion(question.productId, question.text);
  save();
}
