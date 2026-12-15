import { MAX_QUANTITY } from "../config.js";
import { getVariant } from "../lib/catalog.js";
import { save, state } from "./state.js";

/** Cart lines together with their product and variant. */
export const cartLines = () => state.cart.map((line) => ({ ...line, ...getVariant(line.variantId) }));
export const isCartEmpty = () => state.cart.length === 0;
export const cartCount = () => state.cart.reduce((sum, line) => sum + line.quantity, 0);
export const quantityInCart = (variantId) => state.cart.find((l) => l.variantId === variantId)?.quantity ?? 0;

export const cartTotal = () => cartLines().reduce((sum, l) => sum + l.variant.price * l.quantity, 0);
export const cartDiscount = () =>
  cartLines().reduce(
    (sum, { variant, quantity }) => sum + (variant.oldPrice ? (variant.oldPrice - variant.price) * quantity : 0),
    0,
  );

/** Sets the quantity of a variant; 0 removes it. Never goes above MAX_QUANTITY. */
export function setQuantity(variantId, quantity) {
  const line = state.cart.find((l) => l.variantId === variantId);
  if (quantity <= 0) state.cart = state.cart.filter((l) => l !== line);
  else if (line) line.quantity = Math.min(MAX_QUANTITY, quantity);
  else state.cart.push({ variantId, quantity: Math.min(MAX_QUANTITY, quantity) });
  save();
}

/** @returns {boolean} false when the limit is already reached */
export function addToCart(variantId) {
  const quantity = quantityInCart(variantId);
  if (quantity >= MAX_QUANTITY) return false;
  setQuantity(variantId, quantity + 1);
  return true;
}

export function clearCart() {
  state.cart = [];
  save();
}
