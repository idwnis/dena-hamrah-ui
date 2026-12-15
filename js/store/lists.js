/** Favourites and the comparison list: two lists of product ids. */
import { MAX_COMPARED } from "../config.js";
import { getProduct } from "../lib/catalog.js";
import { save, state } from "./state.js";

const toggled = (list, id) => list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export const isInWishlist = (productId) => state.wishlist.includes(productId);
export const wishlistCount = () => state.wishlist.length;
/** Newest first. */
export const wishlistProducts = () => [...state.wishlist].reverse().map(getProduct);
export function toggleWishlist(productId) {
  state.wishlist = toggled(state.wishlist, productId);
  save();
}

export const isCompared = (productId) => state.compared.includes(productId);
export const comparedProducts = () => state.compared.map(getProduct);
/** @returns {boolean} false when the list is full */
export function toggleCompared(productId) {
  if (!isCompared(productId) && state.compared.length >= MAX_COMPARED) return false;
  state.compared = toggled(state.compared, productId);
  save();
  return true;
}
